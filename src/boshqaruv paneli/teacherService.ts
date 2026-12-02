import {
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { BranchModuleId, PhysicsBranchId } from '../data/physicsBranchesData';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isValidTeacherPanelPassword,
  isVerifiedTeacherEmail,
  OperationType,
  testFirestoreConnection,
} from './firebaseClient';
import {
  buildLocalStudentUid,
  calculateRunningAverage,
  normalizeGroupName,
  type ActivityLogRecord,
  type FeedbackPriority,
  type StudentGrade,
  type StudentProfileRecord,
  type StudentStatus,
  type TeacherAssignmentRecord,
  type TeacherFeedbackRecord,
  type ValidatedStudentRegistration,
} from './teacherStatsUtils';

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

function clampStr(val: string, maxLen: number, fallback = 'Noma’lum'): string {
  const cleaned = val.trim();
  if (!cleaned) return fallback.slice(0, maxLen);
  return cleaned.slice(0, maxLen);
}

function clampNum(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 128);
  return cleaned || `id_${Date.now()}`;
}

const TEACHER_UNLOCK_STORAGE_KEY = 'fizlab_teacher_unlocked_v1';
const AUTH_USER_STORAGE_KEY = 'fizlab_auth_user_v1';
const AUTH_ROLE_STORAGE_KEY = 'fizlab_auth_role_v1';
const ACTIVE_STUDENT_UID_STORAGE_KEY = 'fizlab_active_student_uid_v1';
const STUDENT_REGISTRATION_STORAGE_KEY = 'fizlab_student_registration_v1';
const LOCAL_MONITORING_STORAGE_KEY = 'fizlab_local_monitoring_v1';
const MONITORING_UPDATED_EVENT = 'fizlab:monitoring-updated';
const MONITORING_CHANNEL_NAME = 'fizlab_monitoring_channel_v1';

let sharedMonitoringChannel: BroadcastChannel | null = null;
function getMonitoringChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') {
    return null;
  }
  if (!sharedMonitoringChannel) {
    try {
      sharedMonitoringChannel = new BroadcastChannel(MONITORING_CHANNEL_NAME);
    } catch {
      return null;
    }
  }
  return sharedMonitoringChannel;
}

interface LocalMonitoringStore {
  students: StudentProfileRecord[];
  activityLogs: ActivityLogRecord[];
  assignments: TeacherAssignmentRecord[];
  teacherFeedback: TeacherFeedbackRecord[];
}

function emptyLocalStore(): LocalMonitoringStore {
  return {
    students: [],
    activityLogs: [],
    assignments: [],
    teacherFeedback: [],
  };
}

function readLocalStore(): LocalMonitoringStore {
  if (typeof window === 'undefined') return emptyLocalStore();
  try {
    const raw = window.localStorage.getItem(LOCAL_MONITORING_STORAGE_KEY);
    if (!raw) return emptyLocalStore();
    const parsed = JSON.parse(raw) as Partial<LocalMonitoringStore>;
    return {
      students: Array.isArray(parsed.students) ? parsed.students : [],
      activityLogs: Array.isArray(parsed.activityLogs) ? parsed.activityLogs : [],
      assignments: Array.isArray(parsed.assignments) ? parsed.assignments : [],
      teacherFeedback: Array.isArray(parsed.teacherFeedback) ? parsed.teacherFeedback : [],
    };
  } catch {
    return emptyLocalStore();
  }
}

function writeLocalStore(store: LocalMonitoringStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_MONITORING_STORAGE_KEY, JSON.stringify(store));
    window.dispatchEvent(new CustomEvent(MONITORING_UPDATED_EVENT));
    getMonitoringChannel()?.postMessage({ type: 'monitoring-updated', ts: Date.now() });
  } catch {
    // Ignore storage quota errors
  }
}

function subscribeLocalStore(listener: () => void): Unsubscribe {
  if (typeof window === 'undefined') return () => {};
  const onUpdate = () => listener();
  const onStorage = (e: StorageEvent) => {
    if (e.key === LOCAL_MONITORING_STORAGE_KEY) listener();
  };
  const channel = getMonitoringChannel();
  const onChannel = () => listener();
  window.addEventListener(MONITORING_UPDATED_EVENT, onUpdate);
  window.addEventListener('storage', onStorage);
  channel?.addEventListener('message', onChannel);
  return () => {
    window.removeEventListener(MONITORING_UPDATED_EVENT, onUpdate);
    window.removeEventListener('storage', onStorage);
    channel?.removeEventListener('message', onChannel);
  };
}

function getActiveStudentIdentity(): { uid: string; displayName: string } | null {
  const fbUser = auth.currentUser;
  if (fbUser && fbUser.emailVerified && fbUser.uid) {
    return {
      uid: sanitizeId(fbUser.uid),
      displayName: clampStr(
        fbUser.displayName || fbUser.email?.split('@')[0] || 'O‘quvchi',
        80,
        'O‘quvchi'
      ),
    };
  }
  if (typeof window !== 'undefined') {
    try {
      const localName = window.sessionStorage.getItem(AUTH_USER_STORAGE_KEY)?.trim();
      const storedUid = window.sessionStorage.getItem(ACTIVE_STUDENT_UID_STORAGE_KEY)?.trim();
      if (localName) {
        const reg = getStoredStudentRegistration();
        const fallbackUid = reg
          ? buildLocalStudentUid(localName, reg.grade, reg.groupName)
          : sanitizeId(`local_${localName.toLowerCase()}`);
        return {
          uid: storedUid ? sanitizeId(storedUid) : fallbackUid,
          displayName: clampStr(localName, 80, 'O‘quvchi'),
        };
      }
    } catch {
      // Ignore storage errors
    }
  }
  return null;
}

