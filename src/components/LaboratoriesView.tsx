import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  Activity,
  ArrowLeft,
  Atom,
  Bell,
  Box,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Compass,
  Eye,
  FlaskConical,
  Gauge,
  HelpCircle,
  Layers,
  LayoutGrid,
  Library,
  Loader2,
  LogOut,
  Pause,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  Snowflake,
  Sparkles,
  User,
  X,
  Zap,
} from 'lucide-react';
import {
  adjustableGlassStyles,
  normalizeGlassSettings,
  type GlassSettings,
} from '@/components/ui/adjustable-glass-dashboard';
import { LAB_EXPERIMENTS } from '../data/molecularPhysicsData';
import {
  BRANCH_CURRICULA,
  getTestChaptersForBranch,
  PHYSICS_BRANCHES,
  type BranchModuleId,
  type PhysicsBranchId,
  type TajribaMode,
} from '../data/physicsBranchesData';
import {
  CameraPreset,
  MolecularLabEngine,
} from '../three/MolecularLabEngine';
import { FizLabTheme, LabExperimentId, LabTelemetry } from '../types/fizlab';
import { auth } from '../boshqaruv paneli/firebaseClient';
import {
  acknowledgeStudentFeedback,
  subscribeAssignments,
  subscribeCurrentStudentProfile,
  subscribeTeacherFeedbackForUser,
} from '../boshqaruv paneli/teacherService';
import type {
  StudentProfileRecord,
  TeacherAssignmentRecord,
  TeacherFeedbackRecord,
} from '../boshqaruv paneli/teacherStatsUtils';
import AiSectionView from './AiSectionView';
import BranchDetailWorkspace from './BranchDetailWorkspace';
import LibraryView from './LibraryView';
import StudentProfileView from './StudentProfileView';
import type { LibraryGrade } from '../data/libraryBooksData';
import ThemeToggle from './ThemeToggle';

gsap.registerPlugin(useGSAP);

type LabViewMode = 'sections' | 'simulator';
type DockTabId = 'sections' | 'simulator' | 'library' | 'ai' | 'profile' | 'teacher';

interface LaboratoriesViewProps {
  activeLab: LabExperimentId;
  onSelectLab: (lab: LabExperimentId) => void;
  theme: FizLabTheme;
  onToggleTheme?: () => void;
  onLogout?: () => void;
  viewMode?: LabViewMode;
  onChangeViewMode?: (mode: LabViewMode) => void;
  onAiModeChange?: (isAiOpen: boolean) => void;
  onOpenTeacherPanel?: () => void;
}

const BRANCH_ICONS: Record<PhysicsBranchId, typeof Atom> = {
  mexanika: Compass,
  molekulyar: FlaskConical,
  elektr: Zap,
  optika: Eye,
  atom: Atom,
  boshqa: Layers,
};

function BranchSchematicVisual({ branchId }: { branchId: PhysicsBranchId }) {
  if (branchId === 'mexanika') {
    return (
      <img
        src="/card.png"
        alt="Mexanika — Nyuton qonunlari va mexanik tebranishlar tasviri"
        className="w-full h-full object-contain rounded-[14px] block select-none"
      />
    );
  }
  if (branchId === 'molekulyar') {
    return (
      <img
        src="/card4.jpg"
        alt="Molekulyar fizika — 3D molekula modeli tasviri"
        className="w-full h-full object-cover object-center rounded-[14px] block select-none"
      />
    );
  }
  if (branchId === 'elektr') {
    return (
      <img
        src="/card2.png"
        alt="Elektr va magnetizm — magnit maydon va elektr zanjiri tasviri"
        className="w-full h-full object-contain rounded-[14px] block select-none"
      />
    );
  }
  if (branchId === 'optika') {
    return (
      <img
        src="/card3.jpg"
        alt="Optika — shisha prizmada yorug‘lik dispersiyasi tasviri"
        className="w-full h-full object-contain rounded-[14px] block select-none"
      />
    );
  }
  if (branchId === 'atom') {
    return (
      <img
        src="/card5.png"
        alt="Atom va yadro fizikasi — yadro tuzilishi va E = mc² tasviri"
        className="w-full h-full object-contain rounded-[14px] block select-none"
      />
    );
  }
  return (
    <img
      src="/card6.jpg"
      alt="Boshqa bo‘limlar — fizika formulalari, tajriba va astronomiya tasviri"
      className="w-full h-full object-contain bg-[#09182E] rounded-[14px] block select-none"
    />
  );
}

const INITIAL_TELEMETRY: LabTelemetry = {
  temperatureK: 300,
  volumeL: 4.0,
  pressureKpa: 99.8,
  rmsSpeedMs: 508.0,
  kineticEnergyJ: 6.21e-21,
  collisionRate: 42,
  msdUm2: 0,
  phaseLabel: 'Ideal gaz',
  lightSpeciesSpeedMs: 1368,
  heavySpeciesSpeedMs: 484,
  speedBins: [2, 6, 12, 18, 22, 16, 12, 8, 5, 3, 2, 1],
};

const LAB_ICONS: Record<LabExperimentId, typeof Gauge> = {
  'gas-laws': Gauge,
  brownian: Sparkles,
  states: Snowflake,
  maxwell: Activity,
};

const LAB_GLASS_DEFAULT = (theme: FizLabTheme): GlassSettings =>
  normalizeGlassSettings({
    blur: 14,
    opacity: theme === 'dark' ? 0.68 : 0.62,
    saturation: 1.2,
    edge: 0.72,
    tint: theme === 'dark' ? '#0f172a' : '#ffffff',
  });

function LiveSpeedHistogram({ bins }: { bins: number[] }) {
  const maxVal = Math.max(1, ...bins);
  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-[11px] text-[var(--gd-muted)] mb-1">
        <span>Tezlik taqsimoti f(v)</span>
        <span className="font-mono-tabular">0 → 1400 m/s</span>
      </div>
      <div className="flex items-end gap-1 h-12 rounded-xl bg-[var(--gd-inner)] border border-[var(--gd-line)] px-2 py-1.5">
        {bins.map((count, i) => {
          const hPct = Math.max(8, Math.round((count / maxVal) * 100));
          const isFast = i >= 7;
          return (
            <div
              key={i}
              className={`flex-1 rounded-sm transition-all duration-150 ${
                isFast
                  ? 'bg-[#DC2626] dark:bg-[#F87171]'
                  : 'bg-[#2563EB] dark:bg-[#60A5FA]'
              }`}
              style={{ height: `${hPct}%` }}
            />
          );
        })}
      </div>
    </div>
  );
}

interface DockItemSpec {
  id: DockTabId;
  label: string;
  short: string;
  icon: typeof LayoutGrid;
}

function WorkspaceDock({
  activeTab,
  side = false,
  items,
  onSelect,
}: {
  activeTab: DockTabId;
  side?: boolean;
  items: DockItemSpec[];
  onSelect: (id: DockTabId) => void;
}) {
  const navRef = useRef<HTMLElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const container = navRef.current;
    const indicator = markerRef.current;
    if (!container || !indicator) return;

    const adjust = () => {
      const current = container.querySelector<HTMLElement>('[aria-current="page"]');
      if (!current) return;
      indicator.style.width = `${current.offsetWidth}px`;
      indicator.style.height = `${current.offsetHeight}px`;
      indicator.style.transform = `translate(${current.offsetLeft}px, ${current.offsetTop}px)`;
      indicator.dataset.ready = 'true';
    };

    const observer = new ResizeObserver(adjust);
    observer.observe(container);
    container.querySelectorAll('button[data-dock-item]').forEach((el) => observer.observe(el));
    adjust();
    return () => observer.disconnect();
  }, [activeTab, items.length]);

  return (
    <nav
      ref={navRef}
      className={side ? 'gd-dock gd-dock-side' : 'gd-dock gd-dock-bottom'}
      aria-label={side ? 'Ishchi maydon yorliqlari' : 'Ishchi maydon bo‘limlari'}
    >
      <span ref={markerRef} className="gd-dock-indicator" aria-hidden="true" />
      {items.map(({ id, label, short, icon: Icon }) => (
        <button
          key={id}
          type="button"
          data-dock-item={id}
          aria-label={label}
          aria-current={activeTab === id ? 'page' : undefined}
          onClick={() => onSelect(id)}
        >
          <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
          <span className="gd-dock-text" aria-hidden="true">
            {label}
          </span>
          <span className="gd-dock-short" aria-hidden="true">
            {short}
          </span>
          {side && (
            <span className="gd-dock-tip" aria-hidden="true">
              {label}
            </span>
          )}
        </button>
      ))}
    </nav>
  );
}

