import { FormEvent, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  Menu,
  Phone,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  validateStudentRegistration,
  type StudentGrade,
  type ValidatedStudentRegistration,
} from '../boshqaruv paneli/teacherStatsUtils';

export interface LoginSuccessOptions {
  openTeacherPanel?: boolean;
  openStudentWorkspace?: boolean;
  studentRegistration?: ValidatedStudentRegistration;
}

interface LoginPageProps {
  onLoginSuccess: (username: string, options?: LoginSuccessOptions) => void;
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

const GRADE_OPTIONS: StudentGrade[] = [
  '7-sinf',
  '8-sinf',
  '9-sinf',
  '10-sinf',
  '11-sinf',
];

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [step, setStep] = useState<'role' | 'student-register'>('role');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [grade, setGrade] = useState<StudentGrade | ''>('');
  const [groupName, setGroupName] = useState('');
  const [parentFullName, setParentFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [helperMsg, setHelperMsg] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const firstNameInputRef = useRef<HTMLInputElement | null>(null);

  const openStudentRegistration = (selectedNav?: string) => {
    setMobileMenuOpen(false);
    setErrorMsg(null);
    setHelperMsg(
      selectedNav
        ? `«${selectedNav}» bo‘limiga kirish uchun avval o‘quvchi ro‘yxatidan o‘ting.`
        : null
    );
    setStep('student-register');
    window.setTimeout(() => firstNameInputRef.current?.focus(), 60);
  };

  const handleOpenTeacherPanel = () => {
    setMobileMenuOpen(false);
    setErrorMsg(null);
    setHelperMsg(null);
    onLoginSuccess('O‘qituvchi', { openTeacherPanel: true });
  };

  const handleStudentSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateStudentRegistration({
      firstName,
      lastName,
      grade,
      groupName,
      parentFullName,
      phoneNumber,
    });

    if (!validation.valid) {
      setErrorMsg(validation.error);
      return;
    }

    setErrorMsg(null);
    onLoginSuccess(validation.normalized.displayName, {
      openStudentWorkspace: true,
      studentRegistration: validation.normalized,
    });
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
            onClick={() => {
              setStep('role');
              setErrorMsg(null);
              setHelperMsg(null);
            }}
            aria-label="Basic_Fizika bosh sahifasi"
            className="bg-transparent border-0 p-0 cursor-pointer flex items-center transition-transform hover:scale-[1.03] active:scale-[0.97]"
          >
            <span className="flex items-center justify-center h-9 sm:h-10 w-[138px] sm:w-[158px] rounded-full bg-white/95 border border-white/80 shadow-[0_6px_18px_-6px_rgba(0,40,100,0.45)] overflow-hidden px-1.5">
              <img
                src="/basic-fizika.webp"
                alt="Basic_Fizika logotipi"
                className="w-full h-full object-cover object-center select-none"
              />
            </span>
          </button>

          <nav
            className="hidden md:flex items-center gap-6 lg:gap-7"
            aria-label="Asosiy bo‘limlar"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => openStudentRegistration(item)}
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
            onClick={() => openStudentRegistration()}
            className="hidden md:inline-flex items-center gap-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
          >
            <span>O‘quvchi paneliga kirish</span>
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
              onClick={() => openStudentRegistration(item)}
              className="text-left text-2xl sm:text-3xl font-semibold text-slate-100 hover:text-[#60A5FA] bg-transparent border-0 p-0 cursor-pointer transition-colors"
            >
              {item}
            </button>
          ))}
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => openStudentRegistration()}
              className="rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] px-6 py-3 text-sm font-semibold text-white transition-all inline-flex items-center gap-2 cursor-pointer shadow-lg shadow-blue-600/30"
            >
              <GraduationCap size={16} aria-hidden="true" />
              <span>O‘quvchi paneliga kirish</span>
            </button>
            <button
              type="button"
              onClick={handleOpenTeacherPanel}
              className="rounded-full border border-white/20 bg-white/10 hover:bg-white/16 px-6 py-3 text-sm font-semibold text-white transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <ShieldCheck size={16} className="text-[#60A5FA]" aria-hidden="true" />
              <span>O‘qituvchi paneliga kirish</span>
            </button>
          </div>
        </div>
      </div>

      {/* Hero Content (z-10) */}
      <main className="relative z-10 flex-1 flex items-center px-5 pb-6 pt-2 md:px-12 lg:px-16">
        <div className={`w-full ${step === 'student-register' ? 'max-w-[492px]' : 'max-w-[432px]'}`}>
          <div className="mb-3.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#93C5FD] mb-1 animate-[fadeSlideUp_0.6s_ease_0.1s_both]">
              Basic_Fizika · 7–11-sinflar ta’lim platformasi
            </p>
            <h1 className="text-xl sm:text-2xl md:text-[28px] font-bold leading-[1.18] tracking-tight text-white animate-[fadeSlideUp_0.6s_ease_0.25s_both]">
              Fizikani nazariya, tajriba va 3D modellar orqali o‘rganing.
            </h1>
          </div>

          <div
            className={`fiz-login-card animate-[fadeSlideUp_0.6s_ease_0.38s_both] ${
              step === 'student-register' ? 'fiz-login-card--wide' : ''
            }`}
          >
            {step === 'role' ? (
              <div className="flex flex-col space-y-4">
                <div>
                  <h2 className="text-white font-bold text-2xl sm:text-[26px] leading-tight mb-1">
                    Platformaga kirish
                  </h2>
                  <p className="text-slate-300 font-normal text-[13px] sm:text-[14px]">
                    Kirish turini tanlang
                  </p>
                </div>

                <div className="flex flex-col gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => openStudentRegistration()}
                    className="w-full py-3.5 px-5 rounded-full border border-blue-400/45 bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] hover:brightness-110 shadow-[inset_0_1px_2px_rgba(255,255,255,0.28),0_12px_26px_-8px_rgba(37,99,235,0.65)] text-white text-[15px] font-semibold cursor-pointer transition-all duration-200 active:scale-[0.98] flex items-center justify-between gap-3"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <GraduationCap size={19} aria-hidden="true" />
                      <span>O‘quvchi paneliga kirish</span>
                    </span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenTeacherPanel}
                    className="w-full py-3.5 px-5 rounded-full border border-sky-200/35 bg-white/10 hover:bg-white/18 shadow-[inset_0_1px_1px_rgba(255,255,255,0.22),0_10px_22px_-10px_rgba(2,6,23,0.55)] text-white text-[15px] font-semibold cursor-pointer transition-all duration-200 active:scale-[0.98] flex items-center justify-between gap-3"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <ShieldCheck size={19} className="text-[#60A5FA]" aria-hidden="true" />
                      <span>O‘qituvchi paneliga kirish</span>
                    </span>
                    <ArrowRight size={17} className="text-slate-300" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : (
              <form className="flex flex-col" onSubmit={handleStudentSubmit} noValidate>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('role');
                      setErrorMsg(null);
                      setHelperMsg(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 hover:bg-white/15 px-3 py-1.5 text-xs font-semibold text-slate-200 cursor-pointer transition-colors"
                  >
                    <ArrowLeft size={13} aria-hidden="true" />
                    <span>Orqaga</span>
                  </button>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/15 px-3 py-1 text-[11px] font-semibold text-[#93C5FD]">
                    <UserCheck size={12} aria-hidden="true" />
                    <span>Majburiy ro‘yxatdan o‘tish</span>
                  </span>
                </div>

                <h2 className="text-white font-bold text-xl sm:text-2xl leading-tight mb-0.5">
                  O‘quvchi ro‘yxatdan o‘tishi
                </h2>
                <p className="text-slate-300 font-normal text-[12.5px] sm:text-[13px] mb-4">
                  O‘quvchi ishchi oynasiga kirish uchun quyidagi ma’lumotlarni to‘liq kiriting.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                  <div>
                    <label
                      htmlFor="student-first-name"
                      className="block text-xs font-semibold text-slate-200 mb-1"
                    >
                      Ism <span className="text-[#60A5FA]">*</span>
                    </label>
                    <input
                      ref={firstNameInputRef}
                      id="student-first-name"
                      name="firstName"
                      type="text"
                      required
                      maxLength={40}
                      autoComplete="given-name"
                      placeholder="Masalan: Jasurbek"
                      value={firstName}
                      onChange={(e) => {
                        setFirstName(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      className="fiz-login-input"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="student-last-name"
                      className="block text-xs font-semibold text-slate-200 mb-1"
                    >
                      Familiya <span className="text-[#60A5FA]">*</span>
                    </label>
                    <input
                      id="student-last-name"
                      name="lastName"
                      type="text"
                      required
                      maxLength={40}
                      autoComplete="family-name"
                      placeholder="Masalan: Toshmatov"
                      value={lastName}
                      onChange={(e) => {
                        setLastName(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      className="fiz-login-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                  <div>
                    <label
                      htmlFor="student-grade"
                      className="block text-xs font-semibold text-slate-200 mb-1"
                    >
                      Sinfi <span className="text-[#60A5FA]">*</span>
                    </label>
                    <select
                      id="student-grade"
                      name="grade"
                      required
                      value={grade}
                      onChange={(e) => {
                        setGrade(e.target.value as StudentGrade | '');
                        if (errorMsg) setErrorMsg(null);
                      }}
                      className="fiz-login-input cursor-pointer"
                    >
                      <option value="">Sinfni tanlang</option>
                      {GRADE_OPTIONS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="student-group"
                      className="block text-xs font-semibold text-slate-200 mb-1"
                    >
                      Guruhi <span className="text-[#60A5FA]">*</span>
                    </label>
                    <input
                      id="student-group"
                      name="groupName"
                      type="text"
                      required
                      maxLength={40}
                      placeholder="Masalan: 9-A"
                      value={groupName}
                      onChange={(e) => {
                        setGroupName(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      className="fiz-login-input"
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label
                    htmlFor="parent-full-name"
                    className="block text-xs font-semibold text-slate-200 mb-1"
                  >
                    Ota-onasining ism-familiyasi <span className="text-[#60A5FA]">*</span>
                  </label>
                  <div className="relative">
                    <Users
                      size={15}
                      aria-hidden="true"
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />
                    <input
                      id="parent-full-name"
                      name="parentFullName"
                      type="text"
                      required
                      maxLength={80}
                      placeholder="Masalan: Anvar Toshmatov"
                      value={parentFullName}
                      onChange={(e) => {
                        setParentFullName(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      className="fiz-login-input !pl-10"
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label
                    htmlFor="student-phone"
                    className="block text-xs font-semibold text-slate-200 mb-1"
                  >
                    Telefon raqami (ota-onasi yoki o‘ziniki){' '}
                    <span className="text-[#60A5FA]">*</span>
                  </label>
                  <div className="relative">
                    <Phone
                      size={15}
                      aria-hidden="true"
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />
                    <input
                      id="student-phone"
                      name="phoneNumber"
                      type="tel"
                      required
                      maxLength={32}
                      autoComplete="tel"
                      placeholder="Masalan: +998 90 123 45 67"
                      value={phoneNumber}
                      onChange={(e) => {
                        setPhoneNumber(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      className="fiz-login-input !pl-10"
                    />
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

                {helperMsg && (
                  <p
                    role="status"
                    className="mb-3 rounded-xl border border-blue-400/30 bg-blue-500/15 px-3 py-2 text-[11.5px] text-blue-100 leading-snug text-center"
                  >
                    {helperMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 px-5 rounded-full border border-blue-400/40 bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] hover:brightness-110 shadow-[inset_0_1px_2px_rgba(255,255,255,0.28),0_12px_26px_-8px_rgba(37,99,235,0.65)] text-white text-[15px] font-semibold cursor-pointer transition-all duration-200 active:scale-[0.98] inline-flex items-center justify-center gap-2"
                >
                  <span>O‘quvchi ishchi oynasiga kirish</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </form>
            )}
          </div>

          <p className="hidden sm:block mt-3 text-xs leading-relaxed text-slate-300/80 max-w-sm animate-[fadeSlideUp_0.6s_ease_0.5s_both]">
            Nazariya darslari, testlar, kutubxona va 3D laboratoriya orqali fizikani tizimli o‘zlashtiring.
          </p>
        </div>
      </main>
    </div>
  );
}