export function isTeacherPanelSessionUnlocked(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return (
      window.sessionStorage.getItem(TEACHER_UNLOCK_STORAGE_KEY) === 'true' ||
      window.sessionStorage.getItem(AUTH_ROLE_STORAGE_KEY) === 'teacher'
    );
  } catch {
    return false;
  }
}

export function unlockTeacherPanelSession(): void {
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(TEACHER_UNLOCK_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
  }
}

export function unlockTeacherPanelWithPassword(password: string): boolean {
  if (!isValidTeacherPanelPassword(password)) return false;
  unlockTeacherPanelSession();
  return true;
}

export function lockTeacherPanelSession(): void {
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.removeItem(TEACHER_UNLOCK_STORAGE_KEY);
      window.sessionStorage.removeItem(ACTIVE_STUDENT_UID_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
}

function isTeacherAuthorizedForActions(): boolean {
  if (isTeacherPanelSessionUnlocked()) return true;
  const user = auth.currentUser;
  return Boolean(user && isVerifiedTeacherEmail(user.email, user.emailVerified));
}

function isCloudTeacherAuthorized(): boolean {
  const user = auth.currentUser;
  return Boolean(user && isVerifiedTeacherEmail(user.email, user.emailVerified));
}

export function syncLocalStudentSession(
  displayName: string,
  options?: {
    firstName?: string;
    lastName?: string;
    grade?: StudentGrade;
    groupName?: string;
    parentFullName?: string;
    phoneNumber?: string;
  }
): void {
  const cleanName = clampStr(displayName, 80, 'O‘quvchi');
  const reg = getStoredStudentRegistration();
  const resolvedGrade: StudentGrade = options?.grade ?? reg?.grade ?? '9-sinf';
  const resolvedGroup = normalizeGroupName(options?.groupName || reg?.groupName || '9-A') || '9-A';
  const uid = buildLocalStudentUid(cleanName, resolvedGrade, resolvedGroup);
  const legacyUid = sanitizeId(`local_${cleanName.toLowerCase()}`);

  const store = readLocalStore();
  const now = Date.now();
  const existingIdx = store.students.findIndex(
    (s) => s.uid === uid || (s.uid === legacyUid && s.grade === resolvedGrade)
  );

  const nextFirstName = options?.firstName ? clampStr(options.firstName, 40) : undefined;
  const nextLastName = options?.lastName ? clampStr(options.lastName, 40) : undefined;
  const nextParent = options?.parentFullName
    ? clampStr(options.parentFullName, 80)
    : undefined;
  const nextPhone = options?.phoneNumber ? clampStr(options.phoneNumber, 32) : undefined;

  if (existingIdx === -1) {
    store.students.unshift({
      uid,
      displayName: cleanName,
      ...(nextFirstName ? { firstName: nextFirstName } : {}),
      ...(nextLastName ? { lastName: nextLastName } : {}),
      grade: resolvedGrade,
      groupName: clampStr(resolvedGroup, 40, '9-A'),
      ...(nextParent ? { parentFullName: nextParent } : {}),
      ...(nextPhone ? { phoneNumber: nextPhone } : {}),
      currentBranch: 'molekulyar',
      currentModule: 'bosh_sahifa',
      lastActionLabel: 'Basic_Fizika platformasiga ro‘yxatdan o‘tdi',
      testsCompleted: 0,
      averageScore: 0,
      experimentsDone: 0,
      exercisesSolved: 0,
      status: 'active',
      createdAtMs: now,
      updatedAtMs: now,
    });
  } else {
    const prev = store.students[existingIdx];
    store.students[existingIdx] = {
      ...prev,
      uid,
      displayName: cleanName,
      firstName: nextFirstName ?? prev.firstName,
      lastName: nextLastName ?? prev.lastName,
      grade: options?.grade ?? prev.grade,
      groupName: options?.groupName
        ? clampStr(normalizeGroupName(options.groupName), 40, prev.groupName)
        : prev.groupName,
      parentFullName: nextParent ?? prev.parentFullName,
      phoneNumber: nextPhone ?? prev.phoneNumber,
      status: 'active',
      updatedAtMs: now,
    };
  }
  writeLocalStore(store);

  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(ACTIVE_STUDENT_UID_STORAGE_KEY, uid);
    } catch {
      // Ignore storage errors
    }
  }

  if (
    typeof window !== 'undefined' &&
    options?.firstName &&
    options?.lastName &&
    options?.grade &&
    options?.parentFullName &&
    options?.phoneNumber
  ) {
    try {
      const regPayload: ValidatedStudentRegistration = {
        firstName: nextFirstName ?? '',
        lastName: nextLastName ?? '',
        displayName: cleanName,
        grade: options.grade,
        groupName: clampStr(resolvedGroup, 40, '9-A'),
        parentFullName: nextParent ?? '',
        phoneNumber: nextPhone ?? '',
      };
      window.localStorage.setItem(STUDENT_REGISTRATION_STORAGE_KEY, JSON.stringify(regPayload));
    } catch {
      // Ignore storage quota errors
    }
  }
}

