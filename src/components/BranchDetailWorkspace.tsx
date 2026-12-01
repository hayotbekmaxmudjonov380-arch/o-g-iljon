import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Box,
  Calculator,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  Compass,
  FileText,
  FlaskConical,
  HelpCircle,
  Library,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { GRADE_7_THEORY_CONTENT } from '../data/grade7TheoryContent';
import type { Grade9TestChapter, Grade9TestTopic, QuizOptionKey } from '../data/grade9TestsData';
import {
  BRANCH_CURRICULA,
  BRANCH_EXERCISES,
  BRANCH_EXPERIMENTS,
  BRANCH_FORMULAS,
  BRANCH_MODULES,
  BRANCH_THEORY_NOTES,
  getBranchById,
  getTestChaptersForBranch,
  type BranchExperimentSpec,
  type BranchModuleId,
  type PhysicsBranchId,
  type TajribaMode,
} from '../data/physicsBranchesData';
import type { FizLabTheme, LabExperimentId, PhysicsExercise, PhysicsFormula } from '../types/fizlab';
import {
  countAnsweredQuestions,
  evaluateTopicQuiz,
  QUIZ_OPTION_KEYS,
} from '../utils/quizEngine';
import {
  recordStudentActivityEvent,
  updateStudentLiveNavigation,
} from '../boshqaruv paneli/teacherService';
import BranchExperimentBench from './BranchExperimentBench';
import HeatEquilibriumPractical from './practicals/HeatEquilibriumPractical';
import MoleculeSizePractical from './practicals/MoleculeSizePractical';
import SimulationChaptersView from './SimulationChaptersView';
import TopicContent from './TopicContent';

const BRANCH_TEST_SCORES_KEY = 'fizlab_branch_test_scores_v1';

interface SavedScore {
  correctCount: number;
  totalCount: number;
  percentage: number;
}

function loadScores(): Record<string, SavedScore> {
  try {
    const raw = localStorage.getItem(BRANCH_TEST_SCORES_KEY);
    return raw ? (JSON.parse(raw) as Record<string, SavedScore>) : {};
  } catch {
    return {};
  }
}

interface BranchDetailWorkspaceProps {
  branchId: PhysicsBranchId;
  activeModule: BranchModuleId | null;
  tajribaMode: TajribaMode | null;
  onSelectModule: (mod: BranchModuleId | null) => void;
  onSelectTajribaMode: (mode: TajribaMode | null) => void;
  onBackToBranches: () => void;
  onLaunchMolecular3D: (labId: LabExperimentId) => void;
  onOpenLibrary: () => void;
  onOpenAi: () => void;
  theme: FizLabTheme;
}

const MODULE_ICONS: Record<BranchModuleId, typeof BookOpen> = {
  nazariya: BookOpen,
  amaliy: Calculator,
  tajriba: FlaskConical,
  testlar: ClipboardList,
};

function FormulaInteractiveCard({ formula }: { formula: PhysicsFormula }) {
  const [values, setValues] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    for (const v of formula.variables) {
      init[v.symbol] = v.defaultValue;
    }
    return init;
  });

  const computed = formula.compute(values);

  return (
    <div className="fizlab-neo-card space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-[#2563EB] dark:text-[#60A5FA]">
            {formula.categoryLabel}
          </div>
          <h4 className="fizlab-neo-heading text-sm sm:text-base">{formula.title}</h4>
        </div>
        <div className="rounded-xl bg-[#2563EB]/12 dark:bg-[#60A5FA]/14 px-3 py-1.5 font-mono-tabular text-xs font-bold text-[#2563EB] dark:text-[#60A5FA]">
          {formula.equation}
        </div>
      </div>

      <p className="text-xs text-[var(--gd-muted)] leading-relaxed">
        {formula.description}
      </p>

      <div className="space-y-2.5 pt-1">
        {formula.variables.map((v) => (
          <label key={v.symbol} className="block space-y-1 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[var(--gd-muted)]">
                <strong className="font-mono-tabular">{v.symbol}</strong> — {v.name}
              </span>
              <span className="font-mono-tabular font-semibold text-[var(--gd-ink)]">
                {values[v.symbol]} {v.unit}
              </span>
            </div>
            <input
              type="range"
              min={v.min}
              max={v.max}
              step={v.step}
              value={values[v.symbol]}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  [v.symbol]: Number(e.target.value),
                }))
              }
              className="fiz-slider w-full"
            />
          </label>
        ))}
      </div>

      <div className="fizlab-neo-well !p-3 flex items-center justify-between">
        <span className="text-xs text-[var(--gd-muted)]">
          {formula.resultName} ({formula.resultSymbol})
        </span>
        <span className="font-mono-tabular text-base font-bold text-[#2563EB] dark:text-[#60A5FA]">
          {formula.formatResult(computed)} {formula.resultUnit}
        </span>
      </div>
    </div>
  );
}

