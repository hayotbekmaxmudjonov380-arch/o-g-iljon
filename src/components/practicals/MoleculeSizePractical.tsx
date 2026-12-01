import { useEffect, useRef, useState } from 'react';
import {
  Atom,
  CheckCircle2,
  Droplets,
  Eye,
  HelpCircle,
  Loader2,
  RotateCcw,
  Ruler,
  Target,
  X,
  XCircle,
} from 'lucide-react';
import {
  MoleculeFilmSceneEngine,
  type MoleculeCameraPreset,
} from '../../three/practicals/MoleculeFilmSceneEngine';
import type { FizLabTheme } from '../../types/fizlab';
import {
  estimateMoleculeSize,
  formatFixed,
  isWithinTolerance,
  MOLECULE_SIZE_DIAMETER_TOLERANCE_NM,
  MOLECULE_SIZE_FILM_TOLERANCE_CM,
  MOLECULE_SIZE_OIL_VOLUME_MM3,
  MOLECULE_SIZE_TARGET_DIAMETER_NM,
  MOLECULE_SIZE_TARGET_FILM_DIAMETER_CM,
  parseNumericInput,
} from '../../utils/practicalPhysics';

interface MoleculeSizePracticalProps {
  theme?: FizLabTheme;
}

const CAMERA_PRESETS: { id: MoleculeCameraPreset; label: string }[] = [
  { id: 'overview', label: 'Umumiy' },
  { id: 'top', label: 'Yuqoridan' },
  { id: 'closeup', label: 'Yaqin' },
];