export function getStoredStudentRegistration(): ValidatedStudentRegistration | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STUDENT_REGISTRATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ValidatedStudentRegistration>;
    if (!parsed.firstName || !parsed.lastName || !parsed.grade || !parsed.groupName) {
      return null;
    }
    return {
      firstName: String(parsed.firstName),
      lastName: String(parsed.lastName),
      displayName: String(
        parsed.displayName || `${parsed.firstName} ${parsed.lastName}`.trim()
      ),
      grade: parsed.grade,
      groupName: String(parsed.groupName),
      parentFullName: String(parsed.parentFullName ?? ''),
      phoneNumber: String(parsed.phoneNumber ?? ''),
    };
  } catch {
    return null;
  }
}

export function getCurrentStudentProfileRecord(): StudentProfileRecord | null {
  const identity = getActiveStudentIdentity();
  const reg = getStoredStudentRegistration();
  const store = readLocalStore();

  const matchByIdentity = identity
    ? store.students.find((s) => s.uid === identity.uid)
    : undefined;

  if (matchByIdentity) {
    return {
      ...matchByIdentity,
      firstName: matchByIdentity.firstName ?? reg?.firstName,
      lastName: matchByIdentity.lastName ?? reg?.lastName,
      parentFullName: matchByIdentity.parentFullName ?? reg?.parentFullName,
      phoneNumber: matchByIdentity.phoneNumber ?? reg?.phoneNumber,
    };
  }

  if (reg) {
    const now = Date.now();
    return {
      uid: identity?.uid ?? sanitizeId(`local_${reg.displayName.toLowerCase()}`),
      displayName: reg.displayName,
      firstName: reg.firstName,
      lastName: reg.lastName,
      grade: reg.grade,
      groupName: reg.groupName,
      parentFullName: reg.parentFullName,
      phoneNumber: reg.phoneNumber,
      currentBranch: 'molekulyar',
      currentModule: 'bosh_sahifa',
      lastActionLabel: 'Basic_Fizika platformasiga ro‘yxatdan o‘tdi',
      testsCompleted: 0,
      averageScore: 0,
      experimentsDone: 0,
      exercisesSolved: 0,
      status: 'active',
      createdAtMs: now,
      updatedAtMs: now,
    };
  }

  return null;
}

export function subscribeCurrentStudentProfile(
  onData: (profile: StudentProfileRecord | null) => void
): Unsubscribe {
  onData(getCurrentStudentProfileRecord());
  return subscribeLocalStore(() => {
    onData(getCurrentStudentProfileRecord());
  });
}