export default function LaboratoriesView({
  activeLab,
  onSelectLab,
  theme,
  onToggleTheme,
  onLogout,
  viewMode: controlledViewMode,
  onChangeViewMode,
  onAiModeChange,
  onOpenTeacherPanel,
}: LaboratoriesViewProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const hudRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<MolecularLabEngine | null>(null);
  const quickSearchInputRef = useRef<HTMLInputElement | null>(null);

  const viewMode: LabViewMode = controlledViewMode ?? 'sections';
  const [selectedBranchId, setSelectedBranchId] =
    useState<PhysicsBranchId | null>(null);
  const [activeBranchModule, setActiveBranchModule] =
    useState<BranchModuleId | null>(null);
  const [tajribaMode, setTajribaMode] = useState<TajribaMode | null>(null);
  const [quickOverlay, setQuickOverlay] = useState<'none' | 'library' | 'ai' | 'profile'>('none');
  const [selectedLibraryGrade, setSelectedLibraryGrade] =
    useState<LibraryGrade | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfileRecord | null>(null);
  const [studentAssignments, setStudentAssignments] = useState<
    TeacherAssignmentRecord[]
  >([]);
  const [studentFeedbacks, setStudentFeedbacks] = useState<
    TeacherFeedbackRecord[]
  >([]);
  const [showNoticesDrawer, setShowNoticesDrawer] = useState(false);
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');

  useEffect(() => {
    const unsubProfile = subscribeCurrentStudentProfile(setStudentProfile);
    let unsubAsgn: (() => void) | null = null;
    let unsubFb: (() => void) | null = null;
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      unsubAsgn?.();
      unsubFb?.();
      unsubAsgn = subscribeAssignments(false, setStudentAssignments, () => {});
      unsubFb = subscribeTeacherFeedbackForUser(
        user?.emailVerified ? user.uid : null,
        setStudentFeedbacks,
        () => {}
      );
    });
    return () => {
      unsubProfile();
      unsubAuth();
      unsubAsgn?.();
      unsubFb?.();
    };
  }, []);

  useEffect(() => {
    if (!quickModalOpen) return;
    const timer = window.setTimeout(() => quickSearchInputRef.current?.focus(), 40);
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setQuickModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [quickModalOpen]);

  const visibleStudentAssignments = useMemo(() => {
    if (!studentProfile?.grade) return studentAssignments;
    return studentAssignments.filter(
      (a) => a.targetGrade === 'Barchasi' || a.targetGrade === studentProfile.grade
    );
  }, [studentAssignments, studentProfile?.grade]);

  const unreadFeedbackCount = studentFeedbacks.filter((f) => !f.acknowledged).length;
  const totalTeacherNoticeCount = visibleStudentAssignments.length + unreadFeedbackCount;

  const isAiOpen = viewMode === 'sections' && quickOverlay === 'ai';

  useEffect(() => {
    onAiModeChange?.(isAiOpen);
    return () => onAiModeChange?.(false);
  }, [isAiOpen, onAiModeChange]);

  const [temperatureK, setTemperatureK] = useState(300);
  const [volumeL, setVolumeL] = useState(4.0);
  const [moleculeCount, setMoleculeCount] = useState(110);
  const [paused, setPaused] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [simState, setSimState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [engineNonce, setEngineNonce] = useState(0);
  const [showSimHelp, setShowSimHelp] = useState(false);
  const [telemetry, setTelemetry] = useState<LabTelemetry>(INITIAL_TELEMETRY);
  const [activeCam, setActiveCam] = useState<CameraPreset>('overview');

  const material = LAB_GLASS_DEFAULT(theme);

  const currentMeta =
    LAB_EXPERIMENTS.find((e) => e.id === activeLab) ?? LAB_EXPERIMENTS[0];

  // Mount Three.js engine only when in 3D simulator mode
  useEffect(() => {
    if (viewMode !== 'simulator') return;
    const container = mountRef.current;
    if (!container) return;

    setSimState('loading');
    let engine: MolecularLabEngine | null = null;
    try {
      engine = new MolecularLabEngine(
        container,
        {
          mode: activeLab,
          temperatureK,
          volumeL,
          moleculeCount,
          paused,
        },
        (data) => setTelemetry(data),
        theme
      );
      engineRef.current = engine;
    } catch {
      setSimState('error');
      return;
    }

    const canvas = container.querySelector('canvas');
    if (!canvas) {
      setSimState('error');
      engine.dispose();
      engineRef.current = null;
      return;
    }

    const rafId = window.requestAnimationFrame(() => {
      setSimState('ready');
    });

    const onLost = (e: Event) => {
      e.preventDefault();
      setSimState('error');
    };
    const onRestored = () => {
      setSimState('ready');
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
  }, [viewMode, engineNonce]);

  // Sync simulation parameters without recreating canvas
  useEffect(() => {
    engineRef.current?.updateParams({
      mode: activeLab,
      temperatureK,
      volumeL,
      moleculeCount,
      paused,
    });
  }, [activeLab, temperatureK, volumeL, moleculeCount, paused]);

  // Sync 3D scene theme dynamically
  useEffect(() => {
    engineRef.current?.setTheme(theme);
  }, [theme]);

  // GSAP staggered glass reveal animation
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const panels = hudRef.current?.querySelectorAll('.gw-reveal');
        if (!panels?.length) return;
        gsap.fromTo(
          panels,
          { y: 12, opacity: 0.45, filter: 'blur(3px)' },
          {
            y: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 0.46,
            stagger: 0.04,
            ease: 'power3.out',
            clearProps: 'transform,opacity,filter',
          }
        );
      });
      return () => mm.revert();
    },
    {
      scope: rootRef,
      dependencies: [
        activeLab,
        viewMode,
        selectedBranchId,
        activeBranchModule,
        tajribaMode,
        quickOverlay,
      ],
      revertOnUpdate: true,
    }
  );

  // Keyboard shortcut 'H' to toggle bottom control dock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        viewMode === 'simulator' &&
        e.key.toLowerCase() === 'h' &&
        !(e.target instanceof HTMLInputElement)
      ) {
        setDockOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode]);

  const handleSelectLab = (labId: LabExperimentId) => {
    onSelectLab(labId);
    if (labId === 'states') {
      setTemperatureK(120);
    } else if (labId === 'gas-laws') {
      setTemperatureK(300);
      setVolumeL(4.0);
    } else {
      setTemperatureK(320);
    }
    setPaused(false);
  };

  const handlePreset = (preset: CameraPreset) => {
    setActiveCam(preset);
    engineRef.current?.setCameraPreset(preset);
  };

  const handleReset = () => {
    setPaused(false);
    engineRef.current?.resetSimulationState();
  };

  const handleGoHome = () => {
    setSelectedBranchId(null);
    setActiveBranchModule(null);
    setTajribaMode(null);
    setQuickOverlay('none');
    setSelectedLibraryGrade(null);
    onChangeViewMode?.('sections');
  };

  const dockItems = useMemo<DockItemSpec[]>(() => {
    const base: DockItemSpec[] = [
      { id: 'sections', label: 'Bosh sahifa', short: 'Bo‘limlar', icon: LayoutGrid },
      { id: 'simulator', label: '3D laboratoriya', short: '3D lab', icon: Box },
      { id: 'library', label: 'Kutubxona', short: 'Kutubxona', icon: Library },
      { id: 'ai', label: 'AI ustoz', short: 'AI ustoz', icon: Sparkles },
      { id: 'profile', label: 'Shaxsiy profil', short: 'Profil', icon: User },
    ];
    if (onOpenTeacherPanel) {
      base.push({
        id: 'teacher',
        label: 'O‘qituvchi paneli',
        short: 'Panel',
        icon: ShieldCheck,
      });
    }
    return base;
  }, [onOpenTeacherPanel]);

  const activeDockTab: DockTabId =
    quickOverlay === 'library'
      ? 'library'
      : quickOverlay === 'ai'
        ? 'ai'
        : quickOverlay === 'profile'
          ? 'profile'
          : viewMode === 'simulator'
            ? 'simulator'
            : 'sections';

  const handleDockSelect = (id: DockTabId) => {
    if (id === 'sections') {
      handleGoHome();
      return;
    }
    if (id === 'simulator') {
      setQuickOverlay('none');
      onChangeViewMode?.('simulator');
      return;
    }
    if (id === 'library') {
      onChangeViewMode?.('sections');
      setQuickOverlay('library');
      return;
    }
    if (id === 'ai') {
      onChangeViewMode?.('sections');
      setQuickOverlay('ai');
      return;
    }
    if (id === 'profile') {
      onChangeViewMode?.('sections');
      setQuickOverlay('profile');
      return;
    }
    if (id === 'teacher') {
      onOpenTeacherPanel?.();
    }
  };

  const quickEntries = useMemo(() => {
    const list: {
      id: string;
      title: string;
      subtitle: string;
      icon: typeof Atom;
      run: () => void;
    }[] = [
      ...PHYSICS_BRANCHES.map((b) => ({
        id: `branch-${b.id}`,
        title: `${b.orderLabel}. ${b.title}`,
        subtitle: b.subtitle,
        icon: BRANCH_ICONS[b.id],
        run: () => {
          setQuickOverlay('none');
          onChangeViewMode?.('sections');
          setSelectedBranchId(b.id);
          setActiveBranchModule(null);
          setTajribaMode(null);
        },
      })),
      {
        id: 'action-sim',
        title: '3D Molekulyar Laboratoriya',
        subtitle: 'Real vaqtli gaz qonunlari, Broun harakati va Maksvell stendlari',
        icon: Box,
        run: () => {
          setQuickOverlay('none');
          onChangeViewMode?.('simulator');
        },
      },
      {
        id: 'action-lib',
        title: 'Elektron kutubxona (7–11-sinf)',
        subtitle: 'Fizika darsliklari PDF o‘quvchisi va boblar mundarijasi',
        icon: Library,
        run: () => {
          onChangeViewMode?.('sections');
          setQuickOverlay('library');
        },
      },
      {
        id: 'action-ai',
        title: 'Basic_Fizika AI Ustoz (Gemini)',
        subtitle: 'Masalalar yechish, rasm tahlili va formulalarni tushuntirish',
        icon: Sparkles,
        run: () => {
          onChangeViewMode?.('sections');
          setQuickOverlay('ai');
        },
      },
      {
        id: 'action-profile',
        title: 'Shaxsiy profil',
        subtitle: 'Ro‘yxatdan o‘tish ma’lumotlari va o‘zlashtirish statistikasi',
        icon: User,
        run: () => {
          onChangeViewMode?.('sections');
          setQuickOverlay('profile');
        },
      },
    ];
    if (onOpenTeacherPanel) {
      list.push({
        id: 'action-teacher',
        title: 'O‘qituvchi boshqaruv paneli',
        subtitle: 'O‘quvchilar faolligi, test natijalari va vazifalar monitoringi',
        icon: ShieldCheck,
        run: () => onOpenTeacherPanel(),
      });
    }
    const q = quickQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter((item) =>
      `${item.title} ${item.subtitle}`.toLowerCase().includes(q)
    );
  }, [quickQuery, onChangeViewMode, onOpenTeacherPanel]);

  const contextTitle =
    viewMode === 'sections'
      ? quickOverlay === 'library'
        ? 'Kutubxona (7–11-sinf)'
        : quickOverlay === 'profile'
          ? 'Shaxsiy profil'
          : selectedBranchId
            ? PHYSICS_BRANCHES.find((b) => b.id === selectedBranchId)?.title ?? 'Fizika bo‘limlari'
            : 'Fizika bo‘limlari'
      : `${currentMeta.code} · ${currentMeta.shortTitle}`;

  const promptPlaceholder =
    quickOverlay === 'library'
      ? 'Qaysi sinf darsligini ochamiz?'
      : quickOverlay === 'profile'
        ? 'Shaxsiy profil va natijalar...'
        : selectedBranchId
          ? `${PHYSICS_BRANCHES.find((b) => b.id === selectedBranchId)?.title} bo‘yicha tezkor o‘tish...`
          : 'Fizika bo‘limi, 3D lab yoki AI ustozni qidiring...';

  const tempC = Math.round(temperatureK - 273.15);

  if (isAiOpen) {
    return (
      <AiSectionView
        onBack={() => setQuickOverlay('none')}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onGoHome={handleGoHome}
      />
    );
  }

  return (
    <div
      ref={rootRef}
      data-theme={theme}
      className={`gw-root fizlab-gw-lab relative w-full h-full ${
        viewMode === 'simulator'
          ? 'fizlab-3d-stage overflow-hidden rounded-[24px] sm:rounded-[28px] bg-[#060A14] border border-slate-700/80'
          : 'overflow-visible'
      }`}
      style={
        {
          '--gw-blur': `${material.blur}px`,
          '--gw-opacity': material.opacity,
          '--gw-saturation': material.saturation,
          '--gw-tint':
            viewMode === 'simulator'
              ? 'rgba(15, 23, 42, 0.86)'
              : `color-mix(in srgb, var(--gd-surface) 88%, ${material.tint})`,
          '--gw-edge': material.edge,
        } as CSSProperties
      }
    >
      <style>{adjustableGlassStyles}</style>
      <style>{labWorkspaceOverrides}</style>

      {/* Isolated 3D WebGL Canvas Mount (only in simulator mode) */}
      {viewMode === 'simulator' && (
        <div
          ref={mountRef}
          className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
          aria-label="3D Molekulyar fizika laboratoriyasi sahnasi"
        />
      )}

      {viewMode === 'simulator' && simState === 'loading' && (
        <div
          role="status"
          className="absolute inset-0 z-30 flex items-center justify-center bg-[#060A14]/92 p-6 text-center"
        >
          <div className="flex flex-col items-center gap-2.5">
            <Loader2 size={26} className="animate-spin text-[#60A5FA]" aria-hidden="true" />
            <div className="font-display text-base font-bold text-white">
              Yuklanmoqda…
            </div>
            <p className="text-xs text-slate-300">
              3D laboratoriya stendi ishga tushirilmoqda
            </p>
          </div>
        </div>
      )}

      {viewMode === 'simulator' && simState === 'error' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#060A14]/95 p-6 text-center">
          <div className="rounded-2xl border border-slate-700 bg-[#0F172A] p-6 max-w-md space-y-3 shadow-2xl">
            <div className="font-display text-lg font-bold text-white">
              3D laboratoriyani yuklab bo‘lmadi
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              WebGL grafik konteksti vaqtincha to‘xtatildi yoki brauzer tomonidan cheklandi.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEngineNonce((n) => n + 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>Qayta urinish</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeViewMode?.('sections')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-600 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold cursor-pointer transition-colors"
              >
                <ArrowLeft size={13} aria-hidden="true" />
                <span>Bo‘limlarga qaytish</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Workspace Shell */}
      <div
        ref={hudRef}
        className={`relative z-10 flex flex-col h-full ${
          viewMode === 'simulator'
            ? 'pointer-events-none justify-between p-3 sm:p-4'
            : 'gap-3 px-1 sm:px-4 md:px-6 pb-20 md:pb-7'
        }`}
      >
        <header
          className={`pointer-events-auto shrink-0 gw-reveal ${
            viewMode === 'sections'
              ? 'gd-top w-full max-w-[1340px] mx-auto'
              : 'gw-topbar gw-glass fizlab-topbar'
          }`}
        >
          {viewMode === 'sections' ? (
            <>
              <div className="flex items-center min-w-0 pl-1">
                <button
                  type="button"
                  onClick={handleGoHome}
                  aria-label="Bosh sahifaga qaytish"
                  title="Bosh sahifaga qaytish"
                  className="fizlab-brand-home-btn shrink-0"
                >
                  <span className="flex items-center justify-center h-8 sm:h-9 w-[124px] sm:w-[138px] rounded-full bg-white/95 border border-white/80 shadow-[0_4px_12px_-4px_rgba(0,40,100,0.35)] overflow-hidden px-1">
                    <img
                      src="/basic-fizika.webp"
                      alt="Basic_Fizika logotipi"
                      className="w-full h-full object-cover object-center select-none"
                    />
                  </span>
                </button>
              </div>

              <button
                type="button"
                className="gd-ask"
                aria-label="Tezkor qidiruv va o‘tish oynasini ochish"
                onClick={() => {
                  setQuickQuery('');
                  setQuickModalOpen(true);
                }}
              >
                <span className="gd-orb" aria-hidden="true" />
                <span className="gd-prompt">{promptPlaceholder}</span>
                <Search
                  size={15}
                  className="ml-auto shrink-0 text-[var(--gd-muted)]"
                  aria-hidden="true"
                />
              </button>

              <div className="flex items-center justify-end gap-1.5">
                {onToggleTheme && (
                  <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />
                )}

                {totalTeacherNoticeCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowNoticesDrawer((v) => !v)}
                    className="gd-icon-button gd-notices"
                    title="O‘qituvchi topshiriqlari va izohlari"
                    aria-label="O‘qituvchi topshiriqlari va izohlari"
                  >
                    <Bell size={16} aria-hidden="true" />
                    <span className="gd-notices-dot" aria-hidden="true" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onChangeViewMode?.('sections');
                    setQuickOverlay((prev) => (prev === 'profile' ? 'none' : 'profile'));
                  }}
                  aria-label="O‘quvchining shaxsiy profili"
                  title="Shaxsiy profil"
                  className={`gd-secondary-pill !min-h-[40px] !px-3 ${
                    quickOverlay === 'profile' ? '!border-[#BAE6FD]/85 !bg-[#0088FF]/45' : ''
                  }`}
                >
                  <User size={15} className="text-[#BAE6FD]" aria-hidden="true" />
                  <span className="hidden md:inline max-w-[140px] truncate">
                    {studentProfile?.displayName || 'Shaxsiy profil'}
                  </span>
                </button>

                {onOpenTeacherPanel && (
                  <button
                    type="button"
                    onClick={onOpenTeacherPanel}
                    className="gd-secondary-pill !min-h-[40px] !px-3 !hidden lg:!inline-flex"
                    title="O‘qituvchi boshqaruv paneli"
                  >
                    <ShieldCheck
                      size={15}
                      className="text-[#2563EB] dark:text-[#60A5FA]"
                      aria-hidden="true"
                    />
                    <span>O‘qituvchi paneli</span>
                  </button>
                )}

                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    title="Tizimdan chiqish"
                    aria-label="Tizimdan chiqish"
                    className="fizlab-logout-orb"
                  >
                    <LogOut size={15} aria-hidden="true" />
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="gw-brand">
                <button
                  type="button"
                  onClick={handleGoHome}
                  aria-label="Bosh sahifaga qaytish"
                  title="Bosh sahifaga qaytish"
                  className="fizlab-brand-home-btn"
                >
                  <span className="flex items-center justify-center h-8 sm:h-9 w-[124px] sm:w-[138px] rounded-full bg-white/95 border border-white/80 shadow-[0_4px_12px_-4px_rgba(0,40,100,0.35)] overflow-hidden px-1">
                    <img
                      src="/basic-fizika.webp"
                      alt="Basic_Fizika logotipi"
                      className="w-full h-full object-cover object-center select-none"
                    />
                  </span>
                </button>
                <span className="gw-brand-divider" />
                <span className="gw-personal">{contextTitle}</span>
              </div>

              <div className="gw-toolbar">
                <button
                  type="button"
                  onClick={() => onChangeViewMode?.('sections')}
                  title="Bosh sahifa bo‘limlariga qaytish"
                  className="gd-secondary-pill !min-h-[34px] !px-3"
                >
                  <ArrowLeft size={13} aria-hidden="true" />
                  <span>Bosh sahifa</span>
                </button>

                <div
                  className="gw-segment"
                  role="group"
                  aria-label="Kamera ko‘rinishlari"
                >
                  <span className="hidden md:inline-flex items-center gap-1 px-2 text-[11px] text-slate-300">
                    <Camera size={13} aria-hidden="true" />
                    <span>Kamera</span>
                  </span>
                  {(
                    [
                      { id: 'overview', label: 'Umumiy', hint: 'Umumiy kamera rakursi' },
                      { id: 'top', label: 'Yuqori', hint: 'Yuqoridan kamera rakursi' },
                      { id: 'closeup', label: 'Yaqin', hint: 'Yaqin kamera rakursi' },
                    ] as { id: CameraPreset; label: string; hint: string }[]
                  ).map((cam) => (
                    <button
                      key={cam.id}
                      type="button"
                      title={cam.hint}
                      aria-label={cam.hint}
                      aria-pressed={activeCam === cam.id}
                      onClick={() => handlePreset(cam.id)}
                      className="text-xs font-medium whitespace-nowrap"
                    >
                      {cam.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowSimHelp((v) => !v)}
                  aria-expanded={showSimHelp}
                  aria-label="3D boshqaruv yordami"
                  title="3D boshqaruv yordami"
                  className="gd-secondary-pill !min-h-[34px] !px-2.5"
                >
                  <HelpCircle size={14} className="text-[#60A5FA]" aria-hidden="true" />
                  <span className="hidden sm:inline">Yordam</span>
                </button>

                {onToggleTheme && (
                  <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />
                )}

                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    title="Tizimdan chiqish"
                    aria-label="Tizimdan chiqish"
                    className="fizlab-logout-orb"
                  >
                    <LogOut size={15} aria-hidden="true" />
                  </button>
                )}
              </div>
            </>
          )}
        </header>

        {/* Main Workspace Stage */}
        {viewMode === 'sections' ? (
          <div className="relative flex-1 min-h-0 w-full max-w-[1340px] mx-auto flex flex-col">
            {/* Desktop Floating Left Pill Dock */}
            <WorkspaceDock
              activeTab={activeDockTab}
              side
              items={dockItems}
              onSelect={handleDockSelect}
            />

            {/* Main Spatial Frosted Stage Container */}
            <div className="gd-stage flex-1 min-h-0 flex flex-col overflow-hidden">
              <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-5 pb-20 sm:px-8 sm:pt-7 sm:pb-12">
                {quickOverlay === 'profile' ? (
                  <StudentProfileView
                    profile={studentProfile}
                    onBackToSections={() => setQuickOverlay('none')}
                  />
                ) : quickOverlay === 'library' ? (
                  <LibraryView
                    selectedGrade={selectedLibraryGrade}
                    onSelectGrade={setSelectedLibraryGrade}
                    onBackToSections={() => {
                      setSelectedLibraryGrade(null);
                      setQuickOverlay('none');
                    }}
                  />
                ) : selectedBranchId ? (
                  <BranchDetailWorkspace
                    branchId={selectedBranchId}
                    activeModule={activeBranchModule}
                    tajribaMode={tajribaMode}
                    onSelectModule={(mod) => setActiveBranchModule(mod)}
                    onSelectTajribaMode={(mode) => setTajribaMode(mode)}
                    onBackToBranches={() => {
                      setSelectedBranchId(null);
                      setActiveBranchModule(null);
                      setTajribaMode(null);
                    }}
                    onLaunchMolecular3D={(labId) => {
                      handleSelectLab(labId);
                      onChangeViewMode?.('simulator');
                    }}
                    onOpenLibrary={() => setQuickOverlay('library')}
                    onOpenAi={() => setQuickOverlay('ai')}
                    theme={theme}
                  />
                ) : (
                  /* Level 1: Exact 6 Physics Branches in Warm Frosted Studio Stage */
                  <div className="w-full max-w-[1040px] mx-auto space-y-5">
                    {showNoticesDrawer && totalTeacherNoticeCount > 0 && (
                      <div className="fizlab-neo-card !p-4 space-y-3 gw-reveal">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs font-bold text-[#2563EB] dark:text-[#60A5FA]">
                            <Bell size={14} aria-hidden="true" />
                            <span>O‘qituvchi topshiriqlari va ko‘rsatmalari</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowNoticesDrawer(false)}
                            className="text-xs text-[var(--gd-muted)] hover:text-[var(--gd-ink)] cursor-pointer"
                          >
                            Yopish
                          </button>
                        </div>

                        {studentFeedbacks.filter((f) => !f.acknowledged).length > 0 && (
                          <div className="space-y-2">
                            {studentFeedbacks
                              .filter((f) => !f.acknowledged)
                              .map((fb) => (
                                <div
                                  key={fb.id}
                                  className="fizlab-neo-well !p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                                >
                                  <div className="space-y-0.5">
                                    <div className="font-semibold text-[#B45309] dark:text-[#FBBF24]">
                                      O‘qituvchi izohi ({fb.teacherName})
                                    </div>
                                    <div>{fb.message}</div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => void acknowledgeStudentFeedback(fb.id)}
                                    className="gd-primary-pill !min-h-[32px] !px-3 text-xs inline-flex items-center gap-1"
                                  >
                                    <CheckCircle2 size={12} aria-hidden="true" />
                                    <span>Tushundim</span>
                                  </button>
                                </div>
                              ))}
                          </div>
                        )}

                        {visibleStudentAssignments.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {visibleStudentAssignments.map((asgn) => (
                              <button
                                key={asgn.id}
                                type="button"
                                onClick={() => {
                                  setSelectedBranchId(asgn.branchId);
                                  setActiveBranchModule(asgn.moduleType);
                                  setTajribaMode(
                                    asgn.moduleType === 'tajriba' ? 'opisaniya' : null
                                  );
                                  setShowNoticesDrawer(false);
                                }}
                                className="fizlab-neo-well !p-3 text-left hover:brightness-105 cursor-pointer space-y-1 text-xs"
                              >
                                <div className="font-bold text-[#2563EB] dark:text-[#60A5FA]">
                                  {asgn.title}
                                </div>
                                {asgn.description && (
                                  <div className="text-[var(--gd-muted)] line-clamp-2">
                                    {asgn.description}
                                  </div>
                                )}
                                <div className="text-[10.5px] text-[var(--gd-muted)]">
                                  O‘tish → {PHYSICS_BRANCHES.find((b) => b.id === asgn.branchId)?.title}
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Stage Headline + Quick Action Pills */}
                    <div className="flex flex-wrap items-end justify-between gap-4 gw-reveal">
                      <div className="max-w-2xl">
                        <h1 className="font-display text-xl sm:text-3xl font-bold tracking-[-0.03em] text-white drop-shadow-[0_2px_10px_rgba(4,12,34,0.72)]">
                          Fizikani nazariya, tajriba va 3D modellar orqali o‘rganing
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-100 mt-1.5 leading-relaxed drop-shadow-[0_1px_8px_rgba(4,12,34,0.68)]">
                          7–11-sinf o‘quvchilari va fizika o‘qituvchilari uchun nazariya darslari, testlar, elektron kutubxona va virtual 3D laboratoriya.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onChangeViewMode?.('simulator')}
                          className="gd-secondary-pill"
                        >
                          <Box size={14} className="text-[#BAE6FD] dark:text-[#93C5FD]" aria-hidden="true" />
                          <span>3D laboratoriya</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setQuickOverlay('library')}
                          className="gd-secondary-pill"
                        >
                          <Library size={14} className="text-[#BAE6FD] dark:text-[#93C5FD]" aria-hidden="true" />
                          <span>Kutubxona</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setQuickOverlay('ai')}
                          className="gd-primary-pill"
                        >
                          <Sparkles size={14} aria-hidden="true" />
                          <span>AI ustoz</span>
                        </button>
                      </div>
                    </div>

                    {/* 6 Physics Branch Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {PHYSICS_BRANCHES.map((branch) => {
                        const Icon = BRANCH_ICONS[branch.id];
                        const curricula = BRANCH_CURRICULA[branch.id];
                        const gradeLabel =
                          curricula.map((g) => g.gradeNumber).join(', ') + '-sinflar';
                        const topicCount = curricula.reduce(
                          (sum, g) =>
                            sum +
                            g.chapters.reduce((cs, ch) => cs + ch.topics.length, 0),
                          0
                        );
                        const testCount = getTestChaptersForBranch(branch.id).reduce(
                          (sum, ch) =>
                            sum +
                            ch.topics.reduce((ts, t) => ts + t.questions.length, 0),
                          0
                        );
                        return (
                          <button
                            key={branch.id}
                            type="button"
                            data-branch-id={branch.id}
                            onClick={() => {
                              setSelectedBranchId(branch.id);
                              setActiveBranchModule(null);
                              setTajribaMode(null);
                            }}
                            className="group gw-reveal cursor-pointer text-left w-full flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.985] fizlab-neo-card is-interactive"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2 mb-3">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className="fizlab-neo-icon shrink-0">
                                    <Icon size={16} strokeWidth={2} aria-hidden="true" />
                                  </span>
                                  <div className="min-w-0">
                                    <div className="text-[11px] font-mono-tabular font-semibold text-[#BAE6FD] dark:text-[#93C5FD]">
                                      {branch.orderLabel}-bo‘lim · {gradeLabel}
                                    </div>
                                    <h2 className="font-display font-bold text-sm sm:text-base truncate tracking-tight text-[var(--gd-ink)]">
                                      {branch.title}
                                    </h2>
                                  </div>
                                </div>

                                <ChevronRight
                                  size={16}
                                  className="opacity-90 transition-transform duration-150 group-hover:translate-x-0.5 shrink-0 mt-1 text-[#BAE6FD] dark:text-[#93C5FD]"
                                  aria-hidden="true"
                                />
                              </div>

                              <div className="aspect-video w-full flex items-center justify-center rounded-[16px] mb-3 overflow-hidden fizlab-neo-well !p-0">
                                <BranchSchematicVisual branchId={branch.id} />
                              </div>
                            </div>

                            <div className="space-y-2">
                              <p className="text-xs leading-snug line-clamp-2 text-[var(--gd-muted)]">
                                {branch.subtitle}
                              </p>
                              <div className="flex items-center justify-between gap-2 pt-1 border-t border-current/10">
                                <span className="text-[11px] font-mono-tabular font-semibold truncate text-[var(--gd-muted)]">
                                  {topicCount} ta dars · {testCount} ta test
                                </span>
                                <span className="text-[11px] font-bold shrink-0 text-[#BAE6FD] dark:text-[#93C5FD]">
                                  Kirish →
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile Floating Bottom Pill Dock */}
            <WorkspaceDock
              activeTab={activeDockTab}
              items={dockItems}
              onSelect={handleDockSelect}
            />
          </div>
        ) : (
          /* 3D Simulator HUD (4 3D Experiments + Objective + Live Telemetry) */
          <>
            {/* Help Legend Popover inside 3D Simulator */}
            {showSimHelp && (
              <div
                role="region"
                aria-label="3D laboratoriya boshqaruv qo‘llanmasi"
                className="pointer-events-auto self-end max-w-xs rounded-2xl border border-slate-600/80 bg-[#0F172A]/95 px-4 py-3 text-xs text-slate-200 shadow-2xl space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 font-semibold text-white">
                  <span>3D boshqaruv yordami</span>
                  <button
                    type="button"
                    onClick={() => setShowSimHelp(false)}
                    aria-label="Yordamni yopish"
                    className="p-0.5 rounded hover:bg-slate-800 text-slate-300 cursor-pointer"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                </div>
                <ul className="space-y-1 text-[11px] text-slate-300 leading-snug">
                  <li>• Sichqoncha bilan sudrash: kamerani aylantirish</li>
                  <li>• G‘ildirak / chimchilash: yaqinlashtirish</li>
                  <li>• H tugmasi: pastki boshqaruv panelini ochish/yopish</li>
                  <li>• Yuqori tugmalar: rakurs va bosh sahifaga qaytish</li>
                </ul>
              </div>
            )}

            <div className="flex flex-wrap items-start justify-between gap-2.5">
              <div className="flex flex-col gap-2.5 max-w-full">
                <nav
                  className="pointer-events-auto gw-dock gw-glass fizlab-lab-dock gw-reveal overflow-x-auto max-w-full"
                  aria-label="Laboratoriya tajribalari"
                >
                  {LAB_EXPERIMENTS.map((exp, idx) => {
                    const Icon = LAB_ICONS[exp.id];
                    const active = exp.id === activeLab;
                    return (
                      <button
                        key={exp.id}
                        type="button"
                        title={exp.title}
                        aria-current={active ? 'page' : undefined}
                        onClick={() => handleSelectLab(exp.id)}
                      >
                        <Icon size={14} strokeWidth={1.8} aria-hidden="true" />
                        <span>
                          0{idx + 1}. {exp.shortTitle}
                        </span>
                      </button>
                    );
                  })}
                </nav>

                <section className="pointer-events-auto gw-panel gw-glass fizlab-hud-card gw-reveal max-w-md hidden sm:block">
                  <div className="text-xs font-semibold text-white">
                    {currentMeta.title}
                  </div>
                  <p className="text-[11px] text-slate-300 leading-snug mt-0.5">
                    {currentMeta.objective}
                  </p>
                </section>
              </div>

              <section
                className="pointer-events-auto gw-panel gw-glass fizlab-hud-card gw-reveal flex flex-wrap items-center gap-4 sm:gap-5"
                aria-label="Jonli o‘lchov ko‘rsatkichlari"
              >
                <div>
                  <div className="text-[10px] text-slate-300">
                    Harorat (T)
                  </div>
                  <div className="font-mono-tabular text-sm font-semibold text-white">
                    {telemetry.temperatureK} K{' '}
                    <span className="text-[11px] text-slate-300">
                      ({tempC > 0 ? `+${tempC}` : tempC}°C)
                    </span>
                  </div>
                </div>

                {activeLab === 'gas-laws' && (
                  <>
                    <div>
                      <div className="text-[10px] text-slate-300">
                        Bosim (P)
                      </div>
                      <div className="font-mono-tabular text-sm font-semibold text-[#FBBF24]">
                        {telemetry.pressureKpa.toFixed(1)} kPa
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-300">
                        Hajm (V)
                      </div>
                      <div className="font-mono-tabular text-sm font-semibold text-[#60A5FA]">
                        {telemetry.volumeL.toFixed(1)} L
                      </div>
                    </div>
                  </>
                )}

                {activeLab === 'brownian' && (
                  <div>
                    <div className="text-[10px] text-slate-300">
                      Siljish ⟨r²⟩
                    </div>
                    <div className="font-mono-tabular text-sm font-semibold text-[#FBBF24]">
                      {telemetry.msdUm2.toFixed(1)} µm²
                    </div>
                  </div>
                )}

                {activeLab === 'states' && (
                  <div>
                    <div className="text-[10px] text-slate-300">
                      Agregat holat
                    </div>
                    <div className="text-sm font-semibold text-[#60A5FA]">
                      {telemetry.phaseLabel}
                    </div>
                  </div>
                )}

                {activeLab === 'maxwell' ? (
                  <>
                    <div>
                      <div className="text-[10px] text-[#93C5FD]">
                        He tezligi
                      </div>
                      <div className="font-mono-tabular text-sm font-semibold text-white">
                        {Math.round(telemetry.lightSpeciesSpeedMs)} m/s
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#FCA5A5]">
                        O₂ tezligi
                      </div>
                      <div className="font-mono-tabular text-sm font-semibold text-white">
                        {Math.round(telemetry.heavySpeciesSpeedMs)} m/s
                      </div>
                    </div>
                  </>
                ) : (
                  <div>
                    <div className="text-[10px] text-slate-300">
                      Tezlik (vₖᵥ)
                    </div>
                    <div className="font-mono-tabular text-sm font-semibold text-[#60A5FA]">
                      {Math.round(telemetry.rmsSpeedMs)} m/s
                    </div>
                  </div>
                )}
              </section>
            </div>

            {/* Bottom Collapsible Simulation Dock (3D Simulator mode) */}
            <div className="w-[min(940px,100%)] mx-auto flex flex-col items-center">
              <button
                type="button"
                onClick={() => setDockOpen((o) => !o)}
                title={dockOpen ? 'Boshqaruv panelini yashirish (H)' : 'Boshqaruv panelini ochish (H)'}
                className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-t-xl gw-glass text-[11px] font-medium text-white hover:brightness-110 cursor-pointer"
              >
                {dockOpen ? (
                  <>
                    <ChevronDown
                      size={14}
                      className="text-[#60A5FA]"
                      aria-hidden="true"
                    />
                    <span>Boshqaruv panelini yashirish (H)</span>
                  </>
                ) : (
                  <>
                    <ChevronUp
                      size={14}
                      className="text-[#60A5FA]"
                      aria-hidden="true"
                    />
                    <span>Boshqaruv panelini ochish (H)</span>
                  </>
                )}
              </button>

              {dockOpen && (
                <div className="pointer-events-auto w-full gw-panel gw-glass fizlab-bottom-dock gw-reveal grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  <div className="md:col-span-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPaused((p) => !p)}
                      title={paused ? 'Simulyatsiyani davom ettirish' : 'Simulyatsiyani to‘xtatish'}
                      className="gw-button flex-1 justify-center font-semibold !py-2.5 !rounded-full"
                    >
                      {paused ? (
                        <>
                          <Play size={14} aria-hidden="true" />
                          <span>Davom etish</span>
                        </>
                      ) : (
                        <>
                          <Pause size={14} aria-hidden="true" />
                          <span>To‘xtatish</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleReset}
                      title="Tajribani qayta tiklash"
                      aria-label="Tajribani qayta tiklash"
                      className="fizlab-quiz-secondary-btn !py-2.5 !px-3.5 !text-xs"
                    >
                      <RotateCcw size={14} aria-hidden="true" />
                      <span>Tiklash</span>
                    </button>
                  </div>

                  <div className="md:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <label
                          htmlFor="lab-temp"
                          className="text-slate-300 font-medium"
                        >
                          Harorat (T)
                        </label>
                        <span className="font-mono-tabular text-[#60A5FA] font-semibold">
                          {temperatureK} K
                        </span>
                      </div>
                      <input
                        id="lab-temp"
                        type="range"
                        min={60}
                        max={650}
                        step={5}
                        value={temperatureK}
                        onChange={(e) => setTemperatureK(Number(e.target.value))}
                        className="w-full fiz-slider"
                      />
                    </div>

                    {activeLab === 'gas-laws' ? (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <label
                            htmlFor="lab-vol"
                            className="text-slate-300 font-medium"
                          >
                            Porshen hajmi (V)
                          </label>
                          <span className="font-mono-tabular text-[#FBBF24] font-semibold">
                            {volumeL.toFixed(1)} L
                          </span>
                        </div>
                        <input
                          id="lab-vol"
                          type="range"
                          min={1.5}
                          max={6.0}
                          step={0.1}
                          value={volumeL}
                          onChange={(e) => setVolumeL(Number(e.target.value))}
                          className="w-full fiz-slider"
                        />
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <label
                            htmlFor="lab-count"
                            className="text-slate-300 font-medium"
                          >
                            {activeLab === 'states'
                              ? 'Kristall tugunlari'
                              : 'Molekulalar soni'}
                          </label>
                          <span className="font-mono-tabular text-[#FBBF24] font-semibold">
                            {activeLab === 'states' ? 96 : moleculeCount} ta
                          </span>
                        </div>
                        <input
                          id="lab-count"
                          type="range"
                          min={30}
                          max={150}
                          step={5}
                          disabled={activeLab === 'states'}
                          value={activeLab === 'states' ? 96 : moleculeCount}
                          onChange={(e) =>
                            setMoleculeCount(Number(e.target.value))
                          }
                          className="w-full fiz-slider disabled:opacity-45"
                        />
                      </div>
                    )}
                  </div>

                  <div className="md:col-span-3">
                    <LiveSpeedHistogram bins={telemetry.speedBins} />
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Quick Actions Frosted Search Modal */}
      {quickModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Tezkor qidiruv va o‘tish"
          onClick={(e) => {
            if (e.target === e.currentTarget) setQuickModalOpen(false);
          }}
        >
          <div className="fizlab-liquid-modal w-full max-w-lg p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="gd-orb" aria-hidden="true" />
                <h2 className="font-display text-lg font-extrabold tracking-tight text-[var(--gd-ink)]">
                  Basic_Fizika · Tezkor o‘tish
                </h2>
              </div>
              <button
                type="button"
                aria-label="Oynani yopish"
                onClick={() => setQuickModalOpen(false)}
                className="gd-icon-button"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <label className="flex items-center gap-2 rounded-xl border border-[var(--gd-line)] bg-[var(--gd-inner)] px-3 py-2 focus-within:outline-2 focus-within:outline-[var(--gd-focus)]">
              <Search size={15} className="text-[var(--gd-muted)] shrink-0" aria-hidden="true" />
              <input
                ref={quickSearchInputRef}
                type="search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Bo‘lim, kutubxona, 3D laboratoriya yoki AI ustoz..."
                className="w-full bg-transparent text-sm text-[var(--gd-ink)] placeholder:text-[var(--gd-muted)] focus:outline-none"
              />
            </label>

            <div className="max-h-[340px] overflow-y-auto space-y-1.5 pr-0.5">
              {quickEntries.length === 0 ? (
                <p className="py-6 text-center text-xs text-[var(--gd-muted)]">
                  Mos keladigan bo‘lim topilmadi.
                </p>
              ) : (
                quickEntries.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setQuickModalOpen(false);
                        item.run();
                      }}
                      className="w-full flex items-center gap-3 rounded-xl border border-[var(--gd-line)] bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] px-3 py-2.5 text-left cursor-pointer transition-colors"
                    >
                      <span className="inline-grid place-items-center w-8 h-8 rounded-lg bg-[var(--gd-card)] text-[#2563EB] dark:text-[#60A5FA] shrink-0">
                        <Icon size={16} aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[var(--gd-ink)] truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-[var(--gd-muted)] truncate">
                          {item.subtitle}
                        </div>
                      </div>
                      <ChevronRight
                        size={15}
                        className="text-[var(--gd-muted)] shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export const labWorkspaceOverrides = `
.gw-root.fizlab-gw-lab {
  --gw-ink: var(--gd-ink, #0F172A);
  --gw-muted: var(--gd-muted, #475569);
  --gw-line: var(--gd-line, rgba(15, 23, 42, 0.12));
  --gw-accent: var(--gd-blue, #2563EB);
  --gw-brand: var(--gd-primary, #2563EB);
  --gw-brand-ink: var(--gd-primary-ink, #FFFFFF);
  --gw-dock-shadow: rgb(var(--gd-dark-shadow, 15 23 42) / 18%);
  --gw-surface: var(--gd-surface, #FFFFFF);
  min-height: 0;
  height: 100%;
  padding: 0;
  background: transparent;
  font-family: var(--font-sans);
}
.gw-root.fizlab-gw-lab[data-theme="dark"] {
  --gw-ink: var(--gd-ink, #F8FAFC);
  --gw-muted: var(--gd-muted, #94A3B8);
  --gw-line: var(--gd-line, rgba(148, 163, 184, 0.2));
  --gw-accent: var(--gd-blue, #60A5FA);
  --gw-surface: var(--gd-surface, #111827);
}
.gw-root.fizlab-gw-lab.fizlab-3d-stage {
  --gw-ink: #F8FAFC;
  --gw-muted: #CBD5E1;
  --gw-line: rgba(148, 163, 184, 0.26);
  --gw-accent: #60A5FA;
  --gw-surface: #0F172A;
}
.gw-root.fizlab-gw-lab .fizlab-topbar {
  height: 54px;
  margin-bottom: 0;
  border-radius: 999px;
  padding: 0 16px;
}
.gw-root.fizlab-gw-lab .gw-button {
  position: relative;
  overflow: hidden;
  border-radius: 999px;
  border: 1px solid rgba(224, 242, 254, 0.72);
  background: linear-gradient(
    160deg,
    rgba(89, 219, 255, 0.56) 0%,
    rgba(0, 148, 255, 0.68) 52%,
    rgba(0, 82, 204, 0.76) 100%
  );
  color: var(--gd-primary-ink);
  backdrop-filter: blur(4px) saturate(1.3);
  -webkit-backdrop-filter: blur(4px) saturate(1.3);
  box-shadow:
    inset 0 1.5px 1.5px rgba(255, 255, 255, 0.90),
    inset 0 0 0 1px rgba(255, 255, 255, 0.28),
    inset 0 -3px 8px rgba(0, 224, 255, 0.42),
    0 10px 22px -8px rgba(0, 118, 255, 0.52);
  transition: transform 0.28s cubic-bezier(0.25, 1.25, 0.35, 1), filter 0.2s ease, box-shadow 0.25s ease;
}
.gw-root.fizlab-gw-lab .gw-button:hover {
  transform: translateY(-1.5px) scale(1.015);
  filter: brightness(1.09);
  box-shadow:
    inset 0 1.5px 1.5px rgba(255, 255, 255, 0.95),
    inset 0 0 0 1px rgba(255, 255, 255, 0.42),
    inset 0 -3px 10px rgba(0, 230, 255, 0.54),
    0 14px 26px -8px rgba(0, 148, 255, 0.64);
}
.gw-root.fizlab-gw-lab .gw-button:active {
  transform: scale(0.955);
}
.gw-root.fizlab-gw-lab .fizlab-lab-dock {
  border-radius: 999px;
  padding: 5px;
  border: 1px solid var(--gd-rim);
  background: linear-gradient(160deg, var(--gd-gloss) 0%, transparent 58%), var(--gd-rail);
  box-shadow:
    inset 0 1.5px 1px var(--gd-edge-light),
    inset 0 -2px 6px var(--gd-edge-shade),
    0 14px 32px -14px rgb(var(--gd-dark-shadow) / 36%);
  backdrop-filter: blur(14px) saturate(1.25);
  -webkit-backdrop-filter: blur(14px) saturate(1.25);
}
.gw-root.fizlab-gw-lab .fizlab-lab-dock button {
  padding: 7px 14px;
  font-size: 12px;
  font-weight: 700;
  border-radius: 999px;
  color: var(--gd-ink);
  transition: transform 0.24s cubic-bezier(0.25, 1.25, 0.35, 1), background 0.2s ease, box-shadow 0.22s ease;
}
.gw-root.fizlab-gw-lab .fizlab-lab-dock button:not([aria-current="page"]):hover {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.24) 0%, rgba(0, 162, 255, 0.14) 100%);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.65), inset 0 -2px 5px rgba(0, 162, 255, 0.20);
}
.gw-root.fizlab-gw-lab .fizlab-lab-dock button[aria-current="page"] {
  background: linear-gradient(160deg, rgba(96, 224, 255, 0.72) 0%, rgba(0, 148, 255, 0.84) 55%, rgba(0, 82, 204, 0.90) 100%);
  color: var(--gd-pick-ink);
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, 0.88),
    inset 0 0 0 1px rgba(224, 242, 254, 0.64),
    inset 0 -3px 8px rgba(0, 212, 255, 0.42),
    0 8px 18px -4px rgba(0, 132, 255, 0.56);
}
.gw-root.fizlab-gw-lab .gw-segment {
  border-radius: 999px;
  padding: 3px;
  border: 1px solid var(--gd-rim);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.16) 0%, rgba(210, 240, 255, 0.05) 100%), var(--gd-inner);
  box-shadow:
    inset 0 1px 1px var(--gd-edge-light),
    inset 0 -2px 5px var(--gd-edge-shade);
}
.gw-root.fizlab-gw-lab .gw-segment button {
  border-radius: 999px;
  color: var(--gd-ink);
  transition: transform 0.22s cubic-bezier(0.25, 1.25, 0.35, 1), background 0.2s ease, box-shadow 0.22s ease;
}
.gw-root.fizlab-gw-lab .gw-segment button[aria-pressed="true"] {
  background: linear-gradient(160deg, rgba(96, 224, 255, 0.68) 0%, rgba(0, 148, 255, 0.80) 58%, rgba(0, 82, 204, 0.88) 100%);
  color: var(--gd-primary-ink);
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, 0.85),
    inset 0 -2px 6px rgba(0, 212, 255, 0.38),
    0 6px 14px -4px rgba(0, 132, 255, 0.48);
}
.gw-root.fizlab-gw-lab .fizlab-hud-card {
  padding: 12px 18px;
  border-radius: 22px;
  border: 1px solid var(--gd-rim);
  background: linear-gradient(155deg, var(--gd-card-light) 0%, transparent 62%), var(--gd-card);
  box-shadow:
    inset 0 1.5px 1px var(--gd-edge-light),
    inset 0 -2px 6px var(--gd-edge-shade),
    0 12px 28px -12px rgb(var(--gd-dark-shadow) / 30%);
}
.gw-root.fizlab-gw-lab .fizlab-empty-card {
  padding: 18px 20px;
  border-radius: 24px;
}

.fizlab-neo-topbar {
  position: relative;
  min-height: 58px;
  margin-bottom: 0;
  padding: 6px 16px;
  border-radius: 999px;
  border: 1px solid var(--gd-rim);
  background: linear-gradient(160deg, var(--gd-gloss) 0%, transparent 58%), var(--gd-rail);
  -webkit-backdrop-filter: blur(15px) saturate(1.25);
  backdrop-filter: blur(15px) saturate(1.25);
  box-shadow:
    inset 0 1.5px 1px var(--gd-edge-light),
    inset 0 -2px 6px var(--gd-edge-shade),
    0 10px 26px -10px rgb(var(--gd-dark-shadow) / 24%);
}

.fizlab-neo-brand-icon {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 999px;
  background: linear-gradient(155deg, rgba(96, 224, 255, 0.78) 0%, rgba(0, 148, 255, 0.90) 55%, rgba(0, 82, 204, 0.95) 100%);
  color: #FFFFFF;
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, 0.88),
    inset 0 -2px 6px rgba(0, 212, 255, 0.42),
    0 6px 16px rgba(0, 132, 255, 0.36);
}

.fizlab-neo-brand-title {
  font-weight: 800;
  font-size: 16px;
  color: var(--gd-ink);
  letter-spacing: -0.02em;
}

.gw-root .fizlab-brand-home-btn {
  display: inline-flex;
  align-items: center;
  padding: 2px 4px;
  border: none;
  border-radius: 12px;
  background: transparent;
  cursor: pointer;
  transition: transform 0.24s cubic-bezier(0.25, 1.25, 0.35, 1), opacity 0.18s ease;
}
.gw-root .fizlab-brand-home-btn:hover {
  transform: scale(1.03);
}
.gw-root .fizlab-brand-home-btn:active {
  transform: scale(0.96);
}
.gw-root .fizlab-brand-home-btn:focus-visible {
  outline: 2px solid #00A2FF;
  outline-offset: 2px;
}

.gw-root .fizlab-logout-orb {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--gd-coral) 45%, rgba(255, 255, 255, 0.4));
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.22) 0%, color-mix(in srgb, var(--gd-coral) 18%, transparent) 100%);
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, 0.72),
    inset 0 -2px 6px color-mix(in srgb, var(--gd-coral) 28%, transparent),
    0 6px 16px -8px color-mix(in srgb, var(--gd-coral) 45%, transparent);
  color: var(--gd-coral);
  cursor: pointer;
  transition: transform 0.26s cubic-bezier(0.25, 1.25, 0.35, 1), background-color 0.2s ease, box-shadow 0.22s ease;
}
.gw-root .fizlab-logout-orb:hover {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.30) 0%, color-mix(in srgb, var(--gd-coral) 28%, transparent) 100%);
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, 0.86),
    inset 0 -3px 8px color-mix(in srgb, var(--gd-coral) 38%, transparent),
    0 10px 20px -8px color-mix(in srgb, var(--gd-coral) 55%, transparent);
  transform: translateY(-1px) scale(1.05);
}
.gw-root .fizlab-logout-orb:active {
  transform: scale(0.94);
}

/* Nimbus Waterline Liquid Glass Educational Cards */
.gw-root .fizlab-neo-card {
  position: relative;
  overflow: hidden;
  border-radius: 26px;
  padding: 18px 20px;
  border: 1px solid var(--gd-rim);
  background: linear-gradient(155deg, var(--gd-gloss) 0%, transparent 58%), var(--gd-card);
  -webkit-backdrop-filter: blur(14px) saturate(1.3);
  backdrop-filter: blur(14px) saturate(1.3);
  box-shadow:
    inset 0 1.5px 1.5px var(--gd-edge-light),
    inset 0 0 0 1px rgba(255, 255, 255, 0.14),
    inset 0 -2px 7px var(--gd-edge-shade),
    0 14px 32px -12px rgb(var(--gd-dark-shadow) / 34%);
  transition:
    transform 0.3s cubic-bezier(0.25, 1.25, 0.35, 1),
    box-shadow 0.26s ease,
    border-color 0.24s ease,
    background 0.24s ease;
}
.gw-root .fizlab-neo-card.is-interactive::after {
  content: "";
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  pointer-events: none;
  background: linear-gradient(
    115deg,
    transparent 24%,
    rgba(186, 230, 253, 0.16) 45%,
    rgba(255, 255, 255, 0.32) 50%,
    rgba(125, 211, 252, 0.14) 55%,
    transparent 76%
  );
  transform: translateX(-120%) skewX(-14deg);
  opacity: 0;
  transition: transform 0.72s cubic-bezier(0.25, 1.25, 0.35, 1), opacity 0.25s ease;
}
.gw-root .fizlab-neo-card.is-interactive:hover::after {
  transform: translateX(120%) skewX(-14deg);
  opacity: 1;
}
.gw-root .fizlab-neo-card > * {
  position: relative;
  z-index: 1;
}
.gw-root .fizlab-neo-card.is-interactive:hover {
  transform: translateY(-2.5px);
  border-color: rgba(186, 230, 253, 0.76);
  background: linear-gradient(155deg, var(--gd-gloss) 0%, transparent 52%), var(--gd-raised);
  box-shadow:
    inset 0 1.5px 1.5px rgba(255, 255, 255, 0.90),
    inset 0 -3px 9px rgba(0, 162, 255, 0.28),
    0 20px 38px -12px rgba(0, 122, 255, 0.36);
}
.gw-root .fizlab-neo-card.is-interactive:active {
  transform: scale(0.985);
}

.fizlab-neo-heading {
  font-family: var(--font-display);
  font-weight: 760;
  font-size: clamp(16px, 1.4vw, 18px);
  color: var(--gd-ink);
  letter-spacing: -0.025em;
}

/* Metric / Branch Droplet Glass Badges */
.fizlab-neo-icon {
  position: relative;
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.24) 0%,
    rgba(190, 236, 255, 0.12) 60%,
    rgba(0, 162, 255, 0.24) 100%
  );
  border: 1px solid rgba(186, 230, 253, 0.52);
  border-radius: 13px;
  width: 38px;
  height: 38px;
  display: grid;
  place-content: center;
  color: var(--gd-blue);
  flex: none;
  box-shadow:
    inset 0 1.5px 1px var(--gd-edge-light),
    inset 0 -2px 5px var(--gd-edge-shade);
  transition: transform 0.28s cubic-bezier(0.25, 1.25, 0.35, 1), background 0.22s ease, box-shadow 0.22s ease;
}
.fizlab-neo-icon.is-dark-badge {
  background: linear-gradient(160deg, rgba(89, 219, 255, 0.62) 0%, rgba(0, 148, 255, 0.78) 55%, rgba(0, 82, 204, 0.85) 100%);
  border-color: rgba(224, 242, 254, 0.72);
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, 0.88),
    inset 0 -2px 6px rgba(0, 212, 255, 0.42),
    0 6px 14px -4px rgba(0, 132, 255, 0.48);
  color: #FFFFFF;
}
.fizlab-neo-card.is-interactive:hover .fizlab-neo-icon {
  transform: scale(1.08);
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, 0.88),
    inset 0 -2.5px 6px rgba(0, 162, 255, 0.32);
}

