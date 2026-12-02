import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  ArrowLeft,
  ArrowUp,
  Atom,
  BookOpenCheck,
  Check,
  Copy,
  FileText,
  FlaskConical,
  Gauge,
  Mic,
  MicOff,
  Paperclip,
  RotateCcw,
  Sparkles,
  Square,
  Thermometer,
  X,
  Zap,
} from 'lucide-react';
import { FizLabTheme } from '../types/fizlab';
import ThemeToggle from './ThemeToggle';

interface AiSectionViewProps {
  onBack: () => void;
  theme?: FizLabTheme;
  onToggleTheme?: () => void;
  onGoHome?: () => void;
}

type ThinkingMode = 'quick' | 'deep';

interface AttachmentState {
  name: string;
  mimeType: string;
  data: string;
  previewUrl?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  attachmentName?: string;
  previewUrl?: string;
  isStreaming?: boolean;
  mode?: ThinkingMode;
}

interface PromptPreset {
  id: string;
  category: string;
  title: string;
  prompt: string;
  icon: typeof Atom;
}

interface BrowserSpeechRecognitionAlternative {
  transcript: string;
}

interface BrowserSpeechRecognitionResult {
  0: BrowserSpeechRecognitionAlternative;
}

interface BrowserSpeechRecognitionEvent {
  results: ArrayLike<BrowserSpeechRecognitionResult>;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type BrowserSpeechRecognitionCtor = new () => BrowserSpeechRecognition;

declare global {
  interface Window {
    SpeechRecognition?: BrowserSpeechRecognitionCtor;
    webkitSpeechRecognition?: BrowserSpeechRecognitionCtor;
  }
}

const PROMPT_PRESETS: PromptPreset[] = [
  {
    id: 'oil-film',
    category: '9-sinf Amaliyot',
    title: 'Suv yuzasidagi moy plyonkasi',
    prompt:
      'Suv yuzasiga hajmi 0,004 mm³ bo‘lgan moy tomchisi tomizilib, diametri 20 sm li doira hosil qildi. Molekula diametrini SI birliklarida hisoblab bering.',
    icon: FlaskConical,
  },
  {
    id: 'ideal-gas',
    category: 'MKN · Ideal gaz',
    title: 'Klapeyron–Mendeleyev masalasi',
    prompt:
      'Hajmi 40 L bo‘lgan ballonda 27 °C haroratda 2 mol kislorod gazi bor. Gaz bosimini toping va har bir bosqichni tushuntiring.',
    icon: Gauge,
  },
  {
    id: 'mkn-basic',
    category: 'Nazariya & Formulalar',
    title: 'MKN asosiy tenglamasi',
    prompt:
      'Molekulyar-kinetik nazariyaning asosiy tenglamasi p = (1/3)·m₀·n·v² va p = n·k·T orasidagi bog‘lanishni sodda misollar bilan tushuntirib bering.',
    icon: Atom,
  },
  {
    id: 'thermo-fik',
    category: 'Termodinamika',
    title: 'Issiqlik dvigateli FIKi',
    prompt:
      'Isitkich harorati 527 °C, sovitkich harorati 27 °C bo‘lgan ideal issiqlik mashinasining maksimal foydali ish koeffitsientini toping.',
    icon: Thermometer,
  },
];

const MAX_FILE_BYTES = 3.5 * 1024 * 1024;

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      if (!base64) {
        reject(new Error('Faylni o‘qib bo‘lmadi.'));
        return;
      }
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Fayl yuklashda xatolik yuz berdi.'));
    reader.readAsDataURL(file);
  });
}

function renderInlineFormatted(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong
          key={idx}
          className="font-semibold text-[var(--gd-ink)]"
        >
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="font-mono-tabular rounded-md border border-[#2563EB]/25 bg-[#2563EB]/10 px-1.5 py-0.5 text-[0.9em] text-[#2563EB] dark:border-[#60A5FA]/30 dark:bg-[#60A5FA]/14 dark:text-[#60A5FA]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{token}</span>;
  });
}

