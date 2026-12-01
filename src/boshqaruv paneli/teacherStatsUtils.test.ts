import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateRunningAverage,
  computeClassMonitoringSummary,
  filterAndSortStudents,
  formatRelativeUzbekTime,
  getMasteryBand,
  isValidTeacherPanelPassword,
  type ActivityLogRecord,
  type StudentProfileRecord,
} from './teacherStatsUtils.ts';

const SAMPLE_STUDENTS: StudentProfileRecord[] = [
  {
    uid: 'stu-1',
    displayName: 'Aziza Karimova',
    grade: '9-sinf',
    groupName: '9-A',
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

test('filterAndSortStudents filters by search, grade, and status and sorts reliably', () => {
  const byGrade = filterAndSortStudents(
    SAMPLE_STUDENTS,
    '',
    '9-sinf',
    'all',
    'recent'
  );
  assert.equal(byGrade.length, 1);
  assert.equal(byGrade[0]?.uid, 'stu-1');

  const sortedAsc = filterAndSortStudents(
    SAMPLE_STUDENTS,
    '',
    'Barchasi',
    'all',
    'score_asc'
  );
  assert.equal(sortedAsc[0]?.uid, 'stu-2');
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