/* Recessed Glass Well (.lc-box refraction with strong contrast) */
.fizlab-neo-well {
  width: 100%;
  background: linear-gradient(180deg, rgba(16, 42, 92, 0.18) 0%, rgba(6, 18, 48, 0.34) 100%), var(--gd-inner);
  border: 1px solid var(--gd-rim);
  padding: 12px 16px;
  border-radius: 16px;
  text-shadow: 0 1px 3px rgba(2, 6, 20, 0.68);
  box-shadow:
    inset 0 1.5px 1px var(--gd-edge-light),
    inset 0 -2px 5px var(--gd-edge-shade),
    0 4px 12px -4px rgb(var(--gd-dark-shadow) / 22%);
  transition: border-color 0.22s ease, background-color 0.22s ease, box-shadow 0.22s ease;
}
.fizlab-neo-card.is-interactive:hover .fizlab-neo-well {
  border-color: rgba(125, 211, 252, 0.60);
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, 0.78),
    inset 0 -2px 6px rgba(0, 162, 255, 0.26);
}

/* Primary Nimbus Water-Drop Pill Button (.lc-pay aquatic cerulean lens) */
.gw-root .fizlab-neo-btn {
  position: relative;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 38px;
  padding: 7px 17px;
  font-weight: 760;
  letter-spacing: -0.01em;
  background: linear-gradient(
    160deg,
    rgba(89, 219, 255, 0.62) 0%,
    rgba(0, 148, 255, 0.76) 52%,
    rgba(0, 82, 204, 0.84) 100%
  );
  color: var(--gd-primary-ink);
  border-radius: 999px;
  border: 1px solid rgba(224, 242, 254, 0.76);
  -webkit-backdrop-filter: blur(10px) saturate(1.3);
  backdrop-filter: blur(10px) saturate(1.3);
  box-shadow:
    inset 0 1.5px 1.5px rgba(255, 255, 255, 0.92),
    inset 0 0 0 1px rgba(255, 255, 255, 0.30),
    inset 0 -3px 9px rgba(0, 224, 255, 0.44),
    0 10px 24px -8px rgba(0, 118, 255, 0.56);
  text-shadow: 0 1px 4px rgba(2, 6, 20, 0.78);
  cursor: pointer;
  transition:
    transform 0.3s cubic-bezier(0.25, 1.25, 0.35, 1),
    filter 0.22s ease,
    box-shadow 0.26s ease;
}
.gw-root .fizlab-neo-btn::after,
.gw-root .fizlab-quiz-secondary-btn::after,
.gw-root .fizlab-lib-btn::after,
.gw-root.fizlab-gw-lab .gw-button::after {
  content: "";
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  pointer-events: none;
  background: linear-gradient(
    115deg,
    transparent 22%,
    rgba(186, 230, 253, 0.24) 44%,
    rgba(255, 255, 255, 0.52) 50%,
    rgba(125, 211, 252, 0.22) 56%,
    transparent 78%
  );
  transform: translateX(-120%) skewX(-16deg);
  opacity: 0;
  transition: transform 0.65s cubic-bezier(0.25, 1.25, 0.35, 1), opacity 0.25s ease;
}
.gw-root .fizlab-neo-btn:hover::after,
.gw-root .fizlab-quiz-secondary-btn:hover:not(:disabled)::after,
.gw-root .fizlab-lib-btn:hover:not(:disabled)::after,
.gw-root.fizlab-gw-lab .gw-button:hover::after {
  transform: translateX(120%) skewX(-16deg);
  opacity: 1;
}
.gw-root .fizlab-neo-btn:hover {
  transform: translateY(-1.5px) scale(1.018);
  filter: brightness(1.09);
  box-shadow:
    inset 0 1.5px 1.5px rgba(255, 255, 255, 0.96),
    inset 0 0 0 1px rgba(255, 255, 255, 0.44),
    inset 0 -3px 11px rgba(0, 230, 255, 0.54),
    0 14px 28px -8px rgba(0, 148, 255, 0.68);
}
.gw-root .fizlab-neo-btn:active {
  transform: scale(0.955);
}
.gw-root .fizlab-neo-btn:focus-visible {
  outline: 2px solid #00A2FF;
  outline-offset: 3px;
}

