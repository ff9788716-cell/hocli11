import { useState } from 'react';
import { formatNumberVN } from '@/lib/number-parse';

export function StandingWaveSim() {
  const [ends, setEnds] = useState<'two_fixed' | 'one_free'>('two_fixed');
  const [n, setN] = useState(3); // 1..5
  const [L, setL] = useState(60); // cm (40..120)

  const lambda = ends === 'two_fixed' ? (2 * L) / n : (4 * L) / (2 * n - 1);
  const antinodes = n;
  const nodes = ends === 'two_fixed' ? n + 1 : n;

  const W = 460;
  const H = 160;
  const padL = 28;
  const padR = 28;
  const plotW = W - padL - padR;
  const midY = H / 2;
  const ampPx = 46;

  const kWave =
    ends === 'two_fixed' ? (n * Math.PI) / plotW : (((2 * n - 1) * Math.PI) / 2) / plotW;

  let pathUp = '';
  let pathDown = '';
  const samples = 120;
  for (let i = 0; i <= samples; i++) {
    const dx = (i / samples) * plotW;
    const x = padL + dx;
    const yOff = Math.sin(kWave * dx) * ampPx;
    pathUp += i === 0 ? `M ${x.toFixed(1)} ${(midY - yOff).toFixed(1)}` : ` L ${x.toFixed(1)} ${(midY - yOff).toFixed(1)}`;
    pathDown += i === 0 ? `M ${x.toFixed(1)} ${(midY + yOff).toFixed(1)}` : ` L ${x.toFixed(1)} ${(midY + yOff).toFixed(1)}`;
  }

  const nodeCoords: number[] = [];
  for (let j = 0; j < nodes; j++) {
    const dist =
      ends === 'two_fixed'
        ? (j / (nodes - 1 || 1)) * plotW
        : ((2 * j) / (2 * n - 1)) * plotW;
    nodeCoords.push(padL + dist);
  }

  const antiCoords: number[] = [];
  for (let j = 0; j < antinodes; j++) {
    const dist =
      ends === 'two_fixed'
        ? ((j + 0.5) / n) * plotW
        : ((2 * j + 1) / (2 * n - 1)) * plotW;
    antiCoords.push(padL + dist);
  }

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-page)] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-[var(--text-primary)]">
          Mô phỏng sóng dừng trên sợi dây
        </h3>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setEnds('two_fixed')}
            aria-pressed={ends === 'two_fixed'}
            className={`min-h-[38px] rounded-xl border px-2.5 text-xs font-bold ${
              ends === 'two_fixed'
                ? 'border-[var(--accent-ch2)] bg-[var(--accent-ch2-soft)] text-[var(--accent-ch2)]'
                : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
            }`}
          >
            2 đầu cố định
          </button>
          <button
            type="button"
            onClick={() => setEnds('one_free')}
            aria-pressed={ends === 'one_free'}
            className={`min-h-[38px] rounded-xl border px-2.5 text-xs font-bold ${
              ends === 'one_free'
                ? 'border-[var(--accent-ch2)] bg-[var(--accent-ch2-soft)] text-[var(--accent-ch2)]'
                : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
            }`}
          >
            1 đầu tự do
          </button>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full text-[var(--text-primary)]"
        role="img"
        aria-label="Mô phỏng sóng dừng với nút và bụng"
      >
        <line x1={padL} y1={midY} x2={W - padR} y2={midY} stroke="currentColor" strokeOpacity="0.3" strokeDasharray="4 4" />
        {/* Fixed wall left */}
        <rect x={padL - 8} y={midY - 36} width="8" height="72" rx="2" fill="currentColor" fillOpacity="0.5" />
        {/* Fixed wall right (only for two_fixed) */}
        {ends === 'two_fixed' && (
          <rect x={W - padR} y={midY - 36} width="8" height="72" rx="2" fill="currentColor" fillOpacity="0.5" />
        )}
        <path d={pathUp} fill="none" stroke="var(--accent-ch2)" strokeWidth="2.8" />
        <path d={pathDown} fill="none" stroke="var(--accent-ch2)" strokeWidth="2" strokeDasharray="5 4" strokeOpacity="0.7" />
        {nodeCoords.map((cx, i) => (
          <circle key={`n-${i}`} cx={cx} cy={midY} r="5.5" fill="var(--color-error)" />
        ))}
        {antiCoords.map((cx, i) => (
          <circle key={`a-${i}`} cx={cx} cy={midY - ampPx} r="4.5" fill="var(--color-success)" />
        ))}
        <text x={padL} y={H - 8} fontSize="11" fill="var(--color-error)" fontWeight="700">● Nút ({nodes})</text>
        <text x={padL + 90} y={H - 8} fontSize="11" fill="var(--color-success)" fontWeight="700">● Bụng ({antinodes})</text>
        <text x={W - padR} y={H - 8} textAnchor="end" fontSize="11" fill="currentColor">L = {L} cm</text>
      </svg>

      <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
        <label className="space-y-1">
          <span className="flex justify-between font-semibold">
            <span>Số bụng sóng (n)</span>
            <span>{n} bụng</span>
          </span>
          <input type="range" min={1} max={5} step={1} value={n} onChange={(e) => setN(Number(e.target.value))} className="w-full accent-[var(--accent-ch2)]" />
        </label>
        <label className="space-y-1">
          <span className="flex justify-between font-semibold">
            <span>Chiều dài dây L</span>
            <span>{L} cm</span>
          </span>
          <input type="range" min={40} max={120} step={10} value={L} onChange={(e) => setL(Number(e.target.value))} className="w-full accent-[var(--accent-ch2)]" />
        </label>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 py-2 text-sm text-[var(--text-primary)]">
        Bước sóng <strong>λ = {formatNumberVN(lambda, 1)} cm</strong> · Số bụng: <strong>{antinodes}</strong> · Số nút: <strong>{nodes}</strong>
      </div>
    </div>
  );
}