function FormattedPhysicsText({ text }: { text: string }) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let listItems: { ordered: boolean; content: string }[] = [];

  const flushList = (keyBase: string) => {
    if (listItems.length === 0) return;
    const isOrdered = listItems[0].ordered;
    const ListTag = isOrdered ? 'ol' : 'ul';
    blocks.push(
      <ListTag
        key={keyBase}
        className={`my-2 space-y-1.5 pl-5 ${
          isOrdered ? 'list-decimal' : 'list-disc'
        } text-[var(--gd-ink)]/90`}
      >
        {listItems.map((item, idx) => (
          <li key={idx} className="leading-relaxed">
            {renderInlineFormatted(item.content)}
          </li>
        ))}
      </ListTag>
    );
    listItems = [];
  };

  lines.forEach((rawLine, index) => {
    const trimmed = rawLine.trim();

    if (!trimmed) {
      flushList(`list-${index}`);
      return;
    }

    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      flushList(`list-${index}`);
      blocks.push(
        <h4
          key={`h-${index}`}
          className="font-display mt-3 mb-1.5 text-[15px] font-semibold tracking-tight text-[#2563EB] dark:text-[#60A5FA] first:mt-0"
        >
          {renderInlineFormatted(headingMatch[2])}
        </h4>
      );
      return;
    }

    const bulletMatch = trimmed.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      if (listItems.length > 0 && listItems[0].ordered) {
        flushList(`list-${index}`);
      }
      listItems.push({ ordered: false, content: bulletMatch[1] });
      return;
    }

    const orderedMatch = trimmed.match(/^\d+[.)]\s+(.+)$/);
    if (orderedMatch) {
      if (listItems.length > 0 && !listItems[0].ordered) {
        flushList(`list-${index}`);
      }
      listItems.push({ ordered: true, content: orderedMatch[1] });
      return;
    }

    flushList(`list-${index}`);
    blocks.push(
      <p
        key={`p-${index}`}
        className="my-1.5 leading-relaxed text-[var(--gd-ink)]/90 first:mt-0 last:mb-0"
      >
        {renderInlineFormatted(trimmed)}
      </p>
    );
  });

  flushList('list-end');

  return <div className="space-y-1 text-[14px] sm:text-[14.5px]">{blocks}</div>;
}