/* Topic / Chapter Rows */
.gw-root .fizlab-neo-topic-row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  text-align: left;
  padding: 11px 14px;
  border-radius: 15px;
  border: 1px solid var(--gd-rim);
  background: linear-gradient(180deg, rgba(16, 42, 92, 0.18) 0%, rgba(6, 18, 48, 0.30) 100%), var(--gd-inner);
  box-shadow:
    inset 0 1.5px 1px var(--gd-edge-light),
    inset 0 -2px 5px var(--gd-edge-shade);
  color: var(--gd-ink);
  font-size: 13.5px;
  font-weight: 560;
  line-height: 1.45;
  letter-spacing: 0;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease, box-shadow 0.22s ease, transform 0.24s cubic-bezier(0.25, 1.25, 0.35, 1);
}
.gw-root .fizlab-neo-topic-row:hover {
  background: var(--gd-raised);
  border-color: rgba(186, 230, 253, 0.72);
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, 0.85),
    inset 0 -2px 6px rgba(0, 162, 255, 0.24),
    0 8px 18px -10px rgba(0, 118, 255, 0.36);
  transform: translateX(3px);
}

.gw-root .fizlab-quiz-scope {
  letter-spacing: 0;
}

.gw-root .fizlab-quiz-num-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 12px;
  border: 1px solid var(--gd-rim);
  background: linear-gradient(180deg, rgba(16, 42, 92, 0.18) 0%, rgba(6, 18, 48, 0.30) 100%), var(--gd-inner);
  box-shadow:
    inset 0 1px 1px var(--gd-edge-light),
    inset 0 -1.5px 4px var(--gd-edge-shade);
  color: var(--gd-ink);
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 12px;
  font-weight: 640;
  cursor: pointer;
  transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease, box-shadow 0.2s ease, transform 0.22s cubic-bezier(0.25, 1.25, 0.35, 1);
}
.gw-root .fizlab-quiz-num-btn:hover {
  background: var(--gd-raised);
  border-color: rgba(125, 211, 252, 0.75);
  box-shadow:
    inset 0 1px 1px rgba(255, 255, 255, 0.82),
    inset 0 -2px 5px rgba(0, 162, 255, 0.24);
  transform: translateY(-1px);
}
.gw-root .fizlab-quiz-num-btn[data-answered="true"] {
  background: linear-gradient(180deg, rgba(125, 211, 252, 0.24) 0%, rgba(0, 162, 255, 0.22) 100%);
  border-color: rgba(125, 211, 252, 0.56);
  color: #BAE6FD;
}
.gw-root .fizlab-quiz-num-btn[data-active="true"] {
  background: linear-gradient(160deg, rgba(89, 219, 255, 0.72) 0%, rgba(0, 148, 255, 0.84) 55%, rgba(0, 82, 204, 0.90) 100%);
  border-color: rgba(224, 242, 254, 0.76);
  color: #FFFFFF;
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, 0.88),
    inset 0 -2px 6px rgba(0, 212, 255, 0.42),
    0 6px 14px -4px rgba(0, 132, 255, 0.52);
}

