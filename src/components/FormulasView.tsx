import { useMemo, useState } from 'react';
import { Calculator, ChevronDown, ChevronUp, RotateCcw, Search } from 'lucide-react';
import { PHYSICS_FORMULAS } from '../data/molecularPhysicsData';
import { FormulaCategory, PhysicsFormula } from '../types/fizlab';

const CATEGORIES: { id: FormulaCategory; label: string }[] = [
  { id: 'all', label: 'Barchasi' },
  { id: 'mkn', label: 'MKN asoslari' },
  { id: 'gas-laws', label: 'Gaz qonunlari' },
  { id: 'energy', label: 'Tezlik va energiya' },
  { id: 'thermodynamics', label: 'Termodinamika' },
];

function FormulaCard({ formula }: { formula: PhysicsFormula }) {
  const [calcOpen, setCalcOpen] = useState(false);
  const initialValues = useMemo(() => {
    const obj: Record<string, number> = {};
    formula.variables.forEach((v) => {
      obj[v.symbol] = v.defaultValue;
    });
    return obj;
  }, [formula]);

  const [values, setValues] = useState<Record<string, number>>(initialValues);
  const result = formula.compute(values);

  const handleChange = (symbol: string, raw: string) => {
    const num = parseFloat(raw);
    if (!Number.isNaN(num)) {
      setValues((prev) => ({ ...prev, [symbol]: num }));
    }
  };

  return (
    <div className="glass-panel rounded-3xl p-5 flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs text-[var(--gd-muted)]">
          <span className="text-[#2563EB] dark:text-[#60A5FA] font-medium">
            {formula.categoryLabel}
          </span>
          <span>SI birliklar tizimi</span>
        </div>

        <h3 className="font-display text-lg font-bold text-[var(--gd-ink)] leading-snug">
          {formula.title}
        </h3>

        <div className="rounded-2xl bg-[var(--gd-inner)] border border-[#2563EB]/25 dark:border-[#60A5FA]/25 px-4 py-3.5 font-mono-tabular text-lg font-semibold text-[#2563EB] dark:text-[#60A5FA] tracking-wide">
          {formula.equation}
        </div>

        <p className="text-sm text-[var(--gd-muted)] leading-relaxed">
          {formula.description}
        </p>

        {/* Variable Breakdown */}
        <div className="space-y-1.5 pt-1">
          {formula.variables.map((v) => (
            <div
              key={v.symbol}
              className="flex items-center justify-between gap-2 text-xs text-[var(--gd-muted)]"
            >
              <span>
                <span className="font-mono-tabular font-semibold text-[var(--gd-ink)]">
                  {v.symbol}
                </span>{' '}
                — {v.name}
              </span>
              <span className="font-mono-tabular text-[var(--gd-muted)]">
                {v.unit}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Expandable Live Calculator */}
      <div className="pt-2 border-t border-[var(--gd-line)]">
        <button
          type="button"
          onClick={() => setCalcOpen((o) => !o)}
          className="w-full flex items-center justify-between gap-2 py-2 px-3 rounded-xl bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] border border-[var(--gd-line)] text-xs font-semibold text-[var(--gd-ink)] transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <Calculator className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
            <span>Interaktiv hisoblagich</span>
          </span>
          {calcOpen ? (
            <ChevronUp className="w-4 h-4 text-[var(--gd-muted)]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[var(--gd-muted)]" />
          )}
        </button>

        {calcOpen && (
          <div className="mt-3 space-y-3 rounded-2xl bg-[var(--gd-inner)] border border-[var(--gd-line)] p-3.5">
            {formula.variables.map((v) => (
              <div key={v.symbol} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor={`${formula.id}-${v.symbol}`}
                    className="text-[var(--gd-muted)] font-medium"
                  >
                    {v.symbol} ({v.name})
                  </label>
                  <span className="font-mono-tabular text-[var(--gd-muted)]">
                    {v.unit}
                  </span>
                </div>
                <input
                  id={`${formula.id}-${v.symbol}`}
                  type="number"
                  step={v.step ?? 'any'}
                  value={values[v.symbol]}
                  onChange={(e) => handleChange(v.symbol, e.target.value)}
                  className="w-full rounded-xl bg-[var(--gd-card)] border border-[var(--gd-rim)] px-3 py-2 text-sm font-mono-tabular text-[var(--gd-ink)] focus:outline-none focus:border-[#2563EB] dark:focus:border-[#60A5FA]"
                />
              </div>
            ))}

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--gd-line)]">
              <div>
                <div className="text-[11px] text-[var(--gd-muted)]">
                  {formula.resultName}
                </div>
                <div className="font-mono-tabular text-xl font-bold text-[#B45309] dark:text-[#FBBF24]">
                  {formula.resultSymbol} = {formula.formatResult(result)}{' '}
                  <span className="text-xs font-normal text-[var(--gd-muted)]">
                    {formula.resultUnit}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setValues(initialValues)}
                title="Standart qiymatlarga qaytarish"
                className="p-2 rounded-xl bg-[var(--gd-card)] hover:bg-[var(--gd-raised)] border border-[var(--gd-line)] text-[var(--gd-muted)] hover:text-[var(--gd-ink)] cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function FormulasView() {
  const [category, setCategory] = useState<FormulaCategory>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PHYSICS_FORMULAS.filter((f) => {
      const catOk = category === 'all' || f.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        f.title.toLowerCase().includes(q) ||
        f.equation.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  return (
    <div className="h-full overflow-y-auto px-4 py-5 md:px-8 md:py-7">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] mb-1.5">
              Formulalar to‘plami · Molekulyar fizika
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--gd-ink)] tracking-tight">
              Tenglamalar va tezkor hisoblagich
            </h1>
          </div>

          <div className="text-xs font-mono-tabular text-[var(--gd-muted)]">
            R = 8.314 J/(mol·K) · Nₐ = 6.022×10²³ mol⁻¹
          </div>
        </header>

        {/* Filter Tabs + Search Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-full glass-panel-subtle">
            {CATEGORIES.map((c) => {
              const active = category === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[var(--gd-primary)] text-[var(--gd-primary-ink)]'
                      : 'text-[var(--gd-muted)] hover:text-[var(--gd-ink)] hover:bg-[var(--gd-inner)]'
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[var(--gd-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Formula qidirish..."
              aria-label="Formula qidirish"
              className="w-full pl-10 pr-4 py-2.5 rounded-full glass-panel-subtle text-sm text-[var(--gd-ink)] placeholder:text-[var(--gd-muted)] focus:outline-none focus:border-[#2563EB] dark:focus:border-[#60A5FA]"
            />
          </div>
        </div>

        {/* Formulas Grid */}
        {filtered.length === 0 ? (
          <div className="glass-panel rounded-3xl p-10 text-center text-[var(--gd-muted)] text-sm">
            Qidiruv bo‘yicha mos formula topilmadi.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map((f) => (
              <FormulaCard key={f.id} formula={f} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
