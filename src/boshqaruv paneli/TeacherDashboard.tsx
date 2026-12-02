import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Activity,
  Archive,
  ArrowLeft,
  Award,
  BookOpen,
  ClipboardList,
  Clock,
  FlaskConical,
  GraduationCap,
  Layers,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { adjustableGlassStyles } from '@/components/ui/adjustable-glass-dashboard';
import { labWorkspaceOverrides } from '../components/LaboratoriesView';
import LiquidGlassSelect from '../components/LiquidGlassSelect';
import ThemeToggle from '../components/ThemeToggle';
import {
  PHYSICS_BRANCHES,
  type BranchModuleId,
  type PhysicsBranchId,
} from '../data/physicsBranchesData';
import type { FizLabTheme } from '../types/fizlab';
import StudentDetailDrawer from './StudentDetailDrawer';
import {
  subscribeAllStudents,
  subscribeAssignments,
  subscribeRecentActivityLogs,
  teacherCreateAssignment,
  teacherCreateStudentProfile,
  teacherDeleteAssignment,
  teacherToggleAssignmentStatus,
  unlockTeacherPanelSession,
} from './teacherService';
import {
  buildGradeDirectory,
  computeClassMonitoringSummary,
  filterAndSortStudents,
  formatRelativeUzbekTime,
  getMasteryBand,
  normalizeGroupName,
  STUDENT_GRADES,
  type ActivityLogRecord,
  type StudentGrade,
  type StudentProfileRecord,
  type StudentSortKey,
  type StudentStatus,
  type TeacherAssignmentRecord,
} from './teacherStatsUtils';

interface TeacherDashboardProps {
  theme: FizLabTheme;
  onToggleTheme?: () => void;
  onSwitchToStudentWorkspace: () => void;
  onLogout?: () => void;
  onGoHome?: () => void;
}

type DashboardTab = 'roster' | 'activity' | 'assignments';

const BRANCH_NAMES: Record<PhysicsBranchId, string> = Object.fromEntries(
  PHYSICS_BRANCHES.map((b) => [b.id, b.title])
) as Record<PhysicsBranchId, string>;

const MODULE_LABELS: Record<BranchModuleId | 'bosh_sahifa', string> = {
  nazariya: 'Nazariya',
  amaliy: 'Amaliy mashg‘ulot',
  tajriba: 'Tajriba',
  testlar: 'Testlar',
  bosh_sahifa: 'Bosh sahifa',
};

const STATUS_LABELS: Record<StudentStatus, string> = {
  active: 'Faol',
  idle: 'Kutmoqda',
  needs_help: 'Yordam kerak',
};

