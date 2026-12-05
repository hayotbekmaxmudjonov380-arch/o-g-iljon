import { useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  RotateCcw,
  Snowflake,
  Thermometer,
  XCircle,
} from 'lucide-react';
import type { PhysicsBranchId } from '../../data/physicsBranchesData';
import {
  recordStudentActivityEvent,
  updateStudentLiveNavigation,
} from '../../boshqaruv paneli/teacherService';
import {
  computeHeatEquilibrium,
  formatFixed,
  formatKilojoules,
  HEAT_EQUILIBRIUM_TOLERANCE_C,
  isWithinTolerance,
  parseNumericInput,
  WATER_SPECIFIC_HEAT,
} from '../../utils/practicalPhysics';

interface BeakerPanelProps {
  variant: 'hot' | 'cold';
  mass: number;
  temperature: number;
  disabled: boolean;
  onMassChange: (value: number) => void;
  onTemperatureChange: (value: number) => void;
}

function waterFillPercent(massG: number): number {
  const clamped = Math.min(300, Math.max(50, massG));
  return 30 + ((clamped - 50) / 250) * 60;
}

function BeakerPanel({
  variant,
  mass,
  temperature,
  disabled,
  onMassChange,
  onTemperatureChange,
}: BeakerPanelProps) {
  const isHot = variant === 'hot';
  const Icon = isHot ? Flame : Snowflake;
  const fill = waterFillPercent(mass);

  return (
    <div className="fizlab-neo-well !p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`grid h-8 w-8 place-content-center rounded-full ${
              isHot
                ? 'bg-[#DC2626]/15 text-[#DC2626] dark:bg-[#F87171]/18 dark:text-[#F87171]'
                : 'bg-[#2563EB]/15 text-[#2563EB] dark:bg-[#60A5FA]/18 dark:text-[#60A5FA]'
            }`}
          >
            <Icon size={15} aria-hidden="true" />
          </span>
          <div>
            <div className="text-[11px] font-mono-tabular text-[var(--gd-muted)]">
              {isHot ? 'Issiq suv' : 'Sovuq suv'}
            </div>
            <div className="text-sm font-semibold text-[var(--gd-ink)]">
              {mass} g · {temperature}°C
            </div>
          </div>
        </div>
        <span className="rounded-full bg-[var(--gd-card)] border border-[var(--gd-line)] px-2 py-0.5 text-[10px] font-mono-tabular text-[var(--gd-muted)]">
          m{isHot ? '₁' : '₂'}
        </span>
      </div>

      <div className="relative mx-auto h-36 w-full max-w-[150px]">
        <div className="absolute inset-0 overflow-hidden rounded-t-[10px] rounded-b-[26px] border-2 border-[var(--gd-rim)] bg-[var(--gd-card)]">
          <div
            className={`absolute inset-x-0 bottom-0 transition-all duration-500 ease-out ${
              isHot
                ? 'bg-gradient-to-t from-[#DC2626]/85 via-[#d9623b]/75 to-[#FBBF24]/65'
                : 'bg-gradient-to-t from-[#2563EB]/85 via-[#3B82F6]/75 to-[#60A5FA]/65'
            }`}
            style={{ height: `${fill}%` }}
          >
            <div className="absolute inset-x-0 top-0 h-1.5 bg-white/40" />
          </div>
          <div className="absolute inset-x-0 top-0 h-2 bg-white/40 dark:bg-white/10" />
        </div>
        <div className="absolute -right-1 top-1/2 h-1.5 w-3 -translate-y-1/2 rounded-full bg-[var(--gd-rim)]" />
      </div>

      <div className="mt-3 space-y-2.5">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px]">
            <label
              htmlFor={`${variant}-mass`}
              className="font-medium text-[var(--gd-muted)]"
            >
              Massa (m)
            </label>
            <span className="font-mono-tabular font-semibold text-[var(--gd-ink)]">
              {mass} g
            </span>
          </div>
          <input
            id={`${variant}-mass`}
            type="range"
            min={50}
            max={300}
            step={10}
            value={mass}
            disabled={disabled}
            onChange={(event) => onMassChange(Number(event.target.value))}
            className="fiz-slider w-full disabled:opacity-45"
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px]">
            <label
              htmlFor={`${variant}-temp`}
              className="font-medium text-[var(--gd-muted)]"
            >
              Temperatura (t)
            </label>
            <span className="font-mono-tabular font-semibold text-[var(--gd-ink)]">
              {temperature}°C
            </span>
          </div>
          <input
            id={`${variant}-temp`}
            type="range"
            min={isHot ? 40 : 5}
            max={isHot ? 90 : 30}
            step={1}
            value={temperature}
            disabled={disabled}
            onChange={(event) =>
              onTemperatureChange(Number(event.target.value))
            }
            className="fiz-slider w-full disabled:opacity-45"
          />
        </div>
      </div>
    </div>
  );
}

export default function HeatEquilibriumPractical({
  branchId = 'molekulyar',
}: {
  branchId?: PhysicsBranchId;
} = {}) {
  const [hotMass, setHotMass] = useState(200);
  const [hotTemp, setHotTemp] = useState(80);
  const [coldMass, setColdMass] = useState(300);
  const [coldTemp, setColdTemp] = useState(20);
  const [prediction, setPrediction] = useState('');
  const [mixed, setMixed] = useState(false);
  const [feedback, setFeedback] = useState<{
    status: 'correct' | 'wrong';
    message: string;
  } | null>(null);
  const attemptsRef = useRef(0);
  const recordedRef = useRef(false);

  const result = computeHeatEquilibrium({
    hotMassG: hotMass,
    hotTempC: hotTemp,
    coldMassG: coldMass,
    coldTempC: coldTemp,
  });

  const handleMix = () => {
    const value = parseNumericInput(prediction);
    if (value === null) {
      setFeedback({
        status: 'wrong',
        message:
          'Avval aralashmaning taxminiy temperaturasini son bilan kiriting.',
      });
      return;
    }

    setMixed(true);

    if (
      isWithinTolerance(
        value,
        result.equilibriumTempC,
        HEAT_EQUILIBRIUM_TOLERANCE_C
      )
    ) {
      setFeedback({
        status: 'correct',
        message: `To‘g‘ri! Aralashma ${formatFixed(result.equilibriumTempC, 1)}°C da issiqlik muvozanatiga keladi.`,
      });
      if (!recordedRef.current) {
        recordedRef.current = true;
        const scorePercent =
          attemptsRef.current === 0 ? 100 : Math.max(70, 100 - attemptsRef.current * 10);
        void recordStudentActivityEvent({
          branchId,
          moduleType: 'tajriba',
          actionTitle: 'Amaliy ish: Issiqlik muvozanati',
          kind: 'experiment',
          scorePercent,
        }).catch(() => {});
      }
    } else {
      attemptsRef.current += 1;
      setFeedback({
        status: 'wrong',
        message: `Taxminingiz aniq emas. To‘g‘ri javob: ${formatFixed(result.equilibriumTempC, 1)}°C. Formulani tekshiring: t = (m₁t₁ + m₂t₂)/(m₁ + m₂).`,
      });
      void updateStudentLiveNavigation(
        branchId,
        'tajriba',
        'Issiqlik muvozanati · tajribani qayta tekshirmoqda'
      ).catch(() => {});
    }
  };

  const handleReset = () => {
    setPrediction('');
    setMixed(false);
    setFeedback(null);
    recordedRef.current = false;
  };

  const thermometerPercent = Math.min(
    100,
    Math.max(0, (result.equilibriumTempC / 100) * 100)
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <BeakerPanel
          variant="hot"
          mass={hotMass}
          temperature={hotTemp}
          disabled={mixed}
          onMassChange={setHotMass}
          onTemperatureChange={setHotTemp}
        />
        <BeakerPanel
          variant="cold"
          mass={coldMass}
          temperature={coldTemp}
          disabled={mixed}
          onMassChange={setColdMass}
          onTemperatureChange={setColdTemp}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="fizlab-neo-well !p-3">
          <div className="mb-2 flex items-center gap-2">
            <span className="fizlab-neo-icon !h-8 !w-8">
              <Thermometer size={15} aria-hidden="true" />
            </span>
            <div>
              <div className="text-[11px] font-mono-tabular text-[#2563EB] dark:text-[#60A5FA]">
                Tajriba
              </div>
              <div className="text-sm font-semibold text-[var(--gd-ink)]">
                Aralashma temperaturasini bashorat qiling
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              inputMode="decimal"
              value={prediction}
              onChange={(event) => setPrediction(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !mixed) {
                  handleMix();
                }
              }}
              disabled={mixed}
              placeholder="masalan: 44"
              aria-label="Aralashma temperaturasi, Selsiy"
              className="w-full rounded-xl border border-[var(--gd-rim)] bg-[var(--gd-card)] px-3 py-2 text-sm text-[var(--gd-ink)] outline-none transition focus:border-[#2563EB] dark:focus:border-[#60A5FA] focus:ring-2 focus:ring-[#2563EB]/20 dark:focus:ring-[#60A5FA]/25 disabled:opacity-50"
            />
            <span className="text-xs text-[var(--gd-muted)]">
              °C
            </span>
            {!mixed ? (
              <button
                type="button"
                onClick={handleMix}
                className="fizlab-neo-btn shrink-0 !m-0 !px-3.5 !py-2 text-[11px]"
              >
                <ArrowRight size={13} aria-hidden="true" />
                <span>Aralashtirish</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleReset}
                className="fizlab-quiz-secondary-btn shrink-0 !py-2 !px-3.5 !text-[11px]"
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>Qayta</span>
              </button>
            )}
          </div>

          <p className="mt-2 text-[11px] leading-snug text-[var(--gd-muted)]">
            Issiq va sovuq suv aralashtirilganda issiq suv bergan issiqlik
            sovuq suv olgan issiqlikka teng bo‘ladi: Q₁ = Q₂.
          </p>

          {feedback && (
            <div
              role="status"
              className={`mt-2 flex items-start gap-1.5 rounded-xl border px-3 py-2 text-[11px] ${
                feedback.status === 'correct'
                  ? 'border-[#2563EB]/30 dark:border-[#60A5FA]/35 bg-[#2563EB]/12 dark:bg-[#60A5FA]/14 text-[#2563EB] dark:text-[#60A5FA]'
                  : 'border-[#DC2626]/30 dark:border-[#F87171]/35 bg-[#DC2626]/12 dark:bg-[#F87171]/14 text-[#DC2626] dark:text-[#F87171]'
              }`}
            >
              {feedback.status === 'correct' ? (
                <CheckCircle2 size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
              ) : (
                <XCircle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}
        </div>

        <div className="fizlab-neo-well !p-3">
          <div className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold text-[var(--gd-ink)]">
            <span>O‘lchov natijasi</span>
            {mixed && (
              <span className="font-mono-tabular text-[11px] font-medium text-[#2563EB] dark:text-[#60A5FA]">
                Jami massa: {result.totalMassG} g
              </span>
            )}
          </div>

          {!mixed ? (
            <div className="flex h-[132px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--gd-rim)] px-4 text-center text-[11px] text-[var(--gd-muted)]">
              <Thermometer size={22} className="mb-1.5 opacity-60" aria-hidden="true" />
              <span>
                Suvlarni aralashtirgandan so‘ng termometr ko‘rsatkichi shu yerda
                paydo bo‘ladi.
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <div className="relative h-32 w-6 shrink-0 overflow-hidden rounded-full bg-[var(--gd-card)] ring-1 ring-inset ring-[var(--gd-rim)]">
                <div
                  className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2563EB] via-[#FBBF24] to-[#DC2626] transition-all duration-700"
                  style={{ height: `${thermometerPercent}%` }}
                />
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <div>
                  <div className="text-[10px] text-[var(--gd-muted)]">
                    Muvozanat temperaturasi
                  </div>
                  <div className="font-mono-tabular text-2xl font-bold text-[var(--gd-ink)]">
                    {formatFixed(result.equilibriumTempC, 1)}°C
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div>
                    <div className="flex items-center justify-between text-[10px] text-[var(--gd-muted)]">
                      <span>Issiq suv bergan (Q₁)</span>
                      <span className="font-mono-tabular font-semibold text-[#DC2626] dark:text-[#F87171]">
                        {formatKilojoules(result.heatGivenJ)}
                      </span>
                    </div>
                    <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-[var(--gd-line)]">
                      <div className="h-full w-full rounded-full bg-[#DC2626] dark:bg-[#F87171]" />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-[10px] text-[var(--gd-muted)]">
                      <span>Sovuq suv olgan (Q₂)</span>
                      <span className="font-mono-tabular font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                        {formatKilojoules(result.heatTakenJ)}
                      </span>
                    </div>
                    <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-[var(--gd-line)]">
                      <div className="h-full w-full rounded-full bg-[#2563EB] dark:bg-[#60A5FA]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {mixed && (
        <div className="fizlab-neo-well !p-3">
          <div className="mb-2 text-xs font-semibold text-[var(--gd-ink)]">
            Yechim bosqichlari
          </div>
          <div className="space-y-1.5 font-mono-tabular text-[11px] leading-relaxed text-[var(--gd-muted)]">
            <div>
              t = (m₁t₁ + m₂t₂) / (m₁ + m₂) = ({hotMass}·{hotTemp} + {coldMass}·
              {coldTemp}) / {result.totalMassG} ={' '}
              <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                {formatFixed(result.equilibriumTempC, 1)}°C
              </span>
            </div>
            <div>
              Q₁ = c·m₁·(t₁ − t) = {WATER_SPECIFIC_HEAT}·{formatFixed(hotMass / 1000, 2)}·
              {formatFixed(result.hotDeltaC, 1)} ={' '}
              <span className="font-semibold text-[#DC2626] dark:text-[#F87171]">
                {formatKilojoules(result.heatGivenJ)}
              </span>
            </div>
            <div>
              Q₂ = c·m₂·(t − t₂) = {WATER_SPECIFIC_HEAT}·{formatFixed(coldMass / 1000, 2)}·
              {formatFixed(result.coldDeltaC, 1)} ={' '}
              <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                {formatKilojoules(result.heatTakenJ)}
              </span>
            </div>
            <div className="pt-1 text-[#2563EB] dark:text-[#60A5FA] font-semibold">
              Q₁ = Q₂ — issiqlik balansi bajarildi.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
