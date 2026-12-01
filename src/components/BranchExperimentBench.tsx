import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardPlus,
  Play,
  Pause,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { BenchExperimentKind } from '../data/physicsBranchesData';

interface RecordedRow {
  id: number;
  labelA: string;
  labelB: string;
  measured: string;
}

interface BranchExperimentBenchProps {
  benchId: BenchExperimentKind;
}

const CATHODE_MATERIALS = [
  { id: 'cs', name: 'Seziy (Cs)', workFnEv: 2.14, color: '#60A5FA' },
  { id: 'na', name: 'Natriy (Na)', workFnEv: 2.36, color: '#FBBF24' },
  { id: 'zn', name: 'Rux (Zn)', workFnEv: 4.3, color: '#8f837c' },
] as const;

export default function BranchExperimentBench({
  benchId,
}: BranchExperimentBenchProps) {
  // Mexanika: Matematik mayatnik
  const [ropeLengthM, setRopeLengthM] = useState(1.0);
  const [pendulumRunning, setPendulumRunning] = useState(true);
  const [pendulumAngle, setPendulumAngle] = useState(0);

  // Mexanika: Guk qonuni
  const [massKg, setMassKg] = useState(0.4);
  const springK = 40; // N/m

  // Elektr: Om qonuni
  const [voltageV, setVoltageV] = useState(12);
  const [resistanceOhm, setResistanceOhm] = useState(6);

  // Atom: Fotoeffekt
  const [wavelengthNm, setWavelengthNm] = useState(420);
  const [cathodeIdx, setCathodeIdx] = useState(0);

  // Atom: Radioaktiv yemirilish
  const [initialN0, setInitialN0] = useState(1000);
  const [halfLifeDays, setHalfLifeDays] = useState(4);
  const [elapsedDays, setElapsedDays] = useState(4);

  const [rows, setRows] = useState<RecordedRow[]>([]);
  const [studentAnswer, setStudentAnswer] = useState('');
  const [checkedStatus, setCheckedStatus] = useState<'idle' | 'ok' | 'bad'>('idle');

  useEffect(() => {
    setRows([]);
    setStudentAnswer('');
    setCheckedStatus('idle');
  }, [benchId]);

  // Animate pendulum phase accurately with period T = 2*pi*sqrt(L/g)
  useEffect(() => {
    if (benchId !== 'mexanika-pendulum' || !pendulumRunning) return;
    let frameId = 0;
    const start = performance.now();
    const g = 9.81;
    const omega = Math.sqrt(g / Math.max(0.2, ropeLengthM));
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      setPendulumAngle(Math.sin(omega * t) * 18);
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [benchId, ropeLengthM, pendulumRunning]);

  const gConst = 9.81;
  const pendulumPeriod = 2 * Math.PI * Math.sqrt(ropeLengthM / gConst);
  const springExtensionM = (massKg * gConst) / springK;
  const springExtensionCm = springExtensionM * 100;
  const currentA = voltageV / resistanceOhm;
  const powerW = voltageV * currentA;

  const cathode = CATHODE_MATERIALS[cathodeIdx] ?? CATHODE_MATERIALS[0];
  const photonEv = 1239.84 / wavelengthNm;
  const photoElectronEv = Math.max(0, photonEv - cathode.workFnEv);
  const photoEffectActive = photonEv > cathode.workFnEv;

  const remainingN = Math.round(
    initialN0 * Math.pow(0.5, elapsedDays / halfLifeDays)
  );

  const recordMeasurement = () => {
    const id = Date.now();
    if (benchId === 'mexanika-pendulum') {
      setRows((prev) => [
        ...prev,
        {
          id,
          labelA: `l = ${ropeLengthM.toFixed(2)} m`,
          labelB: `T = ${pendulumPeriod.toFixed(3)} s`,
          measured: `g = ${((4 * Math.PI ** 2 * ropeLengthM) / pendulumPeriod ** 2).toFixed(2)} m/s²`,
        },
      ]);
    } else if (benchId === 'mexanika-hooke') {
      setRows((prev) => [
        ...prev,
        {
          id,
          labelA: `m = ${(massKg * 1000).toFixed(0)} g`,
          labelB: `Δx = ${(springExtensionCm * 10).toFixed(1)} mm`,
          measured: `k = ${((massKg * gConst) / springExtensionM).toFixed(1)} N/m`,
        },
      ]);
    } else if (benchId === 'elektr-ohm') {
      setRows((prev) => [
        ...prev,
        {
          id,
          labelA: `U = ${voltageV} V`,
          labelB: `R = ${resistanceOhm} Ω`,
          measured: `I = ${currentA.toFixed(2)} A`,
        },
      ]);
    } else if (benchId === 'atom-photoelectric') {
      setRows((prev) => [
        ...prev,
        {
          id,
          labelA: `${cathode.name} · λ = ${wavelengthNm} nm`,
          labelB: `hν = ${photonEv.toFixed(2)} eV`,
          measured: photoEffectActive
            ? `E_k = ${photoElectronEv.toFixed(2)} eV`
            : 'Chiqmadi',
        },
      ]);
    } else {
      setRows((prev) => [
        ...prev,
        {
          id,
          labelA: `t = ${elapsedDays} kun (T = ${halfLifeDays})`,
          labelB: `N₀ = ${initialN0}`,
          measured: `N = ${remainingN} ta`,
        },
      ]);
    }
  };

  const verifyCalculation = () => {
    const num = Number(studentAnswer.replace(',', '.').trim());
    if (!Number.isFinite(num)) {
      setCheckedStatus('bad');
      return;
    }
    let expected = 0;
    let tol = 0.08;
    if (benchId === 'mexanika-pendulum') {
      expected = 9.81;
      tol = 0.25;
    } else if (benchId === 'mexanika-hooke') {
      expected = springK;
      tol = 1.5;
    } else if (benchId === 'elektr-ohm') {
      expected = currentA;
      tol = 0.15;
    } else if (benchId === 'atom-photoelectric') {
      expected = photoElectronEv;
      tol = 0.15;
    } else {
      expected = remainingN;
      tol = Math.max(5, expected * 0.04);
    }
    setCheckedStatus(Math.abs(num - expected) <= tol ? 'ok' : 'bad');
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Interactive Apparatus Canvas */}
        <div className="lg:col-span-7 rounded-2xl border border-[var(--gd-rim)] bg-[var(--gd-inner)] p-4">
          {benchId === 'mexanika-pendulum' && (
            <div className="flex flex-col items-center">
              <div className="mb-2 flex w-full items-center justify-between text-xs font-semibold">
                <span>Matematik mayatnik stendi</span>
                <span className="font-mono-tabular text-[#2563EB] dark:text-[#60A5FA]">
                  T = {pendulumPeriod.toFixed(3)} s
                </span>
              </div>
              <svg
                viewBox="0 0 320 230"
                className="w-full max-w-[340px] h-[220px]"
                aria-label="Matematik mayatnik animatsiyasi"
              >
                <line
                  x1="60"
                  y1="20"
                  x2="260"
                  y2="20"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  className="text-[var(--gd-muted)]"
                />
                <line
                  x1="160"
                  y1="20"
                  x2="160"
                  y2="215"
                  stroke="currentColor"
                  strokeDasharray="4 4"
                  strokeWidth="1.2"
                  className="text-[var(--gd-muted)] opacity-50"
                />
                <g transform={`rotate(${pendulumAngle}, 160, 20)`}>
                  <line
                    x1="160"
                    y1="20"
                    x2="160"
                    y2={55 + ropeLengthM * 68}
                    stroke="#2563EB"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx="160"
                    cy={55 + ropeLengthM * 68}
                    r="14"
                    fill="url(#bobGrad)"
                    stroke="#F8FAFC"
                    strokeWidth="1.5"
                  />
                </g>
                <defs>
                  <radialGradient id="bobGrad" cx="35%" cy="30%">
                    <stop offset="0%" stopColor="#60A5FA" />
                    <stop offset="100%" stopColor="#1D4ED8" />
                  </radialGradient>
                </defs>
              </svg>
            </div>
          )}

          {benchId === 'mexanika-hooke' && (
            <div className="flex flex-col items-center">
              <div className="mb-2 flex w-full items-center justify-between text-xs font-semibold">
                <span>Prujina va dinamometr</span>
                <span className="font-mono-tabular text-[#2563EB] dark:text-[#60A5FA]">
                  Δx = {(springExtensionCm * 10).toFixed(1)} mm · F = {(massKg * gConst).toFixed(2)} N
                </span>
              </div>
              <svg
                viewBox="0 0 320 230"
                className="w-full max-w-[340px] h-[220px]"
                aria-label="Guk qonuni prujina stendi"
              >
                <line
                  x1="70"
                  y1="18"
                  x2="250"
                  y2="18"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  className="text-[var(--gd-muted)]"
                />
                {/* Millimeter scale */}
                <line
                  x1="215"
                  y1="32"
                  x2="215"
                  y2="212"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="text-[var(--gd-muted)] opacity-70"
                />
                {[0, 1, 2, 3, 4, 5, 6].map((tick) => (
                  <g key={tick}>
                    <line
                      x1="210"
                      y1={42 + tick * 26}
                      x2="220"
                      y2={42 + tick * 26}
                      stroke="currentColor"
                      strokeWidth="1.2"
                      className="text-[var(--gd-muted)] opacity-70"
                    />
                    <text
                      x="226"
                      y={46 + tick * 26}
                      fontSize="10"
                      fill="currentColor"
                      className="text-[var(--gd-muted)] font-mono-tabular"
                    >
                      {tick * 5} sm
                    </text>
                  </g>
                ))}
                {(() => {
                  const coils = 8;
                  const topY = 20;
                  const bottomY = Math.min(182, 74 + springExtensionCm * 3.1);
                  const step = (bottomY - topY) / coils;
                  let d = `M 145 ${topY}`;
                  for (let i = 0; i < coils; i++) {
                    const yMid1 = topY + step * (i + 0.25);
                    const yMid2 = topY + step * (i + 0.75);
                    d += ` L 128 ${yMid1} L 162 ${yMid2}`;
                  }
                  d += ` L 145 ${bottomY}`;
                  return (
                    <>
                      <path
                        d={d}
                        fill="none"
                        stroke="#3B82F6"
                        strokeWidth="3"
                        strokeLinejoin="round"
                      />
                      <line
                        x1="145"
                        y1={bottomY}
                        x2="212"
                        y2={bottomY}
                        stroke="#FBBF24"
                        strokeDasharray="3 3"
                        strokeWidth="1.4"
                      />
                      <rect
                        x="125"
                        y={bottomY}
                        width="40"
                        height={24 + massKg * 12}
                        rx="6"
                        fill="#2563EB"
                        stroke="#60A5FA"
                        strokeWidth="1.5"
                      />
                      <text
                        x="145"
                        y={bottomY + 18 + massKg * 6}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="bold"
                        fill="#ffffff"
                      >
                        {(massKg * 1000).toFixed(0)} g
                      </text>
                    </>
                  );
                })()}
              </svg>
            </div>
          )}

          {benchId === 'elektr-ohm' && (
            <div className="flex flex-col items-center">
              <div className="mb-2 flex w-full items-center justify-between text-xs font-semibold">
                <span>O‘zgarmas tok zanjiri (Om qonuni)</span>
                <span className="font-mono-tabular text-[#2563EB] dark:text-[#60A5FA]">
                  I = {currentA.toFixed(2)} A · P = {powerW.toFixed(1)} W
                </span>
              </div>
              <svg
                viewBox="0 0 340 220"
                className="w-full max-w-[360px] h-[220px]"
                aria-label="Elektr zanjiri sxemasi"
              >
                <rect
                  x="48"
                  y="38"
                  width="244"
                  height="144"
                  rx="16"
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="3"
                />
                {/* Battery */}
                <rect x="32" y="88" width="32" height="44" rx="8" fill="#0F172A" stroke="#60A5FA" strokeWidth="1.5" />
                <text x="48" y="114" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="bold">
                  {voltageV}V
                </text>
                {/* Ammeter */}
                <circle cx="170" cy="38" r="21" fill="#2563EB" stroke="#F8FAFC" strokeWidth="2" />
                <text x="170" y="36" textAnchor="middle" fill="#F8FAFC" fontSize="10" fontWeight="bold">
                  A
                </text>
                <text x="170" y="48" textAnchor="middle" fill="#DBEAFE" fontSize="9">
                  {currentA.toFixed(1)}A
                </text>
                {/* Resistor */}
                <rect x="128" y="168" width="84" height="28" rx="6" fill="#0F172A" stroke="#FBBF24" strokeWidth="2" />
                <text x="170" y="186" textAnchor="middle" fill="#FBBF24" fontSize="11" fontWeight="bold">
                  R = {resistanceOhm} Ω
                </text>
                {/* Voltmeter */}
                <line x1="115" y1="182" x2="115" y2="122" stroke="#60A5FA" strokeWidth="1.5" />
                <line x1="225" y1="182" x2="225" y2="122" stroke="#60A5FA" strokeWidth="1.5" />
                <line x1="115" y1="122" x2="225" y2="122" stroke="#60A5FA" strokeWidth="1.5" />
                <circle cx="170" cy="122" r="19" fill="#2563EB" stroke="#F8FAFC" strokeWidth="1.8" />
                <text x="170" y="120" textAnchor="middle" fill="#F8FAFC" fontSize="10" fontWeight="bold">
                  V
                </text>
                <text x="170" y="131" textAnchor="middle" fill="#EFF6FF" fontSize="9">
                  {voltageV}V
                </text>
              </svg>
            </div>
          )}

          {benchId === 'atom-photoelectric' && (
            <div className="flex flex-col items-center">
              <div className="mb-2 flex w-full items-center justify-between text-xs font-semibold">
                <span>Vakuumli fotoelement</span>
                <span
                  className={`font-mono-tabular ${
                    photoEffectActive
                      ? 'text-[#2563EB] dark:text-[#60A5FA]'
                      : 'text-[#B45309] dark:text-[#FBBF24]'
                  }`}
                >
                  {photoEffectActive
                    ? `E_k,max = ${photoElectronEv.toFixed(2)} eV`
                    : 'Foton energiyasi yetarli emas'}
                </span>
              </div>
              <svg
                viewBox="0 0 340 220"
                className="w-full max-w-[360px] h-[220px]"
                aria-label="Fotoeffekt tajribasi"
              >
                <ellipse
                  cx="170"
                  cy="115"
                  rx="132"
                  ry="74"
                  fill="rgba(37,99,235,0.08)"
                  stroke="#60A5FA"
                  strokeWidth="2"
                />
                {/* Cathode plate */}
                <rect
                  x="76"
                  y="72"
                  width="14"
                  height="86"
                  rx="4"
                  fill={cathode.color}
                />
                <text x="83" y="176" textAnchor="middle" fontSize="10" fill="currentColor">
                  Katod ({cathode.workFnEv} eV)
                </text>
                {/* Anode plate */}
                <rect x="252" y="82" width="10" height="66" rx="3" fill="#6d6159" />
                <text x="257" y="166" textAnchor="middle" fontSize="10" fill="currentColor">
                  Anod
                </text>
                {/* Incoming photon beams */}
                {[0, 1, 2].map((i) => (
                  <line
                    key={i}
                    x1="150"
                    y1={46 + i * 16}
                    x2="92"
                    y2={94 + i * 18}
                    stroke={wavelengthNm < 450 ? '#c084fc' : wavelengthNm < 560 ? '#2563EB' : '#DC2626'}
                    strokeWidth="2.5"
                    strokeDasharray="6 3"
                  />
                ))}
                {/* Ejected electrons if h*nu > A */}
                {photoEffectActive &&
                  [95, 115, 135].map((yPos, idx) => (
                    <g key={idx}>
                      <line
                        x1="96"
                        y1={yPos}
                        x2="246"
                        y2={yPos}
                        stroke="#60A5FA"
                        strokeDasharray="4 4"
                        strokeWidth="1.5"
                      />
                      <circle cx={145 + idx * 34} cy={yPos} r="4.5" fill="#2563EB" />
                    </g>
                  ))}
              </svg>
            </div>
          )}

          {benchId === 'atom-decay' && (
            <div className="flex flex-col items-center">
              <div className="mb-2 flex w-full items-center justify-between text-xs font-semibold">
                <span>Radioaktiv yemirilish egri chizig‘i</span>
                <span className="font-mono-tabular text-[#2563EB] dark:text-[#60A5FA]">
                  N({elapsedDays}) = {remainingN} ta yadro
                </span>
              </div>
              <svg
                viewBox="0 0 340 220"
                className="w-full max-w-[360px] h-[220px]"
                aria-label="Radioaktiv yemirilish grafigi"
              >
                <line x1="42" y1="24" x2="42" y2="184" stroke="currentColor" strokeWidth="1.5" className="text-[var(--gd-muted)] opacity-70" />
                <line x1="42" y1="184" x2="316" y2="184" stroke="currentColor" strokeWidth="1.5" className="text-[var(--gd-muted)] opacity-70" />
                {(() => {
                  const maxT = Math.max(12, halfLifeDays * 4);
                  const pts: string[] = [];
                  for (let i = 0; i <= 40; i++) {
                    const t = (i / 40) * maxT;
                    const x = 42 + (t / maxT) * 264;
                    const y = 184 - Math.pow(0.5, t / halfLifeDays) * 144;
                    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
                  }
                  const curX = 42 + (Math.min(elapsedDays, maxT) / maxT) * 264;
                  const curY = 184 - Math.pow(0.5, elapsedDays / halfLifeDays) * 144;
                  return (
                    <>
                      <polyline
                        fill="none"
                        stroke="#3B82F6"
                        strokeWidth="3"
                        points={pts.join(' ')}
                      />
                      <line
                        x1={curX}
                        y1={curY}
                        x2={curX}
                        y2="184"
                        stroke="#FBBF24"
                        strokeDasharray="4 3"
                        strokeWidth="1.5"
                      />
                      <circle cx={curX} cy={curY} r="6" fill="#FBBF24" stroke="#F8FAFC" strokeWidth="2" />
                    </>
                  );
                })()}
                <text x="46" y="34" fontSize="10" fill="currentColor">
                  N₀ = {initialN0}
                </text>
                <text x="278" y="202" fontSize="10" fill="currentColor">
                  Vaqt (kun)
                </text>
              </svg>
            </div>
          )}
        </div>

        {/* Sliders & Controls */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-2xl border border-[var(--gd-rim)] bg-[var(--gd-inner)] p-4">
          <div className="space-y-4">
            <h4 className="font-display text-sm font-semibold">
              Tajriba parametrlarini boshqarish
            </h4>

            {benchId === 'mexanika-pendulum' && (
              <>
                <label className="block space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span>Ip uzunligi (l)</span>
                    <span className="font-mono-tabular font-semibold">
                      {ropeLengthM.toFixed(2)} m
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.3}
                    max={2.0}
                    step={0.05}
                    value={ropeLengthM}
                    onChange={(e) => setRopeLengthM(Number(e.target.value))}
                    className="fiz-slider w-full"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setPendulumRunning((v) => !v)}
                  title={pendulumRunning ? 'Mayatnikni to‘xtatish' : 'Mayatnikni tebrantirish'}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#2563EB]/35 dark:border-[#60A5FA]/35 bg-[#2563EB]/12 dark:bg-[#60A5FA]/14 px-3.5 py-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] cursor-pointer transition-colors"
                >
                  {pendulumRunning ? <Pause size={14} /> : <Play size={14} />}
                  <span>{pendulumRunning ? 'To‘xtatish' : 'Tebrantirish'}</span>
                </button>
              </>
            )}

            {benchId === 'mexanika-hooke' && (
              <label className="block space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span>Osilgan yuk massasi (m)</span>
                  <span className="font-mono-tabular font-semibold">
                    {(massKg * 1000).toFixed(0)} g ({massKg.toFixed(2)} kg)
                  </span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1.2}
                  step={0.1}
                  value={massKg}
                  onChange={(e) => setMassKg(Number(e.target.value))}
                  className="fiz-slider w-full"
                />
              </label>
            )}

            {benchId === 'elektr-ohm' && (
              <>
                <label className="block space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span>Manba kuchlanishi (U)</span>
                    <span className="font-mono-tabular font-semibold">{voltageV} V</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={24}
                    step={2}
                    value={voltageV}
                    onChange={(e) => setVoltageV(Number(e.target.value))}
                    className="fiz-slider w-full"
                  />
                </label>
                <label className="block space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span>Rezistor qarshiligi (R)</span>
                    <span className="font-mono-tabular font-semibold">{resistanceOhm} Ω</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={24}
                    step={1}
                    value={resistanceOhm}
                    onChange={(e) => setResistanceOhm(Number(e.target.value))}
                    className="fiz-slider w-full"
                  />
                </label>
              </>
            )}

            {benchId === 'atom-photoelectric' && (
              <>
                <div className="space-y-1.5 text-xs">
                  <span className="block font-medium">Katod materiali</span>
                  <div className="flex flex-wrap gap-1.5">
                    {CATHODE_MATERIALS.map((mat, i) => (
                      <button
                        key={mat.id}
                        type="button"
                        onClick={() => setCathodeIdx(i)}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer transition ${
                          cathodeIdx === i
                            ? 'bg-[var(--gd-primary)] text-[var(--gd-primary-ink)]'
                            : 'border border-[var(--gd-line)] bg-[var(--gd-inner)] text-[var(--gd-ink)] hover:bg-[var(--gd-raised)]'
                        }`}
                      >
                        {mat.name}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="block space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span>Yorug‘lik to‘lqin uzunligi (λ)</span>
                    <span className="font-mono-tabular font-semibold">
                      {wavelengthNm} nm ({photonEv.toFixed(2)} eV)
                    </span>
                  </div>
                  <input
                    type="range"
                    min={200}
                    max={700}
                    step={10}
                    value={wavelengthNm}
                    onChange={(e) => setWavelengthNm(Number(e.target.value))}
                    className="fiz-slider w-full"
                  />
                </label>
              </>
            )}

            {benchId === 'atom-decay' && (
              <>
                <label className="block space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span>Boshlang‘ich yadrolar (N₀)</span>
                    <span className="font-mono-tabular font-semibold">{initialN0}</span>
                  </div>
                  <input
                    type="range"
                    min={200}
                    max={4000}
                    step={200}
                    value={initialN0}
                    onChange={(e) => setInitialN0(Number(e.target.value))}
                    className="fiz-slider w-full"
                  />
                </label>
                <label className="block space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span>Yarim yemirilish davri (T)</span>
                    <span className="font-mono-tabular font-semibold">{halfLifeDays} kun</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={10}
                    step={1}
                    value={halfLifeDays}
                    onChange={(e) => setHalfLifeDays(Number(e.target.value))}
                    className="fiz-slider w-full"
                  />
                </label>
                <label className="block space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span>O‘tgan vaqt (t)</span>
                    <span className="font-mono-tabular font-semibold">{elapsedDays} kun</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={24}
                    step={1}
                    value={elapsedDays}
                    onChange={(e) => setElapsedDays(Number(e.target.value))}
                    className="fiz-slider w-full"
                  />
                </label>
              </>
            )}
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={recordMeasurement}
              className="fizlab-neo-btn !w-auto !m-0 !px-3.5 !py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ClipboardPlus size={14} />
              <span>O‘lchovni qayd etish</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRows([]);
                setCheckedStatus('idle');
                setStudentAnswer('');
              }}
              className="rounded-full border border-[var(--gd-rim)] bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] text-[var(--gd-ink)] px-3 py-2 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              <RotateCcw size={13} />
              <span>Tozalash</span>
            </button>
          </div>
        </div>
      </div>

      {/* Measurements Log + Student Calculation Check */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-[var(--gd-rim)] bg-[var(--gd-inner)] p-4">
          <div className="mb-2 flex items-center justify-between">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[#2563EB] dark:text-[#60A5FA]">
              O‘lchovlar jadvali ({rows.length})
            </h4>
            {rows.length > 0 && (
              <button
                type="button"
                onClick={() => setRows([])}
                className="text-[11px] text-[#DC2626] dark:text-[#F87171] inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 size={12} />
                <span>O‘chirish</span>
              </button>
            )}
          </div>

          {rows.length === 0 ? (
            <p className="text-xs text-[var(--gd-muted)]">
              Slayderlarni sozlab, “O‘lchovni qayd etish” tugmasini bosing.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {rows.map((row, idx) => (
                <div
                  key={row.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--gd-line)] bg-[var(--gd-card)] px-2.5 py-1.5 text-xs font-mono-tabular"
                >
                  <span>#{idx + 1}</span>
                  <span>{row.labelA}</span>
                  <span>{row.labelB}</span>
                  <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                    {row.measured}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--gd-rim)] bg-[var(--gd-inner)] p-4">
          <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-[#2563EB] dark:text-[#60A5FA]">
            Natijani mustaqil tekshiring
          </h4>
          <p className="mb-2.5 text-xs text-[var(--gd-muted)]">
            {benchId === 'mexanika-pendulum' &&
              'Formula orqali hisoblangan erkin tushish tezlanishi g (m/s²) ni kiriting:'}
            {benchId === 'mexanika-hooke' &&
              'Hisoblangan prujina bikirligi k (N/m) qiymatini kiriting:'}
            {benchId === 'elektr-ohm' &&
              `U = ${voltageV} V va R = ${resistanceOhm} Ω uchun tok kuchi I (A) ni kiriting:`}
            {benchId === 'atom-photoelectric' &&
              `Joriy to‘lqin uzunligi uchun E_k,max (eV) ni kiriting:`}
            {benchId === 'atom-decay' &&
              `t = ${elapsedDays} kun o‘tgach qolgan yadrolar soni N ni kiriting:`}
          </p>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={studentAnswer}
              onChange={(e) => {
                setStudentAnswer(e.target.value);
                setCheckedStatus('idle');
              }}
              placeholder="Javobni yozing..."
              aria-label="Hisoblangan tajriba javobi"
              className="flex-1 rounded-xl border border-[var(--gd-rim)] bg-[var(--gd-card)] px-3 py-2 text-xs font-mono-tabular text-[var(--gd-ink)] focus:border-[#2563EB] dark:focus:border-[#60A5FA] focus:outline-none"
            />
            <button
              type="button"
              onClick={verifyCalculation}
              className="fizlab-neo-btn !w-auto !m-0 !px-3.5 !py-2 text-xs cursor-pointer"
            >
              Tekshirish
            </button>
          </div>
          {checkedStatus !== 'idle' && (
            <div
              className={`mt-2 flex items-center gap-1.5 text-xs font-semibold ${
                checkedStatus === 'ok'
                  ? 'text-[#2563EB] dark:text-[#60A5FA]'
                  : 'text-[#DC2626] dark:text-[#F87171]'
              }`}
            >
              <CheckCircle2 size={14} />
              <span>
                {checkedStatus === 'ok'
                  ? 'To‘g‘ri! Tajriba hisob-kitobi tasdiqlandi.'
                  : 'Qayta hisoblab ko‘ring — formuladagi birliklarni tekshiring.'}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
