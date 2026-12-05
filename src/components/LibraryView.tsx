import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Download,
  Library,
  Search,
  X,
} from 'lucide-react';
import {
  getLibraryBookByGrade,
  LIBRARY_BOOKS,
  LIBRARY_GRADES,
  type LibraryGrade,
  type LibraryTextbook,
} from '../data/libraryBooksData';
import {
  filterLibraryBooks,
  groupLibraryBooksByClass,
  type LibraryClassFilter,
} from '../utils/libraryReader';
import {
  recordStudentActivityEvent,
  updateStudentLiveNavigation,
} from '../boshqaruv paneli/teacherService';
import PdfBookReader from './PdfBookReader';

const LAST_PAGE_STORAGE_KEY = 'fizlab_library_last_pages_v1';

interface LibraryViewProps {
  selectedGrade?: LibraryGrade | null;
  onSelectGrade?: (grade: LibraryGrade | null) => void;
  onBackToSections?: () => void;
}

function readSavedPagesMap(): Record<string, number> {
  try {
    const raw = localStorage.getItem(LAST_PAGE_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

function TextbookCoverThumbnail({ book }: { book: LibraryTextbook }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (book.coverImageUrl && !imgFailed) {
    return (
      <div className="w-[74px] sm:w-[86px] aspect-[3/4] rounded-xl overflow-hidden shrink-0 border border-[var(--gd-line)] bg-[var(--gd-inner)] shadow-sm">
        <img
          src={book.coverImageUrl}
          alt={book.coverAlt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`w-[74px] sm:w-[86px] aspect-[3/4] rounded-xl overflow-hidden shrink-0 border border-white/25 p-2.5 flex flex-col justify-between text-white shadow-sm ${
        book.pdfUrl ? '' : 'opacity-75 saturate-75'
      }`}
      style={{ background: book.accentGradient }}
      aria-hidden="true"
    >
      <div className="flex items-center justify-between text-[10px] font-semibold tracking-wide opacity-90">
        <span>FIZIKA</span>
        <span className="font-mono-tabular">{book.grade}</span>
      </div>
      <div className="space-y-0.5">
        <div className="font-display text-xl font-bold leading-none font-mono-tabular">
          {book.grade}
        </div>
        <div className="text-[10px] opacity-90 leading-tight">sinf</div>
      </div>
    </div>
  );
}

export default function LibraryView({
  selectedGrade: controlledGrade,
  onSelectGrade,
  onBackToSections,
}: LibraryViewProps) {
  const [internalGrade, setInternalGrade] = useState<LibraryGrade | null>(null);
  const [activeClassFilter, setActiveClassFilter] =
    useState<LibraryClassFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedChaptersGrade, setExpandedChaptersGrade] =
    useState<LibraryGrade | null>(null);
  const [readerInitialPage, setReaderInitialPage] = useState<
    number | undefined
  >(undefined);

  const loggedBooksRef = useRef<Set<number>>(new Set());

  const activeGrade =
    controlledGrade !== undefined ? controlledGrade : internalGrade;

  const setActiveGrade = (grade: LibraryGrade | null, page?: number) => {
    setReaderInitialPage(page);
    if (grade !== null) {
      const book = getLibraryBookByGrade(grade);
      const label = book
        ? `Kutubxona: ${grade}-sinf · ${book.title}`
        : `Kutubxona: ${grade}-sinf darsligi`;
      void updateStudentLiveNavigation('boshqa', 'nazariya', label).catch(() => {});
      if (!loggedBooksRef.current.has(grade)) {
        loggedBooksRef.current.add(grade);
        void recordStudentActivityEvent({
          branchId: 'boshqa',
          moduleType: 'nazariya',
          actionTitle: label,
          kind: 'theory',
        }).catch(() => {});
      }
    }
    if (onSelectGrade) {
      onSelectGrade(grade);
    } else {
      setInternalGrade(grade);
    }
  };

  const selectedBook = getLibraryBookByGrade(activeGrade);

  const filteredBooks = useMemo(
    () => filterLibraryBooks(LIBRARY_BOOKS, activeClassFilter, searchQuery),
    [activeClassFilter, searchQuery]
  );
  const classGroups = useMemo(
    () => groupLibraryBooksByClass(filteredBooks),
    [filteredBooks]
  );

  // 1. Active Textbook PDF Reader (Grades 7, 10, 11)
  if (selectedBook && selectedBook.pdfUrl) {
    return (
      <PdfBookReader
        key={`${selectedBook.grade}-${readerInitialPage ?? 'resume'}`}
        book={selectedBook}
        initialPage={readerInitialPage}
        onBack={() => setActiveGrade(null)}
      />
    );
  }

  // 2. "Tez orada" Informative State for Grades without PDF (Grades 8, 9)
  if (selectedBook && !selectedBook.pdfUrl) {
    const readyBooks = LIBRARY_BOOKS.filter((b) => Boolean(b.pdfUrl));
    return (
      <div className="fizlab-quiz-scope w-full max-w-[880px] mx-auto my-auto py-2 space-y-4">
        <div className="fizlab-neo-card">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <span className="fizlab-neo-icon font-display font-bold text-sm">
                {selectedBook.grade}
              </span>
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/35 px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309] dark:text-[#FBBF24]">
                  <Clock size={11} aria-hidden="true" />
                  <span>Tez orada</span>
                </span>
                <h2 className="fizlab-neo-heading mt-0.5">
                  {selectedBook.grade}-sinf · Kutubxona
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveGrade(null)}
              className="fizlab-neo-btn !w-auto !m-0 !px-4 !py-2 text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Orqaga</span>
            </button>
          </div>

          <div
            className="fizlab-neo-well min-h-[280px] flex flex-col items-center justify-center text-center p-6 space-y-3"
            aria-label={`${selectedBook.grade}-sinf darslik holati`}
          >
            <BookOpen
              size={30}
              className="text-[#2563EB] dark:text-[#60A5FA]"
              aria-hidden="true"
            />
            <h3 className="font-display text-base font-bold text-[var(--gd-ink)]">
              {selectedBook.grade}-sinf elektron darsligi tez orada qo‘shiladi
            </h3>
            <p className="max-w-md text-xs sm:text-sm text-[var(--gd-muted)] leading-relaxed">
              Hozircha 7-sinf, 10-sinf va 11-sinf darsliklari kutubxonaga
              joylashtirilgan. {selectedBook.grade}-sinf PDF fayli tayyorlanishi bilan
              shu yerda o‘qish va yuklab olish mumkin bo‘ladi.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              {readyBooks.map((ready) => (
                <button
                  key={ready.grade}
                  type="button"
                  onClick={() => setActiveGrade(ready.grade)}
                  className="fizlab-lib-btn"
                >
                  <span>{ready.grade}-sinf darsligini ochish</span>
                  <ChevronRight size={13} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. Categorized Library View Organized by Classes
  const savedPages = readSavedPagesMap();
  const readyCount = LIBRARY_BOOKS.filter((b) => Boolean(b.pdfUrl)).length;

  return (
    <div className="fizlab-quiz-scope w-full max-w-[940px] mx-auto my-auto py-2 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-3 min-w-0">
          <span className="fizlab-neo-icon is-dark-badge shrink-0">
            <Library size={16} strokeWidth={2} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="fizlab-neo-heading !text-white drop-shadow-[0_2px_8px_rgba(4,12,34,0.68)]">
              Kutubxona · Elektron darsliklar
            </h2>
            <p className="text-xs text-slate-100 font-mono-tabular drop-shadow-[0_1px_6px_rgba(4,12,34,0.65)]">
              {LIBRARY_GRADES.length} ta sinf toifasi · {readyCount} ta tayyor
              PDF darslik
            </p>
          </div>
        </div>

        {onBackToSections && (
          <button
            type="button"
            onClick={onBackToSections}
            className="fizlab-neo-btn !w-auto !m-0 !px-4 !py-2 text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Orqaga</span>
          </button>
        )}
      </div>

      {/* Class Category Tabs + Search Bar */}
      <div className="fizlab-neo-card space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Sinflar bo‘yicha toifalash"
            className="fizlab-lib-tab-bar"
          >
            <button
              type="button"
              aria-pressed={activeClassFilter === 'all'}
              onClick={() => setActiveClassFilter('all')}
              className="fizlab-lib-tab"
            >
              Barcha sinflar
            </button>

            {LIBRARY_GRADES.map((grade) => {
              const selected = activeClassFilter === grade;
              return (
                <button
                  key={grade}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveClassFilter(grade)}
                  className="fizlab-lib-tab font-mono-tabular"
                >
                  {grade}-sinf
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-64 shrink-0">
            <label htmlFor="library-search-input" className="sr-only">
              Darslik yoki bob nomi bo‘yicha qidirish
            </label>
            <Search
              size={14}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--gd-muted)]"
            />
            <input
              id="library-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Darslik yoki bob qidirish..."
              className="fizlab-lib-search"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Qidiruvni tozalash"
                onClick={() => setSearchQuery('')}
                className="fizlab-lib-clear-btn"
              >
                <X size={13} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Categorized Sections Organized by Class */}
      {classGroups.length === 0 ? (
        <div className="fizlab-neo-card !p-8 text-center space-y-2.5">
          <BookOpen
            size={28}
            className="mx-auto text-[#2563EB] dark:text-[#60A5FA]"
            aria-hidden="true"
          />
          <h3 className="font-display text-base font-bold text-[var(--gd-ink)]">
            Mos darslik yoki bob topilmadi
          </h3>
          <p className="text-xs text-[var(--gd-muted)]">
            Qidiruv so‘zini o‘zgartiring yoki barcha sinflarni tanlang.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveClassFilter('all');
              setSearchQuery('');
            }}
            className="fizlab-lib-btn mx-auto"
          >
            Filtrlarni tiklash
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {classGroups.map((group) => (
            <section
              key={group.grade}
              aria-labelledby={`library-class-heading-${group.grade}`}
              className="fizlab-neo-card space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--gd-line)]">
                <div className="flex items-center gap-3">
                  <span className="fizlab-neo-icon font-display font-bold text-sm">
                    {group.grade}
                  </span>
                  <h3
                    id={`library-class-heading-${group.grade}`}
                    className="fizlab-neo-heading"
                  >
                    {group.label} fizika darsliklari
                  </h3>
                </div>

                <div className="text-xs font-mono-tabular text-[var(--gd-muted)]">
                  {group.availableCount > 0
                    ? `${group.availableCount} ta darslik · ${group.totalChapters} ta bob`
                    : 'Tez orada qo‘shiladi'}
                </div>
              </div>

              <div className="space-y-3">
                {group.books.map((book) => {
                  const isAvailable = Boolean(book.pdfUrl);
                  const lastPage = savedPages[String(book.grade)];
                  const chaptersExpanded =
                    expandedChaptersGrade === book.grade;

                  return (
                    <article
                      key={book.grade}
                      className="fizlab-neo-well !p-3.5 sm:!p-4 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-stretch gap-3.5">
                        <TextbookCoverThumbnail book={book} />

                        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-display text-sm sm:text-base font-bold text-[var(--gd-ink)] leading-snug">
                                {book.title}
                              </h4>
                              {!isAvailable && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/35 px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309] dark:text-[#FBBF24]">
                                  <Clock size={11} aria-hidden="true" />
                                  <span>Tez orada</span>
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[var(--gd-muted)] leading-relaxed">
                              {book.subtitle}
                            </p>
                            <div className="text-xs text-[var(--gd-muted)] opacity-90">
                              {isAvailable
                                ? `${book.authors}${
                                    book.year ? ` · ${book.year}` : ''
                                  }`
                                : 'Elektron darslik tayyorlanmoqda'}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                            <div className="text-xs font-mono-tabular text-[var(--gd-muted)]">
                              {isAvailable
                                ? `${book.pageCount} sahifa · ${book.fileSizeLabel} · ${book.language}`
                                : 'Tez orada yuklanadi'}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              {isAvailable ? (
                                <>
                                  {book.chapters.length > 0 && (
                                    <button
                                      type="button"
                                      aria-expanded={chaptersExpanded}
                                      onClick={() =>
                                        setExpandedChaptersGrade((prev) =>
                                          prev === book.grade
                                            ? null
                                            : book.grade
                                        )
                                      }
                                      className="fizlab-lib-btn"
                                    >
                                      <span>
                                        Boblar ({book.chapters.length})
                                      </span>
                                      {chaptersExpanded ? (
                                        <ChevronUp
                                          size={14}
                                          aria-hidden="true"
                                        />
                                      ) : (
                                        <ChevronDown
                                          size={14}
                                          aria-hidden="true"
                                        />
                                      )}
                                    </button>
                                  )}

                                  {book.pdfUrl && (
                                    <a
                                      href={book.pdfUrl}
                                      download={
                                        book.downloadFileName ?? undefined
                                      }
                                      className="fizlab-lib-btn"
                                    >
                                      <Download size={14} aria-hidden="true" />
                                      <span>Yuklab olish</span>
                                    </a>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => setActiveGrade(book.grade)}
                                    className="fizlab-neo-btn !w-auto !m-0 !px-3.5 !py-2 text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                                  >
                                    <span>
                                      {lastPage && lastPage > 1
                                        ? `Davom ettirish (${lastPage}-sahifa)`
                                        : 'Darslikni ochish'}
                                    </span>
                                    <ChevronRight
                                      size={14}
                                      aria-hidden="true"
                                    />
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  aria-label={`${book.grade}-sinf darsligi tez orada — tafsilotlar`}
                                  onClick={() => setActiveGrade(book.grade)}
                                  className="fizlab-lib-btn"
                                >
                                  <span>Tez orada · Tafsilotlar</span>
                                  <ChevronRight size={14} aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {isAvailable &&
                        chaptersExpanded &&
                        book.chapters.length > 0 && (
                          <div className="pt-2.5 border-t border-[var(--gd-line)]">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              {book.chapters.map((chapter) => (
                                <button
                                  key={chapter.id}
                                  type="button"
                                  onClick={() =>
                                    setActiveGrade(book.grade, chapter.pdfPage)
                                  }
                                  className="fizlab-neo-topic-row !py-2 !px-3"
                                >
                                  <span className="truncate text-xs">
                                    {chapter.title}
                                  </span>
                                  <span className="text-[11px] font-mono-tabular text-[#2563EB] dark:text-[#60A5FA] shrink-0">
                                    {chapter.pdfPage}-sahifa
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
