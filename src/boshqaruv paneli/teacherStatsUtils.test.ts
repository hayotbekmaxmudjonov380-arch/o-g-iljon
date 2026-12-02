import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildGradeDirectory,
  buildLocalStudentUid,
  calculateRunningAverage,
  computeClassMonitoringSummary,
  filterAndSortStudents,
  formatRelativeUzbekTime,
  getMasteryBand,
  isValidTeacherPanelPassword,
  normalizeGroupName,
  STUDENT_GRADES,
  validateStudentRegistration,
  type ActivityLogRecord,
  type StudentProfileRecord,
} from './teacherStatsUtils.ts';

const SAMPLE_STUDENTS: StudentProfileRecord[] = [
  {
    uid: 'stu-1',
    displayName: 'Aziza Karimova',
    grade: '9-sinf',
    groupName: '9-A',
    parentFullName: 'Dilnoza Karimova',
    phoneNumber: '+998901112233',
    currentBranch: 'molekulyar',
    currentModule: 'tajriba',
    lastActionLabel: '13-§ Molekula o‘lchamini baholash',
    testsCompleted: 4,
    averageScore: 90,
    experimentsDone: 3,
    exercisesSolved: 6,
    status: 'active',
    createdAtMs: 1000,
    updatedAtMs: 5000,
  },
  {
    uid: 'stu-2',
    displayName: 'Sardorbek Alimov',
    grade: '10-sinf',
    groupName: '10-B',
    parentFullName: 'Rustam Alimov',
    phoneNumber: '+998912223344',
    currentBranch: 'mexanika',
    currentModule: 'testlar',
    lastActionLabel: 'Kinematika testi',
    testsCompleted: 2,
    averageScore: 45,
    experimentsDone: 1,
    exercisesSolved: 2,
    status: 'needs_help',
    createdAtMs: 1000,
    updatedAtMs: 4000,
  },
];

const SAMPLE_LOGS: ActivityLogRecord[] = [
  {
    id: 'log-1',
    studentId: 'stu-1',
    studentName: 'Aziza Karimova',
    branchId: 'molekulyar',
    moduleType: 'tajriba',
    actionTitle: '13-§ Tajriba',
    scorePercent: -1,
    durationSec: 120,
    createdAtMs: 4500,
  },
  {
    id: 'log-2',
    studentId: 'stu-2',
    studentName: 'Sardorbek Alimov',
    branchId: 'mexanika',
    moduleType: 'testlar',
    actionTitle: 'Kinematika testi',
    scorePercent: 45,
    durationSec: 90,
    createdAtMs: 4000,
  },
];

test('computeClassMonitoringSummary accurately totals students, scores, and branch activity', () => {
  const summary = computeClassMonitoringSummary(SAMPLE_STUDENTS, SAMPLE_LOGS);
  assert.equal(summary.totalStudents, 2);
  assert.equal(summary.activeCount, 1);
  assert.equal(summary.needsHelpCount, 1);
  assert.equal(summary.averageScore, 68);
  assert.equal(summary.totalTests, 6);
  assert.equal(summary.totalExperiments, 4);
  assert.equal(summary.totalExercises, 8);
  assert.equal(summary.branchActivityCounts.molekulyar, 1);
  assert.equal(summary.branchActivityCounts.mexanika, 1);
});

test('filterAndSortStudents filters by search, grade, group, and status and sorts reliably', () => {
  const byGrade = filterAndSortStudents(
    SAMPLE_STUDENTS,
    '',
    '9-sinf',
    'all',
    'recent'
  );
  assert.equal(byGrade.length, 1);
  assert.equal(byGrade[0]?.uid, 'stu-1');

  const byGroupCaseInsensitive = filterAndSortStudents(
    SAMPLE_STUDENTS,
    '',
    '9-sinf',
    'all',
    'recent',
    '9-a'
  );
  assert.equal(byGroupCaseInsensitive.length, 1);
  assert.equal(byGroupCaseInsensitive[0]?.uid, 'stu-1');

  const byParentPhone = filterAndSortStudents(
    SAMPLE_STUDENTS,
    '+99891222',
    'Barchasi',
    'all',
    'recent'
  );
  assert.equal(byParentPhone.length, 1);
  assert.equal(byParentPhone[0]?.uid, 'stu-2');

  const sortedAsc = filterAndSortStudents(
    SAMPLE_STUDENTS,
    '',
    'Barchasi',
    'all',
    'score_asc'
  );
  assert.equal(sortedAsc[0]?.uid, 'stu-2');
});

