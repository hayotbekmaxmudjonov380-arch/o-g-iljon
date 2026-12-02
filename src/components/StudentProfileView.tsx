import {
  ArrowLeft,
  Award,
  BookOpen,
  FlaskConical,
  GraduationCap,
  Lock,
  Phone,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import type { StudentProfileRecord } from '../boshqaruv paneli/teacherStatsUtils';

interface StudentProfileViewProps {
  profile: StudentProfileRecord | null;
  onBackToSections: () => void;
}

function splitNameParts(profile: StudentProfileRecord | null): {
  firstName: string;
  lastName: string;
} {
  if (!profile) {
    return { firstName: 'Ma’lumot yo‘q', lastName: 'Ma’lumot yo‘q' };
  }
  if (profile.firstName && profile.lastName) {
    return { firstName: profile.firstName, lastName: profile.lastName };
  }
  const parts = profile.displayName.trim().split(/\s+/);
  return {
    firstName: profile.firstName || parts[0] || 'O‘quvchi',
    lastName: profile.lastName || parts.slice(1).join(' ') || '—',
  };
}

export default function StudentProfileView({
  profile,
  onBackToSections,
}: StudentProfileViewProps) {
  const { firstName, lastName } = splitNameParts(profile);
  const fullName = profile?.displayName || `${firstName} ${lastName}`.trim();
  const initials = `${firstName.charAt(0)}${lastName !== '—' ? lastName.charAt(0) : ''}`.toUpperCase() || 'O';

  const lockedFields = [
    {
      label: 'Ism',
      value: firstName,
      icon: User,
    },
    {
      label: 'Familiya',
      value: lastName,
      icon: User,
    },
    {
      label: 'Sinfi',
      value: profile?.grade ?? '—',
      icon: GraduationCap,
    },
    {
      label: 'Guruhi',
      value: profile?.groupName ?? '—',
      icon: BookOpen,
    },
    {
      label: 'Ota-onasining ism-familiyasi',
      value: profile?.parentFullName || 'Kiritilmagan',
      icon: Users,
    },
    {
      label: 'Telefon raqami (ota-onasi yoki o‘ziniki)',
      value: profile?.phoneNumber || 'Kiritilmagan',
      icon: Phone,
    },
  ];

  return (
    <div className="w-full max-w-[960px] mx-auto space-y-5 gw-reveal">
      {/* Top Action & Lock Status Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToSections}
          className="gd-secondary-pill !min-h-[38px] !px-3.5 text-xs"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          <span>Bo‘limlarga qaytish</span>
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/45 bg-[#0A1E4E]/70 px-3.5 py-1.5 text-[11.5px] font-semibold text-[#BAE6FD] shadow-sm">
          <Lock size={13} aria-hidden="true" />
          <span>Tasdiqlangan profil · O‘zgartirib bo‘lmaydi</span>
        </div>
      </div>

      {/* Main Locked Identity Card */}
      <section
        aria-label="O‘quvchining shaxsiy profili"
        className="fizlab-neo-card !p-5 sm:!p-7 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--gd-line)]">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#38BDF8] via-[#0095FF] to-[#1D4ED8] text-white font-display font-extrabold text-xl flex items-center justify-center shrink-0 border border-white/40 shadow-[0_8px_20px_-6px_rgba(0,148,255,0.6)]">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#BAE6FD]">
                O‘quvchining shaxsiy profili
              </div>
              <h1 className="fizlab-neo-heading text-xl sm:text-2xl truncate">
                {fullName}
              </h1>
              <p className="text-xs text-[var(--gd-muted)] mt-0.5">
                {profile?.grade ?? '—'} · {profile?.groupName ?? '—'} guruhi
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-2xl border border-emerald-300/35 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-200">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>Ro‘yxatdan o‘tgan</span>
          </div>
        </div>

        {/* Read-only 6 Registration Fields */}
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {lockedFields.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="fizlab-neo-well !p-3.5 flex items-start justify-between gap-3 select-text"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="fizlab-neo-icon !w-8 !h-8 !rounded-[11px] mt-0.5 shrink-0">
                    <Icon size={15} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-[11px] font-semibold text-[#BAE6FD]">
                      {item.label}
                    </dt>
                    <dd className="text-sm sm:text-[15px] font-bold text-white break-words mt-0.5">
                      {item.value}
                    </dd>
                  </div>
                </div>

                <span
                  title="Tahrirlash taqiqlangan"
                  aria-label="O‘zgartirib bo‘lmaydi"
                  className="shrink-0 mt-1 text-slate-300/70"
                >
                  <Lock size={13} aria-hidden="true" />
                </span>
              </div>
            );
          })}
        </dl>

        {/* Clear Read-Only Notice */}
        <div className="rounded-2xl border border-sky-200/30 bg-[#08163A]/60 px-4 py-3 flex items-center gap-2.5 text-xs text-[var(--gd-muted)]">
          <Lock size={14} className="text-[#BAE6FD] shrink-0" aria-hidden="true" />
          <span>
            Ro‘yxatdan o‘tishda kiritilgan shaxsiy ma’lumotlar himoyalangan va o‘quvchi tomonidan o‘zgartirilishi mumkin emas.
          </span>
        </div>
      </section>

      {/* Read-only Academic Summary */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="fizlab-neo-card !p-4 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#BAE6FD]">
            <span>O‘rtacha natija</span>
            <Award size={14} aria-hidden="true" />
          </div>
          <div className="font-mono-tabular text-2xl font-extrabold text-white">
            {profile?.averageScore ?? 0}%
          </div>
        </div>

        <div className="fizlab-neo-card !p-4 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#BAE6FD]">
            <span>Testlar</span>
            <BookOpen size={14} aria-hidden="true" />
          </div>
          <div className="font-mono-tabular text-2xl font-extrabold text-white">
            {profile?.testsCompleted ?? 0}
          </div>
        </div>

        <div className="fizlab-neo-card !p-4 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#BAE6FD]">
            <span>Tajribalar</span>
            <FlaskConical size={14} aria-hidden="true" />
          </div>
          <div className="font-mono-tabular text-2xl font-extrabold text-white">
            {profile?.experimentsDone ?? 0}
          </div>
        </div>

        <div className="fizlab-neo-card !p-4 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#BAE6FD]">
            <span>Masalalar</span>
            <GraduationCap size={14} aria-hidden="true" />
          </div>
          <div className="font-mono-tabular text-2xl font-extrabold text-white">
            {profile?.exercisesSolved ?? 0}
          </div>
        </div>
      </section>
    </div>
  );
}