export default function AiSectionView({
  onBack,
  theme = 'light',
  onToggleTheme,
  onGoHome,
}: AiSectionViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [thinkingMode, setThinkingMode] = useState<ThinkingMode>('quick');
  const [attachment, setAttachment] = useState<AttachmentState | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  const speechSupported = useMemo(
    () =>
      typeof window !== 'undefined' &&
      Boolean(window.SpeechRecognition || window.webkitSpeechRecognition),
    []
  );

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isStreaming]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      recognitionRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 150)}px`;
  }, [inputValue]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    } catch {
      setErrorMessage('Matnni nusxalashda brauzer ruxsati cheklandi.');
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > MAX_FILE_BYTES) {
      setErrorMessage(
        'Fayl hajmi 3,5 MB dan oshmasligi kerak. Kichikroq fayl tanlang.'
      );
      return;
    }

    try {
      const data = await readFileAsBase64(file);
      const mimeType = file.type || 'application/octet-stream';
      const previewUrl = mimeType.startsWith('image/')
        ? `data:${mimeType};base64,${data}`
        : undefined;
      setAttachment({ name: file.name, mimeType, data, previewUrl });
      setErrorMessage(null);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Faylni yuklab bo‘lmadi.'
      );
    }
  };

  const handleToggleVoice = () => {
    if (!speechSupported) {
      setErrorMessage(
        'Ovozli kiritish ushbu brauzerda qo‘llab-quvvatlanmaydi.'
      );
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechCtor =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechCtor) return;

    try {
      const recognition = new SpeechCtor();
      recognition.lang = 'uz-UZ';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim() ?? '';
        if (transcript) {
          setInputValue((prev) =>
            prev.trim() ? `${prev.trim()} ${transcript}` : transcript
          );
        }
      };
      recognition.onerror = () => {
        setIsListening(false);
      };
      recognition.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = recognition;
      setErrorMessage(null);
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setErrorMessage('Mikrofonni ishga tushirib bo‘lmadi.');
    }
  };

  const handleStopStreaming = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsStreaming(false);
    setMessages((prev) =>
      prev.map((msg) =>
        msg.isStreaming ? { ...msg, isStreaming: false } : msg
      )
    );
  };

  const handleClearChat = () => {
    handleStopStreaming();
    setMessages([]);
    setErrorMessage(null);
  };

  const sendPrompt = async (overridePrompt?: string) => {
    if (isStreaming) return;

    const rawText = (overridePrompt ?? inputValue).trim();
    const activeAttachment = overridePrompt ? null : attachment;
    if (!rawText && !activeAttachment) return;

    setErrorMessage(null);
    if (!overridePrompt) {
      setInputValue('');
      setAttachment(null);
    }

    const userMsgId = `u-${Date.now()}`;
    const modelMsgId = `m-${Date.now() + 1}`;
    const displayText =
      rawText || `${activeAttachment?.name ?? 'Fayl'} bo‘yicha tahlil`;

    const historyPayload = messages
      .filter((m) => !m.isStreaming && m.text.trim().length > 0)
      .slice(-10)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [
      ...prev,
      {
        id: userMsgId,
        role: 'user',
        text: displayText,
        attachmentName: activeAttachment?.name,
        previewUrl: activeAttachment?.previewUrl,
        mode: thinkingMode,
      },
      {
        id: modelMsgId,
        role: 'model',
        text: '',
        isStreaming: true,
        mode: thinkingMode,
      },
    ]);

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsStreaming(true);

    try {
      const response = await fetch('/api/ai/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          prompt: rawText,
          mode: thinkingMode,
          history: historyPayload,
          attachment: activeAttachment
            ? {
                name: activeAttachment.name,
                mimeType: activeAttachment.mimeType,
                data: activeAttachment.data,
              }
            : undefined,
        }),
      });

      const contentType = response.headers.get('content-type') ?? '';
      if (!response.ok || !contentType.includes('text/event-stream')) {
        const errorJson = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(
          errorJson?.error ||
            `Server xatoligi (${response.status}). Qayta urinib ko‘ring.`
        );
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Oqimli javobni o‘qib bo‘lmadi.');
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let streamError: string | null = null;
      let accumulated = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const evt of events) {
          const dataLines = evt
            .split('\n')
            .filter((line) => line.startsWith('data:'))
            .map((line) => line.slice(5).trim());
          if (dataLines.length === 0) continue;

          const payload = JSON.parse(dataLines.join('')) as {
            chunk?: string;
            error?: string;
            done?: boolean;
          };

          if (payload.error) {
            streamError = payload.error;
            break;
          }

          if (payload.chunk) {
            accumulated += payload.chunk;
            const snapshot = accumulated;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === modelMsgId ? { ...m, text: snapshot } : m
              )
            );
          }
        }

        if (streamError) break;
      }

      if (streamError) {
        throw new Error(streamError);
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === modelMsgId ? { ...m, isStreaming: false } : m
        )
      );
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      const message =
        err instanceof Error
          ? err.message
          : 'AI bilan bog‘lanishda kutilmagan xatolik yuz berdi.';
      setErrorMessage(message);
      setMessages((prev) =>
        prev.filter((m) => !(m.id === modelMsgId && m.text.trim().length === 0))
      );
      setMessages((prev) =>
        prev.map((m) =>
          m.id === modelMsgId ? { ...m, isStreaming: false } : m
        )
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setIsStreaming(false);
    }
  };

  const handleTextareaKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendPrompt();
    }
  };

  const hasConversation = messages.length > 0;

  return (
    <div
      data-theme={theme}
      className="gd-app relative flex h-full w-full flex-col overflow-hidden text-[var(--gd-ink)] transition-colors duration-300"
    >
      {/* Top Navigation Bar */}
      <header className="relative z-20 mx-auto w-full max-w-7xl px-3 pt-3 sm:px-5 sm:pt-4">
        <div className="glass-panel flex items-center justify-between gap-2 rounded-full px-3.5 py-2 sm:px-5 sm:py-2.5">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onGoHome ?? onBack}
              className="group flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-2 py-1 transition hover:bg-[var(--gd-raised)]"
              title="Bosh sahifaga qaytish"
              aria-label="Basic_Fizika bosh sahifaga qaytish"
            >
              <span className="flex items-center justify-center h-8 w-[120px] sm:w-[132px] rounded-full bg-white/95 border border-white/75 shadow-sm overflow-hidden px-1">
                <img
                  src="/basic-fizika.webp"
                  alt="Basic_Fizika"
                  className="w-full h-full object-cover object-center select-none"
                />
              </span>
            </button>

            <div className="h-5 w-px bg-[var(--gd-line)]" />

            <div className="flex min-w-0 items-center gap-2">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.42)]">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="font-display text-sm font-semibold sm:hidden">
                AI
              </span>
              <div className="hidden min-w-0 sm:block">
                <div className="flex items-center gap-2">
                  <h1 className="font-display truncate text-base font-semibold">
                    Basic_Fizika AI
                  </h1>
                  <span className="text-[11px] font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                    · Gemini
                  </span>
                </div>
                <p className="truncate text-[11px] text-[var(--gd-muted)]">
                  Molekulyar fizika va masala yechish ustozi
                </p>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {hasConversation && (
              <button
                type="button"
                onClick={handleClearChat}
                className="gd-secondary-pill !min-h-[36px] !px-3.5 !py-1.5 !text-xs"
                title="Yangi suhbat boshlash"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Yangi suhbat</span>
              </button>
            )}

            {onToggleTheme && (
              <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />
            )}

            <button
              type="button"
              onClick={onBack}
              className="gd-secondary-pill !min-h-[36px] !px-3.5 !py-1.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Orqaga</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-7xl flex-1 gap-4 px-3 py-3 sm:px-5 sm:py-4">
        {/* Desktop Left Rail: Mode + Curated Prompts */}
        <aside className="hidden w-72 shrink-0 flex-col gap-3 lg:flex">
          <div className="glass-panel rounded-3xl p-3.5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--gd-muted)]">
                Fikrlash rejimi
              </span>
              <BookOpenCheck className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
            </div>

            <div className="grid grid-cols-2 gap-1.5 rounded-full border border-[var(--gd-rim)] bg-[var(--gd-inner)] p-1 shadow-[inset_0_1px_1px_var(--gd-edge-light),inset_0_-2px_5px_var(--gd-edge-shade)]">
              <button
                type="button"
                onClick={() => setThinkingMode('quick')}
                className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition-all duration-200 ${
                  thinkingMode === 'quick'
                    ? 'border border-[#E0F2FE]/70 bg-gradient-to-br from-[#59DBFF]/70 via-[#0094FF]/80 to-[#0052CC]/88 text-white shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.88),inset_0_-2px_6px_rgba(0,212,255,0.42),0_6px_14px_-4px_rgba(0,132,255,0.52)]'
                    : 'text-[var(--gd-muted)] hover:bg-white/10 hover:text-[var(--gd-ink)]'
                }`}
              >
                <Zap className="h-3.5 w-3.5" />
                <span>Tezkor</span>
              </button>
              <button
                type="button"
                onClick={() => setThinkingMode('deep')}
                className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition-all duration-200 ${
                  thinkingMode === 'deep'
                    ? 'border border-[#E0F2FE]/70 bg-gradient-to-br from-[#59DBFF]/70 via-[#0094FF]/80 to-[#0052CC]/88 text-white shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.88),inset_0_-2px_6px_rgba(0,212,255,0.42),0_6px_14px_-4px_rgba(0,132,255,0.52)]'
                    : 'text-[var(--gd-muted)] hover:bg-white/10 hover:text-[var(--gd-ink)]'
                }`}
              >
                <Atom className="h-3.5 w-3.5" />
                <span>Chuqur</span>
              </button>
            </div>
            <p className="mt-2.5 text-[11.5px] leading-relaxed text-[var(--gd-muted)]">
              {thinkingMode === 'quick'
                ? 'Tezkor tushuntirish va qisqa formulalar uchun mos.'
                : 'Murakkab masalalarni bosqichma-bosqich chuqur tahlil qiladi.'}
            </p>
          </div>

          <div className="glass-panel flex min-h-0 flex-1 flex-col rounded-3xl p-3.5">
            <span className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--gd-muted)]">
              Tezkor topshiriqlar
            </span>
            <div className="flex-1 space-y-2 overflow-y-auto pr-0.5">
              {PROMPT_PRESETS.map((preset) => {
                const Icon = preset.icon;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={isStreaming}
                    onClick={() => void sendPrompt(preset.prompt)}
                    className="group w-full cursor-pointer rounded-2xl border border-[var(--gd-line)] bg-[var(--gd-inner)] p-3 text-left transition hover:-translate-y-0.5 hover:border-[#2563EB]/45 hover:bg-[var(--gd-raised)] disabled:cursor-not-allowed disabled:opacity-55 dark:hover:border-[#60A5FA]/45"
                  >
                    <div className="mb-1 flex items-center gap-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#2563EB]/12 text-[#2563EB] dark:bg-[#60A5FA]/16 dark:text-[#60A5FA]">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span className="text-[10.5px] font-semibold uppercase tracking-wide text-[#2563EB] dark:text-[#60A5FA]">
                        {preset.category}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[var(--gd-ink)]">
                      {preset.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Main Chat Container */}
        <section className="glass-panel flex min-w-0 flex-1 flex-col overflow-hidden rounded-[28px] sm:rounded-[34px]">
          {/* Mobile mode + quick chips bar */}
          <div className="flex items-center gap-2 overflow-x-auto border-b border-[var(--gd-line)] px-3 py-2 lg:hidden">
            <div className="flex shrink-0 items-center rounded-full border border-[var(--gd-rim)] bg-[var(--gd-inner)] p-0.5 shadow-[inset_0_1px_1px_var(--gd-edge-light)]">
              <button
                type="button"
                onClick={() => setThinkingMode('quick')}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
                  thinkingMode === 'quick'
                    ? 'bg-gradient-to-br from-[#59DBFF]/75 via-[#0094FF]/85 to-[#0052CC]/90 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_4px_10px_-3px_rgba(0,132,255,0.5)]'
                    : 'text-[var(--gd-muted)]'
                }`}
              >
                Tezkor
              </button>
              <button
                type="button"
                onClick={() => setThinkingMode('deep')}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
                  thinkingMode === 'deep'
                    ? 'bg-gradient-to-br from-[#59DBFF]/75 via-[#0094FF]/85 to-[#0052CC]/90 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_4px_10px_-3px_rgba(0,132,255,0.5)]'
                    : 'text-[var(--gd-muted)]'
                }`}
              >
                Chuqur
              </button>
            </div>
            {PROMPT_PRESETS.slice(0, 2).map((preset) => (
              <button
                key={preset.id}
                type="button"
                disabled={isStreaming}
                onClick={() => void sendPrompt(preset.prompt)}
                className="gd-secondary-pill !min-h-[28px] shrink-0 !px-3 !py-1 !text-[11px] !font-medium"
              >
                {preset.title}
              </button>
            ))}
          </div>

          {/* Scrollable Message Thread or Welcome Stage */}
          <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-6">
            {!hasConversation ? (
              <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center py-4 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#93C5FD]/45 bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white shadow-[0_14px_34px_-8px_rgba(37,99,235,0.42)]">
                  <Sparkles className="h-8 w-8" />
                </div>

                <h2 className="font-display text-xl font-bold tracking-tight sm:text-2xl">
                  Basic_Fizika AI — Shaxsiy fizika ustozi
                </h2>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-[var(--gd-muted)]">
                  Masala shartini yozing, daftaringizdagi chizma rasmini yuklang
                  yoki quyidagi mavzulardan birini tanlang — Gemini{' '}
                  <strong className="font-semibold text-[var(--gd-ink)]">
                    Berilgan · Formula · Yechish · Javob
                  </strong>{' '}
                  tartibida tushuntirib beradi.
                </p>

                <div className="mt-6 grid w-full grid-cols-1 gap-2.5 text-left sm:grid-cols-2">
                  {PROMPT_PRESETS.map((preset) => {
                    const Icon = preset.icon;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => void sendPrompt(preset.prompt)}
                        className="group cursor-pointer rounded-2xl border border-[var(--gd-line)] bg-[var(--gd-inner)] p-3.5 transition hover:-translate-y-0.5 hover:border-[#2563EB]/50 hover:bg-[var(--gd-raised)] dark:hover:border-[#60A5FA]/45"
                      >
                        <div className="mb-1.5 flex items-center gap-2">
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#2563EB]/12 text-[#2563EB] dark:bg-[#60A5FA]/16 dark:text-[#60A5FA]">
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#2563EB] dark:text-[#60A5FA]">
                            {preset.category}
                          </span>
                        </div>
                        <div className="text-sm font-semibold text-[var(--gd-ink)]">
                          {preset.title}
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-[var(--gd-muted)]">
                          {preset.prompt}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="mx-auto max-w-3xl space-y-4">
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  if (isUser) {
                    return (
                      <div key={msg.id} className="flex justify-end">
                        <div className="max-w-[88%] rounded-2xl rounded-br-md border border-[#93C5FD]/40 bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] px-4 py-3 text-white shadow-[0_12px_28px_-10px_rgba(37,99,235,0.42)] sm:max-w-[78%]">
                          {msg.previewUrl && (
                            <img
                              src={msg.previewUrl}
                              alt={msg.attachmentName ?? 'Yuklangan rasm'}
                              className="mb-2.5 max-h-52 w-auto rounded-xl border border-white/25 object-contain"
                            />
                          )}
                          {!msg.previewUrl && msg.attachmentName && (
                            <div className="mb-2 inline-flex items-center gap-1.5 rounded-lg bg-white/18 px-2.5 py-1 text-xs font-medium">
                              <FileText className="h-3.5 w-3.5" />
                              <span>{msg.attachmentName}</span>
                            </div>
                          )}
                          <p className="whitespace-pre-wrap text-[14px] leading-relaxed">
                            {msg.text}
                          </p>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={msg.id} className="flex items-start gap-2.5 sm:gap-3">
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white shadow-sm">
                        <Sparkles className="h-4 w-4" />
                      </div>
                      <div className="glass-panel-subtle min-w-0 flex-1 rounded-2xl rounded-tl-md px-4 py-3 sm:px-5 sm:py-3.5">
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#2563EB] dark:text-[#60A5FA]">
                            Basic_Fizika AI ·{' '}
                            {msg.mode === 'deep' ? 'Chuqur tahlil' : 'Tezkor'}
                          </span>
                          {!msg.isStreaming && msg.text.trim().length > 0 && (
                            <button
                              type="button"
                              onClick={() => void handleCopy(msg.id, msg.text)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-[var(--gd-muted)] transition hover:bg-[var(--gd-raised)] hover:text-[var(--gd-ink)]"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                                  <span>Nusxalandi</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" />
                                  <span>Nusxa</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>

                        {msg.text.trim().length === 0 && msg.isStreaming ? (
                          <div className="flex items-center gap-2 py-1 text-sm text-[var(--gd-muted)]">
                            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-[#2563EB] dark:bg-[#60A5FA]" />
                            <span>Gemini fikrlamoqda...</span>
                          </div>
                        ) : (
                          <>
                            <FormattedPhysicsText text={msg.text} />
                            {msg.isStreaming && (
                              <span
                                aria-hidden="true"
                                className="ml-1 inline-block h-4 w-1.5 animate-pulse rounded-sm bg-[#2563EB] dark:bg-[#60A5FA] align-middle"
                              />
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={scrollEndRef} />
              </div>
            )}
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div
              role="alert"
              className="mx-3 mb-2 flex items-center justify-between gap-3 rounded-xl border border-[#DC2626]/35 bg-[#DC2626]/12 px-3.5 py-2.5 text-xs font-medium text-[#DC2626] sm:mx-6 dark:border-[#F87171]/35 dark:bg-[#F87171]/14 dark:text-[#F87171]"
            >
              <span>{errorMessage}</span>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="shrink-0 cursor-pointer rounded-md p-1 transition hover:bg-[#DC2626]/15"
                aria-label="Xabarni yopish"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Composer Dock */}
          <div className="border-t border-[var(--gd-line)] bg-[var(--gd-card)] p-3 backdrop-blur-md sm:px-6 sm:py-3.5">
            <div className="mx-auto max-w-3xl">
              {attachment && (
                <div className="mb-2.5 inline-flex max-w-full items-center gap-2.5 rounded-xl border border-[var(--gd-rim)] bg-[var(--gd-raised)] px-3 py-1.5 text-xs shadow-sm">
                  {attachment.previewUrl ? (
                    <img
                      src={attachment.previewUrl}
                      alt={attachment.name}
                      className="h-8 w-8 rounded-md object-cover"
                    />
                  ) : (
                    <FileText className="h-4 w-4 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" />
                  )}
                  <span className="truncate font-medium">{attachment.name}</span>
                  <button
                    type="button"
                    onClick={() => setAttachment(null)}
                    className="cursor-pointer rounded-md p-0.5 text-[var(--gd-muted)] hover:bg-[var(--gd-inner)] hover:text-[var(--gd-ink)]"
                    aria-label="Faylni olib tashlash"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <div className="flex items-end gap-2 rounded-2xl border border-[var(--gd-rim)] bg-[var(--gd-inner)] p-2 shadow-[inset_0_1px_0_var(--gd-gloss)] focus-within:border-[var(--gd-focus)] focus-within:ring-2 focus-within:ring-[var(--gd-focus)]/20">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf,.txt"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <button
                  type="button"
                  disabled={isStreaming}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-transparent text-[var(--gd-muted)] transition hover:border-white/45 hover:bg-white/15 hover:text-[var(--gd-ink)] hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),inset_0_-2px_5px_rgba(0,162,255,0.2)] active:scale-95 disabled:opacity-45"
                  title="Rasm yoki PDF biriktirish"
                  aria-label="Rasm yoki PDF biriktirish"
                >
                  <Paperclip className="h-4 w-4" />
                </button>

                {speechSupported && (
                  <button
                    type="button"
                    disabled={isStreaming}
                    onClick={handleToggleVoice}
                    className={`inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border transition active:scale-95 disabled:opacity-45 ${
                      isListening
                        ? 'border-white/50 bg-[#DC2626] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_6px_14px_-4px_rgba(220,38,38,0.5)] dark:bg-[#F87171] dark:text-slate-950'
                        : 'border-transparent text-[var(--gd-muted)] hover:border-white/45 hover:bg-white/15 hover:text-[var(--gd-ink)] hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),inset_0_-2px_5px_rgba(0,162,255,0.2)]'
                    }`}
                    title={isListening ? 'Ovoz yozishni to‘xtatish' : 'Ovoz bilan yozish'}
                    aria-label={isListening ? 'Ovoz yozishni to‘xtatish' : 'Ovoz bilan yozish'}
                  >
                    {isListening ? (
                      <MicOff className="h-4 w-4" />
                    ) : (
                      <Mic className="h-4 w-4" />
                    )}
                  </button>
                )}

                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleTextareaKeyDown}
                  placeholder="Fizikadan savol yozing..."
                  aria-label="Fizikadan savol"
                  className="max-h-36 min-h-[38px] flex-1 resize-none bg-transparent py-2 text-sm leading-5 text-[var(--gd-ink)] caret-[#00A2FF] placeholder:text-[var(--gd-muted)]/65 focus:outline-none"
                />

                {isStreaming ? (
                  <button
                    type="button"
                    onClick={handleStopStreaming}
                    className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/50 bg-[#DC2626] px-3.5 text-xs font-semibold text-white shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.65),0_8px_18px_-6px_rgba(220,38,38,0.55)] transition hover:brightness-110 active:scale-95 dark:bg-[#F87171] dark:text-slate-950"
                    title="Javobni to‘xtatish"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                    <span className="hidden sm:inline">To‘xtatish</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void sendPrompt()}
                    disabled={!inputValue.trim() && !attachment}
                    className="gd-primary-pill !min-h-[36px] !h-9 !w-9 shrink-0 !rounded-full !p-0 disabled:cursor-not-allowed disabled:opacity-40"
                    title="Yuborish"
                    aria-label="Yuborish"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