.gw-root .fizlab-quiz-option {
  width: 100%;
  min-height: 48px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 16px;
  border: 1px solid var(--gd-rim);
  background: linear-gradient(180deg, rgba(16, 42, 92, 0.18) 0%, rgba(6, 18, 48, 0.30) 100%), var(--gd-inner);
  box-shadow:
    inset 0 1.5px 1px var(--gd-edge-light),
    inset 0 -2px 5px var(--gd-edge-shade);
  color: var(--gd-ink);
  text-align: left;
  letter-spacing: 0;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease, box-shadow 0.22s ease, transform 0.22s cubic-bezier(0.25, 1.25, 0.35, 1);
}
.gw-root .fizlab-quiz-option:hover {
  background: var(--gd-raised);
  border-color: rgba(186, 230, 253, 0.72);
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, 0.85),
    inset 0 -2px 6px rgba(0, 162, 255, 0.24);
  transform: translateY(-1px);
}
.gw-root .fizlab-quiz-option[aria-pressed="true"] {
  background: linear-gradient(160deg, rgba(89, 219, 255, 0.32) 0%, rgba(0, 148, 255, 0.40) 100%);
  border-color: rgba(125, 211, 252, 0.85);
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, 0.82),
    inset 0 -2.5px 7px rgba(0, 162, 255, 0.34),
    0 8px 18px -8px rgba(0, 132, 255, 0.42);
}

