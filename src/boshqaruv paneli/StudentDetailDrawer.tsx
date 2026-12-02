import { useEffect, useState, type FormEvent } from 'react';
import {
  Activity,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FlaskConical,
  MessageSquarePlus,
  Phone,
  Send,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { PHYSICS_BRANCHES, type PhysicsBranchId } from '../data/physicsBranchesData';
import LiquidGlassSelect from '../components/LiquidGlassSelect';
import {
  sendTeacherFeedbackNote,
  subscribeRecentActivityLogs,
  subscribeTeacherFeedbackForUser,
  teacherRemoveStudent,
  teacherUpdateStudentStatus,
} from './teacherService';
import {
  formatRelativeUzbekTime,
  getMasteryBand,
  STUDENT_GRADES,
  type ActivityLogRecord,
  type FeedbackPriority,
  type StudentGrade,
  type StudentProfileRecord,
  type StudentStatus,
  type TeacherFeedbackRecord,
} from './teacherStatsUtils';

interface StudentDetailDrawerProps {
  student: StudentProfileRecord;
  onClose: () => void;
}

const BRANCH_NAMES: Record<PhysicsBranchId, string> = Object.fromEntries(
  PHYSICS_BRANCHES.map((b) => [b.id, b.title])
) as Record<PhysicsBranchId, string>;

const MODULE_NAMES: Record<string, string> = {
  nazariya: 'Nazariya',
  amaliy: 'Amaliy mashg‘ulot',
  tajriba: 'Tajriba',
  testlar: 'Testlar',
  bosh_sahifa: 'Bosh sahifa',
};

export default function StudentDetailDrawer({
  student,
  onClose,
}: StudentDetailDrawerProps) {
  const [logs, setLogs] = useState<ActivityLogRecord[]>([]);
  const [feedbacks, setFeedbacks] = useState<TeacherFeedbackRecord[]>([]);
  const [noteText, setNoteText] = useState('');
  const [noteBranch, setNoteBranch] = useState<PhysicsBranchId | 'umumiy'>(
    student.currentBranch
  );
  const [notePriority, setNotePriority] = useState<FeedbackPriority>('info');
  const [savingStatus, setSavingStatus] = useState(false);
  const [sendingNote, setSendingNote] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [editGrade, setEditGrade] = useState<StudentGrade>(student.grade);
  const [editGroup, setEditGroup] = useState<string>(student.groupName);

  useEffect(() => {
    setEditGrade(student.grade);
    setEditGroup(student.groupName);
  }, [student.uid, student.grade, student.groupName]);

  useEffect(() => {
    const unsubLogs = subscribeRecentActivityLogs(
      student.uid,
      (items) => setLogs(items),
      (err) => setFeedbackError(err.message)
    );
    const unsubFb = subscribeTeacherFeedbackForUser(
      student.uid,
      (items) => setFeedbacks(items),
      (err) => setFeedbackError(err.message)
    );
    return () => {
      unsubLogs();
      unsubFb();
    };
  }, [student.uid]);

  const mastery = getMasteryBand(student.averageScore);

  const handleStatusChange = async (nextStatus: StudentStatus) => {
    setSavingStatus(true);
    try {
      await teacherUpdateStudentStatus(student.uid, { status: nextStatus });
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Holatni saqlab bo‘lmadi.');
    } finally {
      setSavingStatus(false);
    }
  };

  const handlePlacementSave = async () => {
    if (!editGroup.trim()) return;
    setSavingStatus(true);
    setFeedbackError(null);
    try {
      await teacherUpdateStudentStatus(student.uid, {
        grade: editGrade,
        groupName: editGroup.trim(),
      });
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Sinf va guruhni saqlab bo‘lmadi.');
    } finally {
      setSavingStatus(false);
    }
  };

  const handleSendNote = async (e: FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setSendingNote(true);
    setFeedbackError(null);
    try {
      await sendTeacherFeedbackNote({
        studentId: student.uid,
        branchId: noteBranch,
        message: noteText.trim(),
        priority: notePriority,
      });
      setNoteText('');
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Izoh yuborishda xatolik.');
    } finally {
      setSendingNote(false);
    }
  };

  const handleDeleteStudent = async () => {
    try {
      await teacherRemoveStudent(student.uid);
      onClose();
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'O‘chirishda xatolik.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-black/45 backdrop-blur-sm p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${student.displayName} monitoring tafsilotlari`}
    >
      <div className="fizlab-liquid-modal w-full max-w-2xl h-full max-h-[94vh] overflow-y-auto flex flex-col gap-4 !p-5 sm:!p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white font-bold text-lg flex items-center justify-center shrink-0">
              {student.displayName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="fizlab-neo-heading text-lg truncate">
                  {student.displayName}
                </h2>
                <span className="rounded-full bg-[#2563EB]/14 dark:bg-[#60A5FA]/16 px-2.5 py-0.5 text-[11px] font-bold text-[#2563EB] dark:text-[#60A5FA]">
                  {student.grade} · {student.groupName}
                </span>
              </div>
              <p className="text-xs text-[var(--gd-muted)] truncate mt-0.5">
                Hozirgi bo‘lim: {BRANCH_NAMES[student.currentBranch]} ·{' '}
                {MODULE_NAMES[student.currentModule] ?? student.currentModule}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Oynani yopish"
            className="gd-icon-button !min-w-[36px] !min-h-[36px] shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="fizlab-neo-well !p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--gd-muted)]">
              <Award size={13} className="text-[#2563EB] dark:text-[#60A5FA]" />
              <span>O‘rtacha ball</span>
            </div>
            <div className="mt-1 font-mono-tabular text-lg font-bold text-[var(--gd-ink)]">
              {student.averageScore}%
            </div>
            <div className="text-[10px] font-semibold text-[#2563EB] dark:text-[#60A5FA]">
              {mastery.label}
            </div>
          </div>

          <div className="fizlab-neo-well !p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--gd-muted)]">
              <ClipboardCheck size={13} className="text-[#2563EB] dark:text-[#60A5FA]" />
              <span>Testlar</span>
            </div>
            <div className="mt-1 font-mono-tabular text-lg font-bold text-[var(--gd-ink)]">
              {student.testsCompleted}
            </div>
            <div className="text-[10px] text-[var(--gd-muted)]">ta topshirildi</div>
          </div>

          <div className="fizlab-neo-well !p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--gd-muted)]">
              <FlaskConical size={13} className="text-[#B45309] dark:text-[#FBBF24]" />
              <span>Tajribalar</span>
            </div>
            <div className="mt-1 font-mono-tabular text-lg font-bold text-[var(--gd-ink)]">
              {student.experimentsDone}
            </div>
            <div className="text-[10px] text-[var(--gd-muted)]">ta bajarildi</div>
          </div>

          <div className="fizlab-neo-well !p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--gd-muted)]">
              <BookOpen size={13} className="text-[#DC2626] dark:text-[#F87171]" />
              <span>Masalalar</span>
            </div>
            <div className="mt-1 font-mono-tabular text-lg font-bold text-[var(--gd-ink)]">
              {student.exercisesSolved}
            </div>
            <div className="text-[10px] text-[var(--gd-muted)]">ta yechildi</div>
          </div>
        </div>

        {/* Registration Contact Info */}
        <div className="fizlab-neo-well !p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <Users size={15} className="text-[#60A5FA] shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] text-[var(--gd-muted)]">Ota-onasining ism-familiyasi</div>
              <div className="font-semibold text-[var(--gd-ink)] truncate">
                {student.parentFullName || 'Kiritilmagan'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2.5 min-w-0">
            <Phone size={15} className="text-[#60A5FA] shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] text-[var(--gd-muted)]">Telefon raqami</div>
              <div className="font-mono-tabular font-semibold text-[var(--gd-ink)] truncate">
                {student.phoneNumber || 'Kiritilmagan'}
              </div>
            </div>
          </div>
        </div>

        {/* Grade & Group Placement + Status Controls */}
        <div className="fizlab-neo-well !p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold text-[var(--gd-ink)]">
              Sinf va guruhga biriktirish
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <LiquidGlassSelect<StudentGrade>
                value={editGrade}
                onChange={setEditGrade}
                ariaLabel="O‘quvchi sinfini tanlash"
                className="min-w-[120px]"
                options={STUDENT_GRADES.map((g) => ({ value: g, label: g }))}
              />
              <input
                type="text"
                value={editGroup}
                onChange={(e) => setEditGroup(e.target.value)}
                maxLength={40}
                placeholder="Guruh (masalan: 9-A)"
                aria-label="O‘quvchi guruhi"
                className="fizlab-lib-input !w-28 !py-1.5 !px-3 !text-left text-xs"
              />
              <button
                type="button"
                disabled={
                  savingStatus ||
                  !editGroup.trim() ||
                  (editGrade === student.grade && editGroup.trim() === student.groupName)
                }
                onClick={() => void handlePlacementSave()}
                className="gd-primary-pill !min-h-[34px] !px-3.5 text-xs disabled:opacity-45"
              >
                Saqlash
              </button>
            </div>
          </div>

          <div className="pt-2.5 border-t border-[var(--gd-line)] flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold text-[var(--gd-ink)]">
              Monitoring holati:{' '}
              <span className="font-normal text-[var(--gd-muted)]">
                So‘nggi faollik — {formatRelativeUzbekTime(student.updatedAtMs)}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'active', label: 'Faol' },
                  { id: 'idle', label: 'Kutmoqda' },
                  { id: 'needs_help', label: 'Yordam kerak' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={savingStatus}
                  onClick={() => handleStatusChange(opt.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-all ${
                    student.status === opt.id
                      ? 'bg-[var(--gd-primary)] text-[var(--gd-primary-ink)] shadow-sm'
                      : 'bg-[var(--gd-card)] text-[var(--gd-ink)] border border-[var(--gd-line)] hover:bg-[var(--gd-raised)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {feedbackError && (
          <div className="rounded-xl bg-[#DC2626]/12 dark:bg-[#F87171]/15 border border-[#DC2626]/30 px-3 py-2 text-xs text-[#DC2626] dark:text-[#F87171]">
            {feedbackError}
          </div>
        )}

        {/* Teacher Feedback Form */}
        <form onSubmit={handleSendNote} className="fizlab-neo-well !p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--gd-ink)]">
            <MessageSquarePlus size={15} className="text-[#2563EB] dark:text-[#60A5FA]" />
            <span>O‘quvchiga tavsiya yoki izoh yuborish</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <LiquidGlassSelect<PhysicsBranchId | 'umumiy'>
              value={noteBranch}
              onChange={setNoteBranch}
              className="w-full"
              ariaLabel="Fizika bo‘limini tanlash"
              options={[
                { value: 'umumiy', label: 'Umumiy ko‘rsatma' },
                ...PHYSICS_BRANCHES.map((b) => ({ value: b.id, label: b.title })),
              ]}
            />

            <LiquidGlassSelect<FeedbackPriority>
              value={notePriority}
              onChange={setNotePriority}
              className="w-full"
              ariaLabel="Izoh turini tanlash"
              options={[
                { value: 'info', label: 'Ma’lumot / Yo‘naltirish' },
                { value: 'praise', label: 'Rag‘bat / Maqtov' },
                { value: 'attention', label: 'Alohida e’tibor / Takrorlash' },
              ]}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              maxLength={500}
              placeholder="Masalan: 13-§ tajriba xulosasini qayta tekshiring..."
              aria-label="O‘quvchiga tavsiya yoki izoh matni"
              className="fizlab-lib-input !w-full !text-left !px-3 flex-1"
            />
            <button
              type="submit"
              disabled={sendingNote || !noteText.trim()}
              className="fizlab-neo-btn !w-auto !m-0 !px-4 !py-2 text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Send size={13} />
              <span>{sendingNote ? 'Yuborilmoqda...' : 'Yuborish'}</span>
            </button>
          </div>
        </form>

        {/* Sent Feedback History */}
        {feedbacks.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--gd-muted)]">
              Yuborilgan o‘qituvchi izohlari ({feedbacks.length})
            </h3>
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {feedbacks.map((fb) => (
                <div
                  key={fb.id}
                  className="fizlab-neo-well !p-3 flex items-start justify-between gap-2 text-xs"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-[var(--gd-ink)]">
                        {fb.branchId === 'umumiy'
                          ? 'Umumiy'
                          : BRANCH_NAMES[fb.branchId]}
                      </span>
                      <span className="text-[10px] text-[var(--gd-muted)]">
                        · {formatRelativeUzbekTime(fb.createdAtMs)}
                      </span>
                    </div>
                    <p className="text-[var(--gd-ink)] opacity-90 leading-snug">
                      {fb.message}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      fb.acknowledged
                        ? 'bg-[#2563EB]/14 text-[#2563EB] dark:bg-[#60A5FA]/16 dark:text-[#60A5FA]'
                        : 'bg-[#B45309]/14 text-[#B45309] dark:bg-[#FBBF24]/16 dark:text-[#FBBF24]'
                    }`}
                  >
                    <CheckCircle2 size={11} />
                    {fb.acknowledged ? 'O‘qildi' : 'Kutilmoqda'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Activity Timeline */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--gd-muted)] inline-flex items-center gap-1.5">
              <Activity size={13} className="text-[#2563EB] dark:text-[#60A5FA]" />
              <span>So‘nggi faollik tarixi ({logs.length})</span>
            </h3>
          </div>

          {logs.length === 0 ? (
            <div className="fizlab-neo-well !p-4 text-xs text-[var(--gd-muted)] text-center">
              Ushbu o‘quvchi bo‘yicha hali amaliy harakatlar qayd etilmagan.
            </div>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="fizlab-neo-well !p-3 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="font-semibold truncate text-[var(--gd-ink)]">{log.actionTitle}</div>
                    <div className="text-[11px] text-[var(--gd-muted)] flex items-center gap-1.5">
                      <span>{BRANCH_NAMES[log.branchId]}</span>
                      <span>·</span>
                      <span>{MODULE_NAMES[log.moduleType] ?? log.moduleType}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock size={11} />
                        {formatRelativeUzbekTime(log.createdAtMs)}
                      </span>
                    </div>
                  </div>
                  {log.scorePercent >= 0 && (
                    <span className="shrink-0 font-mono-tabular rounded-xl bg-[#2563EB]/14 dark:bg-[#60A5FA]/16 px-2.5 py-1 text-xs font-bold text-[#2563EB] dark:text-[#60A5FA]">
                      {log.scorePercent}%
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Danger Action */}
        <div className="pt-2 border-t border-[var(--gd-line)] flex items-center justify-between gap-2">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="text-xs text-[#DC2626] dark:text-[#F87171] hover:underline inline-flex items-center gap-1 cursor-pointer bg-transparent border-0 p-0"
            >
              <Trash2 size={13} />
              <span>Ro‘yxatdan o‘chirish</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#DC2626] dark:text-[#F87171] font-semibold">
                Haqiqatan ham o‘chirilsinmi?
              </span>
              <button
                type="button"
                onClick={handleDeleteStudent}
                className="px-2.5 py-1 rounded-lg bg-[#DC2626] text-white font-semibold cursor-pointer"
              >
                Ha, o‘chirish
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-2.5 py-1 rounded-lg bg-[var(--gd-inner)] font-medium cursor-pointer"
              >
                Bekor
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="fizlab-quiz-secondary-btn !py-2 !px-4 text-xs"
          >
            Yopish
          </button>
        </div>
      </div>
    </div>
  );
}