test('buildGradeDirectory partitions grades 7-11 and normalizes groups accurately', () => {
  assert.equal(normalizeGroupName(' 9 a '), '9-A');
  assert.equal(normalizeGroupName('7-b'), '7-B');

  const extraStudents: StudentProfileRecord[] = [
    ...SAMPLE_STUDENTS,
    {
      ...SAMPLE_STUDENTS[0],
      uid: 'stu-3',
      displayName: 'Bobur Xasanov',
      grade: '9-sinf',
      groupName: '9 a',
      averageScore: 70,
    },
  ];
  const directory = buildGradeDirectory(extraStudents);
  assert.deepEqual(
    directory.map((d) => d.grade),
    [...STUDENT_GRADES]
  );
  const grade9 = directory.find((d) => d.grade === '9-sinf');
  assert.equal(grade9?.studentCount, 2);
  assert.equal(grade9?.groups.length, 1);
  assert.equal(grade9?.groups[0]?.groupName, '9-A');
  assert.equal(grade9?.groups[0]?.studentCount, 2);
  assert.equal(grade9?.groups[0]?.averageScore, 80);

  const uidA = buildLocalStudentUid('Jasurbek Toshmatov', '7-sinf', '7-a');
  const uidB = buildLocalStudentUid('Jasurbek Toshmatov', '7-sinf', '7-A');
  const uidOther = buildLocalStudentUid('Jasurbek Toshmatov', '8-sinf', '8-A');
  assert.equal(uidA, uidB);
  assert.notEqual(uidA, uidOther);
});

test('getMasteryBand and calculateRunningAverage evaluate mastery cleanly', () => {
  assert.equal(getMasteryBand(88).label, 'A’lo');
  assert.equal(getMasteryBand(42).tone, 'rose');
  assert.equal(calculateRunningAverage(2, 80, 100), 87);
  assert.equal(formatRelativeUzbekTime(100_000, 130_000), 'Hozirgina');
  assert.equal(formatRelativeUzbekTime(100_000, 400_000), '5 daq oldin');
});

test('isValidTeacherPanelPassword accepts 1234 and rejects other passwords', () => {
  assert.equal(isValidTeacherPanelPassword('1234'), true);
  assert.equal(isValidTeacherPanelPassword(' 1234 '), true);
  assert.equal(isValidTeacherPanelPassword('0000'), false);
  assert.equal(isValidTeacherPanelPassword(''), false);
  assert.equal(isValidTeacherPanelPassword('12345'), false);
});

test('validateStudentRegistration enforces all mandatory student and parent fields', () => {
  const missingFirst = validateStudentRegistration({
    firstName: '',
    lastName: 'Toshmatov',
    grade: '9-sinf',
    groupName: '9-A',
    parentFullName: 'Anvar Toshmatov',
    phoneNumber: '+998901234567',
  });
  assert.equal(missingFirst.valid, false);

  const missingGrade = validateStudentRegistration({
    firstName: 'Jasurbek',
    lastName: 'Toshmatov',
    grade: '',
    groupName: '9-A',
    parentFullName: 'Anvar Toshmatov',
    phoneNumber: '+998901234567',
  });
  assert.equal(missingGrade.valid, false);

  const badPhone = validateStudentRegistration({
    firstName: 'Jasurbek',
    lastName: 'Toshmatov',
    grade: '9-sinf',
    groupName: '9-A',
    parentFullName: 'Anvar Toshmatov',
    phoneNumber: '12345',
  });
  assert.equal(badPhone.valid, false);

  const valid = validateStudentRegistration({
    firstName: ' Jasurbek ',
    lastName: ' Toshmatov ',
    grade: '9-sinf',
    groupName: ' 9-A ',
    parentFullName: ' Anvar Toshmatov ',
    phoneNumber: '+998 90 123 45 67',
  });
  assert.equal(valid.valid, true);
  if (valid.valid) {
    assert.equal(valid.normalized.displayName, 'Jasurbek Toshmatov');
    assert.equal(valid.normalized.grade, '9-sinf');
    assert.equal(valid.normalized.groupName, '9-A');
    assert.equal(valid.normalized.parentFullName, 'Anvar Toshmatov');
  }
});