export default function MoleculeSizePractical({
  theme = 'light',
}: MoleculeSizePracticalProps) {
  const [dropped, setDropped] = useState(false);
  const [measuredDiameter, setMeasuredDiameter] = useState<number | null>(null);
  const [diameterInput, setDiameterInput] = useState('');
  const [diameterError, setDiameterError] = useState<string | null>(null);
  const [answerInput, setAnswerInput] = useState('');
  const [answerStatus, setAnswerStatus] = useState<
    'idle' | 'correct' | 'wrong'
  >('idle');
  const [answerMessage, setAnswerMessage] = useState('');

  const [camPreset, setCamPreset] = useState<MoleculeCameraPreset>('overview');
  const [showMolecules, setShowMolecules] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [simStatus, setSimStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [engineNonce, setEngineNonce] = useState(0);
  const [showHelp, setShowHelp] = useState(false);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<MoleculeFilmSceneEngine | null>(null);

  const measurement =
    measuredDiameter !== null
      ? estimateMoleculeSize(MOLECULE_SIZE_OIL_VOLUME_MM3, measuredDiameter)
      : null;

  const isSolved = answerStatus === 'correct';

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    setSimStatus('loading');
    setContextLost(false);
    let engine: MoleculeFilmSceneEngine | null = null;
    let rafId = 0;
    let canvas: HTMLCanvasElement | null = null;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
      setSimStatus('ready');
    };

    try {
      engine = new MoleculeFilmSceneEngine(
        container,
        {
          dropped,
          measuredDiameterCm: measuredDiameter,
          targetFilmDiameterCm: MOLECULE_SIZE_TARGET_FILM_DIAMETER_CM,
          showMolecules,
        },
        theme
      );
      engineRef.current = engine;

      canvas = container.querySelector('canvas');
      if (canvas) {
        canvas.addEventListener('webglcontextlost', handleContextLost);
        canvas.addEventListener('webglcontextrestored', handleContextRestored);
      }

      rafId = requestAnimationFrame(() => {
        setSimStatus('ready');
      });
    } catch {
      setSimStatus('error');
    }

    return () => {
      cancelAnimationFrame(rafId);
      if (canvas) {
        canvas.removeEventListener('webglcontextlost', handleContextLost);
        canvas.removeEventListener(
          'webglcontextrestored',
          handleContextRestored
        );
      }
      engine?.dispose();
      engineRef.current = null;
    };
    // Mount WebGL canvas per lifecycle or retry; state & theme sync below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engineNonce]);

  useEffect(() => {
    engineRef.current?.updateState({
      dropped,
      measuredDiameterCm: measuredDiameter,
      targetFilmDiameterCm: MOLECULE_SIZE_TARGET_FILM_DIAMETER_CM,
      showMolecules,
    });
  }, [dropped, measuredDiameter, showMolecules]);

  useEffect(() => {
    engineRef.current?.setTheme(theme);
  }, [theme]);

  const handleCameraPreset = (preset: MoleculeCameraPreset) => {
    setCamPreset(preset);
    engineRef.current?.setCameraPreset(preset);
  };

  const handleDrop = () => {
    setDropped(true);
    setMeasuredDiameter(null);
    setDiameterInput('');
    setDiameterError(null);
    setAnswerInput('');
    setAnswerStatus('idle');
    setAnswerMessage('');
    engineRef.current?.replayDrop();
  };

  const handleCheckDiameter = () => {
    const value = parseNumericInput(diameterInput);
    if (value === null) {
      setDiameterError('Iltimos, diametrni son bilan kiriting (masalan: 5,0).');
      return;
    }

    if (
      !isWithinTolerance(
        value,
        MOLECULE_SIZE_TARGET_FILM_DIAMETER_CM,
        MOLECULE_SIZE_FILM_TOLERANCE_CM
      )
    ) {
      setDiameterError(
        'O‘lchov aniq emas. Plyonka chetlarini chizg‘ich bilan qayta tekislab o‘lchang.'
      );
      return;
    }

    setMeasuredDiameter(value);
    setDiameterError(null);
  };

  const handleCheckAnswer = () => {
    const value = parseNumericInput(answerInput);
    if (value === null) {
      setAnswerStatus('wrong');
      setAnswerMessage('Molekula diametrini nanometrda son bilan kiriting.');
      return;
    }

    if (
      isWithinTolerance(
        value,
        MOLECULE_SIZE_TARGET_DIAMETER_NM,
        MOLECULE_SIZE_DIAMETER_TOLERANCE_NM
      )
    ) {
      setAnswerStatus('correct');
      setAnswerMessage(
        `To‘g‘ri! d ≈ ${formatFixed(value, 2)} nm — bu molekulaning 10⁻⁹ m tartibidagi o‘lchami.`
      );
    } else {
      setAnswerStatus('wrong');
      setAnswerMessage(
        'Natija kutilgan oraliqda emas. d = V / S formulasini va birliklarni tekshiring: 0,004 mm³ = 4·10⁻¹² m³.'
      );
    }
  };

  const handleReset = () => {
    setDropped(false);
    setMeasuredDiameter(null);
    setDiameterInput('');
    setDiameterError(null);
    setAnswerInput('');
    setAnswerStatus('idle');
    setAnswerMessage('');
    setShowMolecules(false);
    setCamPreset('overview');
    engineRef.current?.setCameraPreset('overview');
  };

  const steps = [
    { label: 'Tomchi tomizildi', done: dropped },
    { label: 'Diametr o‘lchandi', done: measuredDiameter !== null },
    { label: 'Yuza hisoblandi', done: measurement !== null },
    { label: 'Molekula o‘lchami topildi', done: isSolved },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.95fr)] gap-4 items-start">
        <div className="fizlab-neo-well !p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="fizlab-neo-icon !w-8 !h-8">
                <Droplets size={15} aria-hidden="true" />
              </span>
              <div>
                <div className="text-[11px] font-mono-tabular text-[#2563EB]/90 dark:text-[#60A5FA]/90">
                  3D Tajriba stendi
                </div>
                <div className="text-sm font-semibold text-[var(--gd-ink)]">
                  Suv yuzasidagi moy plyonkasi
                </div>
              </div>
            </div>
            <span className="font-mono-tabular text-[11px] font-semibold text-[#2563EB] dark:text-[#60A5FA]">
              V = 0,004 mm³
            </span>
          </div>

          {/* Camera presets, monolayer toggle & 3D help docked above stage */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {CAMERA_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={camPreset === preset.id}
                  title={`${preset.label} kamera ko‘rinishi`}
                  onClick={() => handleCameraPreset(preset.id)}
                  className="fizlab-sim-ctrl"
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-pressed={showMolecules}
                onClick={() => setShowMolecules((prev) => !prev)}
                title="Bir qatlamli molekulyar tuzilmani ko‘rsatish"
                aria-label="Bir qatlamli molekulyar tuzilmani ko‘rsatish"
                className="fizlab-sim-ctrl"
              >
                <Atom size={12} aria-hidden="true" />
                <span>Molekulalar</span>
              </button>
              <button
                type="button"
                aria-expanded={showHelp}
                onClick={() => setShowHelp((v) => !v)}
                title="3D boshqaruv yordami"
                aria-label="3D boshqaruv yordami"
                className="fizlab-sim-ctrl"
              >
                <HelpCircle size={12} aria-hidden="true" />
                <span>Yordam</span>
              </button>
            </div>
          </div>

          {/* Interactive 3D Three.js Stage (preserved dark backdrop for crisp WebGL legibility) */}
          <div className="fizlab-3d-stage relative w-full h-[330px] sm:h-[400px] rounded-2xl overflow-hidden border border-slate-700/80 bg-[#050A1C]">
            <div
              ref={mountRef}
              className="w-full h-full cursor-grab active:cursor-grabbing"
              aria-label="Suv yuzasidagi moy plyonkasi — 3D laboratoriya tajribasi"
            />

            {simStatus === 'loading' && !contextLost && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-[#050A1C]/90 p-5 text-center">
                <Loader2 className="h-7 w-7 animate-spin text-[#60A5FA]" aria-hidden="true" />
                <div className="text-sm font-semibold text-white">
                  Yuklanmoqda…
                </div>
                <p className="text-xs text-slate-300">
                  3D vanna va molekulyar plyonka sahnasi tayyorlanmoqda.
                </p>
              </div>
            )}

            {(simStatus === 'error' || contextLost) && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#050A1C]/95 p-5 text-center">
                <div className="rounded-2xl border border-white/15 bg-slate-900/90 p-4 max-w-xs space-y-2.5 text-white shadow-xl">
                  <div className="text-sm font-semibold">
                    {contextLost ? '3D sahna tiklanmoqda' : '3D sahna yuklanmadi'}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {contextLost
                      ? 'WebGL konteksti qayta ishga tushmoqda. Zarurat bo‘lsa qayta urining.'
                      : 'Brauzerda WebGL ishga tushishida xatolik yuz berdi.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setEngineNonce((n) => n + 1)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition cursor-pointer"
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    <span>Qayta urinish</span>
                  </button>
                </div>
              </div>
            )}

            {showHelp && (
              <div className="absolute top-12 right-2.5 z-20 w-64 rounded-2xl border border-white/20 bg-slate-900/95 p-3 text-xs text-slate-100 shadow-2xl space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-white">3D boshqaruv</span>
                  <button
                    type="button"
                    onClick={() => setShowHelp(false)}
                    aria-label="Yordamni yopish"
                    className="rounded-md p-0.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-300">
                  Sichqoncha yoki barmoq bilan aylantiring, g‘ildirak bilan yaqinlashtiring. “Yuqoridan” tugmasi chizg‘ichni aniq o‘qishga yordam beradi.
                </p>
              </div>
            )}

            {/* Top-left live stage status (high-contrast dark HUD pill) */}
            <div className="pointer-events-none absolute top-2.5 left-2.5 z-10 max-w-[260px]">
              <div className="rounded-xl border border-white/15 bg-slate-900/85 px-2.5 py-1.5 text-[11px] leading-snug shadow-md">
                {!dropped ? (
                  <span className="font-medium text-slate-100">
                    Tomchi tomizilmagan
                  </span>
                ) : measuredDiameter !== null ? (
                  <span className="font-mono-tabular font-semibold text-[#60A5FA]">
                    D = {formatFixed(measuredDiameter, 1)} sm tasdiqlandi
                  </span>
                ) : (
                  <span className="font-medium text-[#60A5FA]">
                    Chizg‘ich bo‘ylab plyonka diametrini o‘qing
                  </span>
                )}
              </div>
            </div>

            {/* Bottom-left orbit controls hint */}
            <div className="pointer-events-none hidden sm:block absolute bottom-2.5 left-2.5 z-10">
              <div className="rounded-xl border border-white/15 bg-slate-900/85 px-2.5 py-1 text-[10px] text-slate-300">
                Sichqoncha: aylantirish · g‘ildirak: yaqinlashtirish
              </div>
            </div>

            {/* Bottom-right ruler quick focus helper */}
            {dropped && camPreset !== 'top' && (
              <div className="absolute bottom-2.5 right-2.5 z-10">
                <button
                  type="button"
                  onClick={() => handleCameraPreset('top')}
                  title="Chizg‘ichga yuqoridan qarash"
                  className="fizlab-sim-ctrl"
                >
                  <Ruler size={12} aria-hidden="true" />
                  <span>Chizg‘ichga qarash</span>
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--gd-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <Eye size={12} className="text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
              <span>
                3D vannada talk kukuni va 0–10 sm chizg‘ich yordamida plyonka chetlarini kuzating
              </span>
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="fizlab-neo-well !p-3">
            <div className="text-xs font-semibold text-[var(--gd-ink)] mb-2">
              1-qadam. Tomchini tomizing
            </div>
            <button
              type="button"
              onClick={handleDrop}
              className="fizlab-neo-btn w-full !m-0 !py-2.5 text-xs"
            >
              <Droplets size={14} aria-hidden="true" />
              <span>{dropped ? 'Qayta tomizish' : 'Tomchini tomizish'}</span>
            </button>
            <p className="mt-2 text-[11px] leading-snug text-[var(--gd-muted)]">
              Pipetkadan tushgan moy tomchisi suv yuzasida talk kukunini chetga
              surib, bir molekula qalinlikdagi plyonka hosil qiladi.
            </p>
          </div>

          <div className="fizlab-neo-well !p-3">
            <div className="text-xs font-semibold text-[var(--gd-ink)] mb-2">
              2-qadam. Plyonka diametrini o‘lchang
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                inputMode="decimal"
                value={diameterInput}
                onChange={(event) => setDiameterInput(event.target.value)}
                onKeyDown={(event) => {
                  if (
                    event.key === 'Enter' &&
                    dropped &&
                    measuredDiameter === null
                  ) {
                    handleCheckDiameter();
                  }
                }}
                disabled={!dropped || measuredDiameter !== null}
                placeholder="masalan: 5,0"
                aria-label="Plyonka diametri, santimetr"
                className="w-full rounded-xl border border-[var(--gd-line)] bg-[var(--gd-inner)] px-3 py-2 text-sm text-[var(--gd-ink)] outline-none transition focus:border-[var(--gd-focus)] focus:bg-[var(--gd-raised)] focus:ring-2 focus:ring-[var(--gd-focus)]/20 disabled:opacity-50"
              />
              <span className="text-xs text-[var(--gd-muted)]">
                sm
              </span>
              <button
                type="button"
                onClick={handleCheckDiameter}
                disabled={!dropped || measuredDiameter !== null}
                className="fizlab-neo-btn shrink-0 !m-0 !px-3.5 !py-2 text-[11px] disabled:opacity-45"
              >
                Tekshirish
              </button>
            </div>
            {diameterError && (
              <p
                role="status"
                className="mt-2 flex items-start gap-1 text-[11px] text-[#DC2626] dark:text-[#F87171]"
              >
                <XCircle
                  size={13}
                  className="mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{diameterError}</span>
              </p>
            )}
            {measuredDiameter !== null && measurement && (
              <div className="mt-2 rounded-xl bg-[#2563EB]/10 dark:bg-[#60A5FA]/12 px-3 py-2 text-[11px] text-[#2563EB] dark:text-[#60A5FA]">
                <div className="flex items-center gap-1 font-semibold">
                  <CheckCircle2 size={13} aria-hidden="true" />
                  <span>O‘lchov qabul qilindi</span>
                </div>
                <div className="mt-1 font-mono-tabular">
                  S = π·(D/2)² = {formatFixed(measurement.areaCm2, 2)} sm² ={' '}
                  {measurement.areaM2.toExponential(2).replace('.', ',')} m²
                </div>
              </div>
            )}
          </div>

          <div className="fizlab-neo-well !p-3">
            <div className="text-xs font-semibold text-[var(--gd-ink)] mb-1">
              3-qadam. Molekula diametrini hisoblang
            </div>
            <p className="mb-2 text-[11px] leading-snug text-[var(--gd-muted)]">
              d = V / S, bunda V = 0,004 mm³ = 4·10⁻¹² m³. Natijani nanometrda
              kiriting (1 nm = 10⁻⁹ m).
            </p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                inputMode="decimal"
                value={answerInput}
                onChange={(event) => setAnswerInput(event.target.value)}
                onKeyDown={(event) => {
                  if (
                    event.key === 'Enter' &&
                    measurement !== null &&
                    !isSolved
                  ) {
                    handleCheckAnswer();
                  }
                }}
                disabled={measurement === null || isSolved}
                placeholder="masalan: 2,0"
                aria-label="Molekula diametri, nanometr"
                className="w-full rounded-xl border border-[var(--gd-line)] bg-[var(--gd-inner)] px-3 py-2 text-sm text-[var(--gd-ink)] outline-none transition focus:border-[var(--gd-focus)] focus:bg-[var(--gd-raised)] focus:ring-2 focus:ring-[var(--gd-focus)]/20 disabled:opacity-50"
              />
              <span className="text-xs text-[var(--gd-muted)]">
                nm
              </span>
              <button
                type="button"
                onClick={handleCheckAnswer}
                disabled={measurement === null || isSolved}
                className="fizlab-neo-btn shrink-0 !m-0 !px-3.5 !py-2 text-[11px] disabled:opacity-45"
              >
                Tekshirish
              </button>
            </div>

            {answerStatus !== 'idle' && (
              <div
                role="status"
                className={`mt-2 flex items-start gap-1.5 rounded-xl px-3 py-2 text-[11px] ${
                  answerStatus === 'correct'
                    ? 'bg-[#2563EB]/12 text-[#2563EB] dark:bg-[#60A5FA]/14 dark:text-[#60A5FA]'
                    : 'bg-[#DC2626]/12 text-[#DC2626] dark:bg-[#F87171]/14 dark:text-[#F87171]'
                }`}
              >
                {answerStatus === 'correct' ? (
                  <CheckCircle2
                    size={14}
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <XCircle
                    size={14}
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span>{answerMessage}</span>
              </div>
            )}

            {isSolved && (
              <button
                type="button"
                onClick={handleReset}
                className="fizlab-quiz-secondary-btn mt-2 !py-1.5 !px-3.5 !text-[11px]"
              >
                <RotateCcw size={12} aria-hidden="true" />
                <span>Qayta bajarish</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="fizlab-neo-well !p-3">
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--gd-ink)]">
          <Target
            size={14}
            className="text-[#2563EB] dark:text-[#60A5FA]"
            aria-hidden="true"
          />
          <span>Bajarish bosqichlari</span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {steps.map((step, index) => (
            <div
              key={step.label}
              className={`rounded-xl px-2.5 py-2 text-[11px] ring-1 ring-inset ${
                step.done
                  ? 'bg-[#2563EB]/12 text-[#2563EB] ring-[#2563EB]/30 dark:bg-[#60A5FA]/14 dark:text-[#60A5FA] dark:ring-[#60A5FA]/30'
                  : 'bg-[var(--gd-inner)] text-[var(--gd-muted)] ring-[var(--gd-line)]'
              }`}
            >
              <div className="font-mono-tabular opacity-70">
                {String(index + 1).padStart(2, '0')}
              </div>
              <div className="font-semibold leading-snug">{step.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
