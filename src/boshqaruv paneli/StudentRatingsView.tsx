import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpenCheck,
  Calculator,
  FlaskConical,
  GraduationCap,
  Layers,
  LineChart as LineChartIcon,
  Plus,
  TrendingUp,
} from 'lucide-react';
import {
  buildAllGradeRatingSummaries,
  computeGradeStudentRatings,
  formatRelativeUzbekTime,
  getMasteryBand,
  normalizeGroupName,
  type ActivityLogRecord,
  type StudentGrade,
  type StudentProfileRecord,
  type StudentRatingEntry,
} from './teacherStatsUtils';

interface StudentRatingsViewProps {
  students: readonly StudentProfileRecord[];
  activityLogs: readonly ActivityLogRecord[];
  onSelectStudent: (studentId: string) => void;
  onOpenAddStudent: (grade?: StudentGrade) => void;
}

type ChartMode = 'breakdown' | 'overall';

const Y_AXIS_TICKS = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10] as const;
const PLOT_HEIGHT = 270;
const PLOT_TOP_PAD = 10;
const PLOT_INNER_HEIGHT = PLOT_HEIGHT - PLOT_TOP_PAD; // 260px -> 26px per 10%

const SERIES_COLORS = {
  test: '#2EB3D6',
  lab: '#EC268F',
  practice: '#34D399',
  overall: '#38BDF8',
} as const;

function formatShortStudentName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'O‘quvchi';
  if (parts.length === 1) {
    return parts[0].length > 12 ? `${parts[0].slice(0, 11)}…` : parts[0];
  }
  const first = parts[0].length > 10 ? `${parts[0].slice(0, 9)}…` : parts[0];
  const lastInitial = parts[1][0]?.toUpperCase() ?? '';
  return `${first} ${lastInitial}.`;
}

function scoreToSvgY(score: number): number {
  const clamped = Math.max(0, Math.min(100, score));
  return PLOT_TOP_PAD + ((100 - clamped) / 100) * PLOT_INNER_HEIGHT;
}

