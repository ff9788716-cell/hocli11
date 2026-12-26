import { useState } from 'react';
import { formatNumberVN } from '@/lib/number-parse';

function wavelengthToColor(nm: number): string {
  if (nm < 440) return '#7c3aed'; // violet
  if (nm < 490) return '#2563eb'; // blue
  if (nm < 520) return '#06b6d4'; // cyan
  if (nm < 565) return '#16a34a'; // green
  if (nm < 590) return '#eab308'; // yellow
  if (nm < 625) return '#f97316'; // orange
  return '#ef4444'; // red
}

export function YoungInterferenceSim() {
  const [lambdaUm, setLambdaUm] = useState(0.55); // 0.38..0.76
  const [aMm, setAMm] = useState(1.0); // 0.5..2.5
  const [Dm, setDm] = useState(2.0); // 1.0..3.0

  const iMm = (lambdaUm * Dm) / aMm;
  const color = wavelengthToColor(Math.round(lambdaUm * 1000));

  // Screen representation: -5mm .. +5mm
  const W = 460;
  const H = 110;
  const padL = 20;
  const padR = 20;
  const screenW = W - padL - padR;
  const maxPosMm = 5;

  const stripes: number[] = [];
  for (let x = 0; x <= screenW; x += 2) {
    stripes.push(x);
  }

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-page)] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-[var(--text-primary)]">
          Mô phỏng giao thoa khe Young (i = λD / a)
        </h3>
        <span
          className="rounded-lg px-2.5 py-0.5 text-xs font-bold text-white"
          style={{ backgroundColor: color }}
        >
          λ = {Math.round(lambdaUm * 1000)} nm
        </span>
      </div>

      {/* Interference fringe pattern */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full rounded-xl bg-[#090d16]"
        role="img"
        aria-label="Hệ vân sáng tối giao thoa ánh sáng khe Young"
      >
        {stripes.map((px) => {
          const posMm = ((px / screenW) * 2 - 1) * maxPosMm;
          const intensity = Math.pow(Math.cos((Math.PI * posMm) / iMm), 2);
          return (
            <rect
              key={px}
              x={padL + px}
              y={14}
              width={2.5}
              height={58}
              fill={color}
              fillOpacity={Math.max(0, Math.min(1, intensity))}
            />
          );
        })}
        {/* Center line & scale */}
        <line x1={W / 2} y1={10} x2={W / 2} y2={78} stroke="#ffffff" strokeWidth="1" strokeDasharray="3 2" strokeOpacity="0.8" />
        <text x={W / 2} y={96} textAnchor="middle" fontSize="11" fill="#e2e8f0">0 (trung tâm)</text>
        <text x={padL} y={96} fontSize="11" fill="#94a3b8">-5 mm</text>
        <text x={W - padR} y={96} textAnchor="end" fontSize="11" fill="#94a3b8">+5 mm</text>
      </svg>

      {/* Sliders */}
      <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
        <label className="space-y-1">
          <span className="flex justify-between font-semibold">
            <span>Bước sóng λ</span>
            <span>{formatNumberVN(lambdaUm, 2)} μm</span>
          </span>
          <input type="range" min={0.38} max={0.76} step={0.02} value={lambdaUm} onChange={(e) => setLambdaUm(Number(e.target.value))} className="w-full" style={{ accentColor: color }} />
        </label>
        <label className="space-y-1">
          <span className="flex justify-between font-semibold">
            <span>Hai khe a</span>
            <span>{formatNumberVN(aMm, 1)} mm</span>
          </span>
          <input type="range" min={0.5} max={2.5} step={0.1} value={aMm} onChange={(e) => setAMm(Number(e.target.value))} className="w-full accent-[var(--accent-ch2)]" />
        </label>
        <label className="space-y-1">
          <span className="flex justify-between font-semibold">
            <span>Khoảng cách D</span>
            <span>{formatNumberVN(Dm, 1)} m</span>
          </span>
          <input type="range" min={1.0} max={3.0} step={0.2} value={Dm} onChange={(e) => setDm(Number(e.target.value))} className="w-full accent-[var(--accent-ch2)]" />
        </label>
      </div>

      {/* Live readout */}
      <div className="grid grid-cols-1 gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-3 text-sm sm:grid-cols-2">
        <div>
          Khoảng vân: <strong>i = {formatNumberVN(iMm, 2)} mm</strong>
          <div className="mt-1 text-xs text-[var(--text-secondary)]">
            Vân sáng: x<sub>s1</sub>={formatNumberVN(iMm, 2)} · x<sub>s2</sub>={formatNumberVN(2 * iMm, 2)} · x<sub>s3</sub>={formatNumberVN(3 * iMm, 2)} mm
          </div>
        </div>
        <div className="text-xs text-[var(--text-secondary)] sm:text-right">
          <div className="font-semibold text-[var(--text-primary)]">Vân tối thứ n = (n − 0,5)i</div>
          x<sub>t1</sub>={formatNumberVN(0.5 * iMm, 2)} · x<sub>t2</sub>={formatNumberVN(1.5 * iMm, 2)} · x<sub>t3</sub>={formatNumberVN(2.5 * iMm, 2)} mm
        </div>
      </div>
    </div>
  );
}
