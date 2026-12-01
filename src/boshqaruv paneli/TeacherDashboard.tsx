import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Award,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  EyeOff,
  FlaskConical,
  Lock,
  LogIn,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  BRANCH_MODULES,
  PHYSICS_BRANCHES,
  type BranchModuleId,
  type PhysicsBranchId,
} from '../data/physicsBranchesData';
import type { FizLabTheme } from '../types/fizlab';
import { adjustableGlassStyles } from '@/components/ui/adjustable-glass-dashboard';
import { labWorkspaceOverrides } from '../components/LaboratoriesView';
import ThemeToggle from '../components/ThemeToggle';
import LiquidGlassSelect from '../components/LiquidGlassSelect';
import StudentDetailDrawer from './StudentDetailDrawer';
import {
  isTeacherPanelSessionUnlocked,
  lockTeacherPanelSession,
  subscribeAllStudents,
  subscribeAssignments,
  subscribeRecentActivityLogs,
  teacherCreateAssignment,
  teacherCreateStudentProfile,
  teacherDeleteAssignment,
  teacherToggleAssignmentStatus,
  unlockTeacherPanelWithPassword,
} from './teacherService';
import {
  computeClassMonitoringSummary,
  filterAndSortStudents,
  formatRelativeUzbekTime,
  getMasteryBand,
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

type TeacherTabId = 'students' | 'activity' | 'assignments';

const GRADE_OPTIONS: StudentGrade[] = [
  '7-sinf',
  '8-sinf',
  '9-sinf',
  '10-sinf',
  '11-sinf',
];

const BRANCH_LABELS: Record<PhysicsBranchId, string> = Object.fromEntries(
  PHYSICS_BRANCHES.map((b) => [b.id, b.title])
) as Record<PhysicsBranchId, string>;

const MODULE_LABELS: Record<string, string> = {
  nazariya: 'Nazariya',
  amaliy: 'Amaliy mashg‘ulot',
  tajriba: 'Tajriba',
  testlar: 'Testlar',
  bosh_sahifa: 'Bosh sahifa',
};

export default function TeacherDashboard({
  theme,
  onToggleTheme,
  onSwitchToStudentWorkspace,
  onLogout,
  onGoHome,
}: TeacherDashboardProps) {
  const [isAuthorizedTeacher, setIsAuthorizedTeacher] = useState<boolean>(() =>
    isTeacherPanelSessionUnlocked()
  );
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [dataError, setDataError] = useState<string | null>(null);

  const [students, setStudents] = useState<StudentProfileRecord[]>([]);
  const [logs, setLogs] = useState<ActivityLogRecord[]>([]);
  const [assignments, setAssignments] = useState<TeacherAssignmentRecord[]>([]);

  const [activeTab, setActiveTab] = useState<TeacherTabId>('students');
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState<StudentGrade | 'Barchasi'>('Barchasi');
  const [statusFilter, setStatusFilter] = useState<StudentStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<StudentSortKey>('recent');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  // Add Student Modal State
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentGrade, setNewStudentGrade] = useState<StudentGrade>('9-sinf');
  const [newStudentGroup, setNewStudentGroup] = useState('9-A');
  const [creatingStudent, setCreatingStudent] = useState(false);

  // Add Assignment Form State
  const [asgnTitle, setAsgnTitle] = useState('');
  const [asgnDesc, setAsgnDesc] = useState('');
  const [asgnBranch, setAsgnBranch] = useState<PhysicsBranchId>('molekulyar');
  const [asgnModule, setAsgnModule] = useState<BranchModuleId>('tajriba');
  const [asgnGrade, setAsgnGrade] = useState<StudentGrade | 'Barchasi'>('9-sinf');
  const [creatingAsgn, setCreatingAsgn] = useState(false);

  useEffect(() => {
    if (!isAuthorizedTeacher) {
      setStudents([]);
      setLogs([]);
      setAssignments([]);
      return;
    }

    setDataError(null);
    const unsubStudents = subscribeAllStudents(
      (items) => setStudents(items),
      (err) => setDataError(err.message)
    );
    const unsubLogs = subscribeRecentActivityLogs(
      null,
      (items) => setLogs(items),
      (err) => setDataError(err.message)
    );
    const unsubAssignments = subscribeAssignments(
      true,
      (items) => setAssignments(items),
      (err) => setDataError(err.message)
    );

    return () => {
      unsubStudents();
      unsubLogs();
      unsubAssignments();
    };
  }, [isAuthorizedTeacher]);

  const summary = useMemo(
    () => computeClassMonitoringSummary(students, logs),
    [students, logs]
  );

  const visibleStudents = useMemo(
    () =>
      filterAndSortStudents(
        students,
        searchQuery,
        gradeFilter,
        statusFilter,
        sortBy
      ),
    [students, searchQuery, gradeFilter, statusFilter, sortBy]
  );

  const selectedStudent = useMemo(
    () => students.find((s) => s.uid === selectedStudentId) ?? null,
    [students, selectedStudentId]
  );

  const maxBranchActivity = useMemo(
    () => Math.max(1, ...Object.values(summary.branchActivityCounts)),
    [summary.branchActivityCounts]
  );

  const handleTeacherPasswordSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (unlockTeacherPanelWithPassword(passwordInput)) {
      setIsAuthorizedTeacher(true);
      setPasswordInput('');
      setAuthError(null);
      return;
    }
    setAuthError('Parol noto‘g‘ri. Qaytadan urinib ko‘ring.');
  };

  const handleLockTeacherPanel = () => {
    lockTeacherPanelSession();
    setIsAuthorizedTeacher(false);
    setPasswordInput('');
    setAuthError(null);
  };

  const handleCreateStudent = async (e: FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;
    setCreatingStudent(true);
    setDataError(null);
    try {
      await teacherCreateStudentProfile({
        displayName: newStudentName.trim(),
        grade: newStudentGrade,
        groupName: newStudentGroup.trim() || '9-A',
        status: 'idle',
      });
      setNewStudentName('');
      setShowAddStudent(false);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'O‘quvchini qo‘shib bo‘lmadi.');
    } finally {
      setCreatingStudent(false);
    }
  };

  const handleCreateAssignment = async (e: FormEvent) => {
    e.preventDefault();
    if (!asgnTitle.trim()) return;
    setCreatingAsgn(true);
    setDataError(null);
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
      setDataError(err instanceof Error ? err.message : 'Vazifani yaratib bo‘lmadi.');
    } finally {
      setCreatingAsgn(false);
    }
  };

  return (
    <div
      data-theme={theme}
      className="gw-root fizlab-gw-lab relative h-full w-full flex flex-col gap-3 overflow-visible px-0 sm:px-3 md:px-5"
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
            <img
              src="/logo.png"
              alt="FizLab 3D"
              className="h-7 sm:h-8 w-auto object-contain select-none"
            />
          </button>
          <span className="h-4 w-px bg-[var(--gd-line)] hidden sm:inline-block" />
          <div className="flex items-center gap-1.5 min-w-0">
            <ShieldCheck size={16} className="text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
            <span className="text-xs sm:text-sm font-bold text-[var(--gd-ink)] truncate">
              O‘qituvchi boshqaruv paneli
            </span>
          </div>
        </div>

        {/* Center Status Indicator Pill */}
        <div className="gd-ask !cursor-default justify-center hidden sm:flex">
          <span className="gd-orb" aria-hidden="true" />
          <span className="gd-prompt">
            {isAuthorizedTeacher
              ? `Real vaqtli monitoring · ${summary.totalStudents} o‘quvchi · ${logs.length} harakat`
              : 'O‘qituvchi paneliga kirish uchun parol talab qilinadi'}
          </span>
        </div>

        <div className="flex items-center justify-end gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onSwitchToStudentWorkspace}
            className="gd-secondary-pill !min-h-[38px] !px-3 text-xs"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">O‘quvchi oynasi</span>
          </button>

          {isAuthorizedTeacher && (
            <button
              type="button"
              onClick={handleLockTeacherPanel}
              className="gd-secondary-pill !min-h-[38px] !px-3 text-xs !hidden md:!inline-flex"
              title="O‘qituvchi panelini qulflash"
            >
              <Lock size={13} />
              <span>Qulflash</span>
            </button>
          )}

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
        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-5 sm:px-7 sm:py-6">
          <div className="w-full max-w-[1160px] mx-auto space-y-4">
            {!isAuthorizedTeacher ? (
              <form
                onSubmit={handleTeacherPasswordSubmit}
                className="fizlab-neo-card !p-6 sm:!p-8 max-w-md mx-auto mt-6 text-center space-y-4"
              >
                <div className="fizlab-neo-icon is-dark-badge !w-14 !h-14 mx-auto">
                  <ShieldCheck size={26} />
                </div>
                <div className="space-y-1.5">
                  <h1 className="fizlab-neo-heading text-xl">
                    O‘qituvchi monitoring tizimi
                  </h1>
                  <p className="text-xs sm:text-sm text-[var(--gd-muted)] leading-relaxed">
                    O‘quvchilarning real vaqtdagi test natijalari, bajarilgan tajribalari va dars faolligini kuzatish uchun o‘qituvchi parolini kiriting.
                  </p>
                </div>

                <div className="text-left space-y-1.5">
                  <label
                    htmlFor="teacher-panel-password"
                    className="block text-xs font-semibold text-[var(--gd-ink)]"
                  >
                    O‘qituvchi paroli
                  </label>
                  <div className="relative">
                    <input
                      id="teacher-panel-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      autoFocus
                      value={passwordInput}
                      onChange={(e) => {
                        setPasswordInput(e.target.value);
                        if (authError) setAuthError(null);
                      }}
                      placeholder="Parolni kiriting"
                      className="fizlab-lib-input !w-full !text-left !pl-3.5 !pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-lg flex items-center justify-center text-[var(--gd-muted)] hover:text-[var(--gd-ink)] cursor-pointer bg-transparent border-0"
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="rounded-2xl bg-[#DC2626]/12 dark:bg-[#F87171]/15 border border-[#DC2626]/30 dark:border-[#F87171]/30 p-3 text-xs text-[#DC2626] dark:text-[#F87171] text-center"
                  >
                    {authError}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  <button
                    type="submit"
                    className="fizlab-neo-btn !w-auto !m-0 !px-6 !py-3 text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <LogIn size={16} />
                    <span>Kirish</span>
                  </button>

                  <button
                    type="button"
                    onClick={onSwitchToStudentWorkspace}
                    className="fizlab-quiz-secondary-btn"
                  >
                    <ArrowLeft size={14} />
                    <span>O‘quvchi bo‘limiga qaytish</span>
                  </button>
                </div>
              </form>
            ) : (
            <>
              {dataError && (
                <div className="rounded-2xl bg-[#DC2626]/12 dark:bg-[#F87171]/15 border border-[#DC2626]/30 dark:border-[#F87171]/30 px-4 py-2.5 text-xs text-[#DC2626] dark:text-[#F87171] flex items-center justify-between gap-2">
                  <span>{dataError}</span>
                  <button
                    type="button"
                    onClick={() => setDataError(null)}
                    aria-label="Xabarni yopish"
                    className="cursor-pointer rounded-md p-1"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              {/* 4 KPI Cards (Blue Accent Spotlight + Light/Dark Glass Cards) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="gd-metric-blue rounded-[20px] p-4 flex flex-col justify-between space-y-2">
                  <div className="flex items-center justify-between text-xs text-blue-50">
                    <span className="font-semibold">Jami o‘quvchilar</span>
                    <span className="inline-grid place-items-center w-7 h-7 rounded-[10px] bg-white/18">
                      <Users size={15} />
                    </span>
                  </div>
                  <div className="font-mono-tabular text-3xl font-extrabold tracking-tight">
                    {summary.totalStudents}
                  </div>
                  <div className="text-[11px] text-blue-100 flex items-center gap-1 font-semibold">
                    <UserCheck size={12} />
                    <span>{summary.activeCount} ta faol o‘quvchi</span>
                  </div>
                </div>

                <div className="fizlab-neo-card !p-4 flex flex-col justify-between space-y-2">
                  <div className="flex items-center justify-between text-xs text-[var(--gd-muted)]">
                    <span className="font-semibold">O‘rtacha natija</span>
                    <span className="fizlab-neo-icon !w-7 !h-7 !rounded-[10px]">
                      <Award size={15} />
                    </span>
                  </div>
                  <div className="font-mono-tabular text-3xl font-extrabold tracking-tight text-[var(--gd-ink)]">
                    {summary.averageScore}%
                  </div>
                  <div className="text-[11px] text-[var(--gd-muted)]">
                    Jami {summary.totalTests} ta test yechilgan
                  </div>
                </div>

                <div className="fizlab-neo-card !p-4 flex flex-col justify-between space-y-2">
                  <div className="flex items-center justify-between text-xs text-[var(--gd-muted)]">
                    <span className="font-semibold">Tajriba va mashqlar</span>
                    <span className="fizlab-neo-icon !w-7 !h-7 !rounded-[10px]">
                      <FlaskConical size={15} />
                    </span>
                  </div>
                  <div className="font-mono-tabular text-3xl font-extrabold tracking-tight text-[var(--gd-ink)]">
                    {summary.totalExperiments + summary.totalExercises}
                  </div>
                  <div className="text-[11px] text-[var(--gd-muted)]">
                    {summary.totalExperiments} tajriba · {summary.totalExercises} masala
                  </div>
                </div>

                <div className="fizlab-neo-card !p-4 flex flex-col justify-between space-y-2">
                  <div className="flex items-center justify-between text-xs text-[var(--gd-muted)]">
                    <span className="font-semibold">E’tibor talab</span>
                    <span className="inline-grid place-items-center w-7 h-7 rounded-[10px] bg-[var(--gd-inner)] text-[#DC2626] dark:text-[#F87171] border border-[var(--gd-line)]">
                      <AlertTriangle size={15} />
                    </span>
                  </div>
                  <div className="font-mono-tabular text-3xl font-extrabold tracking-tight text-[var(--gd-ink)]">
                    {summary.needsHelpCount}
                  </div>
                  <div className="text-[11px] text-[#DC2626] dark:text-[#F87171] font-semibold">
                    Ball &lt; 55% yoki yordam so‘ragan
                  </div>
                </div>
              </div>

              {/* Tabs + Primary Action */}
              <div className="fizlab-neo-card !p-3 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      {
                        id: 'students',
                        label: `O‘quvchilar (${students.length})`,
                        icon: Users,
                      },
                      {
                        id: 'activity',
                        label: `Faollik va Tahlil (${logs.length})`,
                        icon: BarChart3,
                      },
                      {
                        id: 'assignments',
                        label: `Vazifalar (${assignments.length})`,
                        icon: ClipboardList,
                      },
                    ] as const
                  ).map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                          active
                            ? 'bg-[var(--gd-primary)] text-[var(--gd-primary-ink)] shadow-sm'
                            : 'bg-[var(--gd-inner)] text-[var(--gd-ink)] hover:bg-[var(--gd-raised)] border border-[var(--gd-line)]'
                        }`}
                      >
                        <Icon size={14} />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddStudent(true)}
                  className="fizlab-neo-btn !w-auto !m-0 !px-4 !py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus size={14} />
                  <span>O‘quvchi qo‘shish</span>
                </button>
              </div>

              {/* TAB 1: STUDENTS ROSTER */}
              {activeTab === 'students' && (
                <div className="space-y-3">
                  {/* Search & Filters */}
                  <div className="fizlab-neo-card !p-3.5 flex flex-wrap items-center gap-2.5">
                    <div className="relative flex-1 min-w-[200px]">
                      <Search
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--gd-muted)] pointer-events-none"
                      />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Ism, sinf guruhi yoki so‘nggi harakat bo‘yicha qidirish..."
                        className="fizlab-lib-input !w-full !pl-8 !text-left"
                      />
                    </div>

                    <LiquidGlassSelect<StudentGrade | 'Barchasi'>
                      value={gradeFilter}
                      onChange={setGradeFilter}
                      ariaLabel="Sinf bo‘yicha saralash"
                      options={[
                        { value: 'Barchasi', label: 'Barcha sinflar' },
                        ...GRADE_OPTIONS.map((g) => ({ value: g, label: g })),
                      ]}
                    />

                    <LiquidGlassSelect<StudentStatus | 'all'>
                      value={statusFilter}
                      onChange={setStatusFilter}
                      ariaLabel="Holat bo‘yicha saralash"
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
                      options={[
                        { value: 'recent', label: 'So‘nggi faollik' },
                        { value: 'score_desc', label: 'Yuqori ball' },
                        { value: 'score_asc', label: 'Past ball' },
                        { value: 'name_asc', label: 'Ism (A–Z)' },
                      ]}
                    />
                  </div>

                  {/* Student Cards / List */}
                  {visibleStudents.length === 0 ? (
                    <div className="fizlab-neo-card !p-8 text-center space-y-2">
                      <Users size={28} className="mx-auto text-[#2563EB] dark:text-[#60A5FA] opacity-85" />
                      <h3 className="fizlab-neo-heading text-base">
                        Hozircha o‘quvchilar topilmadi
                      </h3>
                      <p className="text-xs text-[var(--gd-muted)] max-w-md mx-auto">
                        O‘quvchilar platformaga kirib test yoki tajriba bajarganda ularning natijalari shu yerda avtomatik paydo bo‘ladi. Yoki “O‘quvchi qo‘shish” tugmasi orqali yangi profil yarating.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {visibleStudents.map((stu) => {
                        const band = getMasteryBand(stu.averageScore);
                        const statusMeta =
                          stu.status === 'active'
                            ? {
                                label: 'Faol',
                                cls: 'bg-[#2563EB]/14 text-[#2563EB] dark:bg-[#60A5FA]/16 dark:text-[#60A5FA]',
                              }
                            : stu.status === 'needs_help'
                            ? {
                                label: 'Yordam kerak',
                                cls: 'bg-[#DC2626]/14 text-[#DC2626] dark:bg-[#F87171]/16 dark:text-[#F87171]',
                              }
                            : {
                                label: 'Kutmoqda',
                                cls: 'bg-[var(--gd-inner)] text-[var(--gd-muted)] border border-[var(--gd-line)]',
                              };

                        return (
                          <div
                            key={stu.uid}
                            className="fizlab-neo-card !p-4 flex flex-col justify-between gap-3"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center shrink-0">
                                  {stu.displayName.slice(0, 2).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                  <h3 className="fizlab-neo-heading text-sm sm:text-base truncate">
                                    {stu.displayName}
                                  </h3>
                                  <div className="text-[11px] text-[var(--gd-muted)]">
                                    {stu.grade} · {stu.groupName} ·{' '}
                                    {formatRelativeUzbekTime(stu.updatedAtMs)}
                                  </div>
                                </div>
                              </div>
                              <span
                                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${statusMeta.cls}`}
                              >
                                {statusMeta.label}
                              </span>
                            </div>

                            <div className="fizlab-neo-well !p-3 space-y-2 text-xs">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[var(--gd-muted)] truncate">
                                  {BRANCH_LABELS[stu.currentBranch]} ·{' '}
                                  {MODULE_LABELS[stu.currentModule] ?? stu.currentModule}
                                </span>
                                <span className="font-mono-tabular font-bold text-[#2563EB] dark:text-[#60A5FA] shrink-0">
                                  {stu.averageScore}% ({band.label})
                                </span>
                              </div>
                              <div className="h-2 w-full rounded-full bg-[var(--gd-track)] overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#2563EB] dark:bg-[#60A5FA]"
                                  style={{ width: `${Math.min(100, Math.max(4, stu.averageScore))}%` }}
                                />
                              </div>
                              <div className="text-[11px] text-[var(--gd-muted)] truncate">
                                So‘nggi harakat: {stu.lastActionLabel}
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-2 text-xs">
                              <div className="flex items-center gap-3 text-[var(--gd-muted)] font-mono-tabular">
                                <span>Test: {stu.testsCompleted}</span>
                                <span>Tajriba: {stu.experimentsDone}</span>
                                <span>Masala: {stu.exercisesSolved}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => setSelectedStudentId(stu.uid)}
                                className="fizlab-neo-btn !w-auto !m-0 !px-3.5 !py-1.5 text-xs cursor-pointer"
                              >
                                Batafsil
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: ACTIVITY LOG & BRANCH ANALYTICS */}
              {activeTab === 'activity' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-5 fizlab-neo-card !p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <BarChart3 size={17} className="text-[#2563EB] dark:text-[#60A5FA]" />
                      <h2 className="fizlab-neo-heading text-base">
                        6 ta bo‘lim bo‘yicha faollik
                      </h2>
                    </div>
                    <div className="space-y-2.5">
                      {PHYSICS_BRANCHES.map((branch) => {
                        const count = summary.branchActivityCounts[branch.id] ?? 0;
                        const pct = Math.round((count / maxBranchActivity) * 100);
                        return (
                          <div key={branch.id} className="space-y-1 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-[var(--gd-ink)]">{branch.title}</span>
                              <span className="font-mono-tabular font-semibold text-[var(--gd-muted)]">
                                {count} ta amal
                              </span>
                            </div>
                            <div className="h-2.5 w-full rounded-full bg-[var(--gd-track)] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#2563EB] dark:bg-[#60A5FA]"
                                style={{ width: `${Math.max(count > 0 ? 8 : 0, pct)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="lg:col-span-7 fizlab-neo-card !p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Activity size={17} className="text-[#2563EB] dark:text-[#60A5FA]" />
                        <h2 className="fizlab-neo-heading text-base">
                          Jonli harakatlar oqimi
                        </h2>
                      </div>
                      <span className="text-xs text-[var(--gd-muted)]">
                        So‘nggi {logs.length} ta yozuv
                      </span>
                    </div>

                    {logs.length === 0 ? (
                      <div className="fizlab-neo-well !p-6 text-center text-xs text-[var(--gd-muted)]">
                        Hozircha faollik yozuvlari yo‘q.
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-[440px] overflow-y-auto pr-1">
                        {logs.map((log) => (
                          <div
                            key={log.id}
                            className="fizlab-neo-well !p-3 flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0 space-y-0.5">
                              <div className="font-semibold truncate text-[var(--gd-ink)]">
                                {log.studentName} — {log.actionTitle}
                              </div>
                              <div className="text-[11px] text-[var(--gd-muted)] flex items-center gap-1.5">
                                <span>{BRANCH_LABELS[log.branchId]}</span>
                                <span>·</span>
                                <span>{MODULE_LABELS[log.moduleType] ?? log.moduleType}</span>
                                <span>·</span>
                                <span className="inline-flex items-center gap-1">
                                  <Clock size={11} />
                                  {formatRelativeUzbekTime(log.createdAtMs)}
                                </span>
                              </div>
                            </div>
                            {log.scorePercent >= 0 && (
                              <span className="shrink-0 font-mono-tabular rounded-xl bg-[#2563EB]/14 dark:bg-[#60A5FA]/16 px-2.5 py-1 font-bold text-[#2563EB] dark:text-[#60A5FA]">
                                {log.scorePercent}%
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: TEACHER ASSIGNMENTS */}
              {activeTab === 'assignments' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <form
                    onSubmit={handleCreateAssignment}
                    className="lg:col-span-5 fizlab-neo-card !p-4 space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles size={16} className="text-[#2563EB] dark:text-[#60A5FA]" />
                      <h2 className="fizlab-neo-heading text-base">
                        Yangi topshiriq biriktirish
                      </h2>
                    </div>

                    <div className="space-y-1 text-xs">
                      <label className="font-semibold">Topshiriq sarlavhasi</label>
                      <input
                        type="text"
                        required
                        maxLength={140}
                        value={asgnTitle}
                        onChange={(e) => setAsgnTitle(e.target.value)}
                        placeholder="Masalan: 13-§ Molekula o‘lchamini baholash tajribasi"
                        className="fizlab-lib-input !w-full !text-left !px-3"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <LiquidGlassSelect<PhysicsBranchId>
                        value={asgnBranch}
                        onChange={setAsgnBranch}
                        className="w-full"
                        ariaLabel="Bo‘lim"
                        options={PHYSICS_BRANCHES.map((b) => ({
                          value: b.id,
                          label: b.title,
                        }))}
                      />

                      <LiquidGlassSelect<BranchModuleId>
                        value={asgnModule}
                        onChange={setAsgnModule}
                        className="w-full"
                        ariaLabel="Bo‘linma"
                        options={BRANCH_MODULES.map((m) => ({
                          value: m.id,
                          label: m.title,
                        }))}
                      />

                      <LiquidGlassSelect<StudentGrade | 'Barchasi'>
                        value={asgnGrade}
                        onChange={setAsgnGrade}
                        className="w-full"
                        ariaLabel="Sinf"
                        options={[
                          { value: 'Barchasi', label: 'Barcha sinflar' },
                          ...GRADE_OPTIONS.map((g) => ({ value: g, label: g })),
                        ]}
                      />
                    </div>

                    <div className="space-y-1 text-xs">
                      <label className="font-semibold">Izoh / Bajarish talabi</label>
                      <textarea
                        rows={3}
                        maxLength={500}
                        value={asgnDesc}
                        onChange={(e) => setAsgnDesc(e.target.value)}
                        placeholder="O‘quvchilar uchun qisqacha ko‘rsatma..."
                        className="w-full rounded-2xl bg-[var(--gd-inner)] border border-[var(--gd-line)] px-3 py-2 text-xs text-[var(--gd-ink)] placeholder:text-[var(--gd-muted)] outline-none focus:outline-2 focus:outline-[var(--gd-focus)]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={creatingAsgn || !asgnTitle.trim()}
                      className="fizlab-neo-btn text-xs cursor-pointer"
                    >
                      {creatingAsgn ? 'Saqlanmoqda...' : 'Topshiriqni e’lon qilish'}
                    </button>
                  </form>

                  <div className="lg:col-span-7 fizlab-neo-card !p-4 space-y-3">
                    <h2 className="fizlab-neo-heading text-base">
                      Biriktirilgan topshiriqlar ({assignments.length})
                    </h2>

                    {assignments.length === 0 ? (
                      <div className="fizlab-neo-well !p-6 text-center text-xs text-[var(--gd-muted)]">
                        Hozircha topshiriqlar yaratilmagan.
                      </div>
                    ) : (
                      <div className="space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
                        {assignments.map((item) => (
                          <div
                            key={item.id}
                            className="fizlab-neo-well !p-3.5 flex flex-wrap items-start justify-between gap-2 text-xs"
                          >
                            <div className="space-y-1 min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-bold text-sm text-[var(--gd-ink)]">{item.title}</span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                    item.status === 'active'
                                      ? 'bg-[#2563EB]/14 text-[#2563EB] dark:bg-[#60A5FA]/16 dark:text-[#60A5FA]'
                                      : 'bg-[var(--gd-track)] text-[var(--gd-muted)]'
                                  }`}
                                >
                                  {item.status === 'active' ? 'Faol' : 'Arxiv'}
                                </span>
                              </div>
                              <div className="text-[11px] font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                                {BRANCH_LABELS[item.branchId]} ·{' '}
                                {MODULE_LABELS[item.moduleType]} · {item.targetGrade}
                              </div>
                              {item.description && (
                                <p className="text-[var(--gd-muted)] leading-snug">
                                  {item.description}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  void teacherToggleAssignmentStatus(
                                    item.id,
                                    item.status === 'active' ? 'archived' : 'active'
                                  )
                                }
                                className="gd-secondary-pill !min-h-[30px] !px-2.5 !text-[11px] inline-flex items-center gap-1"
                              >
                                <CheckCircle2 size={12} />
                                {item.status === 'active' ? 'Arxivlash' : 'Faollashtirish'}
                              </button>
                              <button
                                type="button"
                                onClick={() => void teacherDeleteAssignment(item.id)}
                                aria-label="Topshiriqni o‘chirish"
                                className="p-1.5 rounded-xl text-[#DC2626] dark:text-[#F87171] hover:bg-[#DC2626]/12 cursor-pointer"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      </div>

      {/* Add Student Modal */}
      {showAddStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Yangi o‘quvchi qo‘shish"
        >
          <form
            onSubmit={handleCreateStudent}
            className="fizlab-liquid-modal w-full max-w-md !p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="fizlab-neo-heading text-base">Yangi o‘quvchi qo‘shish</h2>
              <button
                type="button"
                onClick={() => setShowAddStudent(false)}
                aria-label="Oynani yopish"
                className="gd-icon-button !min-w-[34px] !min-h-[34px]"
              >
                <X size={15} />
              </button>
            </div>

            <div className="space-y-1 text-xs">
              <label className="font-semibold">O‘quvchi F.I.Sh</label>
              <input
                type="text"
                required
                maxLength={80}
                value={newStudentName}
                onChange={(e) => setNewStudentName(e.target.value)}
                placeholder="Masalan: Jasur Toshmatov"
                className="fizlab-lib-input !w-full !text-left !px-3"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="space-y-1">
                <label className="font-semibold">Sinf</label>
                <LiquidGlassSelect<StudentGrade>
                  value={newStudentGrade}
                  onChange={setNewStudentGrade}
                  className="w-full"
                  ariaLabel="Sinf"
                  options={GRADE_OPTIONS.map((g) => ({ value: g, label: g }))}
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold">Guruh</label>
                <input
                  type="text"
                  maxLength={40}
                  value={newStudentGroup}
                  onChange={(e) => setNewStudentGroup(e.target.value)}
                  placeholder="9-A"
                  className="fizlab-lib-input !w-full !text-left !px-3"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowAddStudent(false)}
                className="fizlab-quiz-secondary-btn !py-2 !px-4 text-xs"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={creatingStudent || !newStudentName.trim()}
                className="fizlab-neo-btn !w-auto !m-0 !px-5 !py-2 text-xs cursor-pointer"
              >
                {creatingStudent ? 'Saqlanmoqda...' : 'Qo‘shish'}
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