/* Secondary Clear Water-Drop Pill Buttons (.lc-pay glass droplet geometry) */
.gw-root .fizlab-quiz-secondary-btn,
.gw-root .fizlab-lib-btn {
  position: relative;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 7px 15px;
  border-radius: 999px;
  border: 1px solid rgba(224, 242, 254, 0.56);
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.22) 0%,
    rgba(12, 34, 82, 0.44) 55%,
    rgba(0, 148, 255, 0.34) 100%
  );
  color: var(--gd-ink);
  -webkit-backdrop-filter: blur(12px) saturate(1.3);
  backdrop-filter: blur(12px) saturate(1.3);
  text-shadow: 0 1px 4px rgba(2, 6, 20, 0.78);
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, 0.86),
    inset 0 0 0 1px rgba(255, 255, 255, 0.32),
    inset 0 -2.5px 7px rgba(0, 162, 255, 0.28),
    0 8px 20px -10px rgba(0, 40, 110, 0.52);
  font-size: 12px;
  font-weight: 720;
  letter-spacing: 0;
  white-space: nowrap;
  flex-shrink: 0;
  text-decoration: none;
  cursor: pointer;
  transition:
    transform 0.3s cubic-bezier(0.25, 1.25, 0.35, 1),
    background 0.22s ease,
    border-color 0.22s ease,
    box-shadow 0.25s ease;
}
.gw-root[data-theme="dark"] .fizlab-quiz-secondary-btn,
.gw-root[data-theme="dark"] .fizlab-lib-btn {
  border-color: rgba(186, 230, 253, 0.38);
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.14) 0%,
    rgba(8, 22, 56, 0.58) 55%,
    rgba(0, 148, 255, 0.28) 100%
  );
  box-shadow:
    inset 0 1px 1px rgba(255, 255, 255, 0.44),
    inset 0 0 0 1px rgba(186, 230, 253, 0.22),
    inset 0 -2.5px 7px rgba(0, 162, 255, 0.28),
    0 8px 20px -10px rgba(0, 0, 0, 0.65);
}
.gw-root .fizlab-quiz-secondary-btn:hover:not(:disabled),
.gw-root .fizlab-lib-btn:hover:not(:disabled) {
  border-color: rgba(186, 230, 253, 0.85);
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.28) 0%,
    rgba(16, 44, 102, 0.56) 55%,
    rgba(0, 162, 255, 0.42) 100%
  );
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, 0.94),
    inset 0 0 0 1px rgba(186, 230, 253, 0.55),
    inset 0 -3px 9px rgba(0, 162, 255, 0.38),
    0 12px 24px -10px rgba(0, 90, 180, 0.58);
  transform: translateY(-1.5px) scale(1.015);
}
.gw-root .fizlab-quiz-secondary-btn:active:not(:disabled),
.gw-root .fizlab-lib-btn:active:not(:disabled) {
  transform: scale(0.955);
}
.gw-root .fizlab-quiz-secondary-btn:disabled,
.gw-root .fizlab-lib-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.gw-root .fizlab-lib-select {
  height: 36px;
  max-width: 100%;
  padding: 0 12px;
  border-radius: 14px;
  border: 1px solid var(--gd-rim);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.16) 0%, rgba(210, 240, 255, 0.06) 100%), var(--gd-inner);
  box-shadow:
    inset 0 1px 1px var(--gd-edge-light),
    inset 0 -2px 5px var(--gd-edge-shade);
  color: var(--gd-ink);
  font-size: 12px;
  font-weight: 560;
  letter-spacing: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.gw-root .fizlab-lib-select:focus {
  outline: none;
  border-color: #00A2FF;
  box-shadow: 0 0 0 3px rgba(0, 162, 255, 0.22);
}

