import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import TeacherDashboard from './boshqaruv paneli/TeacherDashboard';
import { auth, isVerifiedTeacherEmail } from './boshqaruv paneli/firebaseClient';
import {
  lockTeacherPanelSession,
  signOutFirebaseMonitoring,
  syncLocalStudentSession,
  syncSignedInStudentProfile,
  unlockTeacherPanelSession,
} from './boshqaruv paneli/teacherService';
import AppErrorBoundary from './components/AppErrorBoundary';
import ExercisesView from './components/ExercisesView';
import FormulasView from './components/FormulasView';
import IntroPortal from './components/IntroPortal';
import LaboratoriesView from './components/LaboratoriesView';
import LibraryView from './components/LibraryView';
import LoginPage, { type LoginSuccessOptions } from './components/LoginPage';
import TheoryView from './components/TheoryView';
import { FizLabTheme, LabExperimentId, WorkspaceSection } from './types/fizlab';

const SOLVED_STORAGE_KEY = 'fizlab_solved_exercises_v1';
const THEME_STORAGE_KEY = 'fizlab_theme_v1';
const AUTH_STORAGE_KEY = 'fizlab_auth_user_v1';
const AUTH_ROLE_STORAGE_KEY = 'fizlab_auth_role_v1';

export default function App() {
  const [theme, setTheme] = useState<FizLabTheme>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'light' || saved === 'dark' ? saved : 'light';
    } catch {
      return 'light';
    }
  });

  const [authUser, setAuthUser] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(AUTH_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const [authRole, setAuthRole] = useState<'student' | 'teacher'>(() => {
    try {
      return sessionStorage.getItem(AUTH_ROLE_STORAGE_KEY) === 'teacher'
        ? 'teacher'
        : 'student';
    } catch {
      return 'student';
    }
  });

  const [showIntro, setShowIntro] = useState<boolean>(() => {
    try {
      return !sessionStorage.getItem(AUTH_STORAGE_KEY);
    } catch {
      return true;
    }
  });
  const [activeSection, setActiveSection] = useState<WorkspaceSection>(() => {
    try {
      return sessionStorage.getItem(AUTH_ROLE_STORAGE_KEY) === 'teacher'
        ? 'boshqaruv'
        : 'laboratoriya';
    } catch {
      return 'laboratoriya';
    }
  });
  const [activeLab, setActiveLab] = useState<LabExperimentId>('gas-laws');
  const [labViewMode, setLabViewMode] = useState<'sections' | 'simulator'>(
    'sections'
  );
  const [aiFullScreen, setAiFullScreen] = useState(false);

  const [solvedIds, setSolvedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(SOLVED_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user && user.emailVerified) {
        const label = user.displayName || user.email?.split('@')[0] || 'Foydalanuvchi';
        setAuthUser((prev) => prev ?? label);
        if (!isVerifiedTeacherEmail(user.email, user.emailVerified)) {
          void syncSignedInStudentProfile(user).catch(() => {});
        }
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(SOLVED_STORAGE_KEY, JSON.stringify(solvedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [solvedIds]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleEnterWorkspace = useCallback((section?: WorkspaceSection) => {
    if (section) {
      setActiveSection(section);
    }
    setLabViewMode('sections');
    setAiFullScreen(false);
    setShowIntro(false);
  }, []);

  const handleOpenLabFromTheory = useCallback((labId: LabExperimentId) => {
    setActiveLab(labId);
    setLabViewMode('simulator');
    setAiFullScreen(false);
    setActiveSection('laboratoriya');
  }, []);

  const handleMarkSolved = useCallback((id: string) => {
    setSolvedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  useEffect(() => {
    if (authUser && authRole === 'student' && !auth.currentUser) {
      syncLocalStudentSession(authUser);
    }
  }, [authUser, authRole]);

  const handleLoginSuccess = useCallback(
    (user: string, options?: LoginSuccessOptions) => {
      const nextRole: 'student' | 'teacher' = options?.openTeacherPanel
        ? 'teacher'
        : 'student';
      setAuthUser(user);
      setAuthRole(nextRole);
      setAiFullScreen(false);
      try {
        sessionStorage.setItem(AUTH_STORAGE_KEY, user);
        sessionStorage.setItem(AUTH_ROLE_STORAGE_KEY, nextRole);
      } catch {
        // Ignore storage errors
      }
      if (options?.openTeacherPanel) {
        unlockTeacherPanelSession();
        setActiveSection('boshqaruv');
        setShowIntro(false);
      } else {
        syncLocalStudentSession(user, options?.studentRegistration);
        setActiveSection('laboratoriya');
        setLabViewMode('sections');
        setShowIntro(options?.openStudentWorkspace ? false : true);
      }
    },
    []
  );

  const handleLogout = useCallback(() => {
    setAuthUser(null);
    setAuthRole('student');
    setAiFullScreen(false);
    setShowIntro(true);
    setActiveSection('laboratoriya');
    lockTeacherPanelSession();
    void signOutFirebaseMonitoring().catch(() => {});
    try {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_ROLE_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  if (!authUser) {
    return (
      <AppErrorBoundary>
        <LoginPage onLoginSuccess={handleLoginSuccess} />
      </AppErrorBoundary>
    );
  }

  if (showIntro) {
    return (
      <AppErrorBoundary>
        <IntroPortal
          theme={theme}
          onToggleTheme={toggleTheme}
          onEnterWorkspace={handleEnterWorkspace}
        />
      </AppErrorBoundary>
    );
  }

  const isEdgeToEdgeAi = aiFullScreen && activeSection === 'laboratoriya';

  return (
    <AppErrorBoundary>
      <div
        data-theme={theme}
        className="gd-app relative h-screen w-full overflow-hidden bg-[#F4F7FB] dark:bg-[#0B1220] text-[#0F172A] dark:text-[#F8FAFC] transition-colors duration-300"
      >
        {/* Spatial Workspace Container */}
        <div
          className={`relative z-10 flex h-full w-full ${
            isEdgeToEdgeAi ? 'p-0' : 'p-2 sm:p-4 lg:py-5 lg:px-10'
          }`}
        >
          <main
            className={`flex-1 min-w-0 min-h-0 ${
              isEdgeToEdgeAi ? 'rounded-none overflow-hidden' : 'rounded-[34px] overflow-visible'
            } ${
              activeSection === 'laboratoriya' || activeSection === 'boshqaruv'
                ? ''
                : 'glass-panel-subtle overflow-hidden'
            }`}
          >
            {activeSection === 'nazariya' && (
              <TheoryView onOpenLab={handleOpenLabFromTheory} />
            )}
            {activeSection === 'formulalar' && <FormulasView />}
            {activeSection === 'mashqlar' && (
              <ExercisesView
                solvedIds={solvedIds}
                onMarkSolved={handleMarkSolved}
                onResetProgress={() => setSolvedIds([])}
              />
            )}
            {activeSection === 'kutubxona' && (
              <div className="h-full overflow-y-auto p-3 sm:p-5">
                <LibraryView
                  onBackToSections={() => setActiveSection('laboratoriya')}
                />
              </div>
            )}
            {activeSection === 'boshqaruv' && (
              <TeacherDashboard
                theme={theme}
                onToggleTheme={toggleTheme}
                onSwitchToStudentWorkspace={() => setActiveSection('laboratoriya')}
                onLogout={handleLogout}
                onGoHome={() => setShowIntro(true)}
              />
            )}
            {activeSection === 'laboratoriya' && (
              <LaboratoriesView
                activeLab={activeLab}
                onSelectLab={setActiveLab}
                theme={theme}
                onToggleTheme={toggleTheme}
                onLogout={handleLogout}
                viewMode={labViewMode}
                onChangeViewMode={setLabViewMode}
                onAiModeChange={setAiFullScreen}
                onOpenTeacherPanel={() => {
                  unlockTeacherPanelSession();
                  setActiveSection('boshqaruv');
                }}
              />
            )}
          </main>
        </div>
      </div>
    </AppErrorBoundary>
  );
}
