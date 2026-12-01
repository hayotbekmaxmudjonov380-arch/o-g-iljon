import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Box,
  ChevronRight,
  HelpCircle,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import type { FizLabTheme } from '../types/fizlab';
import {
  getSimulationChapterById,
  SIMULATION_CHAPTERS,
} from '../data/simulationChaptersData';
import { ChapterSimulationEngine } from '../three/ChapterSimulationEngine';
import type { ChapterCameraPreset } from '../three/chapters/types';
import { computeChapterSimulationTelemetry } from '../utils/simulationPhysics';

interface SimulationChaptersViewProps {
  selectedChapterId: string | null;
  onSelectChapterId: (id: string | null) => void;
  onBackToSections: () => void;
  theme?: FizLabTheme;
}

export default function SimulationChaptersView({
  selectedChapterId,
  onSelectChapterId,
  onBackToSections,
  theme = 'light',
}: SimulationChaptersViewProps) {
  const activeChapter = getSimulationChapterById(selectedChapterId);

  const [scenarioIndex, setScenarioIndex] = useState<0 | 1 | 2>(0);
  const [paramA, setParamA] = useState<number>(300);
  const [paramB, setParamB] = useState<number>(4.0);
  const [paused, setPaused] = useState<boolean>(false);
  const [camPreset, setCamPreset] = useState<ChapterCameraPreset>('overview');
  const [simStatus, setSimStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [engineNonce, setEngineNonce] = useState<number>(0);
  const [showHelp, setShowHelp] = useState<boolean>(false);

  const mountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<ChapterSimulationEngine | null>(null);

  const activeScenario = activeChapter
    ? activeChapter.scenarios[scenarioIndex] ?? activeChapter.scenarios[0]
    : null;

  useEffect(() => {
    if (!activeChapter) return;
    const first = activeChapter.scenarios[0];
    setScenarioIndex(0);
    setParamA(first.paramA.defaultValue);
    setParamB(first.paramB.defaultValue);
    setPaused(false);
    setCamPreset('overview');
    setSimStatus('loading');
    setShowHelp(false);
  }, [activeChapter]);

  const handleSelectScenario = (idx: 0 | 1 | 2) => {
    if (!activeChapter) return;
    const sc = activeChapter.scenarios[idx];
    setScenarioIndex(idx);
    setParamA(sc.paramA.defaultValue);
    setParamB(sc.paramB.defaultValue);
    setPaused(false);
    setCamPreset('overview');
  };

  // Mount WebGL 3D engine once per activeChapter or retry
  useEffect(() => {
    if (!activeChapter) return;
    const container = mountRef.current;
    if (!container) return;

    setSimStatus('loading');
    const first = activeChapter.scenarios[0];
    let engine: ChapterSimulationEngine | null = null;
    try {
      engine = new ChapterSimulationEngine(
        container,
        {
          chapterId: activeChapter.id,
          scenarioId: first.id,
          paramA: first.paramA.defaultValue,
          paramB: first.paramB.defaultValue,
          paused: false,
        },
        theme
      );
      engineRef.current = engine;
    } catch {
      setSimStatus('error');
      return;
    }

    const canvas = container.querySelector('canvas');
    if (!canvas) {
      setSimStatus('error');
      engine.dispose();
      engineRef.current = null;
      return;
    }

    const rafId = window.requestAnimationFrame(() => {
      setSimStatus('ready');
    });

    const onLost = (e: Event) => {
      e.preventDefault();
      setSimStatus('error');
    };
    const onRestored = () => {
      setSimStatus('ready');
    };
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    return () => {
      window.cancelAnimationFrame(rafId);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      engine?.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeChapter?.id, engineNonce]);

  useEffect(() => {
    if (!activeChapter || !activeScenario) return;
    engineRef.current?.updateParams({
      chapterId: activeChapter.id,
      scenarioId: activeScenario.id,
      paramA,
      paramB,
      paused,
    });
  }, [activeChapter, activeScenario, paramA, paramB, paused]);

  useEffect(() => {
    engineRef.current?.setTheme(theme);
  }, [theme]);

  const telemetry = useMemo(() => {
    if (!activeChapter || !activeScenario) return null;
    return computeChapterSimulationTelemetry(
      activeChapter.id,
      activeScenario.id,
      paramA,
      paramB
    );
  }, [activeChapter, activeScenario, paramA, paramB]);

  const handleCameraPreset = (preset: ChapterCameraPreset) => {
    setCamPreset(preset);
    engineRef.current?.setCameraPreset(preset);
  };

  const handleReset = () => {
    if (!activeScenario) return;
    setParamA(activeScenario.paramA.defaultValue);
    setParamB(activeScenario.paramB.defaultValue);
    setPaused(false);
    setCamPreset('overview');
    engineRef.current?.setCameraPreset('overview');
    engineRef.current?.resetSimulationState();
  };

  // 1. Active chapter workspace with real 3D Three.js stage + 3 scenarios
  if (activeChapter && activeScenario && telemetry) {
    return (
      <div className="w-full max-w-[980px] mx-auto my-auto py-2 space-y-4">
        <div className="fizlab-neo-card fizlab-quiz-scope gw-reveal">
          {/* Chapter Header */}
          <div className="flex flex-wrap items-start sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <span className="fizlab-neo-icon font-display font-bold text-sm">
                {activeChapter.roman}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-mono-tabular text-[#2563EB] dark:text-[#60A5FA]">
                  {activeChapter.shortLabel} · {activeChapter.sectionRange}
                </div>
                <h2 className="fizlab-neo-heading text-base sm:text-lg leading-snug">
                  {activeChapter.title}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectChapterId(null)}
              className="fizlab-neo-btn !w-auto !m-0 !px-4 !py-2 text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Orqaga</span>
            </button>
          </div>

          {/* 3-Simulation Selector Bar */}
          <div
            className="fizlab-sim-tabs mb-3"
            role="tablist"
            aria-label={`${activeChapter.shortLabel} 3D simulyatsiyalari`}
          >
            {activeChapter.scenarios.map((sc, idx) => (
              <button
                key={sc.id}
                type="button"
                aria-pressed={scenarioIndex === idx}
                onClick={() => handleSelectScenario(idx as 0 | 1 | 2)}
                className="fizlab-sim-tab"
              >
                <span className="font-mono-tabular opacity-75">{sc.index}.</span>
                <span>{sc.shortTitle}</span>
              </button>
            ))}
          </div>

          {/* Dark Studio Three.js 3D Canvas Viewport (Preserved dark backdrop in Light & Dark modes) */}
          <div className="fizlab-3d-stage relative w-full h-[360px] sm:h-[440px] rounded-2xl overflow-hidden border border-slate-700/80 bg-[#060A14]">
            <div
              ref={mountRef}
              className="w-full h-full cursor-grab active:cursor-grabbing"
              aria-label={`${activeScenario.title} — 3D laboratoriya sahnasi`}
            />

            {simStatus === 'loading' && (
              <div
                role="status"
                className="absolute inset-0 z-20 flex items-center justify-center bg-[#060A14]/90 p-5 text-center"
              >
                <div className="flex flex-col items-center gap-2.5">
                  <Loader2 size={24} className="animate-spin text-[#60A5FA]" aria-hidden="true" />
                  <span className="text-sm font-semibold text-white">Yuklanmoqda…</span>
                  <span className="text-xs text-slate-300">
                    3D laboratoriya sahnasi ishga tushirilmoqda
                  </span>
                </div>
              </div>
            )}

            {simStatus === 'error' && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#060A14]/94 p-5 text-center">
                <div className="rounded-2xl border border-slate-700 bg-[#0F172A] p-5 max-w-sm space-y-3 shadow-2xl">
                  <div className="text-sm font-semibold text-white">
                    3D sahnani yuklab bo‘lmadi
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Brauzer WebGL grafik konteksti to‘xtatildi yoki qo‘llab-quvvatlanmadi.
                  </p>
                  <button
                    type="button"
                    onClick={() => setEngineNonce((n) => n + 1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    <span>Qayta urinish</span>
                  </button>
                </div>
              </div>
            )}

            {/* Top-left scenario title & formula (desktop overlay) */}
            <div className="pointer-events-none hidden sm:block absolute top-3 left-3 max-w-md z-10">
              <div className="glass-hud rounded-xl px-3 py-2">
                <div className="text-xs font-semibold text-white leading-snug">
                  {activeScenario.index}. {activeScenario.title}
                </div>
                <div className="text-[11px] font-mono-tabular text-[#60A5FA] mt-0.5">
                  {activeScenario.formula}
                </div>
              </div>
            </div>

            {/* Top-right camera, transport & help controls */}
            <div className="absolute top-3 right-3 z-10 hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                aria-pressed={camPreset === 'overview'}
                onClick={() => handleCameraPreset('overview')}
                title="Umumiy kamera rakursi"
                aria-label="Umumiy kamera rakursi"
                className="fizlab-sim-ctrl"
              >
                Umumiy
              </button>
              <button
                type="button"
                aria-pressed={camPreset === 'closeup'}
                onClick={() => handleCameraPreset('closeup')}
                title="Yaqin kamera rakursi"
                aria-label="Yaqin kamera rakursi"
                className="fizlab-sim-ctrl"
              >
                Yaqin
              </button>
              <button
                type="button"
                aria-pressed={camPreset === 'top'}
                onClick={() => handleCameraPreset('top')}
                title="Yuqoridan kamera rakursi"
                aria-label="Yuqoridan kamera rakursi"
                className="fizlab-sim-ctrl"
              >
                Yuqori
              </button>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                title={paused ? 'Simulyatsiyani davom ettirish' : 'Simulyatsiyani to‘xtatish'}
                aria-label={paused ? 'Simulyatsiyani davom ettirish' : 'Simulyatsiyani to‘xtatish'}
                className="fizlab-sim-ctrl"
              >
                {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
                <span>{paused ? 'Davom' : 'Pauza'}</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                title="Parametrlarni dastlabki holatga tiklash"
                aria-label="Parametrlarni dastlabki holatga tiklash"
                className="fizlab-sim-ctrl"
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>Tiklash</span>
              </button>
              <button
                type="button"
                aria-expanded={showHelp}
                onClick={() => setShowHelp((v) => !v)}
                title="3D boshqaruv qo‘llanmasi"
                aria-label="3D boshqaruv qo‘llanmasini ochish"
                className="fizlab-sim-ctrl !px-2.5"
              >
                <HelpCircle size={14} aria-hidden="true" />
                <span>Yordam</span>
              </button>
            </div>

            {/* Help Legend Popover */}
            {showHelp && (
              <div
                role="region"
                aria-label="3D boshqaruv yordami"
                className="absolute top-14 right-3 z-20 max-w-xs rounded-xl border border-slate-600/80 bg-[#0F172A]/95 px-3.5 py-2.5 text-xs text-slate-200 shadow-2xl space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 font-semibold text-white">
                  <span>3D boshqaruv yordami</span>
                  <button
                    type="button"
                    onClick={() => setShowHelp(false)}
                    aria-label="Yordamni yopish"
                    className="p-0.5 rounded hover:bg-slate-800 text-slate-300 cursor-pointer"
                  >
                    <X size={13} aria-hidden="true" />
                  </button>
                </div>
                <ul className="space-y-1 text-[11px] text-slate-300 leading-snug">
                  <li>• Sichqoncha bilan sudrash: sahnani aylantirish</li>
                  <li>• G‘ildirak / chimchilash: yaqinlashtirish</li>
                  <li>• O‘ng tugma / ikki barmoq: sahnani siljitish</li>
                  <li>• Yuqori tugmalar: rakurs, pauza va tiklash</li>
                </ul>
              </div>
            )}

            {/* Bottom-right real-time physics telemetry */}
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 sm:left-auto sm:right-3 z-10">
              <div className="glass-hud rounded-xl px-3.5 py-2 flex flex-wrap items-center gap-x-5 gap-y-1.5">
                {telemetry.metrics.map((m) => (
                  <div key={m.label}>
                    <div className="text-[10px] text-slate-300">
                      {m.label}
                    </div>
                    <div
                      className={`font-mono-tabular text-xs sm:text-sm font-semibold ${
                        m.tone === 'warm'
                          ? 'text-[#FBBF24]'
                          : m.tone === 'accent'
                          ? 'text-[#60A5FA]'
                          : 'text-white'
                      }`}
                    >
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Mobile compact formula note + transport controls + Interactive Parameter Sliders */}
          <div className="mt-3 space-y-3">
            <div className="sm:hidden text-xs text-[var(--gd-ink)] leading-snug">
              <span className="font-semibold">{activeScenario.index}. {activeScenario.title}</span>
              <span className="block font-mono-tabular text-[11px] text-[#2563EB] dark:text-[#60A5FA] mt-0.5">
                {activeScenario.formula}
              </span>
            </div>
            <div className="flex sm:hidden flex-wrap items-center gap-1.5">
              <button
                type="button"
                aria-pressed={camPreset === 'overview'}
                onClick={() => handleCameraPreset('overview')}
                className="fizlab-sim-ctrl"
              >
                Umumiy
              </button>
              <button
                type="button"
                aria-pressed={camPreset === 'closeup'}
                onClick={() => handleCameraPreset('closeup')}
                className="fizlab-sim-ctrl"
              >
                Yaqin
              </button>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="fizlab-sim-ctrl"
              >
                {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
                <span>{paused ? 'Davom' : 'Pauza'}</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="fizlab-sim-ctrl"
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>Tiklash</span>
              </button>
              <button
                type="button"
                aria-expanded={showHelp}
                onClick={() => setShowHelp((v) => !v)}
                className="fizlab-sim-ctrl"
              >
                <HelpCircle size={13} aria-hidden="true" />
                <span>Yordam</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <label className="block space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--gd-ink)]">
                    {activeScenario.paramA.label}
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                    {paramA} {activeScenario.paramA.unit}
                  </span>
                </div>
                <input
                  type="range"
                  className="fiz-slider w-full"
                  min={activeScenario.paramA.min}
                  max={activeScenario.paramA.max}
                  step={activeScenario.paramA.step}
                  value={paramA}
                  onChange={(e) => setParamA(Number(e.target.value))}
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--gd-ink)]">
                    {activeScenario.paramB.label}
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#B45309] dark:text-[#FBBF24]">
                    {paramB} {activeScenario.paramB.unit}
                  </span>
                </div>
                <input
                  type="range"
                  className="fiz-slider w-full"
                  min={activeScenario.paramB.min}
                  max={activeScenario.paramB.max}
                  step={activeScenario.paramB.step}
                  value={paramB}
                  onChange={(e) => setParamB(Number(e.target.value))}
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. Categorized list of 6 chapters (I bob .. VI bob)
  return (
    <div className="w-full max-w-[920px] mx-auto my-auto py-2 space-y-4">
      <div className="flex items-center justify-between gap-3 px-1 gw-reveal">
        <div className="flex items-center gap-3 min-w-0">
          <span className="fizlab-neo-icon">
            <Box size={16} strokeWidth={2} aria-hidden="true" />
          </span>
          <h2 className="fizlab-neo-heading">3D laboratoriya</h2>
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
        {SIMULATION_CHAPTERS.map((chapter) => (
          <button
            key={chapter.id}
            type="button"
            data-chapter-id={chapter.id}
            onClick={() => onSelectChapterId(chapter.id)}
            className="group fizlab-neo-card gw-reveal cursor-pointer is-interactive text-left w-full flex flex-col"
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-start gap-3 min-w-0">
                <span className="fizlab-neo-icon font-display font-bold text-sm">
                  {chapter.roman}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-mono-tabular text-[var(--gd-muted)]">
                    {chapter.shortLabel} · {chapter.sectionRange} · 3 ta 3D tajriba
                  </div>
                  <div className="fizlab-neo-heading text-sm sm:text-[15px] leading-snug mt-0.5">
                    {chapter.title}
                  </div>
                </div>
              </div>

              <ChevronRight
                size={16}
                className="text-[#2563EB] dark:text-[#60A5FA] opacity-75 transition-transform duration-150 group-hover:translate-x-0.5 shrink-0 mt-1"
                aria-hidden="true"
              />
            </div>

            <div className="fizlab-neo-well !py-2.5 !px-3.5 mt-auto space-y-1 text-xs text-[var(--gd-muted)]">
              {chapter.scenarios.map((sc) => (
                <div key={sc.id} className="truncate">
                  <span className="font-mono-tabular text-[#2563EB] dark:text-[#60A5FA] mr-1.5">
                    0{sc.index}.
                  </span>
                  <span>{sc.shortTitle}</span>
                </div>
              ))}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