.gw-root .fizlab-lib-input {
  width: 56px;
  height: 36px;
  padding: 0 10px;
  border-radius: 14px;
  border: 1px solid var(--gd-rim);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.16) 0%, rgba(210, 240, 255, 0.06) 100%), var(--gd-inner);
  box-shadow:
    inset 0 1px 1px var(--gd-edge-light),
    inset 0 -2px 5px var(--gd-edge-shade);
  color: var(--gd-ink);
  caret-color: #00A2FF;
  font-size: 12px;
  font-weight: 600;
  text-align: center;
  letter-spacing: 0;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}
.gw-root .fizlab-lib-input::placeholder {
  color: var(--gd-muted);
  opacity: 0.72;
}
.gw-root .fizlab-lib-input:focus {
  outline: none;
  border-color: #00A2FF;
  box-shadow: 0 0 0 3px rgba(0, 162, 255, 0.24);
  background: var(--gd-raised);
}

.gw-root.fizlab-gw-lab .fizlab-bottom-dock {
  padding: 14px 18px;
  border-radius: 26px;
  border: 1px solid var(--gd-rim);
  background: linear-gradient(155deg, var(--gd-card-light), transparent 62%), var(--gd-card);
  box-shadow:
    inset 0 1.5px 1px var(--gd-edge-light),
    inset 0 -2px 6px var(--gd-edge-shade),
    0 14px 36px -14px rgb(var(--gd-dark-shadow) / 34%);
}
.gw-root.fizlab-gw-lab .fizlab-rail {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  margin-top: 0;
  border-radius: 999px;
  border: 1px solid var(--gd-rim);
  background: linear-gradient(165deg, var(--gd-gloss), transparent 32% 73%, var(--gd-gloss)), var(--gd-rail);
  box-shadow:
    inset 0 1.5px 1px var(--gd-edge-light),
    inset 0 -2px 6px var(--gd-edge-shade);
}
.gw-root.fizlab-gw-lab .fizlab-rail button {
  border-radius: 999px;
  color: var(--gd-ink);
  transition: transform 0.24s cubic-bezier(0.25, 1.25, 0.35, 1), background 0.2s ease, box-shadow 0.22s ease;
}
.gw-root.fizlab-gw-lab .fizlab-rail button[aria-current="page"] {
  background: linear-gradient(160deg, rgba(96, 224, 255, 0.72) 0%, rgba(0, 148, 255, 0.84) 55%, rgba(0, 82, 204, 0.90) 100%);
  color: var(--gd-pick-ink);
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, 0.88),
    inset 0 -2px 6px rgba(0, 212, 255, 0.42),
    0 6px 14px -4px rgba(0, 132, 255, 0.52);
}