export default function TeacherDashboard({
  theme,
  onToggleTheme,
  onSwitchToStudentWorkspace,
  onLogout,
  onGoHome,
}: TeacherDashboardProps) {
  const [students, setStudents] = useState<StudentProfileRecord[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogRecord[]>([]);
  const [assignments, setAssignments] = useState<TeacherAssignmentRecord[]>([]);
  const [dataError, setDataError] = useState<string | null>(null);

  const [selectedGrade, setSelectedGrade] = useState<StudentGrade | 'Barchasi'>('Barchasi');
  const [selectedGroup, setSelectedGroup] = useState<string>('Barchasi');
  const [activeTab, setActiveTab] = useState<DashboardTab>('roster');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StudentStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<StudentSortKey>('recent');

  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  // Add Student Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newFirstName, setNewFirstName] = useState('');
  const [newLastName, setNewLastName] = useState('');
  const [newGrade, setNewGrade] = useState<StudentGrade>('9-sinf');
  const [newGroup, setNewGroup] = useState('9-A');
  const [newParentName, setNewParentName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [addingStudent, setAddingStudent] = useState(false);
  const [addStudentError, setAddStudentError] = useState<string | null>(null);

  // Assignment Form
  const [asgnTitle, setAsgnTitle] = useState('');
  const [asgnDesc, setAsgnDesc] = useState('');
  const [asgnBranch, setAsgnBranch] = useState<PhysicsBranchId>('molekulyar');
  const [asgnModule, setAsgnModule] = useState<BranchModuleId>('tajriba');
  const [asgnGrade, setAsgnGrade] = useState<StudentGrade | 'Barchasi'>('Barchasi');
  const [creatingAsgn, setCreatingAsgn] = useState(false);

  useEffect(() => {
    unlockTeacherPanelSession();
    const unsubStudents = subscribeAllStudents(
      (list) => setStudents(list),
      (err) => setDataError(err.message)
    );
    const unsubLogs = subscribeRecentActivityLogs(
      null,
      (list) => setActivityLogs(list),
      (err) => setDataError(err.message)
    );
    const unsubAsgns = subscribeAssignments(
      true,
      (list) => setAssignments(list),
      (err) => setDataError(err.message)
    );
    return () => {
      unsubStudents();
      unsubLogs();
      unsubAsgns();
    };
  }, []);

  const gradeDirectory = useMemo(() => buildGradeDirectory(students), [students]);

  const activeGradeEntry = useMemo(
    () =>
      selectedGrade === 'Barchasi'
        ? null
        : gradeDirectory.find((entry) => entry.grade === selectedGrade) ?? null,
    [gradeDirectory, selectedGrade]
  );

  // Keep selectedGroup valid when grade changes
  useEffect(() => {
    if (selectedGrade === 'Barchasi') {
      setSelectedGroup('Barchasi');
      return;
    }
    if (
      selectedGroup !== 'Barchasi' &&
      !activeGradeEntry?.groups.some(
        (g) => g.groupName.toLowerCase() === selectedGroup.toLowerCase()
      )
    ) {
      setSelectedGroup('Barchasi');
    }
  }, [selectedGrade, selectedGroup, activeGradeEntry]);

  const scopedStudents = useMemo(
    () =>
      filterAndSortStudents(
        students,
        searchQuery,
        selectedGrade,
        statusFilter,
        sortBy,
        selectedGroup
      ),
    [students, searchQuery, selectedGrade, statusFilter, sortBy, selectedGroup]
  );

  // Scoped metrics for KPI bar (respects selectedGrade + selectedGroup)
  const kpiStudents = useMemo(() => {
    return students.filter((s) => {
      if (selectedGrade !== 'Barchasi' && s.grade !== selectedGrade) return false;
      if (
        selectedGroup !== 'Barchasi' &&
        normalizeGroupName(s.groupName).toLowerCase() !==
          normalizeGroupName(selectedGroup).toLowerCase()
      ) {
        return false;
      }
      return true;
    });
  }, [students, selectedGrade, selectedGroup]);

  const scopedStudentIds = useMemo(
    () => new Set(kpiStudents.map((s) => s.uid)),
    [kpiStudents]
  );

  const scopedLogs = useMemo(() => {
    if (selectedGrade === 'Barchasi' && selectedGroup === 'Barchasi') {
      return activityLogs;
    }
    return activityLogs.filter((l) => scopedStudentIds.has(l.studentId));
  }, [activityLogs, selectedGrade, selectedGroup, scopedStudentIds]);

  const summary = useMemo(
    () => computeClassMonitoringSummary(kpiStudents, scopedLogs),
    [kpiStudents, scopedLogs]
  );

  const distinctGroupsInScope = useMemo(() => {
    const keys = new Set<string>();
    for (const s of kpiStudents) {
      keys.add(`${s.grade}::${(normalizeGroupName(s.groupName) || 'Guruhsiz').toLowerCase()}`);
    }
    return keys.size;
  }, [kpiStudents]);

  // Group filtered roster into ordered Group buckets when viewing all groups
  const groupedRoster = useMemo(() => {
    const map = new Map<
      string,
      { key: string; grade: StudentGrade; groupName: string; items: StudentProfileRecord[] }
    >();
    for (const s of scopedStudents) {
      const groupLabel = normalizeGroupName(s.groupName) || 'Guruhsiz';
      const bucketKey = `${s.grade}::${groupLabel.toLowerCase()}`;
      const existing = map.get(bucketKey);
      if (existing) {
        existing.items.push(s);
      } else {
        map.set(bucketKey, {
          key: bucketKey,
          grade: s.grade,
          groupName: groupLabel,
          items: [s],
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => {
      const gradeOrder = STUDENT_GRADES.indexOf(a.grade) - STUDENT_GRADES.indexOf(b.grade);
      if (gradeOrder !== 0) return gradeOrder;
      return a.groupName.localeCompare(b.groupName, 'uz', { numeric: true });
    });
  }, [scopedStudents]);

  const scopedAssignments = useMemo(() => {
    if (selectedGrade === 'Barchasi') return assignments;
    return assignments.filter(
      (a) => a.targetGrade === 'Barchasi' || a.targetGrade === selectedGrade
    );
  }, [assignments, selectedGrade]);

  const selectedStudent = useMemo(
    () => students.find((s) => s.uid === selectedStudentId) ?? null,
    [students, selectedStudentId]
  );

  const openAddStudentModal = (presetGrade?: StudentGrade, presetGroup?: string) => {
    const fallbackGrade =
      presetGrade ?? (selectedGrade === 'Barchasi' ? '9-sinf' : selectedGrade);
    const defaultNum = fallbackGrade.replace('-sinf', '');
    setNewGrade(fallbackGrade);
    setNewGroup(
      presetGroup ??
        (selectedGroup !== 'Barchasi' ? selectedGroup : `${defaultNum}-A`)
    );
    setNewFirstName('');
    setNewLastName('');
    setNewParentName('');
    setNewPhone('');
    setAddStudentError(null);
    setShowAddModal(true);
  };

  const handleSelectGrade = (grade: StudentGrade | 'Barchasi') => {
    setSelectedGrade(grade);
    setSelectedGroup('Barchasi');
    if (grade !== 'Barchasi') {
      setAsgnGrade(grade);
    }
  };

  const handleSelectGradeAndGroup = (grade: StudentGrade, groupName: string) => {
    setSelectedGrade(grade);
    setSelectedGroup(groupName);
    setActiveTab('roster');
  };

  const handleAddStudentSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const first = newFirstName.trim();
    const last = newLastName.trim();
    const grp = normalizeGroupName(newGroup);
    if (first.length < 2 || last.length < 2) {
      setAddStudentError('Iltimos, o‘quvchining ism va familiyasini kiriting.');
      return;
    }
    if (!grp) {
      setAddStudentError('Iltimos, guruh nomini kiriting (masalan: 8-A).');
      return;
    }
    setAddingStudent(true);
    setAddStudentError(null);
    try {
      const fullName = `${first} ${last}`.trim();
      await teacherCreateStudentProfile({
        displayName: fullName,
        firstName: first,
        lastName: last,
        grade: newGrade,
        groupName: grp,
        parentFullName: newParentName.trim() || undefined,
        phoneNumber: newPhone.trim() || undefined,
        status: 'active',
      });
      setSelectedGrade(newGrade);
      setSelectedGroup(grp);
      setShowAddModal(false);
    } catch (err) {
      setAddStudentError(
        err instanceof Error ? err.message : 'O‘quvchini qo‘shishda xatolik yuz berdi.'
      );
    } finally {
      setAddingStudent(false);
    }
  };

  const handleCreateAssignment = async (e: FormEvent) => {
    e.preventDefault();
    if (!asgnTitle.trim()) return;
    setCreatingAsgn(true);
    try {
      await teacherCreateAssignment({
        title: asgnTitle.trim(),
        description: asgnDesc.trim(),
        branchId: asgnBranch,
        moduleType: asgnModule,
        targetGrade: asgnGrade,
      });
      setAsgnTitle('');
      setAsgnDesc('');
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Vazifani saqlab bo‘lmadi.');
    } finally {
      setCreatingAsgn(false);
    }
  };

  return (
    <div
      data-theme={theme}
      className="gw-root fizlab-gw-lab relative h-full w-full flex flex-col gap-3 overflow-visible px-0 sm:px-3 md:px-5 pb-2 sm:pb-4"
    >
      <style>{adjustableGlassStyles}</style>
      <style>{labWorkspaceOverrides}</style>

      {/* Floating Glass Topbar */}
      <header className="gd-top w-full max-w-[1340px] mx-auto shrink-0">
        <div className="flex items-center gap-2.5 min-w-0 pl-1">
          <button
            type="button"
            onClick={onGoHome ?? onSwitchToStudentWorkspace}
            aria-label="Bosh sahifaga qaytish"
            className="bg-transparent border-0 p-0 cursor-pointer flex items-center shrink-0 transition-transform hover:scale-[1.03] active:scale-[0.97]"
          >
            <span className="flex items-center justify-center h-8 w-[120px] sm:w-[134px] rounded-full bg-white/95 border border-white/80 shadow-sm overflow-hidden px-1">
              <img
                src="/basic-fizika.webp"
                alt="Basic_Fizika"
                className="w-full h-full object-cover object-center select-none"
              />
            </span>
          </button>
          <span className="h-4 w-px bg-[var(--gd-line)] hidden sm:inline-block" />
          <div className="flex items-center gap-1.5 min-w-0">
            <ShieldCheck size={16} className="text-[#60A5FA] shrink-0" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-bold text-[var(--gd-ink)] truncate">
              O‘qituvchi boshqaruv paneli
            </span>
          </div>
        </div>

        <div className="hidden sm:block" />

        <div className="flex items-center justify-end gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onSwitchToStudentWorkspace}
            className="gd-secondary-pill !min-h-[38px] !px-3 text-xs whitespace-nowrap shrink-0"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span className="hidden sm:inline">O‘quvchi oynasi</span>
          </button>

          {onToggleTheme && <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />}

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              aria-label="Tizimdan chiqish"
              className="fizlab-logout-orb"
            >
              <LogOut size={15} />
            </button>
          )}
        </div>
      </header>

      {/* Main Frosted Stage Container */}
      <div className="gd-stage flex-1 min-h-0 flex flex-col overflow-hidden w-full max-w-[1340px] mx-auto">
        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-5 sm:px-7 sm:py-6 space-y-5">
          {/* Header & Grade Navigation Strip (7-sinfdan 11-sinfgacha) */}
          <section className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="fizlab-neo-heading text-xl sm:text-2xl text-white">
                  {selectedGrade === 'Barchasi'
                    ? 'Sinflar va guruhlar boshqaruvi (7–11-sinflar)'
                    : `${selectedGrade}${selectedGroup !== 'Barchasi' ? ` · ${selectedGroup} guruhi` : ' · Barcha guruhlar'}`}
                </h1>
                <p className="text-xs sm:text-[13px] text-[var(--gd-muted)] mt-0.5">
                  O‘quvchi panelidan ro‘yxatdan o‘tgan o‘quvchilar o‘z sinfi va guruhida avtomatik aks etadi.
                </p>
              </div>

              <button
                type="button"
                onClick={() => openAddStudentModal()}
                className="gd-primary-pill !min-h-[40px] !px-4 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <UserPlus size={15} aria-hidden="true" />
                <span>O‘quvchi qo‘shish</span>
              </button>
            </div>

            {/* Grade Segmented Tabs: Barchasi + 7-sinf..11-sinf */}
            <div
              role="tablist"
              aria-label="Sinflar bo‘yicha tanlash"
              className="flex items-center gap-2.5 overflow-x-auto py-1.5 px-0.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedGrade === 'Barchasi'}
                onClick={() => handleSelectGrade('Barchasi')}
                className={`fizlab-grade-btn text-xs font-bold whitespace-nowrap shrink-0 ${
                  selectedGrade === 'Barchasi' ? 'is-active' : ''
                }`}
              >
                <Layers size={14} aria-hidden="true" />
                <span>Barcha sinflar</span>
                <span className="font-mono-tabular opacity-90">({students.length})</span>
              </button>

              {gradeDirectory.map((entry) => {
                const isActive = selectedGrade === entry.grade;
                return (
                  <button
                    key={entry.grade}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectGrade(entry.grade)}
                    className={`fizlab-grade-btn text-xs font-bold whitespace-nowrap shrink-0 ${
                      isActive ? 'is-active' : ''
                    }`}
                  >
                    <GraduationCap size={14} aria-hidden="true" />
                    <span>{entry.grade}</span>
                    <span className="font-mono-tabular opacity-90">({entry.studentCount})</span>
                  </button>
                );
              })}
            </div>

            {/* Group Sub-Tabs when a specific grade is active */}
            {activeGradeEntry && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[11px] font-semibold text-[#BAE6FD] mr-1">
                  Guruhlar:
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedGroup('Barchasi')}
                  className={`fizlab-grade-btn !min-h-[34px] !px-3.5 !py-1.5 !rounded-xl text-xs font-bold whitespace-nowrap shrink-0 ${
                    selectedGroup === 'Barchasi' ? 'is-active' : ''
                  }`}
                >
                  Barcha guruhlar ({activeGradeEntry.studentCount})
                </button>
                {activeGradeEntry.groups.map((grp) => {
                  const isGrpActive =
                    selectedGroup.toLowerCase() === grp.groupName.toLowerCase();
                  return (
                    <button
                      key={grp.groupName}
                      type="button"
                      onClick={() => setSelectedGroup(grp.groupName)}
                      className={`fizlab-grade-btn !min-h-[34px] !px-3.5 !py-1.5 !rounded-xl text-xs font-bold whitespace-nowrap shrink-0 ${
                        isGrpActive ? 'is-active' : ''
                      }`}
                    >
                      {grp.groupName}{' '}
                      <span className="font-mono-tabular opacity-90">({grp.studentCount})</span>
                    </button>
                  );
                })}
                {activeGradeEntry.groups.length === 0 && (
                  <span className="text-xs text-[var(--gd-muted)]">
                    Hozircha guruhlar mavjud emas
                  </span>
                )}
              </div>
            )}
          </section>

          {dataError && (
            <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
              {dataError}
            </div>
          )}

          {/* 4-Column KPI Summary Row */}
          <section
            aria-label="Sinf ko‘rsatkichlari"
            className="grid grid-cols-2 lg:grid-cols-4 gap-3"
          >
            <div className="fizlab-neo-card !p-4 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#BAE6FD]">
                <span>Jami o‘quvchilar</span>
                <Users size={14} aria-hidden="true" />
              </div>
              <div className="font-mono-tabular text-2xl font-extrabold text-white">
                {summary.totalStudents}
              </div>
              <div className="text-[11px] text-[var(--gd-muted)] font-mono-tabular">
                {summary.activeCount} ta faol o‘quvchi
              </div>
            </div>

            <div className="fizlab-neo-card !p-4 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#BAE6FD]">
                <span>Guruhlar soni</span>
                <Layers size={14} aria-hidden="true" />
              </div>
              <div className="font-mono-tabular text-2xl font-extrabold text-white">
                {distinctGroupsInScope}
              </div>
              <div className="text-[11px] text-[var(--gd-muted)]">
                {selectedGrade === 'Barchasi' ? '7–11-sinflar bo‘yicha' : `${selectedGrade} kesimida`}
              </div>
            </div>

            <div className="fizlab-neo-card !p-4 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#BAE6FD]">
                <span>O‘rtacha o‘zlashtirish</span>
                <Award size={14} aria-hidden="true" />
              </div>
              <div className="font-mono-tabular text-2xl font-extrabold text-white">
                {summary.averageScore}%
              </div>
              <div className="text-[11px] text-[var(--gd-muted)] font-mono-tabular">
                {summary.totalTests} ta test bajarildi
              </div>
            </div>

            <div className="fizlab-neo-card !p-4 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#BAE6FD]">
                <span>Amaliyot va e’tibor</span>
                <FlaskConical size={14} aria-hidden="true" />
              </div>
              <div className="font-mono-tabular text-2xl font-extrabold text-white">
                {summary.totalExperiments + summary.totalExercises}
              </div>
              <div className="text-[11px] text-[var(--gd-muted)] font-mono-tabular">
                {summary.totalExperiments} tajriba · {summary.needsHelpCount} e’tibor talab
              </div>
            </div>
          </section>

          {/* 5-Grade Directory Cards (shown when viewing all classes) */}
          {selectedGrade === 'Barchasi' && (
            <section aria-label="Sinflar kesimi" className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white">
                  Sinflar va guruhlar tuzilmasi
                </h2>
                <span className="text-xs text-[var(--gd-muted)]">
                  Sinf yoki guruhni bosib oching
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {gradeDirectory.map((entry) => (
                  <div
                    key={entry.grade}
                    className="fizlab-neo-card !p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleSelectGrade(entry.grade)}
                          className="fizlab-grade-btn !min-h-[34px] !px-3 !py-1 !rounded-xl font-display text-sm font-extrabold"
                        >
                          {entry.grade}
                        </button>
                        <span className="font-mono-tabular text-xs font-bold text-[#BAE6FD]">
                          {entry.studentCount} nafar
                        </span>
                      </div>

                      <div className="text-[11px] text-[var(--gd-muted)] font-mono-tabular">
                        {entry.groups.length} guruh · O‘rtacha {entry.averageScore}%
                      </div>

                      {entry.groups.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {entry.groups.map((grp) => (
                            <button
                              key={grp.groupName}
                              type="button"
                              onClick={() =>
                                handleSelectGradeAndGroup(entry.grade, grp.groupName)
                              }
                              className="fizlab-grade-btn !min-h-[30px] !px-2.5 !py-1 !rounded-lg text-[11px] font-semibold whitespace-nowrap"
                            >
                              {grp.groupName} ({grp.studentCount})
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[11px] text-[var(--gd-muted)] pt-1">
                          Hozircha o‘quvchi ro‘yxatdan o‘tmagan
                        </p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-[var(--gd-line)] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleSelectGrade(entry.grade)}
                        className="text-[11px] font-semibold text-[#7DD3FC] hover:text-white cursor-pointer bg-transparent border-0 p-0"
                      >
                        Sinfni ochish →
                      </button>
                      <button
                        type="button"
                        onClick={() => openAddStudentModal(entry.grade)}
                        aria-label={`${entry.grade}ga o‘quvchi qo‘shish`}
                        className="text-[11px] font-semibold text-slate-300 hover:text-white cursor-pointer bg-transparent border-0 p-0 inline-flex items-center gap-1"
                      >
                        <Plus size={12} aria-hidden="true" />
                        <span>Qo‘shish</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Workspace View Tabs + Search & Filters */}
          <section className="fizlab-neo-card !p-4 sm:!p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--gd-line)]">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setActiveTab('roster')}
                  className={`fizlab-grade-btn !min-h-[36px] !px-3.5 !py-1.5 !rounded-xl text-xs font-bold whitespace-nowrap shrink-0 ${
                    activeTab === 'roster' ? 'is-active' : ''
                  }`}
                >
                  <Users size={14} aria-hidden="true" />
                  <span>O‘quvchilar ({scopedStudents.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('activity')}
                  className={`fizlab-grade-btn !min-h-[36px] !px-3.5 !py-1.5 !rounded-xl text-xs font-bold whitespace-nowrap shrink-0 ${
                    activeTab === 'activity' ? 'is-active' : ''
                  }`}
                >
                  <Activity size={14} aria-hidden="true" />
                  <span>Faollik ({scopedLogs.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('assignments')}
                  className={`fizlab-grade-btn !min-h-[36px] !px-3.5 !py-1.5 !rounded-xl text-xs font-bold whitespace-nowrap shrink-0 ${
                    activeTab === 'assignments' ? 'is-active' : ''
                  }`}
                >
                  <ClipboardList size={14} aria-hidden="true" />
                  <span>Vazifalar ({scopedAssignments.length})</span>
                </button>
              </div>

              {activeTab === 'roster' && (
                <div className="flex flex-wrap items-center gap-2 flex-1 justify-end min-w-[240px]">
                  <div className="relative flex-1 min-w-[200px] max-w-xs">
                    <Search
                      size={14}
                      aria-hidden="true"
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Ism, guruh, ota-ona yoki telefon..."
                      aria-label="O‘quvchilarni qidirish"
                      className="fizlab-lib-input !w-full !pl-9 !pr-3 !py-2 !text-left text-xs"
                    />
                  </div>

                  <LiquidGlassSelect<StudentStatus | 'all'>
                    value={statusFilter}
                    onChange={setStatusFilter}
                    ariaLabel="Holat bo‘yicha saralash"
                    className="min-w-[140px]"
                    options={[
                      { value: 'all', label: 'Barcha holatlar' },
                      { value: 'active', label: 'Faol' },
                      { value: 'idle', label: 'Kutmoqda' },
                      { value: 'needs_help', label: 'Yordam kerak' },
                    ]}
                  />

                  <LiquidGlassSelect<StudentSortKey>
                    value={sortBy}
                    onChange={setSortBy}
                    ariaLabel="Tartiblash"
                    className="min-w-[155px]"
                    options={[
                      { value: 'recent', label: 'So‘nggi faollik' },
                      { value: 'score_desc', label: 'Ball (yuqoridan)' },
                      { value: 'score_asc', label: 'Ball (pastdan)' },
                      { value: 'name_asc', label: 'Ism (A–Z)' },
                    ]}
                  />
                </div>
              )}
            </div>

            {/* Tab 1: Roster Organized by Grade & Group */}
            {activeTab === 'roster' && (
              <>
                {scopedStudents.length === 0 ? (
                  <div className="fizlab-neo-well !p-8 text-center space-y-3">
                    <p className="text-sm font-semibold text-white">
                      {selectedGrade === 'Barchasi'
                        ? 'Hozircha ro‘yxatdan o‘tgan o‘quvchilar mavjud emas'
                        : `${selectedGrade}${selectedGroup !== 'Barchasi' ? ` (${selectedGroup})` : ''} bo‘yicha o‘quvchilar topilmadi`}
                    </p>
                    <p className="text-xs text-[var(--gd-muted)] max-w-md mx-auto">
                      O‘quvchi kirish oynasida sinf va guruhini tanlab ro‘yxatdan o‘tishi bilan ushbu bo‘limda darhol ko‘rinadi. Siz ham qo‘lda qo‘shishingiz mumkin.
                    </p>
                    <div>
                      <button
                        type="button"
                        onClick={() => openAddStudentModal()}
                        className="gd-primary-pill !min-h-[38px] !px-4 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <UserPlus size={14} aria-hidden="true" />
                        <span>Birinchi o‘quvchini qo‘shish</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {groupedRoster.map((bucket) => {
                      const bucketSummary = computeClassMonitoringSummary(bucket.items, []);
                      return (
                        <div key={bucket.key} className="space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-display font-bold text-sm text-white">
                                {bucket.grade} · {bucket.groupName} guruhi
                              </span>
                              <span className="text-[var(--gd-muted)] font-mono-tabular">
                                · {bucket.items.length} nafar · O‘rtacha {bucketSummary.averageScore}%
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                openAddStudentModal(bucket.grade, bucket.groupName)
                              }
                              className="text-[11px] font-semibold text-[#7DD3FC] hover:text-white inline-flex items-center gap-1 cursor-pointer bg-transparent border-0 p-0"
                            >
                              <Plus size={12} aria-hidden="true" />
                              <span>Shu guruhga qo‘shish</span>
                            </button>
                          </div>

                          <div className="divide-y divide-[var(--gd-line)] rounded-2xl border border-[var(--gd-line)] bg-[#08163A]/45 overflow-hidden">
                            {bucket.items.map((student) => {
                              const mastery = getMasteryBand(student.averageScore);
                              return (
                                <button
                                  key={student.uid}
                                  type="button"
                                  onClick={() => setSelectedStudentId(student.uid)}
                                  className="w-full text-left px-4 py-3.5 hover:bg-[#0E2457]/60 transition-colors cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-3"
                                >
                                  <div className="flex items-start gap-3 min-w-0">
                                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#38BDF8] to-[#1D4ED8] text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
                                      {student.displayName.slice(0, 2).toUpperCase()}
                                    </div>
                                    <div className="min-w-0 space-y-0.5">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-bold text-sm text-white truncate">
                                          {student.displayName}
                                        </span>
                                        <span className="text-[11px] text-[var(--gd-muted)]">
                                          · {STATUS_LABELS[student.status]}
                                        </span>
                                        <span className="text-[11px] text-[#7DD3FC] font-mono-tabular">
                                          · {formatRelativeUzbekTime(student.updatedAtMs)}
                                        </span>
                                      </div>

                                      <div className="text-xs text-[var(--gd-muted)] truncate">
                                        {BRANCH_NAMES[student.currentBranch]} ·{' '}
                                        {MODULE_LABELS[student.currentModule]} ·{' '}
                                        {student.lastActionLabel}
                                      </div>

                                      {(student.parentFullName || student.phoneNumber) && (
                                        <div className="text-[11px] text-slate-300/85 truncate">
                                          {student.parentFullName
                                            ? `Ota-onasi: ${student.parentFullName}`
                                            : ''}
                                          {student.parentFullName && student.phoneNumber
                                            ? ' · '
                                            : ''}
                                          {student.phoneNumber ? (
                                            <span className="font-mono-tabular">
                                              {student.phoneNumber}
                                            </span>
                                          ) : null}
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-5 shrink-0 font-mono-tabular text-xs md:text-right pl-13 md:pl-0">
                                    <div>
                                      <div className="text-[10.5px] text-[var(--gd-muted)]">
                                        Ball
                                      </div>
                                      <div className="font-bold text-white">
                                        {student.averageScore}%{' '}
                                        <span className="font-sans font-normal text-[10.5px] text-[var(--gd-muted)]">
                                          ({mastery.label})
                                        </span>
                                      </div>
                                    </div>
                                    <div>
                                      <div className="text-[10.5px] text-[var(--gd-muted)]">
                                        Test
                                      </div>
                                      <div className="font-bold text-white">
                                        {student.testsCompleted}
                                      </div>
                                    </div>
                                    <div>
                                      <div className="text-[10.5px] text-[var(--gd-muted)]">
                                        Tajriba
                                      </div>
                                      <div className="font-bold text-white">
                                        {student.experimentsDone}
                                      </div>
                                    </div>
                                    <div>
                                      <div className="text-[10.5px] text-[var(--gd-muted)]">
                                        Masala
                                      </div>
                                      <div className="font-bold text-white">
                                        {student.exercisesSolved}
                                      </div>
                                    </div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {/* Tab 2: Activity Stream */}
            {activeTab === 'activity' && (
              <div className="space-y-2.5">
                {scopedLogs.length === 0 ? (
                  <div className="fizlab-neo-well !p-6 text-center text-xs text-[var(--gd-muted)]">
                    Tanlangan sinf/guruh bo‘yicha hali amaliy harakatlar qayd etilmagan.
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--gd-line)] rounded-2xl border border-[var(--gd-line)] bg-[#08163A]/45 overflow-hidden">
                    {scopedLogs.slice(0, 40).map((log) => (
                      <div
                        key={log.id}
                        className="px-4 py-3 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="font-bold text-white truncate">
                            {log.studentName} · {log.actionTitle}
                          </div>
                          <div className="text-[11px] text-[var(--gd-muted)] flex flex-wrap items-center gap-1.5">
                            <span>{BRANCH_NAMES[log.branchId]}</span>
                            <span>·</span>
                            <span>{MODULE_LABELS[log.moduleType]}</span>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1 font-mono-tabular">
                              <Clock size={11} aria-hidden="true" />
                              {formatRelativeUzbekTime(log.createdAtMs)}
                            </span>
                          </div>
                        </div>
                        {log.scorePercent >= 0 && (
                          <span className="font-mono-tabular font-bold text-sm text-[#7DD3FC] shrink-0">
                            {log.scorePercent}%
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Grade-Targeted Assignments */}
            {activeTab === 'assignments' && (
              <div className="space-y-4">
                <form
                  onSubmit={handleCreateAssignment}
                  className="fizlab-neo-well !p-4 space-y-3"
                >
                  <div className="text-xs font-bold text-white">
                    Sinf uchun yangi vazifa biriktirish
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <LiquidGlassSelect<StudentGrade | 'Barchasi'>
                      value={asgnGrade}
                      onChange={setAsgnGrade}
                      ariaLabel="Qaysi sinfga"
                      options={[
                        { value: 'Barchasi', label: 'Barcha sinflar' },
                        ...STUDENT_GRADES.map((g) => ({ value: g, label: g })),
                      ]}
                    />
                    <LiquidGlassSelect<PhysicsBranchId>
                      value={asgnBranch}
                      onChange={setAsgnBranch}
                      ariaLabel="Fizika bo‘limi"
                      options={PHYSICS_BRANCHES.map((b) => ({
                        value: b.id,
                        label: b.title,
                      }))}
                    />
                    <LiquidGlassSelect<BranchModuleId>
                      value={asgnModule}
                      onChange={setAsgnModule}
                      ariaLabel="Bo‘linma turi"
                      options={[
                        { value: 'nazariya', label: 'Nazariya' },
                        { value: 'amaliy', label: 'Amaliy mashg‘ulot' },
                        { value: 'tajriba', label: 'Tajriba' },
                        { value: 'testlar', label: 'Testlar' },
                      ]}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      maxLength={140}
                      value={asgnTitle}
                      onChange={(e) => setAsgnTitle(e.target.value)}
                      placeholder="Vazifa sarlavhasi (masalan: Molekulyar fizika testini yechish)"
                      className="fizlab-lib-input !w-full !text-left !px-3 text-xs"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        maxLength={500}
                        value={asgnDesc}
                        onChange={(e) => setAsgnDesc(e.target.value)}
                        placeholder="Qisqacha ko‘rsatma (ixtiyoriy)"
                        className="fizlab-lib-input !w-full !text-left !px-3 text-xs flex-1"
                      />
                      <button
                        type="submit"
                        disabled={creatingAsgn || !asgnTitle.trim()}
                        className="gd-primary-pill !min-h-[38px] !px-4 text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
                      >
                        Biriktirish
                      </button>
                    </div>
                  </div>
                </form>

                {scopedAssignments.length === 0 ? (
                  <div className="fizlab-neo-well !p-6 text-center text-xs text-[var(--gd-muted)]">
                    Tanlangan sinf uchun hali vazifalar yaratilmagan.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {scopedAssignments.map((asgn) => (
                      <div
                        key={asgn.id}
                        className="fizlab-neo-well !p-3.5 flex items-start justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="font-bold text-white truncate">
                            {asgn.title}
                          </div>
                          {asgn.description && (
                            <p className="text-[var(--gd-muted)] line-clamp-2">
                              {asgn.description}
                            </p>
                          )}
                          <div className="text-[11px] text-[#7DD3FC]">
                            {asgn.targetGrade} · {BRANCH_NAMES[asgn.branchId]} ·{' '}
                            {MODULE_LABELS[asgn.moduleType]} ·{' '}
                            {asgn.status === 'active' ? 'Faol' : 'Arxiv'}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              void teacherToggleAssignmentStatus(
                                asgn.id,
                                asgn.status === 'active' ? 'archived' : 'active'
                              )
                            }
                            title={asgn.status === 'active' ? 'Arxivlash' : 'Faollashtirish'}
                            className="p-1.5 rounded-lg border border-[var(--gd-line)] text-slate-300 hover:text-white cursor-pointer"
                          >
                            <Archive size={13} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void teacherDeleteAssignment(asgn.id)}
                            title="O‘chirish"
                            className="p-1.5 rounded-lg border border-rose-400/30 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                          >
                            <X size={13} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Add Student Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Yangi o‘quvchi qo‘shish"
        >
          <form
            onSubmit={handleAddStudentSubmit}
            className="fizlab-liquid-modal w-full max-w-md !p-5 sm:!p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen size={16} className="text-[#60A5FA]" aria-hidden="true" />
                <h2 className="fizlab-neo-heading text-base text-white">
                  Sinf va guruhga o‘quvchi qo‘shish
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Yopish"
                className="gd-icon-button !min-w-[34px] !min-h-[34px]"
              >
                <X size={15} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-200 mb-1">
                  Ism *
                </label>
                <input
                  type="text"
                  required
                  maxLength={40}
                  value={newFirstName}
                  onChange={(e) => setNewFirstName(e.target.value)}
                  placeholder="Masalan: Jasurbek"
                  className="fizlab-lib-input !w-full !text-left !px-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-200 mb-1">
                  Familiya *
                </label>
                <input
                  type="text"
                  required
                  maxLength={40}
                  value={newLastName}
                  onChange={(e) => setNewLastName(e.target.value)}
                  placeholder="Masalan: Toshmatov"
                  className="fizlab-lib-input !w-full !text-left !px-3 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-200 mb-1">
                  Sinfi *
                </label>
                <LiquidGlassSelect<StudentGrade>
                  value={newGrade}
                  onChange={(g) => {
                    setNewGrade(g);
                    setNewGroup(`${g.replace('-sinf', '')}-A`);
                  }}
                  ariaLabel="O‘quvchi sinfi"
                  className="w-full"
                  options={STUDENT_GRADES.map((g) => ({ value: g, label: g }))}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-200 mb-1">
                  Guruhi *
                </label>
                <input
                  type="text"
                  required
                  maxLength={40}
                  value={newGroup}
                  onChange={(e) => setNewGroup(e.target.value)}
                  placeholder="Masalan: 9-A"
                  className="fizlab-lib-input !w-full !text-left !px-3 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-200 mb-1">
                  Ota-onasining ism-familiyasi
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={newParentName}
                  onChange={(e) => setNewParentName(e.target.value)}
                  placeholder="Ixtiyoriy"
                  className="fizlab-lib-input !w-full !text-left !px-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-200 mb-1">
                  Telefon raqami
                </label>
                <input
                  type="tel"
                  maxLength={32}
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  className="fizlab-lib-input !w-full !text-left !px-3 text-xs"
                />
              </div>
            </div>

            {addStudentError && (
              <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                {addStudentError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="fizlab-quiz-secondary-btn !py-2 !px-4 text-xs"
              >
                Bekor
              </button>
              <button
                type="submit"
                disabled={addingStudent}
                className="gd-primary-pill !min-h-[38px] !px-5 text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {addingStudent ? 'Saqlanmoqda...' : 'Qo‘shish'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Selected Student Detail Drawer */}
      {selectedStudent && (
        <StudentDetailDrawer
          student={selectedStudent}
          onClose={() => setSelectedStudentId(null)}
        />
      )}
    </div>
  );
}
