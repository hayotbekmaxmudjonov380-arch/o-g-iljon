import type { BranchModuleId, PhysicsBranchId } from '../data/physicsBranchesData';

export type StudentGrade = '7-sinf' | '8-sinf' | '9-sinf' | '10-sinf' | '11-sinf';
export type StudentStatus = 'active' | 'idle' | 'needs_help';
export type FeedbackPriority = 'info' | 'praise' | 'attention';

export interface StudentProfileRecord {
  uid: string;
  displayName: string;
  firstName?: string;
  lastName?: string;
  grade: StudentGrade;
  groupName: string;
  parentFullName?: string;
  phoneNumber?: string;
  currentBranch: PhysicsBranchId;
  currentModule: BranchModuleId | 'bosh_sahifa';
  lastActionLabel: string;
  testsCompleted: number;
  averageScore: number;
  experimentsDone: number;
  exercisesSolved: number;
  status: StudentStatus;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface StudentRegistrationInput {
  firstName: string;
  lastName: string;
  grade: StudentGrade | '';
  groupName: string;
  parentFullName: string;
  phoneNumber: string;
}

export interface ValidatedStudentRegistration {
  firstName: string;
  lastName: string;
  displayName: string;
  grade: StudentGrade;
  groupName: string;
  parentFullName: string;
  phoneNumber: string;
}

export interface ActivityLogRecord {
  id: string;
  studentId: string;
  studentName: string;
  branchId: PhysicsBranchId;
  moduleType: BranchModuleId;
  actionTitle: string;
  scorePercent: number;
  durationSec: number;
  createdAtMs: number;
}

export interface TeacherFeedbackRecord {
  id: string;
  studentId: string;
  teacherId: string;
  teacherName: string;
  branchId: PhysicsBranchId | 'umumiy';
  message: string;
  priority: FeedbackPriority;
  acknowledged: boolean;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface TeacherAssignmentRecord {
  id: string;
  teacherId: string;
  title: string;
  description: string;
  branchId: PhysicsBranchId;
  moduleType: BranchModuleId;
  targetGrade: StudentGrade | 'Barchasi';
  status: 'active' | 'archived';
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ClassMonitoringSummary {
  totalStudents: number;
  activeCount: number;
  needsHelpCount: number;
  averageScore: number;
  totalTests: number;
  totalExperiments: number;
  totalExercises: number;
  branchActivityCounts: Record<PhysicsBranchId, number>;
}

export const STUDENT_GRADES: readonly StudentGrade[] = [
  '7-sinf',
  '8-sinf',
  '9-sinf',
  '10-sinf',
  '11-sinf',
];

export interface GroupBucket {
  groupName: string;
  studentCount: number;
  activeCount: number;
  needsHelpCount: number;
  averageScore: number;
  students: StudentProfileRecord[];
}

export interface GradeDirectoryEntry {
  grade: StudentGrade;
  studentCount: number;
  activeCount: number;
  needsHelpCount: number;
  averageScore: number;
  groups: GroupBucket[];
}

export type StudentSortKey = 'recent' | 'score_desc' | 'score_asc' | 'name_asc';

export function normalizeGroupName(raw: string): string {
  const collapsed = raw.trim().replace(/\s+/g, ' ');
  if (!collapsed) return '';
  const match = collapsed.match(/^(\d{1,2})\s*[-–]?\s*([a-zA-Zа-яА-ЯўқғҳЎҚҒҲ]{1,3})$/);
  if (match) {
    return `${match[1]}-${match[2].toUpperCase()}`;
  }
  return collapsed;
}

export function buildLocalStudentUid(
  displayName: string,
  grade?: StudentGrade,
  groupName?: string
): string {
  const parts = [grade, groupName ? normalizeGroupName(groupName) : undefined, displayName]
    .filter((v): v is string => Boolean(v && v.trim()))
    .map((v) => v.trim().toLowerCase());
  const raw = `local_${parts.join('_')}`;
  const sanitized = raw.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 128);
  return sanitized || `local_student_${Date.now()}`;
}

export function computeClassMonitoringSummary(
  students: readonly StudentProfileRecord[],
  logs: readonly ActivityLogRecord[]
): ClassMonitoringSummary {
  const branchActivityCounts: Record<PhysicsBranchId, number> = {
    mexanika: 0,
    molekulyar: 0,
    elektr: 0,
    optika: 0,
    atom: 0,
    boshqa: 0,
  };

  for (const log of logs) {
    if (log.branchId in branchActivityCounts) {
      branchActivityCounts[log.branchId] += 1;
    }
  }

  const totalStudents = students.length;
  if (totalStudents === 0) {
    return {
      totalStudents: 0,
      activeCount: 0,
      needsHelpCount: 0,
      averageScore: 0,
      totalTests: 0,
      totalExperiments: 0,
      totalExercises: 0,
      branchActivityCounts,
    };
  }

  let activeCount = 0;
  let needsHelpCount = 0;
  let scoreSum = 0;
  let scoredStudentCount = 0;
  let totalTests = 0;
  let totalExperiments = 0;
  let totalExercises = 0;

  for (const s of students) {
    if (s.status === 'active') activeCount += 1;
    if (s.status === 'needs_help' || (s.testsCompleted > 0 && s.averageScore < 55)) {
      needsHelpCount += 1;
    }
    if (s.testsCompleted > 0 || s.averageScore > 0) {
      scoreSum += s.averageScore;
      scoredStudentCount += 1;
    }
    totalTests += s.testsCompleted;
    totalExperiments += s.experimentsDone;
    totalExercises += s.exercisesSolved;
  }

  return {
    totalStudents,
    activeCount,
    needsHelpCount,
    averageScore:
      scoredStudentCount > 0 ? Math.round(scoreSum / scoredStudentCount) : 0,
    totalTests,
    totalExperiments,
    totalExercises,
    branchActivityCounts,
  };
}

export function buildGradeDirectory(
  students: readonly StudentProfileRecord[]
): GradeDirectoryEntry[] {
  return STUDENT_GRADES.map((grade) => {
    const gradeStudents = students.filter((s) => s.grade === grade);
    const groupMap = new Map<string, { displayName: string; items: StudentProfileRecord[] }>();

    for (const student of gradeStudents) {
      const normalized = normalizeGroupName(student.groupName) || 'Guruhsiz';
      const key = normalized.toLowerCase();
      const existing = groupMap.get(key);
      if (existing) {
        existing.items.push(student);
      } else {
        groupMap.set(key, { displayName: normalized, items: [student] });
      }
    }

    const groups: GroupBucket[] = Array.from(groupMap.values())
      .sort((a, b) => a.displayName.localeCompare(b.displayName, 'uz', { numeric: true }))
      .map((entry) => {
        const sortedItems = [...entry.items].sort((a, b) => b.updatedAtMs - a.updatedAtMs);
        const summary = computeClassMonitoringSummary(sortedItems, []);
        return {
          groupName: entry.displayName,
          studentCount: sortedItems.length,
          activeCount: summary.activeCount,
          needsHelpCount: summary.needsHelpCount,
          averageScore: summary.averageScore,
          students: sortedItems,
        };
      });

    const gradeSummary = computeClassMonitoringSummary(gradeStudents, []);

    return {
      grade,
      studentCount: gradeStudents.length,
      activeCount: gradeSummary.activeCount,
      needsHelpCount: gradeSummary.needsHelpCount,
      averageScore: gradeSummary.averageScore,
      groups,
    };
  });
}

export function filterAndSortStudents(
  students: readonly StudentProfileRecord[],
  searchQuery: string,
  gradeFilter: StudentGrade | 'Barchasi',
  statusFilter: StudentStatus | 'all',
  sortBy: StudentSortKey,
  groupFilter: string = 'Barchasi'
): StudentProfileRecord[] {
  const q = searchQuery.trim().toLowerCase();
  const normalizedGroupFilter =
    groupFilter !== 'Barchasi' ? normalizeGroupName(groupFilter).toLowerCase() : null;

  const filtered = students.filter((s) => {
    if (gradeFilter !== 'Barchasi' && s.grade !== gradeFilter) return false;
    if (
      normalizedGroupFilter &&
      normalizeGroupName(s.groupName).toLowerCase() !== normalizedGroupFilter
    ) {
      return false;
    }
    if (statusFilter !== 'all' && s.status !== statusFilter) return false;
    if (!q) return true;
    return (
      s.displayName.toLowerCase().includes(q) ||
      (s.firstName?.toLowerCase().includes(q) ?? false) ||
      (s.lastName?.toLowerCase().includes(q) ?? false) ||
      s.groupName.toLowerCase().includes(q) ||
      (s.parentFullName?.toLowerCase().includes(q) ?? false) ||
      (s.phoneNumber?.toLowerCase().includes(q) ?? false) ||
      s.lastActionLabel.toLowerCase().includes(q)
    );
  });

  const copy = [...filtered];
  copy.sort((a, b) => {
    if (sortBy === 'score_desc') return b.averageScore - a.averageScore;
    if (sortBy === 'score_asc') return a.averageScore - b.averageScore;
    if (sortBy === 'name_asc') return a.displayName.localeCompare(b.displayName);
    return b.updatedAtMs - a.updatedAtMs;
  });
  return copy;
}

export function getMasteryBand(score: number): {
  label: string;
  tone: 'emerald' | 'sky' | 'amber' | 'rose';
} {
  if (score >= 85) return { label: 'A’lo', tone: 'emerald' };
  if (score >= 70) return { label: 'Yaxshi', tone: 'sky' };
  if (score >= 55) return { label: 'Qoniqarli', tone: 'amber' };
  return { label: 'Yordam kerak', tone: 'rose' };
}

export function calculateRunningAverage(
  prevCount: number,
  prevAverage: number,
  newScore: number
): number {
  const clampedNew = Math.max(0, Math.min(100, newScore));
  if (prevCount <= 0) return Math.round(clampedNew);
  return Math.round((prevAverage * prevCount + clampedNew) / (prevCount + 1));
}

export function formatRelativeUzbekTime(timestampMs: number, nowMs = Date.now()): string {
  if (!timestampMs) return 'Ma’lumot yo‘q';
  const diffSec = Math.max(0, Math.floor((nowMs - timestampMs) / 1000));
  if (diffSec < 60) return 'Hozirgina';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} daq oldin`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} soat oldin`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay} kun oldin`;
}

export const TEACHER_PANEL_PASSWORD = '1234';

export function isValidTeacherPanelPassword(password: string): boolean {
  return password.trim() === TEACHER_PANEL_PASSWORD;
}

const VALID_STUDENT_GRADES: ReadonlySet<string> = new Set<StudentGrade>([
  '7-sinf',
  '8-sinf',
  '9-sinf',
  '10-sinf',
  '11-sinf',
]);

export function validateStudentRegistration(
  input: StudentRegistrationInput
):
  | { valid: true; normalized: ValidatedStudentRegistration }
  | { valid: false; error: string } {
  const firstName = input.firstName.trim();
  const lastName = input.lastName.trim();
  const grade = input.grade.trim();
  const groupName = input.groupName.trim();
  const parentFullName = input.parentFullName.trim();
  const phoneNumber = input.phoneNumber.trim();

  if (firstName.length < 2) {
    return { valid: false, error: 'Iltimos, o‘quvchining ismini kiriting.' };
  }
  if (lastName.length < 2) {
    return { valid: false, error: 'Iltimos, o‘quvchining familiyasini kiriting.' };
  }
  if (!VALID_STUDENT_GRADES.has(grade)) {
    return { valid: false, error: 'Iltimos, o‘quvchining sinfini tanlang.' };
  }
  if (groupName.length < 1) {
    return { valid: false, error: 'Iltimos, guruh nomini kiriting.' };
  }
  if (parentFullName.length < 4) {
    return {
      valid: false,
      error: 'Iltimos, ota-onasining ism va familiyasini kiriting.',
    };
  }
  const phoneDigits = phoneNumber.replace(/\D/g, '');
  if (phoneDigits.length < 9 || phoneDigits.length > 15) {
    return {
      valid: false,
      error: 'Iltimos, to‘g‘ri telefon raqamini kiriting (kamida 9 ta raqam).',
    };
  }

  return {
    valid: true,
    normalized: {
      firstName: firstName.slice(0, 40),
      lastName: lastName.slice(0, 40),
      displayName: `${firstName} ${lastName}`.trim().slice(0, 80),
      grade: grade as StudentGrade,
      groupName: groupName.slice(0, 40),
      parentFullName: parentFullName.slice(0, 80),
      phoneNumber: phoneNumber.slice(0, 32),
    },
  };
}
