import { ArrowLeft, ChevronRight, Compass, FlaskConical } from 'lucide-react';
import {
  getLaboratorySubSectionById,
  LABORATORY_SUBSECTIONS,
  type LaboratorySubSectionId,
} from '../data/laboratorySectionsData';
import { PRACTICAL_LABS } from '../data/practicalLabsData';
import type { FizLabTheme } from '../types/fizlab';
import PracticalLabsView from './PracticalLabsView';

interface LaboratorySectionsViewProps {
  selectedSubSectionId: LaboratorySubSectionId | null;
  onSelectSubSectionId: (id: LaboratorySubSectionId | null) => void;
  onBackToSections: () => void;
  theme?: FizLabTheme;
}

export default function LaboratorySectionsView({
  selectedSubSectionId,
  onSelectSubSectionId,
  onBackToSections,
  theme = 'light',
}: LaboratorySectionsViewProps) {
  const activeSubSection = getLaboratorySubSectionById(selectedSubSectionId);

  if (activeSubSection?.id === 'amaliy-mashgulotlar') {
    return (
      <PracticalLabsView
        onBack={() => onSelectSubSectionId(null)}
        theme={theme}
      />
    );
  }

  // Tez orada notice for Laboratoriya mashg'ulotlari
  if (activeSubSection) {
    return (
      <div className="w-full max-w-[880px] mx-auto my-auto py-2 space-y-4">
        <div className="fizlab-neo-card gw-reveal">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="fizlab-neo-icon">
                <FlaskConical size={16} strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-mono-tabular text-[#2563EB]/90 dark:text-[#60A5FA]/90">
                  Laboratoriya · {activeSubSection.code}
                </div>
                <h2 className="fizlab-neo-heading text-base sm:text-lg leading-snug">
                  {activeSubSection.title}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectSubSectionId(null)}
              className="fizlab-neo-btn !w-auto !m-0 !px-4 !py-2 text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Orqaga</span>
            </button>
          </div>

          <div
            className="fizlab-neo-well !p-6 sm:!p-8 min-h-[260px] flex flex-col items-center justify-center text-center space-y-3"
            aria-label={activeSubSection.ariaLabel}
          >
            <span className="rounded-full bg-amber-500/12 border border-amber-500/30 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
              Tez orada
            </span>
            <h3 className="font-display text-base font-bold text-[var(--gd-ink)]">
              Qo‘shimcha laboratoriya ishlari tez orada qo‘shiladi
            </h3>
            <p className="max-w-md text-xs sm:text-sm leading-relaxed text-[var(--gd-muted)]">
              Hozircha 9-sinf amaliy mashg‘ulotlari va 3D WebGL stendlaridan foydalanishingiz mumkin.
            </p>
            <button
              type="button"
              onClick={() => onSelectSubSectionId('amaliy-mashgulotlar')}
              className="fizlab-neo-btn !w-auto !m-0 !px-5 !py-2 text-xs cursor-pointer"
            >
              Amaliy mashg‘ulotlarga o‘tish
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Two-card split inside Laboratoriya: Amaliy mashg'ulotlar & Laboratoriya mashg'ulotlari
  return (
    <div className="w-full max-w-[880px] mx-auto my-auto py-2 space-y-4">
      <div className="flex items-center justify-between gap-3 px-1 gw-reveal">
        <div className="flex items-center gap-3 min-w-0">
          <span className="fizlab-neo-icon">
            <FlaskConical size={16} strokeWidth={2} aria-hidden="true" />
          </span>
          <h2 className="fizlab-neo-heading">Laboratoriya</h2>
        </div>

        <button
          type="button"
          onClick={onBackToSections}
          className="fizlab-neo-btn !w-auto !m-0 !px-4 !py-2 text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          <span>Orqaga</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {LABORATORY_SUBSECTIONS.map((sub) => {
          const isPractical = sub.id === 'amaliy-mashgulotlar';
          const Icon = isPractical ? Compass : FlaskConical;
          return (
            <button
              key={sub.id}
              type="button"
              data-lab-subsection={sub.id}
              onClick={() => onSelectSubSectionId(sub.id)}
              className="group fizlab-neo-card gw-reveal cursor-pointer is-interactive text-left w-full flex flex-col"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="fizlab-neo-icon">
                    <Icon size={16} strokeWidth={2} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-mono-tabular text-[var(--gd-muted)]">
                      {sub.code} · Bo‘lim
                    </div>
                    <div className="fizlab-neo-heading text-sm sm:text-base leading-snug mt-0.5">
                      {sub.title}
                    </div>
                  </div>
                </div>

                <ChevronRight
                  size={16}
                  className="text-[#2563EB] dark:text-[#60A5FA] opacity-75 transition-transform duration-150 group-hover:translate-x-0.5 shrink-0 mt-1"
                  aria-hidden="true"
                />
              </div>

              {isPractical ? (
                <div className="fizlab-neo-well min-h-[160px] mt-auto flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    {PRACTICAL_LABS.map((lab) => (
                      <div
                        key={lab.id}
                        className="flex items-baseline gap-2 text-xs leading-snug text-[var(--gd-muted)]"
                      >
                        <span className="font-mono-tabular font-semibold text-[#2563EB] dark:text-[#60A5FA] shrink-0">
                          {lab.code}
                        </span>
                        <span className="font-medium text-[var(--gd-ink)]">
                          {lab.shortTitle}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="text-[11px] font-mono-tabular text-[#2563EB]/90 dark:text-[#60A5FA]/90">
                    9-sinf · {PRACTICAL_LABS.length} ta interaktiv mashg‘ulot
                  </div>
                </div>
              ) : (
                <div className="fizlab-neo-well !p-4 min-h-[160px] mt-auto flex flex-col justify-between gap-2.5">
                  <div className="space-y-1.5">
                    <span className="inline-block rounded-full bg-amber-500/12 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                      Tez orada
                    </span>
                    <p className="text-xs leading-relaxed text-[var(--gd-muted)]">
                      Yangi laboratoriya ishlari va o‘lchov protokollari tayyorlanmoqda.
                    </p>
                  </div>
                  <div className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                    Batafsil →
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
