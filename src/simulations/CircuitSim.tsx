import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { formatNumberVN } from '@/lib/number-parse';

type CircuitMode = 'single' | 'series' | 'parallel';

export function CircuitSim() {
  const [mode, setMode] = useState<CircuitMode>('series');
  const [emf, setEmf] = useState(12); // V (3..24)
  const [rInt, setRInt] = useState(1); // Ω (0.5..5)
  const [r1, setR1] = useState(4); // Ω (2..20)
  const [r2, setR2] = useState(6); // Ω (2..20)

  const rExt =
    mode === 'single'
      ? r1
      : mode === 'series'
        ? r1 + r2
        : (r1 * r2) / (r1 + r2);
  const current = emf / (rExt + rInt);
  const uOut = emf - current * rInt;
  const pOut = current * current * rExt;
  const effPct = (rExt / (rExt + rInt)) * 100;
  const isHighCurrent = rExt <= 2 && current >= 4;

  const W = 460;
  const H = 210;

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-page)] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-[var(--text-primary)]">
          Mô phỏng mạch điện toàn mạch (I = ξ / (R + r))
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['single', 'Mạch đơn'],
              ['series', 'Nối tiếp'],
              ['parallel', 'Song song'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              aria-pressed={mode === id}
              className={`min-h-[38px] rounded-xl border px-2.5 text-xs font-bold ${
                mode === id
                  ? 'border-[var(--accent-ch4)] bg-[var(--accent-ch4-soft)] text-[var(--accent-ch4)]'
                  : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full rounded-xl border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]"
        role="img"
        aria-label="Sơ đồ mạch điện kín gồm nguồn, ampe kế, vôn kế và điện trở ngoài"
      >
        {/* Outer loop */}
        <path
          d="M 90 156 L 90 54 L 380 54 L 380 156 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
        />

        {/* Source (ξ, r) on bottom edge */}
        <rect x="175" y="132" width="120" height="48" rx="8" fill="var(--bg-page)" stroke="var(--accent-ch4)" strokeWidth="2" />
        {/* Battery plates */}
        <line x1="215" y1="142" x2="215" y2="170" stroke="var(--accent-ch4)" strokeWidth="3.5" />
        <line x1="227" y1="148" x2="227" y2="164" stroke="var(--accent-ch4)" strokeWidth="2" />
        <text x="205" y="142" textAnchor="end" fontSize="11" fontWeight="700" fill="var(--accent-ch4)">+</text>
        <text x="262" y="153" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">ξ = {emf}V</text>
        <text x="262" y="169" textAnchor="middle" fontSize="10" fill="currentColor">r = {formatNumberVN(rInt, 1)}Ω</text>

        {/* Voltmeter V across source */}
        <path d="M 160 156 L 160 192 L 310 192 L 310 156" fill="none" stroke="var(--color-warn)" strokeWidth="1.6" strokeDasharray="4 3" />
        <circle cx="235" cy="192" r="12" fill="var(--bg-card)" stroke="var(--color-warn)" strokeWidth="2" />
        <text x="235" y="196" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--color-warn)">V</text>

        {/* Ammeter A on left branch */}
        <circle cx="90" cy="105" r="15" fill="var(--bg-card)" stroke="var(--accent-ch2)" strokeWidth="2.2" />
        <text x="90" y="110" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--accent-ch2)">A</text>

        {/* Current direction arrow on top wire */}
        <polygon points="150,49 162,54 150,59" fill="var(--accent-ch4)" />
        <text x="156" y="42" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-ch4)">
          I = {formatNumberVN(current, 2)} A
        </text>

        {/* External resistor(s) on top edge */}
        {mode === 'single' && (
          <g>
            <rect x="200" y="40" width="90" height="28" rx="4" fill="var(--accent-ch4-soft)" stroke="var(--accent-ch4)" strokeWidth="2" />
            <text x="245" y="59" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">
              R₁ = {r1}Ω
            </text>
          </g>
        )}

        {mode === 'series' && (
          <g>
            <rect x="180" y="40" width="66" height="28" rx="4" fill="var(--accent-ch4-soft)" stroke="var(--accent-ch4)" strokeWidth="2" />
            <text x="213" y="59" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">
              R₁={r1}Ω
            </text>
            <rect x="268" y="40" width="66" height="28" rx="4" fill="var(--accent-ch4-soft)" stroke="var(--accent-ch4)" strokeWidth="2" />
            <text x="301" y="59" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">
              R₂={r2}Ω
            </text>
          </g>
        )}

        {mode === 'parallel' && (
          <g>
            {/* Top branch R1 */}
            <rect x="210" y="40" width="84" height="28" rx="4" fill="var(--accent-ch4-soft)" stroke="var(--accent-ch4)" strokeWidth="2" />
            <text x="252" y="59" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">
              R₁ = {r1}Ω
            </text>
            {/* Parallel branch R2 */}
            <path d="M 185 54 L 185 96 L 320 96 L 320 54" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="210" y="82" width="84" height="28" rx="4" fill="var(--accent-ch4-soft)" stroke="var(--accent-ch4)" strokeWidth="2" />
            <text x="252" y="101" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">
              R₂ = {r2}Ω
            </text>
          </g>
        )}

        <text x="368" y="108" textAnchor="end" fontSize="11" fill="var(--color-warn)" fontWeight="700">
          U = {formatNumberVN(uOut, 2)}V
        </text>
      </svg>

      {isHighCurrent && (
        <div className="flex items-center gap-2 rounded-xl border border-[var(--color-error)] bg-[var(--color-error-soft)] px-3 py-2 text-sm font-semibold text-[var(--color-error)]">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Cảnh báo: Điện trở ngoài nhỏ khiến dòng điện lớn ({formatNumberVN(current, 2)} A), dễ gây quá tải/đoản mạch!</span>
        </div>
      )}

      {/* Sliders */}
      <div className={`grid grid-cols-1 gap-3 text-sm ${mode === 'single' ? 'sm:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4'}`}>
        <label className="space-y-1">
          <span className="flex justify-between font-semibold">
            <span>Suất điện động ξ</span>
            <span>{emf} V</span>
          </span>
          <input type="range" min={3} max={24} step={1} value={emf} onChange={(e) => setEmf(Number(e.target.value))} className="w-full accent-[var(--accent-ch4)]" />
        </label>
        <label className="space-y-1">
          <span className="flex justify-between font-semibold">
            <span>Điện trở trong r</span>
            <span>{formatNumberVN(rInt, 1)} Ω</span>
          </span>
          <input type="range" min={0.5} max={5} step={0.5} value={rInt} onChange={(e) => setRInt(Number(e.target.value))} className="w-full accent-[var(--accent-ch4)]" />
        </label>
        <label className="space-y-1">
          <span className="flex justify-between font-semibold">
            <span>Điện trở R₁</span>
            <span>{r1} Ω</span>
          </span>
          <input type="range" min={2} max={20} step={1} value={r1} onChange={(e) => setR1(Number(e.target.value))} className="w-full accent-[var(--accent-ch4)]" />
        </label>
        {mode !== 'single' && (
          <label className="space-y-1">
            <span className="flex justify-between font-semibold">
              <span>Điện trở R₂</span>
              <span>{r2} Ω</span>
            </span>
            <input type="range" min={2} max={20} step={1} value={r2} onChange={(e) => setR2(Number(e.target.value))} className="w-full accent-[var(--accent-ch4)]" />
          </label>
        )}
      </div>

      {/* Live readout */}
      <div className="grid grid-cols-2 gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-3 text-sm sm:grid-cols-5">
        <div>R<sub>ngoài</sub>: <strong>{formatNumberVN(rExt, 2)} Ω</strong></div>
        <div>I: <strong>{formatNumberVN(current, 2)} A</strong></div>
        <div>U: <strong>{formatNumberVN(uOut, 2)} V</strong></div>
        <div>P<sub>ngoài</sub>: <strong>{formatNumberVN(pOut, 2)} W</strong></div>
        <div>Hiệu suất H: <strong>{formatNumberVN(effPct, 1)}%</strong></div>
      </div>
    </div>
  );
}
