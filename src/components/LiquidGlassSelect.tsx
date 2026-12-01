import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

export interface LiquidGlassOption<T extends string | number = string> {
  value: T;
  label: string;
}

interface LiquidGlassSelectProps<T extends string | number = string> {
  value: T;
  onChange: (nextValue: T) => void;
  options: readonly LiquidGlassOption<T>[];
  ariaLabel?: string;
  id?: string;
  className?: string;
}

interface PopoverCoords {
  top: number;
  left: number;
  minWidth: number;
  openUpward: boolean;
}

export default function LiquidGlassSelect<T extends string | number = string>({
  value,
  onChange,
  options,
  ariaLabel,
  id,
  className = '',
}: LiquidGlassSelectProps<T>) {
  const generatedId = useId();
  const listboxId = `${id ?? generatedId}-listbox`;
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<PopoverCoords | null>(null);

  const selectedOption =
    options.find((opt) => opt.value === value) ?? options[0];

  const updatePosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const maxViewportWidth = Math.max(180, window.innerWidth - 16);
    const estimatedMenuHeight = Math.min(260, options.length * 38 + 14);
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward =
      spaceBelow < estimatedMenuHeight + 12 && rect.top > estimatedMenuHeight + 12;

    const minWidth = Math.min(Math.max(rect.width, 168), maxViewportWidth);
    const measuredWidth = Math.min(
      popoverRef.current?.offsetWidth ?? minWidth,
      maxViewportWidth
    );
    const clampedLeft = Math.min(
      Math.max(8, rect.left),
      Math.max(8, window.innerWidth - Math.max(minWidth, measuredWidth) - 8)
    );
    const top = openUpward
      ? Math.max(8, rect.top - estimatedMenuHeight - 6)
      : Math.max(
          8,
          Math.min(window.innerHeight - estimatedMenuHeight - 8, rect.bottom + 6)
        );

    setCoords({
      top,
      left: clampedLeft,
      minWidth,
      openUpward,
    });
  };

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    const raf = requestAnimationFrame(() => updatePosition());
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, options.length]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target)) return;
      if (popoverRef.current?.contains(target)) return;
      setOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const curIdx = options.findIndex((o) => o.value === value);
        const delta = e.key === 'ArrowDown' ? 1 : -1;
        const nextIdx =
          curIdx === -1
            ? 0
            : (curIdx + delta + options.length) % options.length;
        onChange(options[nextIdx].value);
      }
    };

    const handleReposition = () => updatePosition();

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, options, value]);

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        onClick={() => setOpen((prev) => !prev)}
        className={`fizlab-liquid-trigger ${className}`}
      >
        <span className="truncate">{selectedOption?.label ?? ''}</span>
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={`shrink-0 opacity-75 transition-transform duration-200 ${
            open ? 'rotate-180' : 'rotate-0'
          }`}
        />
      </button>

      {open &&
        coords &&
        createPortal(
          <div
            ref={popoverRef}
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            className="fizlab-liquid-popover"
            style={{
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              minWidth: `${coords.minWidth}px`,
              maxWidth: 'calc(100vw - 16px)',
            }}
          >
            <div className="space-y-0.5">
              {options.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                      triggerRef.current?.focus();
                    }}
                    className="fizlab-liquid-option"
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && (
                      <Check
                        size={13}
                        aria-hidden="true"
                        className="shrink-0 text-[#2563EB] dark:text-[#60A5FA]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
