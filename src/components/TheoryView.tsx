import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ClipboardList,
  FlaskConical,
  Video,
} from 'lucide-react';
import { THEORY_TOPICS } from '../data/molecularPhysicsData';
import { LabExperimentId } from '../types/fizlab';

interface TheoryViewProps {
  onOpenLab: (labId: LabExperimentId) => void;
}

type TheorySubSection = 'all' | 'info' | 'video' | 'tests';

const SUB_SECTIONS: {
  id: Exclude<TheorySubSection, 'all'>;
  title: string;
  icon: typeof BookOpen;
}[] = [
  {
    id: 'info',
    title: 'Mavzu bo‘yicha nazariy ma’lumotlar',
    icon: BookOpen,
  },
  {
    id: 'video',
    title: 'Shu mavzuni video darsligi',
    icon: Video,
  },
  {
    id: 'tests',
    title: 'Shu mavzuga oid testlar',
    icon: ClipboardList,
  },
];

export default function TheoryView({ onOpenLab }: TheoryViewProps) {
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    THEORY_TOPICS[0].id
  );
  const [activeSubSection, setActiveSubSection] =
    useState<TheorySubSection>('all');

  const topic =
    THEORY_TOPICS.find((t) => t.id === selectedTopicId) ?? THEORY_TOPICS[0];

  const visibleSections =
    activeSubSection === 'all'
      ? SUB_SECTIONS
      : SUB_SECTIONS.filter((s) => s.id === activeSubSection);

  return (
    <div className="h-full overflow-y-auto px-4 py-5 md:px-8 md:py-7">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Section Heading */}
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] mb-1.5">
              Nazariy qism · Molekulyar fizika
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--gd-ink)] tracking-tight">
              {topic.title}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => onOpenLab(topic.relatedLab)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white font-semibold text-sm shadow-sm hover:brightness-110 transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <FlaskConical className="w-4 h-4" />
            <span>3D laboratoriyada ko‘rish</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </header>

        {/* Topic Selector Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {THEORY_TOPICS.map((item, idx) => {
            const active = item.id === topic.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedTopicId(item.id)}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'glass-panel border-[#2563EB]/55 dark:border-[#60A5FA]/55 text-[var(--gd-ink)]'
                    : 'bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] border-[var(--gd-line)] text-[var(--gd-muted)] hover:text-[var(--gd-ink)]'
                }`}
              >
                <div className="text-[11px] font-mono-tabular text-[#2563EB] dark:text-[#60A5FA] mb-1">
                  0{idx + 1}-mavzu
                </div>
                <div className="text-sm font-semibold leading-snug line-clamp-2">
                  {item.title}
                </div>
              </button>
            );
          })}
        </div>

        {/* Sub-section Filter Tabs */}
        <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-full glass-panel-subtle">
          <button
            type="button"
            onClick={() => setActiveSubSection('all')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeSubSection === 'all'
                ? 'bg-[var(--gd-primary)] text-[var(--gd-primary-ink)]'
                : 'text-[var(--gd-muted)] hover:text-[var(--gd-ink)] hover:bg-[var(--gd-inner)]'
            }`}
          >
            Barcha bo‘limlar
          </button>
          {SUB_SECTIONS.map((sec) => {
            const active = activeSubSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSubSection(sec.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--gd-primary)] text-[var(--gd-primary-ink)]'
                    : 'text-[var(--gd-muted)] hover:text-[var(--gd-ink)] hover:bg-[var(--gd-inner)]'
                }`}
              >
                {sec.title}
              </button>
            );
          })}
        </div>

        {/* Section Containers with real topic info or explicit Tez orada notice */}
        <div className="space-y-5">
          {visibleSections.map((sec) => {
            const Icon = sec.icon;
            return (
              <section
                key={`${topic.id}-${sec.id}`}
                aria-label={sec.title}
                className="glass-panel rounded-3xl p-6 md:p-7"
              >
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-[var(--gd-line)]">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#2563EB]/14 dark:bg-[#60A5FA]/16 border border-[#2563EB]/25 dark:border-[#60A5FA]/30 flex items-center justify-center text-[#2563EB] dark:text-[#60A5FA] shrink-0">
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--gd-ink)]">
                      {sec.title}
                    </h2>
                  </div>
                  {sec.id !== 'info' && (
                    <span className="rounded-full bg-amber-500/12 border border-amber-500/30 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300 shrink-0">
                      Tez orada
                    </span>
                  )}
                </div>

                {sec.id === 'info' ? (
                  <div className="mt-5 space-y-4">
                    <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--gd-ink)]/90">
                      {topic.summary}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {topic.keyEquations.map((eq) => (
                        <div
                          key={eq.expression}
                          className="rounded-2xl border border-[var(--gd-line)] bg-[var(--gd-inner)] p-3.5"
                        >
                          <div className="font-mono-tabular text-sm font-bold text-[#2563EB] dark:text-[#60A5FA]">
                            {eq.expression}
                          </div>
                          <div className="mt-1 text-xs text-[var(--gd-muted)]">
                            {eq.meaning}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="mt-5 rounded-2xl border border-dashed border-[var(--gd-rim)] bg-[var(--gd-inner)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-sm font-semibold text-[var(--gd-ink)]">
                        {sec.id === 'video'
                          ? 'Video darslik tez orada qo‘shiladi'
                          : 'Mavzu bo‘yicha tezkor testlar tez orada qo‘shiladi'}
                      </div>
                      <p className="text-xs text-[var(--gd-muted)] leading-relaxed">
                        Hozircha bu mavzuni interaktiv 3D laboratoriya stendida sinab ko‘rishingiz mumkin.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenLab(topic.relatedLab)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition cursor-pointer shrink-0"
                    >
                      <span>3D laboratoriyani ochish</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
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
