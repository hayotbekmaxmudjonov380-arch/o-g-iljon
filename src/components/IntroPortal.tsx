import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  FlaskConical,
  Loader2,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { FizLabTheme, WorkspaceSection } from '../types/fizlab';
import ThemeToggle from './ThemeToggle';

interface IntroPortalProps {
  theme: FizLabTheme;
  onToggleTheme: () => void;
  onEnterWorkspace: (section?: WorkspaceSection) => void;
}

const SKETCHFAB_EXTRA_ATTRS = {
  mozallowfullscreen: 'true',
  webkitallowfullscreen: 'true',
  'xr-spatial-tracking': '',
  'execution-while-out-of-viewport': '',
  'execution-while-not-rendered': '',
  'web-share': '',
} as Record<string, string>;

const SKETCHFAB_EMBED_SRC =
  'https://sketchfab.com/models/cb846488ccf7469e94f41c749e8136f5/embed?autostart=1&autospin=0.25&ui_theme=dark&ui_infos=0&ui_controls=0&ui_stop=0&ui_watermark=0&ui_watermark_link=0&ui_hint=0&ui_help=0&ui_settings=0&ui_vr=0&ui_fullscreen=0&ui_annotations=0';

export default function IntroPortal({
  theme,
  onToggleTheme,
  onEnterWorkspace,
}: IntroPortalProps) {
  const [isLeaving, setIsLeaving] = useState(false);
  const [loadState, setLoadState] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    if (loadState !== 'loading') return;
    const timer = window.setTimeout(() => {
      setLoadState((prev) => (prev === 'loading' ? 'error' : prev));
    }, 9000);
    return () => window.clearTimeout(timer);
  }, [loadState, reloadNonce]);

  const handleRetryModel = () => {
    setLoadState('loading');
    setReloadNonce((n) => n + 1);
  };

  const handleEnter = (target: WorkspaceSection = 'laboratoriya') => {
    setIsLeaving(true);
    window.setTimeout(() => {
      onEnterWorkspace(target);
    }, 220);
  };

  return (
    <div
      data-theme={theme}
      className={`fizlab-3d-stage relative w-full min-h-screen h-screen overflow-hidden bg-[#060A14] transition-opacity duration-200 ${
        isLeaving ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Orbital Fallback & Pre-load Visual Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(37, 99, 235, 0.24) 0%, rgba(11, 18, 32, 0.94) 50%, #060A14 100%)',
        }}
      >
        <svg
          viewBox="0 0 360 360"
          className={`w-[280px] h-[280px] sm:w-[420px] sm:h-[420px] transition-opacity duration-500 ${
            loadState === 'loaded' ? 'opacity-25' : 'opacity-85'
          }`}
        >
          <ellipse
            cx="180"
            cy="180"
            rx="135"
            ry="46"
            transform="rotate(28 180 180)"
            fill="none"
            stroke="#60A5FA"
            strokeOpacity="0.45"
            strokeWidth="1.6"
          />
          <ellipse
            cx="180"
            cy="180"
            rx="135"
            ry="46"
            transform="rotate(-28 180 180)"
            fill="none"
            stroke="#FBBF24"
            strokeOpacity="0.34"
            strokeWidth="1.5"
          />
          <ellipse
            cx="180"
            cy="180"
            rx="135"
            ry="46"
            transform="rotate(90 180 180)"
            fill="none"
            stroke="#38BDF8"
            strokeOpacity="0.32"
            strokeWidth="1.4"
          />
          <circle cx="180" cy="180" r="18" fill="#2563EB" opacity="0.82" />
          <circle cx="180" cy="180" r="8" fill="#93C5FD" opacity="0.95" />
        </svg>
      </div>

      {/* Full-Viewport 3D Sketchfab Stage */}
      <div className="sketchfab-embed-wrapper absolute inset-0 w-full h-full z-[1]">
        <iframe
          key={reloadNonce}
          title="Interaktiv 3D molekula modeli — Testosteron"
          frameBorder={0}
          allow="autoplay; fullscreen; xr-spatial-tracking"
          src={SKETCHFAB_EMBED_SRC}
          onLoad={() => setLoadState('loaded')}
          onError={() => setLoadState('error')}
          className={`w-full h-full border-0 block transition-opacity duration-500 ${
            loadState === 'loaded' ? 'opacity-100' : 'opacity-0'
          }`}
          {...SKETCHFAB_EXTRA_ATTRS}
        />
      </div>

      {/* Loading Indicator or Retry Fallback Banner */}
      {loadState !== 'loaded' && (
        <div className="absolute inset-0 z-[6] pointer-events-none flex items-center justify-center px-4">
          <div className="pointer-events-auto max-w-md w-full rounded-2xl border border-slate-700/80 bg-[#0F172A]/88 backdrop-blur-xl px-5 py-4 text-center shadow-2xl">
            {loadState === 'loading' ? (
              <div className="flex flex-col items-center gap-2.5">
                <Loader2
                  size={24}
                  className="animate-spin text-[#60A5FA]"
                  aria-hidden="true"
                />
                <p className="text-sm font-semibold text-white">
                  Yuklanmoqda…
                </p>
                <p className="text-xs text-slate-300">
                  Interaktiv 3D molekula modeli (Testosteron) tayyorlanmoqda
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
                  <AlertTriangle size={20} aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-white">
                    3D modelni yuklab bo‘lmadi
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Tashqi 3D ko‘ruvchi sekin javob bermoqda. Qayta urinib ko‘ring yoki to‘g‘ridan-to‘g‘ri ichki 3D laboratoriyaga o‘ting.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleRetryModel}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    <span>Qayta urinish</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEnter('laboratoriya')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-600 bg-slate-800/80 hover:bg-slate-700 text-slate-100 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <span>Bosh sahifaga o‘tish</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edge Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5]"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,10,20,0.9) 0%, rgba(6,10,20,0.45) 14%, rgba(6,10,20,0) 28%, rgba(6,10,20,0) 68%, rgba(6,10,20,0.68) 86%, rgba(6,10,20,0.94) 100%)',
        }}
      />

      {/* Foreground Controls */}
      <div className="relative z-10 pointer-events-none flex flex-col justify-between h-full px-4 py-4 md:px-10 md:py-6">
        <header className="pointer-events-auto flex items-center justify-between gap-2 sm:gap-3 max-w-6xl w-full mx-auto">
          <button
            type="button"
            onClick={() => handleEnter('laboratoriya')}
            aria-label="Basic_Fizika bosh sahifasiga o‘tish"
            title="Bosh sahifaga o‘tish"
            className="flex items-center whitespace-nowrap shrink-0 p-1 rounded-full glass-hud cursor-pointer transition-transform hover:scale-[1.03] active:scale-[0.97]"
          >
            <span className="flex items-center justify-center h-8 sm:h-9 w-[124px] sm:w-[144px] rounded-full bg-white/95 border border-white/80 shadow-sm overflow-hidden px-1">
              <img
                src="/basic-fizika.webp"
                alt="Basic_Fizika logotipi"
                className="w-full h-full object-cover object-center select-none"
              />
            </span>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />
            <button
              type="button"
              onClick={() => handleEnter('boshqaruv')}
              className="px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-full glass-hud hover:brightness-110 text-white font-semibold text-xs sm:text-sm transition-all whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
            >
              <ShieldCheck size={14} className="text-[#60A5FA]" aria-hidden="true" />
              <span className="hidden sm:inline">O‘qituvchi paneli</span>
              <span className="sm:hidden">Panel</span>
            </button>
            <button
              type="button"
              onClick={() => handleEnter('laboratoriya')}
              className="px-3 sm:px-5 py-2 sm:py-2.5 rounded-full border border-blue-400/40 bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] hover:brightness-110 text-white font-semibold text-xs sm:text-sm transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-lg shadow-blue-600/30 active:scale-95"
            >
              <span className="hidden sm:inline">Bosh sahifaga o‘tish</span>
              <span className="sm:hidden">Bosh sahifa</span>
            </button>
          </div>
        </header>

        <div className="max-w-4xl w-full mx-auto flex flex-col items-center pb-2">
          <div className="pointer-events-auto glass-hud rounded-full p-1.5 flex items-center justify-center">
            <button
              type="button"
              onClick={() => handleEnter('laboratoriya')}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-blue-400/40 bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] hover:brightness-110 text-white font-semibold text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap shadow-lg shadow-blue-600/35 active:scale-95"
            >
              <FlaskConical className="w-4 h-4" aria-hidden="true" />
              <span>3D laboratoriya</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
