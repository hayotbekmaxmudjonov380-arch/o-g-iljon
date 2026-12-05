import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Layers,
  UserPlus,
  X,
} from 'lucide-react';
import { setStudentAttendanceMark, subscribeAttendanceByMonth } from './teacherService';
import {
  buildMonthDays,
  computeAttendanceSummary,
  cycleAttendanceStatus,
  formatMonthKey,
  getDaysInMonth,
  normalizeGroupName,
  STUDENT_GRADES,
  UZBEK_MONTHS,
  type AttendanceRecord,
  type AttendanceStatus,
  type StudentGrade,
  type StudentProfileRecord,
} from './teacherStatsUtils';

interface AttendanceMatrixProps {
  students: readonly StudentProfileRecord[];
  onSelectStudent?: (studentId: string) => void;
  onOpenAddStudent?: () => void;
  onError?: (message: string) => void;
}

type OpenDropdown = 'group' | 'grade' | 'month' | null;

interface DropdownCoords {
  top: number;
  left: number;
  minWidth: number;
}

export default function AttendanceMatrix({
  students,
  onSelectStudent,
  onOpenAddStudent,
  onError,
}: AttendanceMatrixProps) {
  const now = useMemo(() => new Date(), []);
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth() + 1);
  const [selectedGrade, setSelectedGrade] = useState<StudentGrade | 'Barchasi'>('Barchasi');
  const [selectedGroup, setSelectedGroup] = useState<string>('Barchasi');
  const [openDropdown, setOpenDropdown] = useState<OpenDropdown>(null);
  const [dropdownCoords, setDropdownCoords] = useState<DropdownCoords | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);

  const groupBtnRef = useRef<HTMLButtonElement | null>(null);
  const gradeBtnRef = useRef<HTMLButtonElement | null>(null);
  const monthBtnRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  const monthKey = useMemo(
    () => formatMonthKey(selectedYear, selectedMonth),
    [selectedYear, selectedMonth]
  );

  const monthDays = useMemo(
    () => buildMonthDays(selectedYear, selectedMonth),
    [selectedYear, selectedMonth]
  );

  const activeMonthMeta = useMemo(
    () => UZBEK_MONTHS.find((m) => m.month === selectedMonth) ?? UZBEK_MONTHS[0],
    [selectedMonth]
  );

  useEffect(() => {
    const unsub = subscribeAttendanceByMonth(
      monthKey,
      (list) => setRecords(list),
      (err) => onErrorRef.current?.(err.message)
    );
    return () => unsub();
  }, [monthKey]);

  const computeDropdownPosition = (kind: OpenDropdown) => {
    if (!kind) {
      setDropdownCoords(null);
      return;
    }
    const triggerEl =
      kind === 'group'
        ? groupBtnRef.current
        : kind === 'grade'
          ? gradeBtnRef.current
          : monthBtnRef.current;
    if (!triggerEl) return;

    const rect = triggerEl.getBoundingClientRect();
    const maxViewportW = Math.max(200, window.innerWidth - 16);
    const desiredWidth = kind === 'month' ? 288 : Math.max(rect.width, 196);
    const clampedWidth = Math.min(desiredWidth, maxViewportW);
    const alignedLeft =
      rect.left + clampedWidth <= window.innerWidth - 8
        ? Math.max(8, rect.left)
        : Math.max(8, window.innerWidth - clampedWidth - 8);
    const estimatedHeight = kind === 'month' ? 290 : 240;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < estimatedHeight + 12 && rect.top > estimatedHeight + 12;
    const top = openUpward
      ? Math.max(8, rect.top - estimatedHeight - 6)
      : Math.min(window.innerHeight - 120, rect.bottom + 6);

    setDropdownCoords({
      top,
      left: alignedLeft,
      minWidth: clampedWidth,
    });
  };

  useLayoutEffect(() => {
    computeDropdownPosition(openDropdown);
  }, [openDropdown]);

  useEffect(() => {
    if (!openDropdown) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (
        groupBtnRef.current?.contains(target) ||
        gradeBtnRef.current?.contains(target) ||
        monthBtnRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      setOpenDropdown(null);
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenDropdown(null);
    };
    const handleReposition = () => computeDropdownPosition(openDropdown);

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [openDropdown]);

  // Distinct groups available under selectedGrade
  const availableGroups = useMemo(() => {
    const groupSet = new Map<string, string>();
    for (const s of students) {
      if (selectedGrade !== 'Barchasi' && s.grade !== selectedGrade) continue;
      const normalized = normalizeGroupName(s.groupName) || 'Guruhsiz';
      const key = normalized.toLowerCase();
      if (!groupSet.has(key)) {
        groupSet.set(key, normalized);
      }
    }
    return Array.from(groupSet.values()).sort((a, b) =>
      a.localeCompare(b, 'uz', { numeric: true })
    );
  }, [students, selectedGrade]);

  // Reset selectedGroup if no longer valid for selectedGrade
  useEffect(() => {
    if (
      selectedGroup !== 'Barchasi' &&
      !availableGroups.some((g) => g.toLowerCase() === selectedGroup.toLowerCase())
    ) {
      setSelectedGroup('Barchasi');
    }
  }, [availableGroups, selectedGroup]);

  const filteredStudents = useMemo(() => {
    const targetGroup =
      selectedGroup !== 'Barchasi'
        ? normalizeGroupName(selectedGroup).toLowerCase()
        : null;

    return students
      .filter((s) => {
        if (selectedGrade !== 'Barchasi' && s.grade !== selectedGrade) return false;
        if (targetGroup && normalizeGroupName(s.groupName).toLowerCase() !== targetGroup) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const gradeDiff =
          STUDENT_GRADES.indexOf(a.grade) - STUDENT_GRADES.indexOf(b.grade);
        if (gradeDiff !== 0) return gradeDiff;
        const groupDiff = normalizeGroupName(a.groupName).localeCompare(
          normalizeGroupName(b.groupName),
          'uz',
          { numeric: true }
        );
        if (groupDiff !== 0) return groupDiff;
        return a.displayName.localeCompare(b.displayName, 'uz');
      });
  }, [students, selectedGrade, selectedGroup]);

  // Fast O(1) lookup: `${studentId}::${day}` -> AttendanceStatus
  const statusMap = useMemo(() => {
    const map = new Map<string, AttendanceStatus>();
    for (const rec of records) {
      if (rec.monthKey !== monthKey) continue;
      map.set(`${rec.studentId}::${rec.day}`, rec.status);
    }
    return map;
  }, [records, monthKey]);

  const summary = useMemo(
    () =>
      computeAttendanceSummary(
        filteredStudents,
        records,
        monthKey,
        monthDays.length
      ),
    [filteredStudents, records, monthKey, monthDays.length]
  );

  const isViewingCurrentMonth =
    selectedYear === now.getFullYear() && selectedMonth === now.getMonth() + 1;
  const todayDay = now.getDate();

  const handleToggleCell = async (studentId: string, day: number) => {
    const current = statusMap.get(`${studentId}::${day}`) ?? null;
    const nextStatus = cycleAttendanceStatus(current);
    try {
      await setStudentAttendanceMark({
        studentId,
        year: selectedYear,
        month: selectedMonth,
        day,
        status: nextStatus,
      });
    } catch (err) {
      onError?.(
        err instanceof Error ? err.message : 'Davomatni saqlashda xatolik yuz berdi.'
      );
    }
  };

  return (
    <section
      aria-label="Oylik davomat jadvali"
      className="fizlab-neo-card !p-4 sm:!p-5 space-y-4"
    >
      {/* Top Toolbar: Summary Left + Filter Buttons Right */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[var(--gd-line)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="fizlab-neo-heading text-base sm:text-lg text-white">
              {activeMonthMeta.label} {selectedYear} · Davomat jadvali
            </h2>
            <span className="font-mono-tabular text-xs font-semibold text-[#7DD3FC]">
              ({monthDays.length} kun)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-[var(--gd-muted)]">
            <span className="inline-flex items-center gap-1 text-[#4ADE80] font-semibold">
              <Check size={13} strokeWidth={2.75} aria-hidden="true" />
              <span>Kelgan ({summary.presentCount})</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-[#F87171] font-semibold">
              <X size={13} strokeWidth={2.75} aria-hidden="true" />
              <span>Kelmagan ({summary.absentCount})</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular text-slate-200">
              Davomat: {summary.ratePercent}%
            </span>
            <span aria-hidden="true">·</span>
            <span>Katakchani bosib belgilang</span>
          </div>
        </div>

        {/* Top-Right Filter Buttons: 1) Guruh bo'yicha, 2) Sinf bo'yicha, 3) Oylar filtri */}
        <div className="flex flex-wrap items-center justify-end gap-2">
          {/* Filter Button 1: Guruh bo'yicha */}
          <button
            ref={groupBtnRef}
            type="button"
            onClick={() =>
              setOpenDropdown(openDropdown === 'group' ? null : 'group')
            }
            aria-expanded={openDropdown === 'group'}
            aria-haspopup="listbox"
            className={`fizlab-grade-btn !min-h-[38px] !px-3.5 !py-1.5 !rounded-xl text-xs font-bold whitespace-nowrap shrink-0 ${
              selectedGroup !== 'Barchasi' || openDropdown === 'group' ? 'is-active' : ''
            }`}
          >
            <Layers size={14} aria-hidden="true" />
            <span>
              Guruh: {selectedGroup === 'Barchasi' ? 'Barchasi' : selectedGroup}
            </span>
            <ChevronDown size={13} aria-hidden="true" />
          </button>

          {/* Filter Button 2: Sinf bo'yicha */}
          <button
            ref={gradeBtnRef}
            type="button"
            onClick={() =>
              setOpenDropdown(openDropdown === 'grade' ? null : 'grade')
            }
            aria-expanded={openDropdown === 'grade'}
            aria-haspopup="listbox"
            className={`fizlab-grade-btn !min-h-[38px] !px-3.5 !py-1.5 !rounded-xl text-xs font-bold whitespace-nowrap shrink-0 ${
              selectedGrade !== 'Barchasi' || openDropdown === 'grade' ? 'is-active' : ''
            }`}
          >
            <GraduationCap size={14} aria-hidden="true" />
            <span>
              Sinf: {selectedGrade === 'Barchasi' ? 'Barchasi' : selectedGrade}
            </span>
            <ChevronDown size={13} aria-hidden="true" />
          </button>

          {/* Filter Button 3: Oylar bo'yicha (30/31/28/29 kunlik avtomatik moslashuv) */}
          <button
            ref={monthBtnRef}
            type="button"
            onClick={() =>
              setOpenDropdown(openDropdown === 'month' ? null : 'month')
            }
            aria-expanded={openDropdown === 'month'}
            aria-haspopup="dialog"
            className={`fizlab-grade-btn !min-h-[38px] !px-3.5 !py-1.5 !rounded-xl text-xs font-bold whitespace-nowrap shrink-0 ${
              openDropdown === 'month' ? 'is-active' : ''
            }`}
          >
            <Calendar size={14} aria-hidden="true" />
            <span>
              {activeMonthMeta.label} {selectedYear}
            </span>
            <ChevronDown size={13} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Portaled Dropdown Menus so they always render cleanly above the sticky table */}
      {openDropdown &&
        dropdownCoords &&
        createPortal(
          <div
            ref={popoverRef}
            style={{
              position: 'fixed',
              top: `${dropdownCoords.top}px`,
              left: `${dropdownCoords.left}px`,
              minWidth: `${dropdownCoords.minWidth}px`,
              maxWidth: 'calc(100vw - 16px)',
              zIndex: 9999,
            }}
            className="rounded-2xl border border-sky-200/35 bg-[#081942]/96 backdrop-blur-xl shadow-[0_24px_56px_-10px_rgba(2,8,28,0.85)]"
          >
            {openDropdown === 'group' && (
              <div
                role="listbox"
                aria-label="Guruh bo‘yicha filtrlash"
                className="p-1.5 space-y-0.5 max-h-64 overflow-y-auto"
              >
                <button
                  type="button"
                  role="option"
                  aria-selected={selectedGroup === 'Barchasi'}
                  onClick={() => {
                    setSelectedGroup('Barchasi');
                    setOpenDropdown(null);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between cursor-pointer transition-colors ${
                    selectedGroup === 'Barchasi'
                      ? 'bg-[#0284C7] text-white'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <span>Barcha guruhlar</span>
                  {selectedGroup === 'Barchasi' && <Check size={13} aria-hidden="true" />}
                </button>
                {availableGroups.length === 0 ? (
                  <div className="px-3 py-2 text-[11px] text-slate-300">
                    Guruhlar topilmadi
                  </div>
                ) : (
                  availableGroups.map((grp) => {
                    const isSelected =
                      selectedGroup.toLowerCase() === grp.toLowerCase();
                    return (
                      <button
                        key={grp}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          setSelectedGroup(grp);
                          setOpenDropdown(null);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#0284C7] text-white'
                            : 'text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        <span>{grp}</span>
                        {isSelected && <Check size={13} aria-hidden="true" />}
                      </button>
                    );
                  })
                )}
              </div>
            )}

            {openDropdown === 'grade' && (
              <div
                role="listbox"
                aria-label="Sinf bo‘yicha filtrlash"
                className="p-1.5 space-y-0.5 max-h-72 overflow-y-auto"
              >
                <button
                  type="button"
                  role="option"
                  aria-selected={selectedGrade === 'Barchasi'}
                  onClick={() => {
                    setSelectedGrade('Barchasi');
                    setOpenDropdown(null);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between cursor-pointer transition-colors ${
                    selectedGrade === 'Barchasi'
                      ? 'bg-[#0284C7] text-white'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <span>Barcha sinflar</span>
                  <span className="font-mono-tabular text-[11px] opacity-85">
                    ({students.length})
                  </span>
                </button>
                {STUDENT_GRADES.map((grade) => {
                  const count = students.filter((s) => s.grade === grade).length;
                  const isSelected = selectedGrade === grade;
                  return (
                    <button
                      key={grade}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        setSelectedGrade(grade);
                        setOpenDropdown(null);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#0284C7] text-white'
                          : 'text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      <span>{grade}</span>
                      <span className="font-mono-tabular text-[11px] opacity-85">
                        ({count})
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {openDropdown === 'month' && (
              <div
                role="dialog"
                aria-label="Oy va yilni tanlash"
                className="p-3 space-y-2.5 w-72"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/15">
                  <button
                    type="button"
                    onClick={() => setSelectedYear((y) => Math.max(2020, y - 1))}
                    aria-label="Oldingi yil"
                    className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"
                  >
                    <ChevronLeft size={15} />
                  </button>
                  <span className="font-mono-tabular text-sm font-bold text-white">
                    {selectedYear}-yil
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedYear((y) => Math.min(2099, y + 1))}
                    aria-label="Keyingi yil"
                    className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {UZBEK_MONTHS.map((m) => {
                    const isSelected = m.month === selectedMonth;
                    const daysCount = getDaysInMonth(selectedYear, m.month);
                    return (
                      <button
                        key={m.month}
                        type="button"
                        onClick={() => {
                          setSelectedMonth(m.month);
                          setOpenDropdown(null);
                        }}
                        className={`px-2 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#0284C7] text-white shadow-sm'
                            : 'bg-white/8 text-slate-200 hover:bg-white/15'
                        }`}
                      >
                        <div className="text-xs font-bold leading-tight">{m.label}</div>
                        <div className="font-mono-tabular text-[10px] opacity-80">
                          {daysCount} kun
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>,
          document.body
        )}

      {/* Matrix Table: Left = Students, Top = Month Dates */}
      {filteredStudents.length === 0 ? (
        <div className="fizlab-neo-well !p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-white">
            Tanlangan filtr bo‘yicha o‘quvchilar topilmadi
          </p>
          <p className="text-xs text-[var(--gd-muted)] max-w-md mx-auto">
            Davomat belgilash uchun avval sinf yoki guruhga o‘quvchi qo‘shing yoxud boshqa filtrni tanlang.
          </p>
          {onOpenAddStudent && (
            <div>
              <button
                type="button"
                onClick={onOpenAddStudent}
                className="gd-primary-pill !min-h-[38px] !px-4 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <UserPlus size={14} aria-hidden="true" />
                <span>O‘quvchi qo‘shish</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="fizlab-att-table-wrap overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr>
                <th
                  scope="col"
                  className="sticky left-0 z-20 min-w-[205px] sm:min-w-[238px] bg-[#0A1D4B]/95 backdrop-blur-md border-b border-r border-sky-200/20 px-4 py-3 text-xs font-bold text-white"
                >
                  O‘quvchilar ro‘yxati ({filteredStudents.length})
                </th>

                {monthDays.map((d) => {
                  const isToday = isViewingCurrentMonth && d.day === todayDay;
                  return (
                    <th
                      key={d.day}
                      scope="col"
                      className={`min-w-[44px] w-[44px] border-b border-sky-200/15 px-1 py-2.5 text-center select-none ${
                        isToday
                          ? 'bg-sky-400/20 text-[#BAE6FD]'
                          : d.isWeekend
                            ? 'bg-white/[0.03] text-slate-400'
                            : 'text-slate-200'
                      }`}
                    >
                      <div className="font-mono-tabular text-xs font-bold leading-none">
                        {d.day}
                      </div>
                      <div className="text-[9.5px] font-medium opacity-75 mt-1 leading-none">
                        {d.weekdayShort}
                      </div>
                    </th>
                  );
                })}

                <th
                  scope="col"
                  className="min-w-[74px] border-b border-l border-sky-200/20 px-3 py-2.5 text-center text-[11px] font-bold text-slate-200 whitespace-nowrap"
                >
                  Jami
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.map((student) => {
                const stuStats = summary.byStudent.get(student.uid) ?? {
                  present: 0,
                  absent: 0,
                };
                return (
                  <tr
                    key={student.uid}
                    className="group hover:bg-sky-300/[0.05] transition-colors"
                  >
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-[#091B45]/95 group-hover:bg-[#0D255C] backdrop-blur-md border-b border-r border-sky-200/15 px-4 py-2.5 font-normal transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectStudent?.(student.uid)}
                        className="w-full text-left bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-none"
                      >
                        <div className="text-xs sm:text-[13px] font-bold text-white group-hover:text-[#7DD3FC] truncate max-w-[180px] sm:max-w-[210px] transition-colors">
                          {student.displayName}
                        </div>
                        <div className="text-[10.5px] text-[var(--gd-muted)] truncate">
                          {student.grade} · {normalizeGroupName(student.groupName) || student.groupName}
                        </div>
                      </button>
                    </th>

                    {monthDays.map((d) => {
                      const status = statusMap.get(`${student.uid}::${d.day}`) ?? null;
                      const isToday = isViewingCurrentMonth && d.day === todayDay;
                      const stateLabel =
                        status === 'present'
                          ? 'Kelgan'
                          : status === 'absent'
                            ? 'Kelmagan'
                            : 'Belgilanmagan';

                      return (
                        <td
                          key={d.day}
                          className={`border-b border-sky-200/10 p-1.5 text-center ${
                            isToday
                              ? 'bg-sky-400/[0.11]'
                              : d.isWeekend
                                ? 'bg-white/[0.02]'
                                : ''
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => void handleToggleCell(student.uid, d.day)}
                            title={`${student.displayName} · ${d.day}-${activeMonthMeta.shortLabel}: ${stateLabel}`}
                            aria-label={`${student.displayName}, ${d.day} ${activeMonthMeta.label}: ${stateLabel}`}
                            className={`fizlab-att-cell ${
                              status === 'present'
                                ? 'is-present'
                                : status === 'absent'
                                  ? 'is-absent'
                                  : 'is-unmarked'
                            }`}
                          >
                            {status === 'present' ? (
                              <Check size={15} strokeWidth={2.9} aria-hidden="true" />
                            ) : status === 'absent' ? (
                              <X size={15} strokeWidth={2.9} aria-hidden="true" />
                            ) : (
                              <span
                                className="w-1.5 h-1.5 rounded-full bg-current"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        </td>
                      );
                    })}

                    <td className="border-b border-l border-sky-200/15 px-3 py-2.5 text-center font-mono-tabular text-xs whitespace-nowrap">
                      <span className="text-[#4ADE80] font-bold">{stuStats.present}</span>
                      <span className="text-[var(--gd-muted)] mx-1">/</span>
                      <span className="text-[#FB7185] font-bold">{stuStats.absent}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