function ExercisePracticeCard({
  exercise,
  branchId,
}: {
  exercise: PhysicsExercise;
  branchId: PhysicsBranchId;
}) {
  const [answer, setAnswer] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [showSteps, setShowSteps] = useState(false);

  const check = () => {
    const parsed = Number(answer.replace(',', '.').trim());
    if (!Number.isFinite(parsed)) {
      setStatus('wrong');
      return;
    }
    const tolerance = Math.max(
      0.05,
      Math.abs(exercise.expectedAnswer) * (exercise.tolerancePercent / 100)
    );
    const isCorrect = Math.abs(parsed - exercise.expectedAnswer) <= tolerance;
    setStatus(isCorrect ? 'correct' : 'wrong');
    if (isCorrect) {
      void recordStudentActivityEvent({
        branchId,
        moduleType: 'amaliy',
        actionTitle: `Masala #${exercise.number}: ${exercise.title}`,
        kind: 'exercise',
        scorePercent: 100,
      }).catch(() => {});
    }
  };

  return (
    <div className="fizlab-neo-card space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
          #{exercise.number} · {exercise.topic} · {exercise.difficulty}
        </div>
        {status === 'correct' && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
            <CheckCircle2 size={14} /> To‘g‘ri yechildi
          </span>
        )}
      </div>

      <h4 className="fizlab-neo-heading text-sm sm:text-base">{exercise.title}</h4>
      <p className="text-xs sm:text-sm leading-relaxed text-[var(--gd-ink)]">
        {exercise.statement}
      </p>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono-tabular text-[var(--gd-muted)]">
        {exercise.given.map((g) => (
          <span key={g}>• {g}</span>
        ))}
      </div>

      <div className="fizlab-neo-well !p-3 space-y-2.5">
        <div className="text-xs font-semibold text-[var(--gd-ink)]">
          {exercise.question}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            aria-label={`${exercise.title} javobi`}
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              setStatus('idle');
            }}
            placeholder={`${exercise.targetSymbol} (${exercise.targetUnit})`}
            className="flex-1 min-w-[140px] rounded-xl border border-[var(--gd-line)] bg-[var(--gd-inner)] px-3 py-2 text-xs font-mono-tabular text-[var(--gd-ink)] focus:border-[var(--gd-focus)] focus:bg-[var(--gd-raised)] focus:outline-none"
          />
          <button
            type="button"
            onClick={check}
            className="fizlab-neo-btn !w-auto !m-0 !px-4 !py-2 text-xs cursor-pointer"
          >
            Tekshirish
          </button>
        </div>

        {status === 'wrong' && (
          <p className="text-xs font-medium text-[#DC2626] dark:text-[#F87171]">
            Javob mos kelmadi. Birliklarni SI ga o‘tkazib qayta hisoblang.
          </p>
        )}

        <div className="flex flex-wrap gap-3 pt-1 text-xs">
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="inline-flex items-center gap-1 font-medium text-[#2563EB] dark:text-[#60A5FA] cursor-pointer hover:underline"
          >
            <HelpCircle size={13} />
            <span>{showHint ? 'Ko‘rsatmani yopish' : 'Ko‘rsatma'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowSteps((v) => !v)}
            className="inline-flex items-center gap-1 font-medium text-[#2563EB] dark:text-[#60A5FA] cursor-pointer hover:underline"
          >
            <FileText size={13} />
            <span>{showSteps ? 'Yechimni yopish' : 'Yechim bosqichlari'}</span>
          </button>
        </div>

        {showHint && (
          <p className="text-xs text-[var(--gd-muted)] bg-[#2563EB]/10 dark:bg-[#60A5FA]/12 rounded-lg px-3 py-2">
            {exercise.hint}
          </p>
        )}
        {showSteps && (
          <ul className="space-y-1 text-xs font-mono-tabular text-[var(--gd-ink)] bg-[var(--gd-inner)] rounded-lg px-3 py-2">
            {exercise.solutionSteps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function BranchDetailWorkspace({
  branchId,
  activeModule,
  tajribaMode,
  onSelectModule,
  onSelectTajribaMode,
  onBackToBranches,
  onLaunchMolecular3D,
  onOpenLibrary,
  onOpenAi,
  theme,
}: BranchDetailWorkspaceProps) {
  const branch = getBranchById(branchId)!;

  // Nazariya state
  const [selectedCurriculumTopic, setSelectedCurriculumTopic] = useState<{
    id: string;
    title: string;
    gradeNumber: number;
    chapterTitle: string;
  } | null>(null);

  // Amaliy mashg'ulot sub-tab
  const [amaliyTab, setAmaliyTab] = useState<'exercises' | 'formulas'>('exercises');

  // Tajriba selected experiment
  const experiments = BRANCH_EXPERIMENTS[branchId];
  const [selectedExperimentId, setSelectedExperimentId] = useState<string>(
    experiments[0]?.id ?? ''
  );

  const activeExperiment: BranchExperimentSpec | undefined =
    experiments.find((e) => e.id === selectedExperimentId) ?? experiments[0];

  // Testlar state
  const testChapters: Grade9TestChapter[] = useMemo(
    () => getTestChaptersForBranch(branchId),
    [branchId]
  );
  const [activeQuiz, setActiveQuiz] = useState<{
    topic: Grade9TestTopic;
    chapterTitle: string;
  } | null>(null);
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<number, QuizOptionKey>
  >({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [savedScores, setSavedScores] = useState<Record<string, SavedScore>>(() =>
    loadScores()
  );

  const resetModuleLocalStates = () => {
    setSelectedCurriculumTopic(null);
    setActiveQuiz(null);
  };

  useEffect(() => {
    const modLabel = activeModule ?? 'bosh_sahifa';
    void updateStudentLiveNavigation(
      branchId,
      modLabel,
      `${branch.title} · ${activeModule ?? 'Bo‘lim ichida'}`
    ).catch(() => {});
  }, [branchId, activeModule, branch.title]);

  // ==================== 1. NAZARIYA ====================
  if (activeModule === 'nazariya') {
    const curriculumGroups = BRANCH_CURRICULA[branchId];
    const quickNotes = BRANCH_THEORY_NOTES[branchId];

    if (selectedCurriculumTopic) {
      const blocks =
        selectedCurriculumTopic.gradeNumber === 7
          ? GRADE_7_THEORY_CONTENT[selectedCurriculumTopic.id]
          : undefined;

      return (
        <div className="w-full max-w-[920px] mx-auto pt-1 pb-6 space-y-4">
          <div className="fizlab-neo-card gw-reveal">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
              <div className="min-w-0">
                <div className="text-xs font-medium text-[#2563EB]/90 dark:text-[#60A5FA]/90">
                  {branch.title} · {selectedCurriculumTopic.gradeNumber}-sinf ·{' '}
                  {selectedCurriculumTopic.chapterTitle}
                </div>
                <h2 className="fizlab-neo-heading text-base sm:text-lg leading-snug mt-0.5">
                  {selectedCurriculumTopic.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCurriculumTopic(null)}
                className="fizlab-neo-btn !w-auto !m-0 !px-4 !py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft size={14} />
                <span>Mavzularga</span>
              </button>
            </div>

            {blocks ? (
              <div className="fizlab-neo-well !p-4 sm:!p-6">
                <TopicContent blocks={blocks} />
              </div>
            ) : (
              <div className="fizlab-neo-well !p-5 space-y-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/35 px-3 py-1 text-xs font-semibold text-[#B45309] dark:text-[#FBBF24]">
                  <Clock size={12} aria-hidden="true" />
                  <span>Tez orada — mavzu konspekti tayyorlanmoqda</span>
                </span>
                <p className="text-sm leading-relaxed text-[var(--gd-ink)]">
                  Ushbu mavzu <strong>{selectedCurriculumTopic.gradeNumber}-sinf Fizika</strong> dasturining{' '}
                  <strong>{selectedCurriculumTopic.chapterTitle}</strong> bobiga kiradi. To‘liq interaktiv konspekt tez orada qo‘shiladi.{' '}
                  {[7, 10, 11].includes(selectedCurriculumTopic.gradeNumber)
                    ? 'Hozircha Kutubxona bo‘limidan PDF darslikni ochishingiz yoki AI ustozdan izoh so‘rashingiz mumkin.'
                    : '8–9-sinf PDF darsliklari ham tez orada kutubxonaga qo‘shiladi; hozircha AI ustozdan mavzu bo‘yicha tushuntirish olishingiz mumkin.'}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {[7, 10, 11].includes(selectedCurriculumTopic.gradeNumber) && (
                    <button
                      type="button"
                      onClick={onOpenLibrary}
                      className="fizlab-neo-btn !w-auto !m-0 !px-4 !py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Library size={14} aria-hidden="true" />
                      <span>Kutubxona · PDF darslik</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onOpenAi}
                    className="rounded-xl border border-[#2563EB]/35 bg-[#2563EB]/12 px-4 py-2 text-xs font-semibold text-[#2563EB] dark:border-[#60A5FA]/35 dark:bg-[#60A5FA]/14 dark:text-[#60A5FA] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles size={14} aria-hidden="true" />
                    <span>AI ustozdan tushuntirish</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="w-full max-w-[940px] mx-auto pt-1 pb-6 space-y-4">
        <div className="fizlab-neo-card gw-reveal">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="fizlab-neo-icon">
                <BookOpen size={16} />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-mono-tabular text-[#2563EB]/90 dark:text-[#60A5FA]/90">
                  {branch.orderLabel}. {branch.title} · Nazariya
                </div>
                <h2 className="fizlab-neo-heading text-base sm:text-lg">
                  Nazariy asoslar va mavzular mundarijasi
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectModule(null)}
              className="fizlab-neo-btn !w-auto !m-0 !px-4 !py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Bo‘lim ichiga</span>
            </button>
          </div>
        </div>

        {/* Key Theory Notes & Equations */}
        <div className="space-y-3">
          {quickNotes.map((note) => (
            <div key={note.id} className="fizlab-neo-card space-y-3 gw-reveal">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA]">
                    {note.chapterLabel} · {note.readTime}
                  </div>
                  <h3 className="fizlab-neo-heading text-base mt-0.5">{note.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSelectModule('tajriba');
                    onSelectTajribaMode('bajarish');
                  }}
                  className="rounded-xl border border-[#2563EB]/35 bg-[#2563EB]/12 px-3 py-1.5 text-xs font-semibold text-[#2563EB] dark:border-[#60A5FA]/35 dark:bg-[#60A5FA]/14 dark:text-[#60A5FA] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FlaskConical size={13} />
                  <span>Tajribada sinash</span>
                </button>
              </div>

              <p className="text-xs sm:text-sm leading-relaxed text-[var(--gd-ink)]">
                {note.summary}
              </p>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {note.keyEquations.map((eq) => (
                  <div key={eq.expression} className="fizlab-neo-well !p-3 space-y-1">
                    <div className="font-mono-tabular text-xs font-bold text-[#2563EB] dark:text-[#60A5FA]">
                      {eq.expression}
                    </div>
                    <div className="text-[11px] text-[var(--gd-muted)] leading-snug">
                      {eq.meaning}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Full Grade Curriculum Topics for this branch */}
        <div className="fizlab-neo-card space-y-4 gw-reveal">
          <h3 className="fizlab-neo-heading text-sm sm:text-base">
            Maktab dasturi bo‘yicha boblar va mavzular
          </h3>

          <div className="space-y-5">
            {curriculumGroups.map((group) => (
              <div key={group.gradeLabel} className="fizlab-neo-well !p-3.5 sm:!p-4 space-y-4">
                <div className="font-display text-xs sm:text-sm font-bold text-[#2563EB] dark:text-[#60A5FA] border-b border-[var(--gd-line)] pb-1.5">
                  {group.gradeLabel}
                </div>

                {group.chapters.map((chapter) => (
                  <div key={chapter.id} className="space-y-1.5">
                    <h4 className="text-xs font-semibold text-[var(--gd-ink)] px-1">
                      {chapter.title}
                    </h4>
                    <div className="flex flex-col gap-1.5">
                      {chapter.topics.map((topic) => {
                        const hasReadyContent =
                          group.gradeNumber === 7 && Boolean(GRADE_7_THEORY_CONTENT[topic.id]);
                        return (
                          <button
                            key={topic.id}
                            type="button"
                            onClick={() =>
                              setSelectedCurriculumTopic({
                                id: topic.id,
                                title: topic.title,
                                gradeNumber: group.gradeNumber,
                                chapterTitle: chapter.title,
                              })
                            }
                            className="fizlab-neo-topic-row"
                          >
                            <span className="truncate">{topic.title}</span>
                            <span className="flex items-center gap-2 shrink-0">
                              {!hasReadyContent && (
                                <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-semibold text-[#B45309] dark:text-[#FBBF24]">
                                  Tez orada
                                </span>
                              )}
                              <ChevronRight size={15} className="opacity-60" aria-hidden="true" />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ==================== 2. AMALIY MASHG'ULOT ====================
  if (activeModule === 'amaliy') {
    const formulas = BRANCH_FORMULAS[branchId];
    const exercises = BRANCH_EXERCISES[branchId];

    return (
      <div className="w-full max-w-[940px] mx-auto pt-1 pb-6 space-y-4">
        <div className="fizlab-neo-card gw-reveal">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="fizlab-neo-icon">
                <Calculator size={16} />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-mono-tabular text-[#2563EB]/90 dark:text-[#60A5FA]/90">
                  {branch.orderLabel}. {branch.title} · Amaliy mashg‘ulot
                </div>
                <h2 className="fizlab-neo-heading text-base sm:text-lg">
                  Masalalar yechish va formula kalkulyatori
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectModule(null)}
              className="fizlab-neo-btn !w-auto !m-0 !px-4 !py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Bo‘lim ichiga</span>
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setAmaliyTab('exercises')}
              className={`rounded-full px-4 py-2 text-xs font-semibold cursor-pointer transition ${
                amaliyTab === 'exercises'
                  ? 'bg-[var(--gd-primary)] text-[var(--gd-primary-ink)] shadow-sm'
                  : 'border border-[var(--gd-line)] bg-[var(--gd-inner)] text-[var(--gd-ink)] hover:bg-[var(--gd-raised)]'
              }`}
            >
              Amaliy masalalar ({exercises.length})
            </button>
            <button
              type="button"
              onClick={() => setAmaliyTab('formulas')}
              className={`rounded-full px-4 py-2 text-xs font-semibold cursor-pointer transition ${
                amaliyTab === 'formulas'
                  ? 'bg-[var(--gd-primary)] text-[var(--gd-primary-ink)] shadow-sm'
                  : 'border border-[var(--gd-line)] bg-[var(--gd-inner)] text-[var(--gd-ink)] hover:bg-[var(--gd-raised)]'
              }`}
            >
              Formula kalkulyatori ({formulas.length})
            </button>
          </div>
        </div>

        {amaliyTab === 'exercises' ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {exercises.map((ex) => (
              <ExercisePracticeCard key={ex.id} exercise={ex} branchId={branchId} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {formulas.map((f) => (
              <FormulaInteractiveCard key={f.id} formula={f} />
            ))}
          </div>
        )}
      </div>
    );
  }

  // ==================== 3. TAJRIBA (OPISANIYA / BAJARISH) ====================
  if (activeModule === 'tajriba') {
    // Sub-level A: Show exact 2-card split -> Opisaniya vs Bajarish (per diagram!)
    if (!tajribaMode) {
      return (
        <div className="w-full max-w-[880px] mx-auto my-auto py-2 space-y-4">
          <div className="flex items-center justify-between gap-3 px-1 gw-reveal">
            <div className="flex items-center gap-3 min-w-0">
              <span className="fizlab-neo-icon">
                <FlaskConical size={16} />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-mono-tabular text-[#2563EB]/90 dark:text-[#60A5FA]/90">
                  {branch.orderLabel}. {branch.title} · Tajriba
                </div>
                <h2 className="fizlab-neo-heading text-base sm:text-lg">
                  Tajriba bo‘limini tanlang
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectModule(null)}
              className="fizlab-neo-btn !w-auto !m-0 !px-4 !py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Bo‘lim ichiga</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              data-tajriba-mode="opisaniya"
              onClick={() => onSelectTajribaMode('opisaniya')}
              className="group fizlab-neo-card gw-reveal cursor-pointer is-interactive text-left w-full flex flex-col justify-between min-h-[210px]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="fizlab-neo-icon">
                    <FileText size={16} />
                  </span>
                  <div>
                    <div className="text-xs font-mono-tabular text-[#2563EB] dark:text-[#60A5FA]">
                      01 · Tajriba tavsifi
                    </div>
                    <h3 className="fizlab-neo-heading text-base sm:text-lg mt-0.5">
                      Opisaniya
                    </h3>
                  </div>
                </div>
                <ChevronRight
                  size={17}
                  className="text-[#2563EB] dark:text-[#60A5FA] opacity-75 transition-transform group-hover:translate-x-0.5"
                />
              </div>

              <div className="fizlab-neo-well !p-3.5 mt-4 space-y-2">
                <p className="text-xs leading-relaxed text-[var(--gd-muted)]">
                  Ishning maqsadi, kerakli asbob-uskunalar, asosiy formulalar va bosqichma-bosqich bajarish yo‘riqnomasi bilan tanishing.
                </p>
                <div className="text-[11px] font-mono-tabular text-[#2563EB] dark:text-[#60A5FA]">
                  {experiments.length} ta tajriba tavsifi tayyor
                </div>
              </div>
            </button>

            <button
              type="button"
              data-tajriba-mode="bajarish"
              onClick={() => onSelectTajribaMode('bajarish')}
              className="group fizlab-neo-card gw-reveal cursor-pointer is-interactive text-left w-full flex flex-col justify-between min-h-[210px]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="fizlab-neo-icon is-dark-badge">
                    <Play size={16} />
                  </span>
                  <div>
                    <div className="text-xs font-mono-tabular text-[#2563EB] dark:text-[#60A5FA]">
                      02 · Interaktiv / 3D stend
                    </div>
                    <h3 className="fizlab-neo-heading text-base sm:text-lg mt-0.5">
                      Bajarish
                    </h3>
                  </div>
                </div>
                <ChevronRight
                  size={17}
                  className="text-[#2563EB] dark:text-[#60A5FA] opacity-75 transition-transform group-hover:translate-x-0.5"
                />
              </div>

              <div className="fizlab-neo-well !p-3.5 mt-4 space-y-2">
                <p className="text-xs leading-relaxed text-[var(--gd-muted)]">
                  Tajribani virtual laboratoriya yoki 3D simulyator stendida parametrlar bilan boshqarib bevosita bajaring.
                </p>
                <div className="text-[11px] font-mono-tabular text-[#2563EB] dark:text-[#60A5FA]">
                  {experiments.map((e) => e.shortTitle).join(' · ')}
                </div>
              </div>
            </button>
          </div>
        </div>
      );
    }

    // Sub-level B: Inside Opisaniya or Bajarish
    return (
      <div className="w-full max-w-[960px] mx-auto pt-1 pb-6 space-y-4">
        <div className="fizlab-neo-card gw-reveal space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="fizlab-neo-icon">
                <FlaskConical size={16} />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-mono-tabular text-[#2563EB]/90 dark:text-[#60A5FA]/90">
                  {branch.orderLabel}. {branch.title} · Tajriba ·{' '}
                  {tajribaMode === 'opisaniya' ? 'Opisaniya' : 'Bajarish'}
                </div>
                <h2 className="fizlab-neo-heading text-base sm:text-lg truncate">
                  {activeExperiment?.title ?? 'Tajriba'}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Toggle between Opisaniya <-> Bajarish cleanly */}
              <div className="flex items-center rounded-full border border-[var(--gd-rim)] bg-[var(--gd-inner)] p-1">
                <button
                  type="button"
                  onClick={() => onSelectTajribaMode('opisaniya')}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition ${
                    tajribaMode === 'opisaniya'
                      ? 'bg-[var(--gd-primary)] text-[var(--gd-primary-ink)] shadow-sm'
                      : 'text-[var(--gd-muted)] hover:text-[var(--gd-ink)]'
                  }`}
                >
                  Opisaniya
                </button>
                <button
                  type="button"
                  onClick={() => onSelectTajribaMode('bajarish')}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition ${
                    tajribaMode === 'bajarish'
                      ? 'bg-[var(--gd-primary)] text-[var(--gd-primary-ink)] shadow-sm'
                      : 'text-[var(--gd-muted)] hover:text-[var(--gd-ink)]'
                  }`}
                >
                  Bajarish
                </button>
              </div>

              <button
                type="button"
                onClick={() => onSelectTajribaMode(null)}
                className="fizlab-neo-btn !w-auto !m-0 !px-3.5 !py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft size={14} />
                <span>Tajribaga</span>
              </button>
            </div>
          </div>

          {/* Experiment switcher when branch has multiple experiments */}
          {experiments.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {experiments.map((exp) => {
                const active = exp.id === activeExperiment?.id;
                return (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => setSelectedExperimentId(exp.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer transition ${
                      active
                        ? 'bg-[#2563EB]/15 border border-[#2563EB]/40 text-[#2563EB] dark:bg-[#60A5FA]/16 dark:border-[#60A5FA]/45 dark:text-[#60A5FA]'
                        : 'border border-[var(--gd-line)] bg-[var(--gd-inner)] text-[var(--gd-muted)] hover:bg-[var(--gd-raised)] hover:text-[var(--gd-ink)]'
                    }`}
                  >
                    {exp.code}: {exp.shortTitle}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* OPISANIYA VIEW */}
        {tajribaMode === 'opisaniya' && activeExperiment && (
          <div className="space-y-4">
            <div className="fizlab-neo-card space-y-3 gw-reveal">
              <div className="text-xs font-semibold uppercase tracking-wide text-[#2563EB] dark:text-[#60A5FA]">
                Ishning maqsadi va asosiy formula
              </div>
              <p className="text-sm leading-relaxed text-[var(--gd-ink)]">
                {activeExperiment.goal}
              </p>
              <div className="rounded-xl bg-[#2563EB]/12 dark:bg-[#60A5FA]/14 px-4 py-2.5 font-mono-tabular text-sm font-bold text-[#2563EB] dark:text-[#60A5FA]">
                {activeExperiment.formula}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="fizlab-neo-card space-y-2.5 gw-reveal">
                <h3 className="fizlab-neo-heading text-sm">Kerakli jihozlar</h3>
                <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--gd-ink)]">
                  {activeExperiment.equipment.map((eq) => (
                    <li key={eq} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB] dark:bg-[#60A5FA]" />
                      <span>{eq}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="fizlab-neo-card space-y-2.5 gw-reveal">
                <h3 className="fizlab-neo-heading text-sm">Nazariy tushuncha</h3>
                <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--gd-ink)]">
                  {activeExperiment.theory.map((t) => (
                    <li key={t} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB] dark:bg-[#60A5FA]" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="fizlab-neo-card space-y-3 gw-reveal">
              <h3 className="fizlab-neo-heading text-sm">Ishni bajarish tartibi</h3>
              <ol className="space-y-2 text-xs sm:text-sm text-[var(--gd-ink)] list-decimal pl-5">
                {activeExperiment.steps.map((step) => (
                  <li key={step} className="leading-relaxed">
                    {step}
                  </li>
                ))}
              </ol>

              <div className="fizlab-neo-well !p-3 text-xs text-[var(--gd-ink)]">
                <strong className="text-[#2563EB] dark:text-[#60A5FA]">Kutilayotgan xulosa: </strong>
                {activeExperiment.conclusion}
              </div>

              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    onSelectTajribaMode('bajarish');
                    void recordStudentActivityEvent({
                      branchId,
                      moduleType: 'tajriba',
                      actionTitle: activeExperiment.title,
                      kind: 'experiment',
                    }).catch(() => {});
                  }}
                  className="fizlab-neo-btn !w-auto !m-0 !px-5 !py-2.5 text-xs inline-flex items-center gap-2 cursor-pointer"
                >
                  <Play size={14} />
                  <span>Tajribani bajarishga o‘tish</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* BAJARISH VIEW */}
        {tajribaMode === 'bajarish' && activeExperiment && (
          <div className="fizlab-neo-card fizlab-quiz-scope gw-reveal">
            {activeExperiment.execution.kind === 'practical-lab' &&
              (activeExperiment.execution.practicalId === 'molecule-size' ? (
                <MoleculeSizePractical theme={theme} />
              ) : (
                <HeatEquilibriumPractical />
              ))}

            {activeExperiment.execution.kind === 'bench' && (
              <BranchExperimentBench benchId={activeExperiment.execution.benchId} />
            )}

            {activeExperiment.execution.kind === 'molecular-3d' && (
              <div className="space-y-4 text-center py-6">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white shadow-md">
                  <Box size={26} aria-hidden="true" />
                </div>
                <div className="space-y-1.5 max-w-lg mx-auto">
                  <h3 className="fizlab-neo-heading text-base sm:text-lg">
                    {activeExperiment.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--gd-muted)] leading-relaxed">
                    Ushbu tajriba to‘liq ekranli 3D WebGL Molekulyar Fizika Laboratoriyasida real vaqtli fizika dvigateli bilan ishlaydi.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (activeExperiment.execution.kind === 'molecular-3d') {
                      onLaunchMolecular3D(activeExperiment.execution.labId);
                    }
                  }}
                  className="fizlab-neo-btn !w-auto !mx-auto !px-6 !py-2.5 text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <Play size={15} />
                  <span>3D Laboratoriyani ishga tushirish</span>
                </button>
              </div>
            )}

            {activeExperiment.execution.kind === 'chapter-3d' && (
              <SimulationChaptersView
                selectedChapterId={activeExperiment.execution.chapterId}
                onSelectChapterId={() => onSelectTajribaMode(null)}
                onBackToSections={() => onSelectTajribaMode(null)}
                theme={theme}
              />
            )}
          </div>
        )}
      </div>
    );
  }

  // ==================== 4. TESTLAR ====================
  if (activeModule === 'testlar') {
    if (activeQuiz) {
      const questions = activeQuiz.topic.questions;
      const total = questions.length;
      const safeIdx = Math.min(currentQIdx, total - 1);
      const currentQ = questions[safeIdx];
      const answeredCount = countAnsweredQuestions(questions, selectedAnswers);
      const evaluation = quizSubmitted
        ? evaluateTopicQuiz(questions, selectedAnswers)
        : null;

      return (
        <div className="w-full max-w-[900px] mx-auto pt-1 pb-6 space-y-4">
          <div className="fizlab-neo-card fizlab-quiz-scope gw-reveal space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs text-[#2563EB] dark:text-[#60A5FA] font-medium">
                  {branch.title} · {activeQuiz.chapterTitle}
                </div>
                <h2 className="fizlab-neo-heading text-base sm:text-lg">
                  {activeQuiz.topic.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveQuiz(null)}
                className="fizlab-neo-btn !w-auto !m-0 !px-4 !py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft size={14} />
                <span>Testlar ro‘yxati</span>
              </button>
            </div>

            {quizSubmitted && evaluation ? (
              <div className="space-y-4">
                <div className="fizlab-neo-well !p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Award size={28} className="text-[#2563EB] dark:text-[#60A5FA]" />
                    <div>
                      <div className="text-sm font-bold">
                        Natija: {evaluation.correctCount} / {evaluation.totalCount} ({evaluation.percentage}%)
                      </div>
                      <div className="text-xs text-[var(--gd-muted)]">
                        To‘g‘ri: {evaluation.correctCount} · Noto‘g‘ri: {evaluation.wrongCount} · Belgilanmagan: {evaluation.unansweredCount}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentQIdx(0);
                      setSelectedAnswers({});
                      setQuizSubmitted(false);
                    }}
                    className="fizlab-neo-btn !w-auto !m-0 !px-4 !py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw size={13} />
                    <span>Qayta yechish</span>
                  </button>
                </div>

                <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                  {questions.map((q, idx) => {
                    const userChoice = selectedAnswers[q.id];
                    const isCorrect = userChoice === q.correctAnswer;
                    return (
                      <div key={q.id} className="fizlab-neo-well !p-3 space-y-1.5 text-xs">
                        <div className="flex items-start justify-between gap-2 font-semibold">
                          <span>
                            {idx + 1}. {q.question}
                          </span>
                          {isCorrect ? (
                            <CheckCircle2 size={16} className="text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
                          ) : (
                            <XCircle size={16} className="text-[#DC2626] dark:text-[#F87171] shrink-0" />
                          )}
                        </div>
                        <div className="text-[var(--gd-muted)]">
                          Sizning javobingiz:{' '}
                          <strong>
                            {userChoice ? `${userChoice}) ${q.options[userChoice]}` : 'Belgilanmagan'}
                          </strong>
                          {' · '}To‘g‘ri javob:{' '}
                          <strong className="text-[#2563EB] dark:text-[#60A5FA]">
                            {q.correctAnswer}) {q.options[q.correctAnswer]}
                          </strong>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[var(--gd-muted)]">
                  <span className="font-mono-tabular">
                    Savol {safeIdx + 1} / {total}
                  </span>
                  <span className="font-mono-tabular">
                    Belgilandi: {answeredCount} / {total}
                  </span>
                </div>

                <div className="fizlab-neo-well !p-4 space-y-3">
                  <div className="text-sm sm:text-base font-semibold leading-snug">
                    {currentQ.question}
                  </div>
                  <div className="space-y-2">
                    {QUIZ_OPTION_KEYS.map((key) => {
                      const picked = selectedAnswers[currentQ.id] === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() =>
                            setSelectedAnswers((prev) => ({
                              ...prev,
                              [currentQ.id]: key,
                            }))
                          }
                          className={`w-full text-left rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm cursor-pointer transition flex items-center gap-2.5 ${
                            picked
                              ? 'border-[#2563EB] dark:border-[#60A5FA] bg-[#2563EB]/15 dark:bg-[#60A5FA]/16 font-semibold text-[#2563EB] dark:text-white'
                              : 'border-[var(--gd-line)] bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] text-[var(--gd-ink)]'
                          }`}
                        >
                          <span className="font-mono-tabular font-bold text-[#2563EB] dark:text-[#60A5FA]">
                            {key})
                          </span>
                          <span>{currentQ.options[key]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={safeIdx === 0}
                    onClick={() => setCurrentQIdx((i) => Math.max(0, i - 1))}
                    className="rounded-full border border-[var(--gd-rim)] bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] text-[var(--gd-ink)] px-3.5 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer transition-colors"
                  >
                    Oldingi savol
                  </button>

                  {safeIdx < total - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentQIdx((i) => Math.min(total - 1, i + 1))}
                      className="fizlab-neo-btn !w-auto !m-0 !px-4 !py-2 text-xs cursor-pointer"
                    >
                      Keyingi savol
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const res = evaluateTopicQuiz(questions, selectedAnswers);
                        setQuizSubmitted(true);
                        void recordStudentActivityEvent({
                          branchId,
                          moduleType: 'testlar',
                          actionTitle: activeQuiz.topic.title,
                          kind: 'test',
                          scorePercent: res.percentage,
                        }).catch(() => {});
                        setSavedScores((prev) => {
                          const existing = prev[activeQuiz.topic.id];
                          if (existing && existing.correctCount >= res.correctCount) {
                            return prev;
                          }
                          const next = {
                            ...prev,
                            [activeQuiz.topic.id]: {
                              correctCount: res.correctCount,
                              totalCount: res.totalCount,
                              percentage: res.percentage,
                            },
                          };
                          try {
                            localStorage.setItem(BRANCH_TEST_SCORES_KEY, JSON.stringify(next));
                          } catch {
                            // Ignore quota
                          }
                          return next;
                        });
                      }}
                      className="fizlab-neo-btn !w-auto !m-0 !px-5 !py-2 text-xs cursor-pointer"
                    >
                      Testni yakunlash
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="w-full max-w-[940px] mx-auto pt-1 pb-6 space-y-4">
        <div className="fizlab-neo-card gw-reveal flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="fizlab-neo-icon">
              <ClipboardList size={16} />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-mono-tabular text-[#2563EB]/90 dark:text-[#60A5FA]/90">
                {branch.orderLabel}. {branch.title} · Testlar
              </div>
              <h2 className="fizlab-neo-heading text-base sm:text-lg">
                Mavzulashtirilgan nazorat testlari
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectModule(null)}
            className="fizlab-neo-btn !w-auto !m-0 !px-4 !py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Bo‘lim ichiga</span>
          </button>
        </div>

        <div className="space-y-4">
          {testChapters.map((ch) => (
            <div key={ch.id} className="fizlab-neo-card space-y-3 gw-reveal">
              <h3 className="font-display text-sm sm:text-base font-bold text-[#2563EB] dark:text-[#60A5FA]">
                {ch.title}
              </h3>
              <div className="fizlab-neo-well !p-3 space-y-1.5">
                {ch.topics.map((topic) => {
                  const best = savedScores[topic.id];
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => {
                        setActiveQuiz({ topic, chapterTitle: ch.title });
                        setCurrentQIdx(0);
                        setSelectedAnswers({});
                        setQuizSubmitted(false);
                      }}
                      className="fizlab-neo-topic-row"
                    >
                      <span className="truncate">{topic.title}</span>
                      <span className="flex items-center gap-2 shrink-0 text-xs font-mono-tabular">
                        {best ? (
                          <span className="text-[#2563EB] dark:text-[#60A5FA] font-semibold">
                            {best.percentage}%
                          </span>
                        ) : (
                          <span className="opacity-65">{topic.questions.length} ta</span>
                        )}
                        <ChevronRight size={15} className="opacity-60" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ==================== LEVEL 2: 4 EXACT MODULES INSIDE BRANCH ====================
  return (
    <div className="w-full max-w-[920px] mx-auto my-auto py-2 space-y-4">
      <div className="fizlab-neo-card gw-reveal">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="fizlab-neo-icon font-mono-tabular font-bold text-xs">
              {branch.orderLabel}
            </span>
            <div className="min-w-0">
              <div className="text-xs font-mono-tabular text-[#2563EB]/90 dark:text-[#60A5FA]/90">
                Fizika bo‘limi · 4 ta o‘quv moduli
              </div>
              <h2 className="fizlab-neo-heading text-base sm:text-lg">
                {branch.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              resetModuleLocalStates();
              onBackToBranches();
            }}
            className="fizlab-neo-btn !w-auto !m-0 !px-4 !py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Barcha bo‘limlar</span>
          </button>
        </div>
        <p className="mt-2.5 text-xs sm:text-sm text-[var(--gd-muted)]">
          {branch.subtitle}
        </p>
      </div>

      {/* Exact 4 Subsections from User Diagram: Nazariya, Amaliy mashg'ulot, Tajriba, Testlar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {BRANCH_MODULES.map((mod) => {
          const Icon = MODULE_ICONS[mod.id];
          return (
            <button
              key={mod.id}
              type="button"
              data-branch-module={mod.id}
              onClick={() => {
                resetModuleLocalStates();
                if (mod.id === 'tajriba') {
                  onSelectTajribaMode(null);
                }
                onSelectModule(mod.id);
              }}
              className="group fizlab-neo-card gw-reveal cursor-pointer is-interactive text-left w-full flex flex-col justify-between min-h-[168px]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="fizlab-neo-icon">
                    <Icon size={16} strokeWidth={2} />
                  </span>
                  <div>
                    <div className="text-xs font-mono-tabular text-[#2563EB] dark:text-[#60A5FA]">
                      {mod.orderLabel} · Bo‘linma
                    </div>
                    <h3 className="fizlab-neo-heading text-base mt-0.5">
                      {mod.title}
                    </h3>
                  </div>
                </div>
                <ChevronRight
                  size={16}
                  className="text-[#2563EB] dark:text-[#60A5FA] opacity-75 transition-transform group-hover:translate-x-0.5 shrink-0 mt-1"
                />
              </div>

              <div className="fizlab-neo-well !p-3 mt-3 space-y-1.5">
                <p className="text-xs leading-relaxed text-[var(--gd-muted)]">
                  {mod.subtitle}
                </p>
                {mod.id === 'tajriba' && (
                  <div className="flex items-center gap-2 text-[11px] font-mono-tabular font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                    <Compass size={12} />
                    <span>Ichida: Opisaniya / Bajarish</span>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Inside "06. Boshqa": Extra Platform Tools (Kutubxona & AI Ustoz) */}
      {branchId === 'boshqa' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={onOpenLibrary}
            className="group fizlab-neo-card gw-reveal cursor-pointer is-interactive text-left flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="fizlab-neo-icon">
                <Library size={16} />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-mono-tabular text-[#2563EB] dark:text-[#60A5FA]">
                  Qo‘shimcha resurs
                </div>
                <div className="fizlab-neo-heading text-sm sm:text-base">
                  Kutubxona (7–11-sinf PDF)
                </div>
              </div>
            </div>
            <ChevronRight size={16} className="text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenAi}
            className="group fizlab-neo-card gw-reveal cursor-pointer is-interactive text-left flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="fizlab-neo-icon is-dark-badge">
                <Sparkles size={16} />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-mono-tabular text-[#2563EB] dark:text-[#60A5FA]">
                  Gemini Yordamchi
                </div>
                <div className="fizlab-neo-heading text-sm sm:text-base">
                  FizLab AI Ustoz
                </div>
              </div>
            </div>
            <ChevronRight size={16} className="text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
          </button>
        </div>
      )}
    </div>
  );
}