export default function StudentRatingsView({
  students,
  activityLogs,
  onSelectStudent,
  onOpenAddStudent,
}: StudentRatingsViewProps) {
  const allGradeSummaries = useMemo(
    () => buildAllGradeRatingSummaries(students, activityLogs),
    [students, activityLogs]
  );

  const [selectedGrade, setSelectedGrade] = useState<StudentGrade>(() => {
    const populated = allGradeSummaries.find((g) => g.studentCount > 0);
    return populated?.grade ?? '9-sinf';
  });
  const [hasPickedGrade, setHasPickedGrade] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<string>('Barchasi');
  const [chartMode, setChartMode] = useState<ChartMode>('breakdown');
  const [focusedStudentId, setFocusedStudentId] = useState<string | null>(null);

  // When students load asynchronously from Firestore, auto-focus first grade with students unless user picked one
  useEffect(() => {
    if (hasPickedGrade) return;
    const populated = allGradeSummaries.find((g) => g.studentCount > 0);
    if (populated && populated.grade !== selectedGrade) {
      setSelectedGrade(populated.grade);
    }
  }, [allGradeSummaries, hasPickedGrade, selectedGrade]);

  const gradeReport = useMemo(
    () => computeGradeStudentRatings(students, activityLogs, selectedGrade, selectedGroup),
    [students, activityLogs, selectedGrade, selectedGroup]
  );

  useEffect(() => {
    if (
      selectedGroup !== 'Barchasi' &&
      !gradeReport.groups.some((g) => g.toLowerCase() === selectedGroup.toLowerCase())
    ) {
      setSelectedGroup('Barchasi');
    }
  }, [gradeReport.groups, selectedGroup]);

  const focusedEntry: StudentRatingEntry | null = useMemo(() => {
    if (gradeReport.entries.length === 0) return null;
    if (focusedStudentId) {
      const match = gradeReport.entries.find((e) => e.student.uid === focusedStudentId);
      if (match) return match;
    }
    return gradeReport.entries[0] ?? null;
  }, [gradeReport.entries, focusedStudentId]);

  const handleChooseGrade = (grade: StudentGrade) => {
    setHasPickedGrade(true);
    setSelectedGrade(grade);
    setSelectedGroup('Barchasi');
    setFocusedStudentId(null);
  };

  // Line chart geometry calculations (matching clean cartesian grid from reference)
  const plotGeometry = useMemo(() => {
    const count = gradeReport.entries.length;
    const plotWidth = Math.max(680, count * 92);
    const padX = count === 1 ? plotWidth / 2 : Math.min(54, Math.max(36, plotWidth / (count * 2)));
    const innerW = Math.max(1, plotWidth - padX * 2);
    const points = gradeReport.entries.map((entry, idx) => {
      const x =
        count === 1
          ? plotWidth / 2
          : padX + (idx / Math.max(1, count - 1)) * innerW;
      return {
        entry,
        x,
        yTest: scoreToSvgY(entry.testScore),
        yLab: scoreToSvgY(entry.labScore),
        yPractice: scoreToSvgY(entry.practiceScore),
        yOverall: scoreToSvgY(entry.overallScore),
      };
    });

    // Extra vertical gridlines so 1-2 student views still have a full clean grid
    const gridVerticalXs: number[] =
      count >= 4
        ? points.map((p) => p.x)
        : [0.1, 0.25, 0.4, 0.55, 0.7, 0.85, 1.0].map((r) => r * plotWidth);

    const colHitWidth =
      count <= 1
        ? 116
        : Math.max(66, Math.min(110, innerW / Math.max(1, count - 1)));

    return {
      plotWidth,
      points,
      gridVerticalXs,
      colHitWidth,
      testPolyline: points.map((p) => `${p.x.toFixed(1)},${p.yTest.toFixed(1)}`).join(' '),
      labPolyline: points.map((p) => `${p.x.toFixed(1)},${p.yLab.toFixed(1)}`).join(' '),
      practicePolyline: points
        .map((p) => `${p.x.toFixed(1)},${p.yPractice.toFixed(1)}`)
        .join(' '),
      overallPolyline: points
        .map((p) => `${p.x.toFixed(1)},${p.yOverall.toFixed(1)}`)
        .join(' '),
    };
  }, [gradeReport.entries]);

  return (
    <div className="space-y-4">
      {/* Grade Partition Selector (7-sinf .. 11-sinf) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="tablist"
          aria-label="Reyting sinflar kategoriyasi"
          className="flex items-center gap-2 overflow-x-auto py-1 px-0.5"
        >
          {allGradeSummaries.map((summary) => {
            const isActive = selectedGrade === summary.grade;
            return (
              <button
                key={summary.grade}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleChooseGrade(summary.grade)}
                className={`fizlab-grade-btn !min-h-[36px] !px-3.5 !py-1.5 !rounded-xl text-xs font-bold whitespace-nowrap shrink-0 ${
                  isActive ? 'is-active' : ''
                }`}
              >
                <GraduationCap size={14} aria-hidden="true" />
                <span>{summary.grade}</span>
                <span className="font-mono-tabular opacity-90">
                  ({summary.studentCount})
                </span>
              </button>
            );
          })}
        </div>

        {/* Chart Mode Toggle */}
        <div
          className="fizlab-rating-seg shrink-0"
          role="group"
          aria-label="Diagramma ko‘rinish turi"
        >
          <button
            type="button"
            onClick={() => setChartMode('breakdown')}
            aria-pressed={chartMode === 'breakdown'}
            className={`fizlab-rating-seg-btn ${chartMode === 'breakdown' ? 'is-active' : ''}`}
          >
            <LineChartIcon size={13} aria-hidden="true" />
            <span>Yo‘nalishlar</span>
          </button>
          <button
            type="button"
            onClick={() => setChartMode('overall')}
            aria-pressed={chartMode === 'overall'}
            className={`fizlab-rating-seg-btn ${chartMode === 'overall' ? 'is-active' : ''}`}
          >
            <TrendingUp size={13} aria-hidden="true" />
            <span>Umumiy</span>
          </button>
        </div>
      </div>

      {/* Group Filter Strip inside active grade if multiple groups exist */}
      {gradeReport.groups.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-[#BAE6FD] mr-1 inline-flex items-center gap-1">
            <Layers size={12} aria-hidden="true" />
            Guruhlar:
          </span>
          <button
            type="button"
            onClick={() => setSelectedGroup('Barchasi')}
            className={`fizlab-grade-btn !min-h-[30px] !px-3 !py-1 !rounded-xl text-xs font-bold whitespace-nowrap shrink-0 ${
              selectedGroup === 'Barchasi' ? 'is-active' : ''
            }`}
          >
            Barchasi
          </button>
          {gradeReport.groups.map((grp) => {
            const active = selectedGroup.toLowerCase() === grp.toLowerCase();
            return (
              <button
                key={grp}
                type="button"
                onClick={() => setSelectedGroup(grp)}
                className={`fizlab-grade-btn !min-h-[30px] !px-3 !py-1 !rounded-xl text-xs font-bold whitespace-nowrap shrink-0 ${
                  active ? 'is-active' : ''
                }`}
              >
                {grp}
              </button>
            );
          })}
        </div>
      )}

      {/* Compact Grade Averages Strip */}
      <div className="fizlab-neo-well !px-4 !py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Award size={16} className="text-[#FBBF24] shrink-0" aria-hidden="true" />
          <span className="text-xs sm:text-sm font-bold text-white">
            {selectedGrade} reyting ko‘rsatkichlari
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-mono-tabular">
          <span className="text-slate-200">
            O‘quvchilar: <strong className="text-white">{gradeReport.studentCount}</strong>
          </span>
          <span className="text-[#7DD3FC]">
            Testlar: <strong>{gradeReport.averageTest}%</strong>
          </span>
          <span className="text-[#F9A8D4]">
            Laboratoriya: <strong>{gradeReport.averageLab}%</strong>
          </span>
          <span className="text-[#6EE7B7]">
            Amaliy: <strong>{gradeReport.averagePractice}%</strong>
          </span>
          <span className="text-white">
            Umumiy o‘rtacha: <strong className="text-[#38BDF8]">{gradeReport.averageOverall}%</strong>
          </span>
        </div>
      </div>

      {gradeReport.entries.length === 0 ? (
        <div className="fizlab-neo-card !p-6 text-center space-y-3">
          <div className="text-sm font-bold text-white">
            {selectedGrade}da hozircha o‘quvchi ro‘yxatdan o‘tmagan
          </div>
          <p className="text-xs text-[var(--gd-muted)] max-w-md mx-auto">
            O‘quvchi qo‘shilganidan va test, laboratoriya yoki amaliy mashg‘ulot bajarganidan so‘ng chiziqli reyting diagrammasi avtomatik shakllanadi.
          </p>
          <button
            type="button"
            onClick={() => onOpenAddStudent(selectedGrade)}
            className="gd-primary-pill !min-h-[36px] !px-4 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus size={14} aria-hidden="true" />
            <span>{selectedGrade}ga o‘quvchi qo‘shish</span>
          </button>
        </div>
      ) : (
        <>
          {/* Clean Cartesian Line Chart Card (styled after reference Line Chart) */}
          <div className="fizlab-rating-chart-well p-4 sm:p-5 space-y-3.5">
            {/* Title & Subtitle + Thin Divider */}
            <div className="pb-2.5 border-b border-white/15 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
                  {selectedGrade} reyting chiziqli diagrammasi
                </h2>
                <p className="text-[11px] text-[var(--gd-muted)] mt-0.5">
                  Test topshiriqlari, laboratoriya va amaliy mashg‘ulot natijalariga ko‘ra real vaqtli ko‘rsatkichlar (0%–100%)
                </p>
              </div>
              {focusedEntry && (
                <div className="flex flex-wrap items-center gap-2.5 text-[11.5px] font-mono-tabular bg-[#051232]/70 border border-white/10 rounded-xl px-3 py-1.5">
                  <span className="font-bold text-[#FBBF24]">#{focusedEntry.rank}</span>
                  <span className="font-sans font-bold text-white">
                    {focusedEntry.student.displayName}
                  </span>
                  <span className="text-[#7DD3FC]">
                    Test: <strong>{focusedEntry.testScore}%</strong>
                  </span>
                  <span className="text-[#F9A8D4]">
                    Lab: <strong>{focusedEntry.labScore}%</strong>
                  </span>
                  <span className="text-[#6EE7B7]">
                    Amaliy: <strong>{focusedEntry.practiceScore}%</strong>
                  </span>
                  <span className="text-white font-bold">
                    Umumiy: {focusedEntry.overallScore}%
                  </span>
                </div>
              )}
            </div>

            {/* Line Chart Canvas: Left Y-Axis (100%..10%) + Cartesian Grid + SVG Lines/Dots + X Labels */}
            <div className="flex items-start gap-2 pt-1">
              {/* Left Y-Axis Labels (100% down to 10%) */}
              <div
                aria-hidden="true"
                className="relative shrink-0 w-9 sm:w-10 font-mono-tabular text-[10.5px] text-[var(--gd-muted)] select-none"
                style={{ height: `${PLOT_HEIGHT}px` }}
              >
                {Y_AXIS_TICKS.map((tick) => (
                  <span
                    key={tick}
                    className="absolute right-1 -translate-y-1/2 leading-none"
                    style={{ top: `${scoreToSvgY(tick)}px` }}
                  >
                    {tick}%
                  </span>
                ))}
              </div>

              {/* Horizontally Scrollable Plot Area */}
              <div className="flex-1 min-w-0 overflow-x-auto pb-1">
                <div
                  className="relative"
                  style={{ width: `${plotGeometry.plotWidth}px` }}
                >
                  {/* SVG Coordinate Grid, Straight Lines, and Undivided Solid Dots */}
                  <svg
                    width={plotGeometry.plotWidth}
                    height={PLOT_HEIGHT}
                    viewBox={`0 0 ${plotGeometry.plotWidth} ${PLOT_HEIGHT}`}
                    className="block overflow-visible pointer-events-none"
                    role="img"
                    aria-label={`${selectedGrade} o‘quvchilari chiziqli reyting diagrammasi`}
                  >
                    {/* Outer Frame & Horizontal Gridlines (100%..10% + 0% baseline) */}
                    {[...Y_AXIS_TICKS, 0].map((tick) => {
                      const y = scoreToSvgY(tick);
                      const isBottom = tick === 0;
                      return (
                        <line
                          key={`h-${tick}`}
                          x1={0}
                          y1={y}
                          x2={plotGeometry.plotWidth}
                          y2={y}
                          stroke={
                            isBottom
                              ? 'rgba(186, 230, 253, 0.34)'
                              : 'rgba(186, 230, 253, 0.13)'
                          }
                          strokeWidth={isBottom ? 1.25 : 1}
                        />
                      );
                    })}

                    {/* Left & Right Plot Frame Borders + Vertical Gridlines */}
                    <line
                      x1={0.5}
                      y1={PLOT_TOP_PAD}
                      x2={0.5}
                      y2={PLOT_HEIGHT}
                      stroke="rgba(186, 230, 253, 0.20)"
                      strokeWidth={1}
                    />
                    <line
                      x1={plotGeometry.plotWidth - 0.5}
                      y1={PLOT_TOP_PAD}
                      x2={plotGeometry.plotWidth - 0.5}
                      y2={PLOT_HEIGHT}
                      stroke="rgba(186, 230, 253, 0.20)"
                      strokeWidth={1}
                    />
                    {plotGeometry.gridVerticalXs.map((vx, i) => (
                      <line
                        key={`v-${i}`}
                        x1={vx}
                        y1={PLOT_TOP_PAD}
                        x2={vx}
                        y2={PLOT_HEIGHT}
                        stroke="rgba(186, 230, 253, 0.13)"
                        strokeWidth={1}
                      />
                    ))}

                    {/* Active Student Vertical Guide */}
                    {focusedEntry &&
                      plotGeometry.points
                        .filter((p) => p.entry.student.uid === focusedEntry.student.uid)
                        .map((p) => (
                          <line
                            key={`active-v-${p.entry.student.uid}`}
                            x1={p.x}
                            y1={PLOT_TOP_PAD}
                            x2={p.x}
                            y2={PLOT_HEIGHT}
                            stroke="rgba(125, 211, 252, 0.42)"
                            strokeWidth={1.5}
                            strokeDasharray="4 3"
                          />
                        ))}

                    {chartMode === 'breakdown' ? (
                      <>
                        {/* Straight Non-Expanded Color Polylines */}
                        {plotGeometry.points.length >= 2 && (
                          <>
                            <polyline
                              fill="none"
                              stroke={SERIES_COLORS.practice}
                              strokeWidth={2.2}
                              strokeLinejoin="round"
                              strokeLinecap="round"
                              points={plotGeometry.practicePolyline}
                            />
                            <polyline
                              fill="none"
                              stroke={SERIES_COLORS.lab}
                              strokeWidth={2.2}
                              strokeLinejoin="round"
                              strokeLinecap="round"
                              points={plotGeometry.labPolyline}
                            />
                            <polyline
                              fill="none"
                              stroke={SERIES_COLORS.test}
                              strokeWidth={2.3}
                              strokeLinejoin="round"
                              strokeLinecap="round"
                              points={plotGeometry.testPolyline}
                            />
                          </>
                        )}

                        {/* Undivided Solid Dots at Every Vertex */}
                        {plotGeometry.points.map((pt) => {
                          const isFocused =
                            focusedEntry?.student.uid === pt.entry.student.uid;
                          const r = isFocused ? 5.8 : 4.2;
                          return (
                            <g key={pt.entry.student.uid}>
                              <circle
                                cx={pt.x}
                                cy={pt.yPractice}
                                r={r}
                                fill={SERIES_COLORS.practice}
                                stroke="#07163B"
                                strokeWidth={1.5}
                                className="fizlab-line-dot"
                              />
                              <circle
                                cx={pt.x}
                                cy={pt.yLab}
                                r={r}
                                fill={SERIES_COLORS.lab}
                                stroke="#07163B"
                                strokeWidth={1.5}
                                className="fizlab-line-dot"
                              />
                              <circle
                                cx={pt.x}
                                cy={pt.yTest}
                                r={r}
                                fill={SERIES_COLORS.test}
                                stroke="#07163B"
                                strokeWidth={1.5}
                                className="fizlab-line-dot"
                              />
                            </g>
                          );
                        })}
                      </>
                    ) : (
                      <>
                        {plotGeometry.points.length >= 2 && (
                          <polyline
                            fill="none"
                            stroke={SERIES_COLORS.overall}
                            strokeWidth={2.5}
                            strokeLinejoin="round"
                            strokeLinecap="round"
                            points={plotGeometry.overallPolyline}
                          />
                        )}
                        {plotGeometry.points.map((pt) => {
                          const isFocused =
                            focusedEntry?.student.uid === pt.entry.student.uid;
                          const r = isFocused ? 6.4 : 4.8;
                          return (
                            <g key={pt.entry.student.uid}>
                              <circle
                                cx={pt.x}
                                cy={pt.yOverall}
                                r={r}
                                fill={SERIES_COLORS.overall}
                                stroke="#07163B"
                                strokeWidth={1.6}
                                className="fizlab-line-dot"
                              />
                            </g>
                          );
                        })}
                      </>
                    )}
                  </svg>

                  {/* Interactive Column Hit-Targets & Clean Bottom X-Axis Labels */}
                  <div
                    className="relative w-full"
                    style={{ height: '42px' }}
                  >
                    {plotGeometry.points.map((pt) => {
                      const isFocused =
                        focusedEntry?.student.uid === pt.entry.student.uid;
                      return (
                        <button
                          key={`hit-${pt.entry.student.uid}`}
                          type="button"
                          onMouseEnter={() => setFocusedStudentId(pt.entry.student.uid)}
                          onFocus={() => setFocusedStudentId(pt.entry.student.uid)}
                          onClick={() => onSelectStudent(pt.entry.student.uid)}
                          title={`${pt.entry.student.displayName} — batafsil ma’lumot`}
                          className={`fizlab-line-hitcol absolute bottom-0 z-10 -translate-x-1/2 ${
                            isFocused ? 'is-selected' : ''
                          }`}
                          style={{
                            left: `${pt.x}px`,
                            width: `${plotGeometry.colHitWidth}px`,
                            height: `${PLOT_HEIGHT + 40}px`,
                          }}
                        >
                          <div className="text-center leading-tight pointer-events-none">
                            <div className="text-[11px] font-semibold text-white whitespace-nowrap">
                              {formatShortStudentName(pt.entry.student.displayName)}
                            </div>
                            <div className="font-mono-tabular text-[10px] text-[#7DD3FC]">
                              #{pt.entry.rank} · {normalizeGroupName(pt.entry.student.groupName)}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom-Left Dot Legend matching Reference Chart */}
            <div className="pl-11 pt-1 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold">
              {chartMode === 'breakdown' ? (
                <>
                  <span className="inline-flex items-center gap-2 text-[#BAE6FD]">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                      style={{ backgroundColor: SERIES_COLORS.test }}
                      aria-hidden="true"
                    />
                    <span>Test topshiriqlari (40%)</span>
                  </span>
                  <span className="inline-flex items-center gap-2 text-[#F9A8D4]">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                      style={{ backgroundColor: SERIES_COLORS.lab }}
                      aria-hidden="true"
                    />
                    <span>Laboratoriya ishlari (30%)</span>
                  </span>
                  <span className="inline-flex items-center gap-2 text-[#6EE7B7]">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                      style={{ backgroundColor: SERIES_COLORS.practice }}
                      aria-hidden="true"
                    />
                    <span>Amaliy mashg‘ulotlar (30%)</span>
                  </span>
                </>
              ) : (
                <span className="inline-flex items-center gap-2 text-[#BAE6FD]">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                    style={{ backgroundColor: SERIES_COLORS.overall }}
                    aria-hidden="true"
                  />
                  <span>Umumiy reyting (0%–100%)</span>
                </span>
              )}
            </div>
          </div>

          {/* Ranked Student List for Selected Grade */}
          <div className="fizlab-neo-card !p-3.5 sm:!p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--gd-line)]">
              <div className="text-xs sm:text-sm font-bold text-white">
                {selectedGrade} o‘quvchilar ro‘yxati va reyting natijalari
              </div>
              <span className="text-[11px] text-[var(--gd-muted)]">
                Batafsil monitoring uchun o‘quvchini bosing
              </span>
            </div>

            <div className="divide-y divide-[var(--gd-line)] rounded-xl border border-[var(--gd-line)] bg-[#08163A]/55 overflow-hidden">
              {gradeReport.entries.map((entry) => {
                const { student } = entry;
                const band = getMasteryBand(entry.overallScore);
                const rankBadgeClass =
                  entry.rank === 1
                    ? 'bg-amber-400/20 text-[#FDE68A] border-amber-300/45'
                    : entry.rank === 2
                      ? 'bg-sky-400/20 text-[#BAE6FD] border-sky-300/45'
                      : entry.rank === 3
                        ? 'bg-emerald-400/20 text-[#A7F3D0] border-emerald-300/45'
                        : 'bg-white/5 text-slate-300 border-white/15';

                return (
                  <button
                    key={student.uid}
                    type="button"
                    onClick={() => onSelectStudent(student.uid)}
                    className="w-full text-left px-3.5 py-3 hover:bg-[#0E2457]/65 transition-colors cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`font-mono-tabular text-xs font-extrabold h-7 w-7 rounded-lg border flex items-center justify-center shrink-0 ${rankBadgeClass}`}
                      >
                        {entry.rank}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-xs sm:text-[13px] text-white truncate">
                            {student.displayName}
                          </span>
                          <span className="text-[11px] text-[#7DD3FC] font-semibold">
                            {normalizeGroupName(student.groupName) || student.groupName}
                          </span>
                          <span className="text-[11px] text-[var(--gd-muted)] font-mono-tabular">
                            · {formatRelativeUzbekTime(student.updatedAtMs)}
                          </span>
                        </div>
                        <div className="text-[11px] text-[var(--gd-muted)] truncate mt-0.5">
                          Hozir: {student.lastActionLabel}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-2.5 sm:gap-4 shrink-0 font-mono-tabular text-xs">
                      <div className="min-w-[68px]">
                        <div className="flex items-center gap-1 text-[10px] text-[#7DD3FC]">
                          <BookOpenCheck size={11} aria-hidden="true" />
                          <span>Test</span>
                        </div>
                        <div className="font-bold text-white">
                          {entry.testScore}%{' '}
                          <span className="text-[10px] font-normal text-[var(--gd-muted)]">
                            ({entry.testsCount})
                          </span>
                        </div>
                      </div>

                      <div className="min-w-[68px]">
                        <div className="flex items-center gap-1 text-[10px] text-[#F9A8D4]">
                          <FlaskConical size={11} aria-hidden="true" />
                          <span>Lab</span>
                        </div>
                        <div className="font-bold text-white">
                          {entry.labScore}%{' '}
                          <span className="text-[10px] font-normal text-[var(--gd-muted)]">
                            ({entry.labsCount})
                          </span>
                        </div>
                      </div>

                      <div className="min-w-[68px]">
                        <div className="flex items-center gap-1 text-[10px] text-[#6EE7B7]">
                          <Calculator size={11} aria-hidden="true" />
                          <span>Amaliy</span>
                        </div>
                        <div className="font-bold text-white">
                          {entry.practiceScore}%{' '}
                          <span className="text-[10px] font-normal text-[var(--gd-muted)]">
                            ({entry.practiceCount})
                          </span>
                        </div>
                      </div>

                      <div className="min-w-[74px] text-right">
                        <div className="text-[10px] text-[var(--gd-muted)]">
                          {band.label}
                        </div>
                        <div className="font-extrabold text-sm text-[#38BDF8]">
                          {entry.overallScore}%
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
