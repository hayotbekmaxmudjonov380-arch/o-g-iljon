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
  isVerifiedTeacherEmail,
  OperationType,
  testFirestoreConnection,
} from './firebaseClient';
import {
  calculateRunningAverage,
  type ActivityLogRecord,
  type FeedbackPriority,
  type StudentGrade,
  type StudentProfileRecord,
  type StudentStatus,
  type TeacherAssignmentRecord,
  type TeacherFeedbackRecord,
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
        lastActionLabel: 'FizLab platformasiga kirdi',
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
      lastActionLabel: clampStr(actionLabel, 160, 'Faol mashg‘ulot'),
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
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;

  const uid = sanitizeId(user.uid);
  const studentRef = doc(db, 'students', uid);
  const logId = sanitizeId(`log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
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

    const scorePercent =
      typeof params.scorePercent === 'number'
        ? clampNum(params.scorePercent, 0, 100)
        : -1;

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
      lastActionLabel: clampStr(params.actionTitle, 160),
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
      actionTitle: clampStr(params.actionTitle, 160),
      scorePercent,
      durationSec: clampNum(params.durationSec ?? 60, 0, 86400),
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `activityLogs/${logId}`);
  }
}

export function subscribeAllStudents(
  onData: (students: StudentProfileRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const user = auth.currentUser;
  if (!user || !isVerifiedTeacherEmail(user.email, user.emailVerified)) {
    return () => {};
  }

  const q = query(collection(db, 'students'), orderBy('updatedAt', 'desc'), limit(200));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: StudentProfileRecord[] = snapshot.docs.map((d) => {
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
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'students');
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeRecentActivityLogs(
  studentIdFilter: string | null,
  onData: (logs: ActivityLogRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return () => {};

  const isTeacher = isVerifiedTeacherEmail(user.email, user.emailVerified);
  const targetStudentId = studentIdFilter ?? (isTeacher ? null : sanitizeId(user.uid));

  const q = targetStudentId
    ? query(
        collection(db, 'activityLogs'),
        where('studentId', '==', targetStudentId),
        limit(120)
      )
    : query(collection(db, 'activityLogs'), orderBy('createdAt', 'desc'), limit(120));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ActivityLogRecord[] = snapshot.docs
        .map((d) => {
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
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'activityLogs');
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeTeacherFeedbackForUser(
  studentIdFilter: string | null,
  onData: (items: TeacherFeedbackRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return () => {};

  const isTeacher = isVerifiedTeacherEmail(user.email, user.emailVerified);
  const targetStudentId = studentIdFilter ?? (isTeacher ? null : sanitizeId(user.uid));

  const q = targetStudentId
    ? query(
        collection(db, 'teacherFeedback'),
        where('studentId', '==', targetStudentId),
        limit(80)
      )
    : query(collection(db, 'teacherFeedback'), orderBy('createdAt', 'desc'), limit(80));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: TeacherFeedbackRecord[] = snapshot.docs
        .map((d) => {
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
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'teacherFeedback');
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeAssignments(
  teacherView: boolean,
  onData: (items: TeacherAssignmentRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return () => {};

  const isTeacher = teacherView && isVerifiedTeacherEmail(user.email, user.emailVerified);
  const q = isTeacher
    ? query(collection(db, 'assignments'), orderBy('createdAt', 'desc'), limit(60))
    : query(
        collection(db, 'assignments'),
        where('status', '==', 'active'),
        limit(40)
      );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: TeacherAssignmentRecord[] = snapshot.docs
        .map((d) => {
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
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'assignments');
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function teacherCreateStudentProfile(params: {
  displayName: string;
  grade: StudentGrade;
  groupName: string;
  status?: StudentStatus;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isVerifiedTeacherEmail(user.email, user.emailVerified)) {
    throw new Error('Faqat tasdiqlangan o‘qituvchi hisobi talaba qo‘sha oladi.');
  }
  const studentId = sanitizeId(`stu_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const studentRef = doc(db, 'students', studentId);

  try {
    await setDoc(studentRef, {
      uid: studentId,
      displayName: clampStr(params.displayName, 80, 'Yangi o‘quvchi'),
      grade: params.grade,
      groupName: clampStr(params.groupName, 40, '9-A'),
      currentBranch: 'mexanika' as PhysicsBranchId,
      currentModule: 'bosh_sahifa',
      lastActionLabel: 'O‘qituvchi tomonidan ro‘yxatga olindi',
      testsCompleted: 0,
      averageScore: 0,
      experimentsDone: 0,
      exercisesSolved: 0,
      status: params.status ?? 'idle',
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
  const user = auth.currentUser;
  if (!user || !isVerifiedTeacherEmail(user.email, user.emailVerified)) {
    throw new Error('O‘qituvchi ruxsati talab qilinadi.');
  }
  const safeId = sanitizeId(studentId);
  const studentRef = doc(db, 'students', safeId);

  try {
    const payload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (updates.status) payload.status = updates.status;
    if (updates.grade) payload.grade = updates.grade;
    if (updates.groupName) payload.groupName = clampStr(updates.groupName, 40, '9-A');
    await updateDoc(studentRef, payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `students/${safeId}`);
  }
}

export async function teacherRemoveStudent(studentId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isVerifiedTeacherEmail(user.email, user.emailVerified)) {
    throw new Error('O‘qituvchi ruxsati talab qilinadi.');
  }
  const safeId = sanitizeId(studentId);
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
  const user = auth.currentUser;
  if (!user || !isVerifiedTeacherEmail(user.email, user.emailVerified)) {
    throw new Error('Izoh yuborish uchun o‘qituvchi hisobi talab qilinadi.');
  }
  const feedbackId = sanitizeId(`fb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const fbRef = doc(db, 'teacherFeedback', feedbackId);

  try {
    await setDoc(fbRef, {
      studentId: sanitizeId(params.studentId),
      teacherId: sanitizeId(user.uid),
      teacherName: clampStr(user.displayName || 'O‘qituvchi', 80, 'O‘qituvchi'),
      branchId: params.branchId,
      message: clampStr(params.message, 500),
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
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  const safeId = sanitizeId(feedbackId);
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
  const user = auth.currentUser;
  if (!user || !isVerifiedTeacherEmail(user.email, user.emailVerified)) {
    throw new Error('Vazifa yaratish uchun o‘qituvchi hisobi talab qilinadi.');
  }
  const assignmentId = sanitizeId(`asgn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const ref = doc(db, 'assignments', assignmentId);

  try {
    await setDoc(ref, {
      teacherId: sanitizeId(user.uid),
      title: clampStr(params.title, 140),
      description: clampStr(params.description, 500, ''),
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
  const user = auth.currentUser;
  if (!user || !isVerifiedTeacherEmail(user.email, user.emailVerified)) return;
  const safeId = sanitizeId(assignmentId);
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
  const user = auth.currentUser;
  if (!user || !isVerifiedTeacherEmail(user.email, user.emailVerified)) return;
  const safeId = sanitizeId(assignmentId);
  try {
    await deleteDoc(doc(db, 'assignments', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `assignments/${safeId}`);
  }
}
