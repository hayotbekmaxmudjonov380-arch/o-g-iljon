import { useState } from 'react';
import {
  BookMarked,
  Calculator,
  CheckCircle2,
  ClipboardList,
  Eye,
  EyeOff,
  HelpCircle,
  Info,
  KeyRound,
  Sigma,
  Target,
} from 'lucide-react';
import type { TheoryBlock } from '../data/grade7TheoryContent';
import { splitSolutionStep, tokenizePhysicsMath } from '../utils/physicsMathFormat';
import { buildTheoryLayout, type FigureBlock } from '../utils/theoryLayout';

interface TopicContentProps {
  blocks: TheoryBlock[];
}

type ExampleBlock = Extract<TheoryBlock, { type: 'example' }>;

function MathText({ text }: { text: string }) {
  const tokens = tokenizePhysicsMath(text);
  return (
    <>
      {tokens.map((tok, i) =>
        tok.type === 'sub' ? (
          <sub key={i} className="text-[0.74em] leading-none opacity-90">
            {tok.value}
          </sub>
        ) : (
          <span key={i}>{tok.value}</span>
        )
      )}
    </>
  );
}

function MasalaExampleCard({ block }: { block: ExampleBlock }) {
  const [showSolution, setShowSolution] = useState(true);
  const heading = block.title ?? 'Masala yechish namunasi';

  return (
    <section
      aria-label={heading}
      className="fizlab-example-card space-y-4 my-2"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-200/15 pb-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-sky-400/18 border border-sky-300/35 text-sky-200 flex items-center justify-center shrink-0 shadow-inner">
            <BookMarked size={17} strokeWidth={2.1} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-sky-300/90">
              Masala namunasi
            </div>
            <h4 className="font-display text-sm sm:text-[15px] font-bold text-white leading-snug">
              {heading}
            </h4>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowSolution((prev) => !prev)}
          aria-expanded={showSolution}
          className="fizlab-example-toggle"
        >
          {showSolution ? (
            <>
              <EyeOff size={14} aria-hidden="true" />
              <span>Yechimni yashirish</span>
            </>
          ) : (
            <>
              <Eye size={14} aria-hidden="true" />
              <span>Yechimni ko‘rsatish</span>
            </>
          )}
        </button>
      </div>

      {/* Top Two Structural Panels: Berilgan/Topish kerak & Formula */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* Conditions (Berilgan + Topish kerak) */}
        <div className="fizlab-example-panel lg:col-span-7 flex flex-col justify-between gap-3.5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-200">
              <ClipboardList size={14} className="text-sky-300" aria-hidden="true" />
              <span>Berilgan</span>
            </div>
            <div className="divide-y divide-sky-200/12">
              {block.given.map((line, i) => {
                const eqIdx = line.indexOf('=');
                const hasSingleSplit = eqIdx > 0 && line.indexOf('=', eqIdx + 1) === -1 && !line.includes(',');
                return (
                  <div
                    key={i}
                    className="py-1.5 first:pt-0 last:pb-0 text-xs sm:text-[13px] font-mono-tabular flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1"
                  >
                    {hasSingleSplit ? (
                      <>
                        <span className="font-semibold text-sky-200">
                          <MathText text={line.slice(0, eqIdx).trim()} />
                        </span>
                        <span className="text-slate-100">
                          <MathText text={line.slice(eqIdx + 1).trim()} />
                        </span>
                      </>
                    ) : (
                      <span className="text-slate-100 leading-relaxed">
                        <MathText text={line} />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-amber-300/28 bg-amber-400/10 px-3 py-2.5 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-200">
              <Target size={13} aria-hidden="true" />
              <span>Topish kerak</span>
            </div>
            <div className="space-y-0.5">
              {block.find.map((line, i) => (
                <div
                  key={i}
                  className="text-xs sm:text-[13px] font-mono-tabular font-semibold text-amber-100"
                >
                  <MathText text={line} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Formula Panel */}
        <div className="fizlab-example-panel lg:col-span-5 flex flex-col justify-between gap-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-200">
            <Sigma size={14} className="text-sky-300" aria-hidden="true" />
            <span>Asosiy formula</span>
          </div>

          <div className="flex-1 flex flex-col justify-center gap-2">
            {block.formula.map((line, i) => (
              <div
                key={i}
                className="fizlab-example-formula-tile flex items-center gap-2.5"
              >
                {block.formula.length > 1 && (
                  <span className="w-5 h-5 rounded-md bg-sky-300/20 text-sky-100 text-[11px] font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                )}
                <div className="font-mono-tabular text-xs sm:text-sm font-bold text-white leading-snug">
                  <MathText text={line} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Step-by-Step Solution & Final Answer */}
      {showSolution && (
        <div className="space-y-3">
          <div className="fizlab-example-panel space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-200">
              <Calculator size={14} className="text-sky-300" aria-hidden="true" />
              <span>Bosqichma-bosqich yechilishi</span>
            </div>

            <ol className="space-y-2">
              {block.solution.map((line, i) => {
                const { expression, result } = splitSolutionStep(line);
                return (
                  <li
                    key={i}
                    className="fizlab-example-step flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs sm:text-[13px] font-mono-tabular"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-5 h-5 rounded-md bg-sky-400/20 border border-sky-300/30 text-sky-200 text-[11px] font-bold flex items-center justify-center shrink-0">
                        {i + 1}
                      </span>
                      <span className="text-slate-100 break-words">
                        <MathText text={expression} />
                      </span>
                    </div>
                    {result && (
                      <span className="font-bold text-sky-200 shrink-0 pl-7 sm:pl-0">
                        = <MathText text={result} />
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="fizlab-example-answer flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-emerald-200">
              <CheckCircle2 size={16} className="text-emerald-300 shrink-0" aria-hidden="true" />
              <span>Yakuniy javob</span>
            </div>
            <div className="font-mono-tabular text-sm sm:text-base font-bold text-white">
              <MathText text={block.answer} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function getAsideWidthClass(size: FigureBlock['size']): string {
  switch (size) {
    case 'compact':
      return 'md:w-[205px] lg:w-[220px]';
    case 'wide':
      return 'md:w-[270px] lg:w-[300px]';
    case 'normal':
    default:
      return 'md:w-[240px] lg:w-[260px]';
  }
}

function renderFigureCard(
  block: FigureBlock,
  key: string | number,
  mode: 'aside' | 'standalone'
) {
  const isAside = mode === 'aside';
  const imgMaxHeightClass =
    block.size === 'compact'
      ? 'max-h-[360px]'
      : isAside
        ? 'max-h-[320px]'
        : 'max-h-[360px]';

  return (
    <figure
      key={key}
      className={
        isAside
          ? `w-full ${getAsideWidthClass(block.size)} rounded-2xl border border-[var(--gd-line)] bg-[var(--gd-raised)] p-2.5 flex flex-col items-center gap-2 shadow-sm`
          : 'my-2 rounded-2xl border border-[var(--gd-line)] bg-[var(--gd-raised)] p-3 sm:p-4 flex flex-col items-center gap-2.5'
      }
    >
      <div
        className={
          isAside
            ? 'w-full rounded-xl bg-white p-1.5 flex items-center justify-center'
            : 'rounded-xl bg-white p-2 sm:p-3 max-w-full flex items-center justify-center'
        }
      >
        <img
          src={block.src}
          alt={block.caption}
          className={`${imgMaxHeightClass} w-auto max-w-full object-contain rounded-lg`}
        />
      </div>
      <figcaption className="text-xs leading-snug font-medium text-[var(--gd-muted)] text-center px-1">
        {block.caption}
      </figcaption>
    </figure>
  );
}

function renderTheoryBlock(block: TheoryBlock, key: number) {
  switch (block.type) {
    case 'sectionTitle':
      return (
        <h3
          key={key}
          className="font-display text-base sm:text-[17px] font-bold text-[#2563EB] dark:text-[#60A5FA] pt-2 first:pt-0 border-b border-[var(--gd-line)] pb-1.5"
        >
          {block.text}
        </h3>
      );

    case 'paragraph':
      return (
        <p
          key={key}
          className="text-[var(--gd-ink)]/90 leading-[1.72] whitespace-pre-line"
        >
          {block.text}
        </p>
      );

    case 'definition':
      return (
        <div
          key={key}
          className="rounded-2xl border border-[#2563EB]/30 bg-[#2563EB]/[0.08] dark:border-[#60A5FA]/30 dark:bg-[#60A5FA]/[0.09] px-4 py-3.5 flex items-start gap-3"
        >
          <span className="mt-0.5 shrink-0 w-7 h-7 rounded-xl bg-[#2563EB]/15 text-[#2563EB] dark:bg-[#60A5FA]/18 dark:text-[#60A5FA] flex items-center justify-center">
            <Info size={16} strokeWidth={2.1} aria-hidden="true" />
          </span>
          <p className="font-medium text-[var(--gd-ink)] leading-relaxed">
            {block.text}
          </p>
        </div>
      );

    case 'figure':
      return renderFigureCard(block, key, 'standalone');

    case 'numberedList':
      return (
        <div key={key} className="space-y-2">
          {block.intro && (
            <p className="text-[var(--gd-ink)]/90 leading-[1.72]">
              {block.intro}
            </p>
          )}
          <ol className="space-y-1.5 pl-1">
            {block.items.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-[var(--gd-ink)]/90 leading-relaxed"
              >
                <span className="font-mono-tabular font-semibold text-[#2563EB] dark:text-[#60A5FA] shrink-0">
                  {idx + 1})
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>
      );

    case 'keyTerms':
      return (
        <div
          key={key}
          className="rounded-2xl border border-[#B45309]/28 bg-[#B45309]/[0.07] dark:border-[#FBBF24]/28 dark:bg-[#FBBF24]/[0.08] px-4 py-3.5 space-y-2"
        >
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#B45309] dark:text-[#FBBF24]">
            <KeyRound size={14} strokeWidth={2} aria-hidden="true" />
            <span>Tayanch tushunchalar</span>
          </div>
          <p className="text-sm text-[var(--gd-ink)] leading-relaxed">
            {block.terms.join(', ')}.
          </p>
        </div>
      );

    case 'questions':
      return (
        <section
          key={key}
          aria-label={block.title ?? 'Savol va topshiriqlar'}
          className="rounded-2xl border border-[var(--gd-line)] bg-[var(--gd-inner)] px-4 py-3.5 space-y-2.5"
        >
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#2563EB] dark:text-[#60A5FA]">
            <HelpCircle size={14} strokeWidth={2} aria-hidden="true" />
            <span>{block.title ?? 'Savol va topshiriqlar'}</span>
          </div>
          <ol className="space-y-2">
            {block.items.map((q, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm sm:text-[15px] text-[var(--gd-ink)] leading-relaxed"
              >
                <span className="font-mono-tabular font-semibold text-[#2563EB] dark:text-[#60A5FA] shrink-0">
                  {idx + 1}.
                </span>
                <span>{q}</span>
              </li>
            ))}
          </ol>
        </section>
      );

    case 'example':
      return <MasalaExampleCard key={key} block={block} />;
  }
}

export default function TopicContent({ blocks }: TopicContentProps) {
  const layoutItems = buildTheoryLayout(blocks);

  return (
    <article className="tracking-normal space-y-4 text-[15px] leading-relaxed text-[var(--gd-ink)]/90">
      {layoutItems.map((item) => {
        if (item.kind === 'block') {
          return renderTheoryBlock(item.entry.block, item.entry.index);
        }

        return (
          <div
            key={`aside-${item.figureEntry.index}`}
            className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] gap-4 md:gap-5 items-start"
          >
            <div className="min-w-0 space-y-4">
              {item.textEntries.map(({ block, index }) =>
                renderTheoryBlock(block, index)
              )}
            </div>
            <div className="w-full md:w-auto flex justify-center md:justify-end">
              {renderFigureCard(
                item.figureEntry.block,
                item.figureEntry.index,
                'aside'
              )}
            </div>
          </div>
        );
      })}
    </article>
  );
}
