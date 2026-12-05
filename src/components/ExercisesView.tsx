import { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { PHYSICS_EXERCISES } from '../data/molecularPhysicsData';
import { ExerciseDifficulty } from '../types/fizlab';
import {
  recordStudentActivityEvent,
  updateStudentLiveNavigation,
} from '../boshqaruv paneli/teacherService';

interface ExercisesViewProps {
  solvedIds: string[];
  onMarkSolved: (id: string) => void;
  onResetProgress: () => void;
}

type DiffFilter = 'Barchasi' | ExerciseDifficulty;

export default function ExercisesView({
  solvedIds,
  onMarkSolved,
  onResetProgress,
}: ExercisesViewProps) {
  const [diffFilter, setDiffFilter] = useState<DiffFilter>('Barchasi');
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<
    Record<string, { status: 'correct' | 'wrong'; message: string }>
  >({});
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});
  const attemptsRef = useRef<Record<string, number>>({});
  const recordedRef = useRef<Set<string>>(new Set());

  const exercises = useMemo(() => {
    if (diffFilter === 'Barchasi') return PHYSICS_EXERCISES;
    return PHYSICS_EXERCISES.filter((e) => e.difficulty === diffFilter);
  }, [diffFilter]);

  const handleCheck = (id: string) => {
    const ex = PHYSICS_EXERCISES.find((item) => item.id === id);
    if (!ex) return;

    const raw = (inputs[id] ?? '').replace(',', '.').trim();
    const val = parseFloat(raw);
    if (Number.isNaN(val)) {
      setFeedback((prev) => ({
        ...prev,
        [id]: {
          status: 'wrong',
          message: 'Iltimos, sonli qiymat kiriting.',
        },
      }));
      return;
    }

    const diffPct =
      (Math.abs(val - ex.expectedAnswer) /
        Math.max(1e-6, Math.abs(ex.expectedAnswer))) *
      100;

    if (diffPct <= ex.tolerancePercent) {
      onMarkSolved(id);
      setFeedback((prev) => ({
        ...prev,
        [id]: {
          status: 'correct',
          message: `To‘g‘ri javob! (${ex.targetSymbol} = ${ex.expectedAnswer} ${ex.targetUnit})`,
        },
      }));
      if (!recordedRef.current.has(id)) {
        recordedRef.current.add(id);
        const attempts = attemptsRef.current[id] ?? 0;
        const scorePercent =
          attempts === 0 ? 100 : Math.max(60, 100 - attempts * 15);
        void recordStudentActivityEvent({
          branchId: 'molekulyar',
          moduleType: 'amaliy',
          actionTitle: `Masala #${ex.number}: ${ex.title}`,
          kind: 'exercise',
          scorePercent,
        }).catch(() => {});
      }
    } else {
      attemptsRef.current[id] = (attemptsRef.current[id] ?? 0) + 1;
      setFeedback((prev) => ({
        ...prev,
        [id]: {
          status: 'wrong',
          message:
            'Natija kutilgan qiymatdan farq qiladi. Birliklarni (SI) va formulani qayta tekshiring.',
        },
      }));
      void updateStudentLiveNavigation(
        'molekulyar',
        'amaliy',
        `Masala #${ex.number}: yechim tekshirilmoqda`
      ).catch(() => {});
    }
  };

  return (
    <div className="h-full overflow-y-auto px-4 py-5 md:px-8 md:py-7">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] mb-1.5">
              Amaliy mashqlar · Bilimni tekshirish
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--gd-ink)] tracking-tight">
              Molekulyar fizika masalalari
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-sm font-mono-tabular text-[var(--gd-muted)]">
              Bajarilgan:{' '}
              <span className="text-[#2563EB] dark:text-[#60A5FA] font-semibold">
                {solvedIds.length} / {PHYSICS_EXERCISES.length}
              </span>
            </div>
            {solvedIds.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setFeedback({});
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] border border-[var(--gd-line)] text-xs text-[var(--gd-ink)] cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Tozalash</span>
              </button>
            )}
          </div>
        </header>

        {/* Difficulty Segmented Filter */}
        <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-full glass-panel-subtle">
          {(['Barchasi', 'Oson', "O'rta", 'Murakkab'] as DiffFilter[]).map((d) => {
            const active = diffFilter === d;
            return (
              <button
                key={d}
                type="button"
                onClick={() => setDiffFilter(d)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[var(--gd-primary)] text-[var(--gd-primary-ink)]'
                    : 'text-[var(--gd-muted)] hover:text-[var(--gd-ink)] hover:bg-[var(--gd-inner)]'
                }`}
              >
                {d}
              </button>
            );
          })}
        </div>

        {/* Exercise Cards */}
        <div className="space-y-5">
          {exercises.map((ex) => {
            const isSolved = solvedIds.includes(ex.id);
            const fb = feedback[ex.id];
            const showHint = !!openHints[ex.id];
            const showSolution = !!openSolutions[ex.id];

            return (
              <section
                key={ex.id}
                className="glass-panel rounded-3xl p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 text-[var(--gd-muted)]">
                    <span className="font-mono-tabular text-[#2563EB] dark:text-[#60A5FA] font-semibold">
                      {String(ex.number).padStart(2, '0')}-masala
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{ex.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        ex.difficulty === 'Oson'
                          ? 'text-[#2563EB] dark:text-[#60A5FA] font-medium'
                          : ex.difficulty === "O'rta"
                          ? 'text-[#B45309] dark:text-[#FBBF24] font-medium'
                          : 'text-[#DC2626] dark:text-[#F87171] font-medium'
                      }
                    >
                      {ex.difficulty}
                    </span>
                  </div>

                  {isSolved && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Yechilgan</span>
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="font-display text-lg font-bold text-[var(--gd-ink)] mb-2">
                    {ex.title}
                  </h2>
                  <p className="text-sm text-[var(--gd-muted)] leading-relaxed mb-3">
                    {ex.statement}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono-tabular text-[#2563EB] dark:text-[#60A5FA] bg-[var(--gd-inner)] border border-[var(--gd-line)] rounded-xl px-3.5 py-2.5">
                    <span className="text-[var(--gd-muted)] font-sans">
                      Berilgan:
                    </span>
                    {ex.given.map((g, i) => (
                      <span key={g}>
                        {g}
                        {i < ex.given.length - 1 ? ' ·' : ''}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="text-sm font-semibold text-[var(--gd-ink)]">
                  {ex.question}
                </div>

                {/* Answer Input + Check Row */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex items-center gap-2 flex-1 max-w-sm">
                    <span className="font-mono-tabular text-sm text-[var(--gd-muted)] shrink-0">
                      {ex.targetSymbol} =
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={inputs[ex.id] ?? ''}
                      onChange={(e) =>
                        setInputs((prev) => ({ ...prev, [ex.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleCheck(ex.id);
                      }}
                      placeholder="Javobni kiriting"
                      aria-label={`${ex.title} uchun javob (${ex.targetUnit})`}
                      className="w-full rounded-xl bg-[var(--gd-inner)] border border-[var(--gd-rim)] px-3.5 py-2.5 text-sm font-mono-tabular text-[var(--gd-ink)] placeholder:text-[var(--gd-muted)] focus:outline-none focus:border-[#2563EB] dark:focus:border-[#60A5FA]"
                    />
                    <span className="font-mono-tabular text-sm text-[var(--gd-muted)] shrink-0">
                      {ex.targetUnit}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCheck(ex.id)}
                      className="px-4 py-2.5 rounded-full bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white font-semibold text-sm shadow-sm hover:brightness-110 transition cursor-pointer whitespace-nowrap"
                    >
                      Tekshirish
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setOpenHints((prev) => ({ ...prev, [ex.id]: !prev[ex.id] }))
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] border border-[var(--gd-line)] text-xs font-medium text-[var(--gd-ink)] cursor-pointer whitespace-nowrap transition-colors"
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-[#B45309] dark:text-[#FBBF24]" />
                      <span>Maslahat</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setOpenSolutions((prev) => ({
                          ...prev,
                          [ex.id]: !prev[ex.id],
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] border border-[var(--gd-line)] text-xs font-medium text-[var(--gd-ink)] cursor-pointer whitespace-nowrap transition-colors"
                    >
                      <span>Yechim</span>
                      {showSolution ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Validation Feedback */}
                {fb && (
                  <div
                    className={`flex items-center gap-2 text-xs font-medium rounded-xl px-3.5 py-2.5 border ${
                      fb.status === 'correct'
                        ? 'bg-[#2563EB]/12 dark:bg-[#60A5FA]/14 border-[#2563EB]/30 dark:border-[#60A5FA]/35 text-[#2563EB] dark:text-[#60A5FA]'
                        : 'bg-[#DC2626]/12 dark:bg-[#F87171]/14 border-[#DC2626]/30 dark:border-[#F87171]/35 text-[#DC2626] dark:text-[#F87171]'
                    }`}
                  >
                    {fb.status === 'correct' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{fb.message}</span>
                  </div>
                )}

                {showHint && (
                  <div className="rounded-2xl bg-[#B45309]/10 dark:bg-[#FBBF24]/12 border border-[#B45309]/25 dark:border-[#FBBF24]/30 px-4 py-3 text-xs text-[var(--gd-ink)]">
                    <span className="font-semibold text-[#B45309] dark:text-[#FBBF24]">
                      Maslahat:{' '}
                    </span>
                    {ex.hint}
                  </div>
                )}

                {showSolution && (
                  <div className="rounded-2xl bg-[var(--gd-inner)] border border-[var(--gd-line)] p-4 space-y-1.5">
                    <div className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] mb-1">
                      Yechish bosqichlari:
                    </div>
                    {ex.solutionSteps.map((step, i) => (
                      <div
                        key={step}
                        className="text-xs font-mono-tabular text-[var(--gd-ink)] leading-relaxed"
                      >
                        {i + 1}. {step}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
