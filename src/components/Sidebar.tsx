import {
  BookOpen,
  Calculator,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Library,
  LogOut,
  PenTool,
  Sparkles,
  X,
} from 'lucide-react';
import { FizLabTheme, WorkspaceSection } from '../types/fizlab';
import ThemeToggle from './ThemeToggle';

interface SidebarProps {
  activeSection: WorkspaceSection;
  onSelectSection: (section: WorkspaceSection) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onBackToIntro: () => void;
  solvedCount: number;
  totalExercises: number;
  theme: FizLabTheme;
  onToggleTheme: () => void;
  username: string;
  onLogout: () => void;
}

const MENU_ITEMS: {
  id: WorkspaceSection;
  label: string;
  subtitle: string;
  icon: typeof BookOpen;
}[] = [
  {
    id: 'nazariya',
    label: 'Nazariy qism',
    subtitle: 'MKN va termodinamika asoslari',
    icon: BookOpen,
  },
  {
    id: 'formulalar',
    label: "Formulalar to'plami",
    subtitle: 'Tenglamalar va hisoblagich',
    icon: Calculator,
  },
  {
    id: 'mashqlar',
    label: 'Amaliy mashqlar',
    subtitle: 'Masalalar va tekshiruv',
    icon: PenTool,
  },
  {
    id: 'kutubxona',
    label: 'Kutubxona',
    subtitle: 'Sinflar bo‘yicha darsliklar',
    icon: Library,
  },
  {
    id: 'laboratoriya',
    label: 'Laboratoriya ishlari',
    subtitle: '3D interaktiv tajribalar',
    icon: FlaskConical,
  },
];

export default function Sidebar({
  activeSection,
  onSelectSection,
  isCollapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onBackToIntro,
  solvedCount,
  totalExercises,
  theme,
  onToggleTheme,
  username,
  onLogout,
}: SidebarProps) {
  const progressPct = Math.round(
    (solvedCount / Math.max(1, totalExercises)) * 100
  );

  const sidebarContent = (isMobileDrawer: boolean) => {
    const compact = !isMobileDrawer && isCollapsed;
    return (
      <div className="flex flex-col h-full p-3.5 select-none">
        {/* Brand + Collapse Toggle Row */}
        <div
          className={`flex items-center ${
            compact ? 'justify-center' : 'justify-between'
          } gap-2 pb-4 mb-3 border-b border-[var(--gd-line)]`}
        >
          {!compact && (
            <div className="min-w-0 space-y-1">
              <button
                type="button"
                onClick={() => {
                  onSelectSection('laboratoriya');
                  if (isMobileDrawer) onCloseMobile();
                }}
                aria-label="Bosh sahifaga qaytish"
                className="bg-transparent border-0 p-0 cursor-pointer flex items-center"
              >
                <span className="flex items-center justify-center h-8 w-[124px] rounded-full bg-white/95 border border-white/75 shadow-sm overflow-hidden px-1">
                  <img
                    src="/basic-fizika.webp"
                    alt="Basic_Fizika"
                    className="w-full h-full object-cover object-center select-none"
                  />
                </span>
              </button>
              <div className="text-[11px] text-[var(--gd-muted)] truncate">
                {username} · Molekulyar fizika
              </div>
            </div>
          )}

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Menyuni yopish"
              className="w-9 h-9 rounded-full bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] border border-[var(--gd-line)] flex items-center justify-center text-[var(--gd-muted)] hover:text-[var(--gd-ink)] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              title={compact ? 'Menyuni ochish' : 'Menyuni yopish'}
              aria-label={compact ? 'Menyuni ochish' : 'Menyuni yopish'}
              className="w-9 h-9 rounded-full bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] border border-[var(--gd-line)] flex items-center justify-center text-[var(--gd-muted)] hover:text-[var(--gd-ink)] transition-colors cursor-pointer shrink-0"
            >
              {compact ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5" aria-label="Asosiy bo'limlar">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={compact ? item.label : undefined}
                onClick={() => {
                  onSelectSection(item.id);
                  if (isMobileDrawer) onCloseMobile();
                }}
                className={`w-full flex items-center ${
                  compact ? 'justify-center px-0 py-3' : 'px-3.5 py-3 gap-3'
                } rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-[#2563EB]/14 dark:bg-[#60A5FA]/16 border-[#2563EB]/40 dark:border-[#60A5FA]/45 text-[var(--gd-ink)] shadow-sm'
                    : 'bg-transparent border-transparent text-[var(--gd-muted)] hover:bg-[var(--gd-inner)] hover:border-[var(--gd-line)] hover:text-[var(--gd-ink)]'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    active
                      ? 'bg-[#2563EB]/20 dark:bg-[#60A5FA]/22 text-[#2563EB] dark:text-[#60A5FA]'
                      : 'bg-[var(--gd-inner)] text-[var(--gd-muted)]'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                </div>
                {!compact && (
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold truncate">
                      {item.label}
                    </div>
                    <div className="text-xs text-[var(--gd-muted)] truncate">
                      {item.subtitle}
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Progress, Theme Toggle & Return to Intro */}
        <div className="pt-3 mt-3 border-t border-[var(--gd-line)] space-y-2.5">
          {!compact && (
            <div className="rounded-2xl bg-[var(--gd-inner)] border border-[var(--gd-line)] p-3">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-[var(--gd-muted)] font-medium">
                  Mashqlar natijasi
                </span>
                <span className="font-mono-tabular text-[#2563EB] dark:text-[#60A5FA] font-semibold">
                  {solvedCount}/{totalExercises}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[var(--gd-line)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#2563EB] dark:bg-[#60A5FA] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          <ThemeToggle
            theme={theme}
            onToggle={onToggleTheme}
            compact={compact}
          />

          <button
            type="button"
            onClick={onBackToIntro}
            title={compact ? 'Kirish animatsiyasi' : undefined}
            className={`w-full flex items-center ${
              compact ? 'justify-center px-0 py-2.5' : 'px-3.5 py-2.5 gap-2.5'
            } rounded-xl bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] border border-[var(--gd-line)] text-[var(--gd-ink)] text-xs font-medium transition-colors cursor-pointer`}
          >
            <Sparkles className="w-4 h-4 text-[#B45309] dark:text-[#FBBF24] shrink-0" />
            {!compact && (
              <span className="truncate">Kirish animatsiyasiga qaytish</span>
            )}
          </button>

          <button
            type="button"
            onClick={onLogout}
            title={compact ? 'Chiqish' : undefined}
            className={`w-full flex items-center ${
              compact ? 'justify-center px-0 py-2.5' : 'px-3.5 py-2.5 gap-2.5'
            } rounded-xl bg-[#DC2626]/12 hover:bg-[#DC2626]/20 dark:bg-[#F87171]/14 dark:hover:bg-[#F87171]/22 border border-[#DC2626]/25 dark:border-[#F87171]/30 text-[#DC2626] dark:text-[#F87171] text-xs font-medium transition-colors cursor-pointer`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!compact && <span className="truncate">Tizimdan chiqish</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Collapsible Glass Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 h-full glass-hud rounded-3xl transition-[width] duration-200 ease-out overflow-hidden ${
          isCollapsed ? 'w-20' : 'w-72'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full glass-hud rounded-r-3xl">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