@media (max-width: 700px) {
  .gw-root.fizlab-gw-lab .fizlab-topbar,
  .fizlab-neo-topbar {
    height: auto;
    min-height: 48px;
    padding: 8px 14px;
    border-radius: 22px;
    flex-wrap: wrap;
    gap: 8px;
  }
  .fizlab-neo-card {
    border-radius: 22px;
    padding: 16px;
  }
  .gw-root.fizlab-gw-lab .fizlab-lab-dock button {
    padding: 6px 11px;
    font-size: 11px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .gw-root .fizlab-neo-card,
  .gw-root .fizlab-neo-card.is-interactive::after,
  .gw-root .fizlab-neo-btn,
  .gw-root .fizlab-neo-btn::after,
  .gw-root .fizlab-neo-icon,
  .gw-root .fizlab-neo-topic-row,
  .gw-root .fizlab-quiz-num-btn,
  .gw-root .fizlab-quiz-option,
  .gw-root .fizlab-quiz-secondary-btn,
  .gw-root .fizlab-quiz-secondary-btn::after,
  .gw-root .fizlab-lib-btn,
  .gw-root .fizlab-lib-btn::after,
  .gw-root.fizlab-gw-lab .gw-button,
  .gw-root.fizlab-gw-lab .gw-button::after,
  .gw-root.fizlab-gw-lab .fizlab-lab-dock button,
  .gw-root.fizlab-gw-lab .gw-segment button {
    transition: none;
  }
}
`;
