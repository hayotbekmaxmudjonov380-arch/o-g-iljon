import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight, Atom } from 'lucide-react';

gsap.registerPlugin(useGSAP);

interface GyroscopeIntroSplashProps {
  onComplete: () => void;
}

export default function GyroscopeIntroSplash({
  onComplete,
}: GyroscopeIntroSplashProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const outerRingRef = useRef<HTMLDivElement>(null);
  const middleRingRef = useRef<HTMLDivElement>(null);
  const innerRingRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const pulseRef = useRef<HTMLDivElement>(null);
  const bracketsRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const finishedRef = useRef(false);
  const [logoError, setLogoError] = useState(false);

  const finishSplash = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const root = rootRef.current;
    if (!root) {
      onComplete();
      return;
    }
    gsap.killTweensOf([
      root,
      outerRingRef.current,
      middleRingRef.current,
      innerRingRef.current,
      coreRef.current,
      pulseRef.current,
      bracketsRef.current,
      sheenRef.current,
      titleRef.current,
    ]);
    gsap.to(root, {
      opacity: 0,
      scale: 1.03,
      duration: 0.34,
      ease: 'power2.inOut',
      onComplete,
    });
  }, [onComplete]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        finishSplash();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [finishSplash]);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReducedMotion) {
        const timer = window.setTimeout(finishSplash, 750);
        return () => window.clearTimeout(timer);
      }

      const tl = gsap.timeline({
        defaults: { force3D: true },
        onComplete: () => {
          if (!finishedRef.current) {
            finishedRef.current = true;
            onComplete();
          }
        },
      });

      gsap.set(outerRingRef.current, {
        rotateX: 66,
        rotateY: -34,
        rotateZ: -210,
        scale: 1.24,
        opacity: 0,
      });
      gsap.set(middleRingRef.current, {
        rotateX: -58,
        rotateY: 46,
        rotateZ: 185,
        scale: 1.18,
        opacity: 0,
      });
      gsap.set(innerRingRef.current, {
        rotateX: 48,
        rotateY: 56,
        rotateZ: -145,
        scale: 1.12,
        opacity: 0,
      });
      gsap.set(coreRef.current, {
        scale: 0.7,
        opacity: 0,
      });
      gsap.set(pulseRef.current, {
        scale: 0.72,
        opacity: 0,
      });
      gsap.set(bracketsRef.current, {
        scale: 1.22,
        opacity: 0,
      });
      gsap.set(sheenRef.current, {
        xPercent: -135,
        opacity: 0,
      });
      gsap.set(titleRef.current, {
        y: 16,
        opacity: 0,
      });

      tl.to(
        [outerRingRef.current, middleRingRef.current, innerRingRef.current],
        {
          opacity: 1,
          duration: 0.28,
          stagger: 0.06,
          ease: 'power2.out',
        },
        0
      )
        .to(
          coreRef.current,
          {
            scale: 0.94,
            opacity: 1,
            duration: 0.45,
            ease: 'power2.out',
          },
          0.12
        )
        .to(
          outerRingRef.current,
          {
            rotateX: 0,
            rotateY: 0,
            rotateZ: 0,
            scale: 1,
            duration: 1.15,
            ease: 'power4.out',
          },
          0.08
        )
        .to(
          middleRingRef.current,
          {
            rotateX: 0,
            rotateY: 0,
            rotateZ: 0,
            scale: 1,
            duration: 1.08,
            ease: 'power4.out',
          },
          0.14
        )
        .to(
          innerRingRef.current,
          {
            rotateX: 0,
            rotateY: 0,
            rotateZ: 0,
            scale: 1,
            duration: 1.02,
            ease: 'power4.out',
          },
          0.2
        )
        /* Gyroscope Lock Moment */
        .to(
          coreRef.current,
          {
            scale: 1.04,
            duration: 0.16,
            ease: 'power2.out',
          },
          1.16
        )
        .to(
          coreRef.current,
          {
            scale: 1,
            duration: 0.24,
            ease: 'back.out(2.2)',
          },
          1.32
        )
        .to(
          bracketsRef.current,
          {
            scale: 1,
            opacity: 1,
            duration: 0.34,
            ease: 'power3.out',
          },
          1.12
        )
        .fromTo(
          pulseRef.current,
          { scale: 0.78, opacity: 0.85 },
          {
            scale: 1.5,
            opacity: 0,
            duration: 0.65,
            ease: 'power2.out',
          },
          1.16
        )
        .to(
          sheenRef.current,
          {
            xPercent: 145,
            opacity: 1,
            duration: 0.65,
            ease: 'power2.inOut',
          },
          1.22
        )
        .to(
          titleRef.current,
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            ease: 'power3.out',
          },
          1.26
        )
        /* Hold locked frame briefly, then glide cleanly into the app */
        .to(
          root,
          {
            opacity: 0,
            scale: 1.03,
            duration: 0.42,
            ease: 'power2.inOut',
          },
          2.28
        );
    },
    { scope: rootRef }
  );

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label="Basic_Fizika kirish animatsiyasi"
      className="fixed inset-0 z-[120] flex flex-col items-center justify-center overflow-hidden bg-[#040916] text-white select-none"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 44%, rgba(37, 99, 235, 0.26) 0%, rgba(8, 22, 54, 0.92) 48%, #040916 100%)',
      }}
    >
      {/* Subtle Isometric Physics Grid */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.12]"
      >
        <defs>
          <pattern
            id="gyro-grid"
            width="48"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 48 0 L 0 0 0 48"
              fill="none"
              stroke="rgba(147, 197, 253, 0.35)"
              strokeWidth="0.7"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#gyro-grid)" />
      </svg>

      {/* Center Gyroscope Lock Stage */}
      <div className="relative flex flex-col items-center justify-center px-6">
        <div
          className="relative flex items-center justify-center w-[240px] h-[240px] sm:w-[292px] sm:h-[292px]"
          style={{ perspective: '1100px', transformStyle: 'preserve-3d' }}
        >
          {/* Ambient Core Halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-10 rounded-full blur-2xl"
            style={{
              background:
                'radial-gradient(circle, rgba(56, 189, 248, 0.42) 0%, rgba(37, 99, 235, 0.16) 58%, transparent 100%)',
            }}
          />

          {/* Lock Shockwave Pulse */}
          <div
            ref={pulseRef}
            aria-hidden="true"
            className="pointer-events-none absolute w-[200px] h-[200px] sm:w-[244px] sm:h-[244px] rounded-full border-2 border-sky-300/70 shadow-[0_0_28px_rgba(56,189,248,0.55)]"
          />

          {/* Lock Corner Reticle Brackets */}
          <div
            ref={bracketsRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-2"
          >
            <span className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-sky-300/75 rounded-tl-md" />
            <span className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-sky-300/75 rounded-tr-md" />
            <span className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-sky-300/75 rounded-bl-md" />
            <span className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-sky-300/75 rounded-br-md" />
          </div>

          {/* Outer Azimuth Gimbal Ring */}
          <div
            ref={outerRingRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <svg viewBox="0 0 280 280" className="w-full h-full">
              <circle
                cx="140"
                cy="140"
                r="130"
                fill="none"
                stroke="rgba(147, 197, 253, 0.24)"
                strokeWidth="1.5"
              />
              <circle
                cx="140"
                cy="140"
                r="130"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2.4"
                strokeDasharray="64 38 18 38"
                strokeLinecap="round"
                opacity="0.88"
              />
              <circle
                cx="140"
                cy="140"
                r="122"
                fill="none"
                stroke="rgba(186, 230, 253, 0.28)"
                strokeWidth="1"
                strokeDasharray="2 8"
              />
              <circle cx="140" cy="10" r="4.5" fill="#E0F2FE" />
              <circle cx="140" cy="270" r="4.5" fill="#38BDF8" />
            </svg>
          </div>

          {/* Middle Pitch Gimbal Ring */}
          <div
            ref={middleRingRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-[24px] sm:inset-[30px] flex items-center justify-center"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <svg viewBox="0 0 220 220" className="w-full h-full">
              <circle
                cx="110"
                cy="110"
                r="102"
                fill="none"
                stroke="rgba(96, 165, 250, 0.34)"
                strokeWidth="1.5"
              />
              <circle
                cx="110"
                cy="110"
                r="102"
                fill="none"
                stroke="#60A5FA"
                strokeWidth="2.5"
                strokeDasharray="88 44"
                strokeLinecap="round"
                opacity="0.92"
              />
              <circle cx="8" cy="110" r="4" fill="#93C5FD" />
              <circle cx="212" cy="110" r="4" fill="#E0F2FE" />
            </svg>
          </div>

          {/* Inner Roll Gimbal Ring */}
          <div
            ref={innerRingRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-[48px] sm:inset-[60px] flex items-center justify-center"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <svg viewBox="0 0 160 160" className="w-full h-full">
              <circle
                cx="80"
                cy="80"
                r="74"
                fill="none"
                stroke="rgba(253, 224, 71, 0.55)"
                strokeWidth="1.8"
                strokeDasharray="24 16"
                strokeLinecap="round"
              />
              <circle
                cx="80"
                cy="80"
                r="68"
                fill="none"
                stroke="rgba(186, 230, 253, 0.42)"
                strokeWidth="1"
              />
              <path
                d="M 80 3 L 80 12 M 80 148 L 80 157 M 3 80 L 12 80 M 148 80 L 157 80"
                stroke="#E0F2FE"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Locked Central Logo Seal */}
          <div
            ref={coreRef}
            className="relative z-10 w-[104px] h-[104px] sm:w-[122px] sm:h-[122px] rounded-full p-[3px] bg-gradient-to-br from-sky-200/85 via-blue-500/80 to-blue-800/90 shadow-[0_0_40px_rgba(37,99,235,0.55),inset_0_1.5px_2px_rgba(255,255,255,0.9)]"
          >
            <div className="relative w-full h-full rounded-full bg-white/98 flex items-center justify-center overflow-hidden px-2 shadow-inner">
              {!logoError ? (
                <img
                  src="/basic-fizika.webp"
                  alt="Basic_Fizika logotipi"
                  onError={() => setLogoError(true)}
                  className="w-full h-auto max-h-[78%] object-contain select-none"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-[#0F172A]">
                  <Atom size={34} className="text-[#2563EB]" aria-hidden="true" />
                  <span className="mt-1 text-[11px] font-bold tracking-tight">
                    Basic_Fizika
                  </span>
                </div>
              )}
              {/* Diagonal Specular Light Sweep on Lock */}
              <div
                ref={sheenRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/80 to-transparent"
              />
            </div>
          </div>
        </div>

        {/* Locked Brand Wordmark Reveal */}
        <div ref={titleRef} className="mt-6 text-center space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Basic_Fizika
          </h1>
          <p className="text-xs sm:text-sm font-medium text-sky-200/85 tracking-wide">
            Nazariya · Tajriba · 3D laboratoriya
          </p>
        </div>
      </div>

      {/* Non-blocking Skip Control */}
      <button
        type="button"
        onClick={finishSplash}
        className="fixed bottom-6 right-6 z-20 inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full border border-sky-200/30 bg-slate-900/70 hover:bg-slate-800/85 hover:border-sky-200/60 text-xs sm:text-sm font-semibold text-sky-100 backdrop-blur-md transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
      >
        <span>O‘tkazib yuborish</span>
        <ArrowRight size={15} aria-hidden="true" />
      </button>
    </div>
  );
}
