import { FormEvent, useRef, useState } from 'react';
import { ArrowRight, Eye, EyeOff, Menu, ShieldCheck, X } from 'lucide-react';
import { isVerifiedTeacherEmail } from '../boshqaruv paneli/firebaseClient';
import {
  signInWithGoogleMonitoring,
  syncSignedInStudentProfile,
} from '../boshqaruv paneli/teacherService';

interface LoginPageProps {
  onLoginSuccess: (username: string, options?: { openTeacherPanel?: boolean }) => void;
}

const HERO_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260622_204221_5339e40b-e73d-4ab0-9c65-79c18c66fd50.mp4';

const NAV_ITEMS = [
  'Bosh sahifa',
  '3D laboratoriya',
  'Nazariya',
  'Testlar',
  'Kutubxona',
];

function normalizeApostrophes(value: string): string {
  return value.replace(/[’‘`ʻʼ]/g, "'").trim();
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [helperMsg, setHelperMsg] = useState<string | null>(null);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const usernameInputRef = useRef<HTMLInputElement | null>(null);

  const handleGoogleLogin = async () => {
    setGoogleBusy(true);
    setErrorMsg(null);
    try {
      const user = await signInWithGoogleMonitoring();
      const isTeacher = isVerifiedTeacherEmail(user.email, user.emailVerified);
      if (!isTeacher) {
        await syncSignedInStudentProfile(user);
      }
      const displayLabel =
        user.displayName || user.email?.split('@')[0] || 'Foydalanuvchi';
      onLoginSuccess(displayLabel, { openTeacherPanel: isTeacher });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Google orqali kirishda xatolik yuz berdi.'
      );
    } finally {
      setGoogleBusy(false);
    }
  };

  const focusLoginForm = (selectedNav?: string) => {
    setMobileMenuOpen(false);
    if (selectedNav) {
      setHelperMsg(
        `«${selectedNav}» bo‘limidan foydalanish uchun avval hisobingizga kiring.`
      );
    }
    usernameInputRef.current?.focus();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanUser = username.trim();
    const cleanPass = normalizeApostrophes(password);

    if (!cleanUser) {
      setErrorMsg('Iltimos, foydalanuvchi nomini kiriting.');
      usernameInputRef.current?.focus();
      return;
    }

    if (cleanPass !== "o'g'iljon") {
      setErrorMsg('Parol noto‘g‘ri. Qaytadan urinib ko‘ring.');
      return;
    }

    setErrorMsg(null);
    onLoginSuccess(cleanUser);
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden overflow-y-auto bg-[#060A14] font-geist flex flex-col">
      {/* Fullscreen Looping Background Video + High-Contrast Scrim */}
      <video
        autoPlay
        muted
        loop
        playsInline
        src={HERO_VIDEO_URL}
        aria-hidden="true"
        className="fixed inset-0 h-full w-full object-cover object-[70%_center] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none bg-gradient-to-r from-[#060A14]/88 via-[#060A14]/55 to-[#060A14]/35"
      />

      {/* Navbar (z-30) */}
      <header className="relative z-30 shrink-0 flex items-center justify-between px-5 py-4 md:px-12 lg:px-16">
        <div className="flex items-center gap-8 lg:gap-10">
          <button
            type="button"
            onClick={() => focusLoginForm()}
            aria-label="FizLab 3D bosh sahifasi"
            className="bg-transparent border-0 p-0 cursor-pointer flex items-center transition-transform hover:scale-[1.03] active:scale-[0.97]"
          >
            <img
              src="/logo.png"
              alt="FizLab 3D logotipi"
              className="h-9 sm:h-11 w-auto object-contain select-none"
            />
          </button>

          <nav
            className="hidden md:flex items-center gap-6 lg:gap-7"
            aria-label="Asosiy bo‘limlar"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => focusLoginForm(item)}
                className="text-sm font-medium text-slate-200/90 hover:text-white transition-colors bg-transparent border-0 p-0 cursor-pointer"
              >
                {item}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => focusLoginForm()}
            className="hidden md:inline-flex items-center gap-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
          >
            <span>Kirish</span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>

          {/* Mobile Hamburger Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
            aria-expanded={mobileMenuOpen}
            className="relative z-50 flex md:hidden h-10 w-10 items-center justify-center rounded-xl bg-slate-900/70 border border-white/15 text-white active:scale-90 transition-transform cursor-pointer"
          >
            <Menu
              size={22}
              aria-hidden="true"
              className={`absolute transition-all duration-300 ${
                mobileMenuOpen
                  ? 'opacity-0 scale-75 rotate-90'
                  : 'opacity-100 scale-100 rotate-0'
              }`}
            />
            <X
              size={22}
              aria-hidden="true"
              className={`absolute transition-all duration-300 ${
                mobileMenuOpen
                  ? 'opacity-100 scale-100 -rotate-90'
                  : 'opacity-0 scale-75 rotate-0'
              }`}
            />
          </button>
        </div>
      </header>

      {/* Mobile Full-Screen Menu Overlay (z-20) */}
      <div
        className={`fixed md:hidden inset-0 z-20 overflow-y-auto bg-[#060A14]/96 backdrop-blur-xl transition-all duration-400 ${
          mobileMenuOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className={`flex min-h-full flex-col justify-center px-8 py-20 gap-6 transition-all duration-400 ${
            mobileMenuOpen
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-6'
          }`}
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => focusLoginForm(item)}
              className="text-left text-2xl sm:text-3xl font-semibold text-slate-100 hover:text-[#60A5FA] bg-transparent border-0 p-0 cursor-pointer transition-colors"
            >
              {item}
            </button>
          ))}
          <div>
            <button
              type="button"
              onClick={() => focusLoginForm()}
              className="mt-4 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] px-8 py-3.5 text-base font-semibold text-white transition-all inline-flex items-center gap-2 cursor-pointer shadow-lg shadow-blue-600/30"
            >
              <span>Kirish</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Hero Content (z-10): Left-aligned optical glass login card */}
      <main className="relative z-10 flex-1 flex items-center px-5 pb-6 pt-2 md:px-12 lg:px-16">
        <div className="w-full max-w-[408px]">
          <div className="mb-3.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#93C5FD] mb-1 animate-[fadeSlideUp_0.6s_ease_0.1s_both]">
              Fizika ta’lim platformasi · 7–11-sinflar
            </p>
            <h1 className="text-xl sm:text-2xl md:text-[28px] font-bold leading-[1.18] tracking-tight text-white animate-[fadeSlideUp_0.6s_ease_0.25s_both]">
              Fizikani nazariya, tajriba va 3D modellar orqali o‘rganing.
            </h1>
          </div>

          <div className="fiz-login-card animate-[fadeSlideUp_0.6s_ease_0.38s_both]">
            <form className="flex flex-col" onSubmit={handleSubmit} noValidate>
              <h2 className="text-white font-bold text-2xl sm:text-[28px] leading-tight mb-0.5">
                Kirish
              </h2>
              <p className="text-slate-300 font-normal text-[13px] sm:text-[14px] mb-4">
                Hisobingizga kiring
              </p>

              <div className="mb-3.5">
                <label
                  htmlFor="username"
                  className="block text-xs font-semibold text-slate-200 mb-1.5"
                >
                  Foydalanuvchi nomi
                </label>
                <input
                  ref={usernameInputRef}
                  required
                  placeholder="Masalan: Jasurbek_9A"
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  className="fiz-login-input"
                />
              </div>

              <div className="mb-3.5">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-slate-200 mb-1.5"
                >
                  Parol
                </label>
                <div className="relative">
                  <input
                    required
                    placeholder="Maxsus parolni kiriting"
                    name="password"
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    className="fiz-login-input pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}
                    title={showPassword ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff size={16} aria-hidden="true" />
                    ) : (
                      <Eye size={16} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="mb-3 rounded-xl border border-red-400/40 bg-red-500/15 px-3 py-2 text-red-200 text-xs font-medium text-center"
                >
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-full border border-blue-400/40 bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] hover:brightness-110 shadow-[inset_0_1px_2px_rgba(255,255,255,0.28),0_12px_26px_-8px_rgba(37,99,235,0.65)] text-white text-[15px] font-semibold cursor-pointer transition-all duration-200 active:scale-[0.98]"
              >
                Kirish
              </button>

              <button
                type="button"
                disabled={googleBusy}
                onClick={handleGoogleLogin}
                className="mt-2.5 w-full py-2.5 px-4 rounded-full border border-slate-300/25 bg-white/10 hover:bg-white/16 text-white text-xs font-semibold cursor-pointer transition-all duration-200 inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <ShieldCheck size={15} className="text-[#60A5FA]" aria-hidden="true" />
                <span>
                  {googleBusy
                    ? 'Google ulanmoqda…'
                    : 'Google bilan kirish (Monitoring)'}
                </span>
              </button>

              <div className="flex flex-col items-center mt-4 text-slate-200 text-[13px] font-normal gap-1.5">
                <p>
                  Hisobingiz yo‘qmi?{' '}
                  <button
                    type="button"
                    onClick={() =>
                      setHelperMsg(
                        'Ro‘yxatdan o‘tish uchun istalgan foydalanuvchi nomi va o‘qituvchi bergan maxsus parolni kiriting yoki Google hisobidan foydalaning.'
                      )
                    }
                    className="text-[#60A5FA] hover:text-[#93C5FD] font-semibold bg-transparent border-0 p-0 cursor-pointer transition-colors"
                  >
                    Ro‘yxatdan o‘tish
                  </button>
                </p>
                <p>
                  <button
                    type="button"
                    onClick={() =>
                      setHelperMsg(
                        'Parolni tiklash uchun fan o‘qituvchisidan guruh parolini so‘rang yoki Google bilan kirish tugmasidan foydalaning.'
                      )
                    }
                    className="text-[#60A5FA] hover:text-[#93C5FD] font-semibold bg-transparent border-0 p-0 cursor-pointer transition-colors"
                  >
                    Parolni tiklash
                  </button>
                </p>
              </div>

              {helperMsg && (
                <p
                  role="status"
                  className="mt-3 rounded-xl border border-blue-400/30 bg-blue-500/15 px-3 py-2 text-[11.5px] text-blue-100 leading-snug text-center"
                >
                  {helperMsg}
                </p>
              )}
            </form>
          </div>

          <p className="hidden sm:block mt-3 text-xs leading-relaxed text-slate-300/80 max-w-sm animate-[fadeSlideUp_0.6s_ease_0.5s_both]">
            Nazariya darslari, testlar, kutubxona va 3D laboratoriya orqali fizikani tizimli o‘zlashtiring.
          </p>
        </div>
      </main>
    </div>
  );
}