export async function signInWithGoogleMonitoring(): Promise<User> {
  await testFirestoreConnection();
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signOutFirebaseMonitoring(): Promise<void> {
  if (auth.currentUser) {
    await signOut(auth);
  }
}

export async function syncSignedInStudentProfile(
  user: User,
  options?: {
    displayName?: string;
    grade?: StudentGrade;
    groupName?: string;
  }
): Promise<void> {
  if (!user.emailVerified || !user.uid) return;
  await testFirestoreConnection();

  const uid = sanitizeId(user.uid);
  const studentRef = doc(db, 'students', uid);
  const privateRef = doc(db, 'students', uid, 'private', 'info');
  const displayName = clampStr(
    options?.displayName || user.displayName || user.email?.split('@')[0] || 'O‘quvchi',
    80,
    'O‘quvchi'
  );
  const grade: StudentGrade = options?.grade ?? '9-sinf';
  const groupName = clampStr(options?.groupName || '9-A', 40, '9-A');
  const email = clampStr(user.email || `${uid}@fizlab.local`, 160);

  try {
    const existingSnap = await getDoc(studentRef);
    const batch = writeBatch(db);

    if (!existingSnap.exists()) {
      batch.set(studentRef, {
        uid,
        displayName,
        grade,
        groupName,
        currentBranch: 'molekulyar' as PhysicsBranchId,
        currentModule: 'bosh_sahifa',
        lastActionLabel: 'Basic_Fizika platformasiga kirdi',
        testsCompleted: 0,
        averageScore: 0,
        experimentsDone: 0,
        exercisesSolved: 0,
        status: 'active' as StudentStatus,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const data = existingSnap.data();
      batch.update(studentRef, {
        displayName: options?.displayName ? displayName : (data.displayName ?? displayName),
        grade: options?.grade ?? data.grade ?? grade,
        groupName: options?.groupName ? groupName : (data.groupName ?? groupName),
        status: 'active',
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(privateRef, {
      uid,
      email,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `students/${uid}`);
  }
}

export async function updateStudentLiveNavigation(
  branchId: PhysicsBranchId,
  moduleType: BranchModuleId | 'bosh_sahifa',
  actionLabel: string
): Promise<void> {
  const identity = getActiveStudentIdentity();
  if (!identity) return;

  const cleanedAction = clampStr(actionLabel, 160, 'Faol mashg‘ulot');
  const store = readLocalStore();
  const now = Date.now();
  const idx = store.students.findIndex((s) => s.uid === identity.uid);
  if (idx === -1) {
    store.students.unshift({
      uid: identity.uid,
      displayName: identity.displayName,
      grade: '9-sinf',
      groupName: '9-A',
      currentBranch: branchId,
      currentModule: moduleType,
      lastActionLabel: cleanedAction,
      testsCompleted: 0,
      averageScore: 0,
      experimentsDone: 0,
      exercisesSolved: 0,
      status: 'active',
      createdAtMs: now,
      updatedAtMs: now,
    });
  } else {
    store.students[idx] = {
      ...store.students[idx],
      currentBranch: branchId,
      currentModule: moduleType,
      lastActionLabel: cleanedAction,
      status: 'active',
      updatedAtMs: now,
    };
  }
  writeLocalStore(store);

  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;

  const uid = sanitizeId(user.uid);
  const studentRef = doc(db, 'students', uid);
  try {
    const snap = await getDoc(studentRef);
    if (!snap.exists()) {
      await syncSignedInStudentProfile(user);
    }
    await updateDoc(studentRef, {
      currentBranch: branchId,
      currentModule: moduleType,
      lastActionLabel: cleanedAction,
      status: 'active',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `students/${uid}`);
  }
}

export async function recordStudentActivityEvent(params: {
  branchId: PhysicsBranchId;
  moduleType: BranchModuleId;
  actionTitle: string;
  scorePercent?: number;
  durationSec?: number;
  kind: 'test' | 'experiment' | 'exercise' | 'theory';
}): Promise<void> {
  const identity = getActiveStudentIdentity();
  if (!identity) return;

  const scorePercent =
    typeof params.scorePercent === 'number'
      ? clampNum(params.scorePercent, 0, 100)
      : -1;
  const cleanedTitle = clampStr(params.actionTitle, 160);
  const logId = sanitizeId(`log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);

  // Update local monitoring store immediately so local Teacher Panel sees it live
  const store = readLocalStore();
  const now = Date.now();
  let localIdx = store.students.findIndex((s) => s.uid === identity.uid);
  if (localIdx === -1) {
    store.students.unshift({
      uid: identity.uid,
      displayName: identity.displayName,
      grade: '9-sinf',
      groupName: '9-A',
      currentBranch: params.branchId,
      currentModule: params.moduleType,
      lastActionLabel: cleanedTitle,
      testsCompleted: 0,
      averageScore: 0,
      experimentsDone: 0,
      exercisesSolved: 0,
      status: 'active',
      createdAtMs: now,
      updatedAtMs: now,
    });
    localIdx = 0;
  }
  const localCurrent = store.students[localIdx];
  let localTests = localCurrent.testsCompleted;
  let localAvg = localCurrent.averageScore;
  let localExp = localCurrent.experimentsDone;
  let localEx = localCurrent.exercisesSolved;
  let localStatus: StudentStatus =
    localCurrent.status === 'needs_help' ? 'needs_help' : 'active';

  if (params.kind === 'test' && scorePercent >= 0) {
    localTests = clampNum(localTests + 1, 0, 5000);
    localAvg = calculateRunningAverage(localCurrent.testsCompleted, localCurrent.averageScore, scorePercent);
    localStatus = localAvg < 55 ? 'needs_help' : 'active';
  } else if (params.kind === 'experiment') {
    localExp = clampNum(localExp + 1, 0, 5000);
  } else if (params.kind === 'exercise') {
    localEx = clampNum(localEx + 1, 0, 5000);
  }

  store.students[localIdx] = {
    ...localCurrent,
    currentBranch: params.branchId,
    currentModule: params.moduleType,
    lastActionLabel: cleanedTitle,
    testsCompleted: localTests,
    averageScore: localAvg,
    experimentsDone: localExp,
    exercisesSolved: localEx,
    status: localStatus,
    updatedAtMs: now,
  };
  store.activityLogs.unshift({
    id: logId,
    studentId: identity.uid,
    studentName: localCurrent.displayName || identity.displayName,
    branchId: params.branchId,
    moduleType: params.moduleType,
    actionTitle: cleanedTitle,
    scorePercent,
    durationSec: clampNum(params.durationSec ?? 60, 0, 86400),
    createdAtMs: now,
  });
  store.activityLogs = store.activityLogs.slice(0, 200);
  writeLocalStore(store);

  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;

  const uid = sanitizeId(user.uid);
  const studentRef = doc(db, 'students', uid);
  const logRef = doc(db, 'activityLogs', logId);

  try {
    let snap = await getDoc(studentRef);
    if (!snap.exists()) {
      await syncSignedInStudentProfile(user);
      snap = await getDoc(studentRef);
    }

    const current = snap.data() ?? {};
    const prevTests = Number(current.testsCompleted ?? 0);
    const prevAvg = Number(current.averageScore ?? 0);
    const prevExp = Number(current.experimentsDone ?? 0);
    const prevEx = Number(current.exercisesSolved ?? 0);

    let nextTests = prevTests;
    let nextAvg = prevAvg;
    let nextExp = prevExp;
    let nextEx = prevEx;
    let nextStatus: StudentStatus =
      current.status === 'needs_help' ? 'needs_help' : 'active';

    if (params.kind === 'test' && scorePercent >= 0) {
      nextTests = clampNum(prevTests + 1, 0, 5000);
      nextAvg = calculateRunningAverage(prevTests, prevAvg, scorePercent);
      nextStatus = nextAvg < 55 ? 'needs_help' : 'active';
    } else if (params.kind === 'experiment') {
      nextExp = clampNum(prevExp + 1, 0, 5000);
    } else if (params.kind === 'exercise') {
      nextEx = clampNum(prevEx + 1, 0, 5000);
    }

    const displayName = clampStr(
      String(current.displayName || user.displayName || 'O‘quvchi'),
      80,
      'O‘quvchi'
    );

    const batch = writeBatch(db);
    batch.update(studentRef, {
      currentBranch: params.branchId,
      currentModule: params.moduleType,
      lastActionLabel: cleanedTitle,
      testsCompleted: nextTests,
      averageScore: nextAvg,
      experimentsDone: nextExp,
      exercisesSolved: nextEx,
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });

    batch.set(logRef, {
      studentId: uid,
      studentName: displayName,
      branchId: params.branchId,
      moduleType: params.moduleType,
      actionTitle: cleanedTitle,
      scorePercent,
      durationSec: clampNum(params.durationSec ?? 60, 0, 86400),
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `activityLogs/${logId}`);
  }
}

function mergeRecordsByKey<T>(
  primary: T[],
  secondary: T[],
  getKey: (item: T) => string,
  sortDesc: (a: T, b: T) => number
): T[] {
  const seen = new Set<string>();
  const merged: T[] = [];
  for (const item of primary) {
    const k = getKey(item);
    if (!seen.has(k)) {
      seen.add(k);
      merged.push(item);
    }
  }
  for (const item of secondary) {
    const k = getKey(item);
    if (!seen.has(k)) {
      seen.add(k);
      merged.push(item);
    }
  }
  return merged.sort(sortDesc);
}

export function subscribeAllStudents(
  onData: (students: StudentProfileRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!isTeacherAuthorizedForActions()) {
    return () => {};
  }

  let cloudItems: StudentProfileRecord[] = [];
  const emitMerged = () => {
    const localItems = readLocalStore().students;
    onData(
      mergeRecordsByKey(
        cloudItems,
        localItems,
        (s) => s.uid,
        (a, b) => b.updatedAtMs - a.updatedAtMs
      )
    );
  };

  emitMerged();
  const unsubLocal = subscribeLocalStore(emitMerged);

  if (!isCloudTeacherAuthorized()) {
    return unsubLocal;
  }

  const q = query(collection(db, 'students'), orderBy('updatedAt', 'desc'), limit(200));
  const unsubCloud = onSnapshot(
    q,
    (snapshot) => {
      cloudItems = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          uid: String(data.uid ?? d.id),
          displayName: String(data.displayName ?? 'O‘quvchi'),
          grade: (data.grade as StudentGrade) ?? '9-sinf',
          groupName: String(data.groupName ?? '9-A'),
          currentBranch: (data.currentBranch as PhysicsBranchId) ?? 'molekulyar',
          currentModule: (data.currentModule as BranchModuleId | 'bosh_sahifa') ?? 'bosh_sahifa',
          lastActionLabel: String(data.lastActionLabel ?? 'Faol'),
          testsCompleted: Number(data.testsCompleted ?? 0),
          averageScore: Number(data.averageScore ?? 0),
          experimentsDone: Number(data.experimentsDone ?? 0),
          exercisesSolved: Number(data.exercisesSolved ?? 0),
          status: (data.status as StudentStatus) ?? 'active',
          createdAtMs: toMillis(data.createdAt),
          updatedAtMs: toMillis(data.updatedAt),
        };
      });
      emitMerged();
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'students');
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );

  return () => {
    unsubLocal();
    unsubCloud();
  };
}

export function subscribeRecentActivityLogs(
  studentIdFilter: string | null,
  onData: (logs: ActivityLogRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const user = auth.currentUser;
  const isCloudTeacher = isCloudTeacherAuthorized();
  const isTeacher = isTeacherAuthorizedForActions();
  const activeIdentity = getActiveStudentIdentity();
  if (!isTeacher && !activeIdentity) return () => {};

  const targetStudentId =
    studentIdFilter ?? (isTeacher ? null : activeIdentity?.uid ?? null);

  let cloudItems: ActivityLogRecord[] = [];
  const emitMerged = () => {
    const localAll = readLocalStore().activityLogs;
    const localFiltered = targetStudentId
      ? localAll.filter((l) => l.studentId === targetStudentId)
      : localAll;
    onData(
      mergeRecordsByKey(
        cloudItems,
        localFiltered,
        (l) => l.id,
        (a, b) => b.createdAtMs - a.createdAtMs
      )
    );
  };

  emitMerged();
  const unsubLocal = subscribeLocalStore(emitMerged);

  if (!user || !user.emailVerified || (!isCloudTeacher && !targetStudentId)) {
    return unsubLocal;
  }

  const cloudStudentId = studentIdFilter ?? (isCloudTeacher ? null : sanitizeId(user.uid));
  const q = cloudStudentId
    ? query(
        collection(db, 'activityLogs'),
        where('studentId', '==', cloudStudentId),
        limit(120)
      )
    : query(collection(db, 'activityLogs'), orderBy('createdAt', 'desc'), limit(120));

  const unsubCloud = onSnapshot(
    q,
    (snapshot) => {
      cloudItems = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          studentId: String(data.studentId ?? ''),
          studentName: String(data.studentName ?? 'O‘quvchi'),
          branchId: (data.branchId as PhysicsBranchId) ?? 'molekulyar',
          moduleType: (data.moduleType as BranchModuleId) ?? 'nazariya',
          actionTitle: String(data.actionTitle ?? ''),
          scorePercent: Number(data.scorePercent ?? -1),
          durationSec: Number(data.durationSec ?? 0),
          createdAtMs: toMillis(data.createdAt),
        };
      });
      emitMerged();
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'activityLogs');
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );

  return () => {
    unsubLocal();
    unsubCloud();
  };
}

export function subscribeTeacherFeedbackForUser(
  studentIdFilter: string | null,
  onData: (items: TeacherFeedbackRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const user = auth.currentUser;
  const isCloudTeacher = isCloudTeacherAuthorized();
  const isTeacher = isTeacherAuthorizedForActions();
  const activeIdentity = getActiveStudentIdentity();
  if (!isTeacher && !activeIdentity) return () => {};

  const targetStudentId =
    studentIdFilter ?? (isTeacher ? null : activeIdentity?.uid ?? null);

  let cloudItems: TeacherFeedbackRecord[] = [];
  const emitMerged = () => {
    const localAll = readLocalStore().teacherFeedback;
    const localFiltered = targetStudentId
      ? localAll.filter((f) => f.studentId === targetStudentId)
      : localAll;
    onData(
      mergeRecordsByKey(
        cloudItems,
        localFiltered,
        (f) => f.id,
        (a, b) => b.createdAtMs - a.createdAtMs
      )
    );
  };

  emitMerged();
  const unsubLocal = subscribeLocalStore(emitMerged);

  if (!user || !user.emailVerified || (!isCloudTeacher && !targetStudentId)) {
    return unsubLocal;
  }

  const cloudStudentId = studentIdFilter ?? (isCloudTeacher ? null : sanitizeId(user.uid));
  const q = cloudStudentId
    ? query(
        collection(db, 'teacherFeedback'),
        where('studentId', '==', cloudStudentId),
        limit(80)
      )
    : query(collection(db, 'teacherFeedback'), orderBy('createdAt', 'desc'), limit(80));

  const unsubCloud = onSnapshot(
    q,
    (snapshot) => {
      cloudItems = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          studentId: String(data.studentId ?? ''),
          teacherId: String(data.teacherId ?? ''),
          teacherName: String(data.teacherName ?? 'O‘qituvchi'),
          branchId: (data.branchId as PhysicsBranchId | 'umumiy') ?? 'umumiy',
          message: String(data.message ?? ''),
          priority: (data.priority as FeedbackPriority) ?? 'info',
          acknowledged: Boolean(data.acknowledged),
          createdAtMs: toMillis(data.createdAt),
          updatedAtMs: toMillis(data.updatedAt),
        };
      });
      emitMerged();
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'teacherFeedback');
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );

  return () => {
    unsubLocal();
    unsubCloud();
  };
}

export function subscribeAssignments(
  teacherView: boolean,
  onData: (items: TeacherAssignmentRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const user = auth.currentUser;
  const isCloudTeacher = teacherView && isCloudTeacherAuthorized();
  const isLocalTeacher = teacherView && isTeacherAuthorizedForActions();
  const activeIdentity = getActiveStudentIdentity();
  if (!isLocalTeacher && !activeIdentity) return () => {};

  let cloudItems: TeacherAssignmentRecord[] = [];
  const emitMerged = () => {
    const localAll = readLocalStore().assignments;
    const localFiltered = isLocalTeacher
      ? localAll
      : localAll.filter((a) => a.status === 'active');
    onData(
      mergeRecordsByKey(
        cloudItems,
        localFiltered,
        (a) => a.id,
        (a, b) => b.createdAtMs - a.createdAtMs
      )
    );
  };

  emitMerged();
  const unsubLocal = subscribeLocalStore(emitMerged);

  if (!user || !user.emailVerified || (teacherView && !isCloudTeacher)) {
    return unsubLocal;
  }

  const q = isCloudTeacher
    ? query(collection(db, 'assignments'), orderBy('createdAt', 'desc'), limit(60))
    : query(
        collection(db, 'assignments'),
        where('status', '==', 'active'),
        limit(40)
      );

  const unsubCloud = onSnapshot(
    q,
    (snapshot) => {
      cloudItems = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          teacherId: String(data.teacherId ?? ''),
          title: String(data.title ?? ''),
          description: String(data.description ?? ''),
          branchId: (data.branchId as PhysicsBranchId) ?? 'molekulyar',
          moduleType: (data.moduleType as BranchModuleId) ?? 'tajriba',
          targetGrade: (data.targetGrade as StudentGrade | 'Barchasi') ?? 'Barchasi',
          status: (data.status as 'active' | 'archived') ?? 'active',
          createdAtMs: toMillis(data.createdAt),
          updatedAtMs: toMillis(data.updatedAt),
        };
      });
      emitMerged();
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'assignments');
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );

  return () => {
    unsubLocal();
    unsubCloud();
  };
}

export async function teacherCreateStudentProfile(params: {
  displayName: string;
  firstName?: string;
  lastName?: string;
  grade: StudentGrade;
  groupName: string;
  parentFullName?: string;
  phoneNumber?: string;
  status?: StudentStatus;
}): Promise<void> {
  if (!isTeacherAuthorizedForActions()) {
    throw new Error('O‘qituvchi paneliga kirish ruxsati talab qilinadi.');
  }
  const displayName = clampStr(params.displayName, 80, 'Yangi o‘quvchi');
  const groupName = clampStr(normalizeGroupName(params.groupName) || '9-A', 40, '9-A');
  const studentId = buildLocalStudentUid(displayName, params.grade, groupName);
  const status = params.status ?? 'idle';
  const now = Date.now();
  const firstName = params.firstName ? clampStr(params.firstName, 40) : undefined;
  const lastName = params.lastName ? clampStr(params.lastName, 40) : undefined;
  const parentFullName = params.parentFullName ? clampStr(params.parentFullName, 80) : undefined;
  const phoneNumber = params.phoneNumber ? clampStr(params.phoneNumber, 32) : undefined;

  const store = readLocalStore();
  const existingIdx = store.students.findIndex((s) => s.uid === studentId);
  const nextRecord: StudentProfileRecord = {
    uid: studentId,
    displayName,
    ...(firstName ? { firstName } : {}),
    ...(lastName ? { lastName } : {}),
    grade: params.grade,
    groupName,
    ...(parentFullName ? { parentFullName } : {}),
    ...(phoneNumber ? { phoneNumber } : {}),
    currentBranch: 'molekulyar',
    currentModule: 'bosh_sahifa',
    lastActionLabel: 'O‘qituvchi tomonidan sinf ro‘yxatiga qo‘shildi',
    testsCompleted: existingIdx !== -1 ? store.students[existingIdx].testsCompleted : 0,
    averageScore: existingIdx !== -1 ? store.students[existingIdx].averageScore : 0,
    experimentsDone: existingIdx !== -1 ? store.students[existingIdx].experimentsDone : 0,
    exercisesSolved: existingIdx !== -1 ? store.students[existingIdx].exercisesSolved : 0,
    status,
    createdAtMs: existingIdx !== -1 ? store.students[existingIdx].createdAtMs : now,
    updatedAtMs: now,
  };
  if (existingIdx !== -1) {
    store.students[existingIdx] = nextRecord;
  } else {
    store.students.unshift(nextRecord);
  }
  writeLocalStore(store);

  if (!isCloudTeacherAuthorized()) return;

  const studentRef = doc(db, 'students', studentId);
  try {
    await setDoc(studentRef, {
      uid: studentId,
      displayName,
      grade: params.grade,
      groupName,
      currentBranch: 'molekulyar' as PhysicsBranchId,
      currentModule: 'bosh_sahifa',
      lastActionLabel: 'O‘qituvchi tomonidan sinf ro‘yxatiga qo‘shildi',
      testsCompleted: 0,
      averageScore: 0,
      experimentsDone: 0,
      exercisesSolved: 0,
      status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `students/${studentId}`);
  }
}

export async function teacherUpdateStudentStatus(
  studentId: string,
  updates: { status?: StudentStatus; grade?: StudentGrade; groupName?: string }
): Promise<void> {
  if (!isTeacherAuthorizedForActions()) {
    throw new Error('O‘qituvchi ruxsati talab qilinadi.');
  }
  const safeId = sanitizeId(studentId);
  const normalizedGroup = updates.groupName
    ? clampStr(normalizeGroupName(updates.groupName), 40, '9-A')
    : undefined;
  const store = readLocalStore();
  const idx = store.students.findIndex((s) => s.uid === safeId);
  if (idx !== -1) {
    store.students[idx] = {
      ...store.students[idx],
      ...(updates.status ? { status: updates.status } : {}),
      ...(updates.grade ? { grade: updates.grade } : {}),
      ...(normalizedGroup ? { groupName: normalizedGroup } : {}),
      updatedAtMs: Date.now(),
    };
    writeLocalStore(store);
  }

  if (!isCloudTeacherAuthorized()) return;

  const studentRef = doc(db, 'students', safeId);
  try {
    const payload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (updates.status) payload.status = updates.status;
    if (updates.grade) payload.grade = updates.grade;
    if (normalizedGroup) payload.groupName = normalizedGroup;
    await updateDoc(studentRef, payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `students/${safeId}`);
  }
}

export async function teacherRemoveStudent(studentId: string): Promise<void> {
  if (!isTeacherAuthorizedForActions()) {
    throw new Error('O‘qituvchi ruxsati talab qilinadi.');
  }
  const safeId = sanitizeId(studentId);
  const store = readLocalStore();
  store.students = store.students.filter((s) => s.uid !== safeId);
  store.activityLogs = store.activityLogs.filter((l) => l.studentId !== safeId);
  store.teacherFeedback = store.teacherFeedback.filter((f) => f.studentId !== safeId);
  writeLocalStore(store);

  if (!isCloudTeacherAuthorized()) return;

  try {
    await deleteDoc(doc(db, 'students', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `students/${safeId}`);
  }
}

export async function sendTeacherFeedbackNote(params: {
  studentId: string;
  branchId: PhysicsBranchId | 'umumiy';
  message: string;
  priority: FeedbackPriority;
}): Promise<void> {
  if (!isTeacherAuthorizedForActions()) {
    throw new Error('Izoh yuborish uchun o‘qituvchi ruxsati talab qilinadi.');
  }
  const feedbackId = sanitizeId(`fb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const user = auth.currentUser;
  const teacherId = sanitizeId(user?.uid ?? 'teacher_local');
  const teacherName = clampStr(user?.displayName || 'O‘qituvchi', 80, 'O‘qituvchi');
  const studentId = sanitizeId(params.studentId);
  const message = clampStr(params.message, 500);
  const now = Date.now();

  const store = readLocalStore();
  store.teacherFeedback.unshift({
    id: feedbackId,
    studentId,
    teacherId,
    teacherName,
    branchId: params.branchId,
    message,
    priority: params.priority,
    acknowledged: false,
    createdAtMs: now,
    updatedAtMs: now,
  });
  writeLocalStore(store);

  if (!isCloudTeacherAuthorized() || !user) return;

  const fbRef = doc(db, 'teacherFeedback', feedbackId);
  try {
    await setDoc(fbRef, {
      studentId,
      teacherId: sanitizeId(user.uid),
      teacherName,
      branchId: params.branchId,
      message,
      priority: params.priority,
      acknowledged: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `teacherFeedback/${feedbackId}`);
  }
}

export async function acknowledgeStudentFeedback(feedbackId: string): Promise<void> {
  const safeId = sanitizeId(feedbackId);
  const store = readLocalStore();
  const idx = store.teacherFeedback.findIndex((f) => f.id === safeId);
  if (idx !== -1) {
    store.teacherFeedback[idx] = {
      ...store.teacherFeedback[idx],
      acknowledged: true,
      updatedAtMs: Date.now(),
    };
    writeLocalStore(store);
  }

  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  try {
    await updateDoc(doc(db, 'teacherFeedback', safeId), {
      acknowledged: true,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `teacherFeedback/${safeId}`);
  }
}

export async function teacherCreateAssignment(params: {
  title: string;
  description: string;
  branchId: PhysicsBranchId;
  moduleType: BranchModuleId;
  targetGrade: StudentGrade | 'Barchasi';
}): Promise<void> {
  if (!isTeacherAuthorizedForActions()) {
    throw new Error('Vazifa yaratish uchun o‘qituvchi ruxsati talab qilinadi.');
  }
  const assignmentId = sanitizeId(`asgn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const user = auth.currentUser;
  const teacherId = sanitizeId(user?.uid ?? 'teacher_local');
  const title = clampStr(params.title, 140);
  const description = clampStr(params.description, 500, '');
  const now = Date.now();

  const store = readLocalStore();
  store.assignments.unshift({
    id: assignmentId,
    teacherId,
    title,
    description,
    branchId: params.branchId,
    moduleType: params.moduleType,
    targetGrade: params.targetGrade,
    status: 'active',
    createdAtMs: now,
    updatedAtMs: now,
  });
  writeLocalStore(store);

  if (!isCloudTeacherAuthorized() || !user) return;

  const ref = doc(db, 'assignments', assignmentId);
  try {
    await setDoc(ref, {
      teacherId: sanitizeId(user.uid),
      title,
      description,
      branchId: params.branchId,
      moduleType: params.moduleType,
      targetGrade: params.targetGrade,
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `assignments/${assignmentId}`);
  }
}

export async function teacherToggleAssignmentStatus(
  assignmentId: string,
  nextStatus: 'active' | 'archived'
): Promise<void> {
  if (!isTeacherAuthorizedForActions()) return;
  const safeId = sanitizeId(assignmentId);
  const store = readLocalStore();
  const idx = store.assignments.findIndex((a) => a.id === safeId);
  if (idx !== -1) {
    store.assignments[idx] = {
      ...store.assignments[idx],
      status: nextStatus,
      updatedAtMs: Date.now(),
    };
    writeLocalStore(store);
  }

  if (!isCloudTeacherAuthorized()) return;
  try {
    await updateDoc(doc(db, 'assignments', safeId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `assignments/${safeId}`);
  }
}

export async function teacherDeleteAssignment(assignmentId: string): Promise<void> {
  if (!isTeacherAuthorizedForActions()) return;
  const safeId = sanitizeId(assignmentId);
  const store = readLocalStore();
  store.assignments = store.assignments.filter((a) => a.id !== safeId);
  writeLocalStore(store);

  if (!isCloudTeacherAuthorized()) return;
  try {
    await deleteDoc(doc(db, 'assignments', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `assignments/${safeId}`);
  }
}
