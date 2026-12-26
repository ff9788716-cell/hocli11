import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { formatNumberVN } from '@/lib/number-parse';

export function OscillationSim() {
  const [A, setA] = useState(6); // cm (2..10)
  const [omegaPi, setOmegaPi] = useState(2); // rad/s multiple of π (1..4)
  const [phiPi, setPhiPi] = useState(0); // rad multiple of π (-1..1 step 0.25)
  const [showV, setShowV] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    if (!playing) return;

    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setT((prev) => (prev + dt) % 4);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const omega = omegaPi * Math.PI;
  const phi = phiPi * Math.PI;
  const T = 2 / omegaPi;
  const xNow = A * Math.cos(omega * t + phi);
  const vMax = omega * A;
  const vNow = -vMax * Math.sin(omega * t + phi);

  // SVG layout
  const W = 460;
  const H = 200;
  const padL = 44;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const midY = padT + plotH / 2;
  const maxT = 2.0;
  const ampPx = plotH * 0.38;

  const toX = (time: number) => padL + (time / maxT) * plotW;
  const toY = (val: number, max: number) => midY - (val / max) * ampPx;

  let pathX = '';
  let pathV = '';
  const samples = 120;
  for (let i = 0; i <= samples; i++) {
    const tv = (i / samples) * maxT;
    const xv = A * Math.cos(omega * tv + phi);
    const vv = -vMax * Math.sin(omega * tv + phi);
    const px = toX(tv).toFixed(1);
    pathX += i === 0 ? `M ${px} ${toY(xv, 10).toFixed(1)}` : ` L ${px} ${toY(xv, 10).toFixed(1)}`;
    pathV += i === 0 ? `M ${px} ${toY(vv, vMax).toFixed(1)}` : ` L ${px} ${toY(vv, vMax).toFixed(1)}`;
  }

  const tClamped = t % maxT;
  const massPosPct = 50 + (xNow / 10) * 42;

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-page)] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-[var(--text-primary)]">
          Mô phỏng dao động điều hoà (x–t &amp; v–t)
        </h3>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--accent-ch1)] px-3 text-sm font-bold text-[var(--accent-ch1-ink)]"
          >
            {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
            <span>{playing ? 'Tạm dừng' : 'Chạy'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setT(0);
            }}
            aria-label="Đặt lại mô phỏng"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Horizontal spring-mass track */}
      <div className="relative h-12 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-card)]">
        <div className="absolute left-4 right-4 top-1/2 h-0.5 -translate-y-1/2 bg-[var(--border)]" />
        <div className="absolute left-1/2 top-1 bottom-1 w-px bg-[var(--accent-ch1)]/40" />
        <div
          className="absolute top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent-ch1)] shadow"
          style={{ left: `${massPosPct}%` }}
          aria-hidden="true"
        />
      </div>

      {/* SVG Graph */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full text-[var(--text-primary)]"
        role="img"
        aria-label="Đồ thị li độ x theo thời gian t"
      >
        <line x1={padL} y1={midY} x2={W - padR} y2={midY} stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.6" />
        <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.6" />
        <text x={padL + 6} y={padT + 8} fontSize="11" fontWeight="700" fill="currentColor">x (cm)</text>
        <text x={W - padR} y={midY + 15} textAnchor="end" fontSize="11" fill="currentColor">t (s)</text>
        <text x={padL - 6} y={toY(A, 10) + 4} textAnchor="end" fontSize="10" fill="var(--accent-ch1)">+{A}</text>
        <text x={padL - 6} y={toY(-A, 10) + 4} textAnchor="end" fontSize="10" fill="var(--accent-ch1)">-{A}</text>

        <path d={pathX} fill="none" stroke="var(--accent-ch1)" strokeWidth="2.5" />
        {showV && <path d={pathV} fill="none" stroke="var(--color-warn)" strokeWidth="2" strokeDasharray="5 3" />}
        <line x1={toX(tClamped)} y1={padT} x2={toX(tClamped)} y2={H - padB} stroke="var(--color-error)" strokeWidth="1.5" strokeDasharray="3 3" />
        <circle cx={toX(tClamped)} cy={toY(xNow, 10)} r="5" fill="var(--accent-ch1)" />
      </svg>

      {/* Sliders */}
      <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
        <label className="space-y-1">
          <span className="flex justify-between font-semibold">
            <span>Biên độ A</span>
            <span>{A} cm</span>
          </span>
          <input type="range" min={2} max={10} step={1} value={A} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-[var(--accent-ch1)]" />
        </label>
        <label className="space-y-1">
          <span className="flex justify-between font-semibold">
            <span>Tần số góc ω</span>
            <span>{omegaPi}π rad/s</span>
          </span>
          <input type="range" min={1} max={4} step={0.5} value={omegaPi} onChange={(e) => setOmegaPi(Number(e.target.value))} className="w-full accent-[var(--accent-ch1)]" />
        </label>
        <label className="space-y-1">
          <span className="flex justify-between font-semibold">
            <span>Pha đầu φ</span>
            <span>{formatNumberVN(phiPi, 2)}π rad</span>
          </span>
          <input type="range" min={-1} max={1} step={0.25} value={phiPi} onChange={(e) => setPhiPi(Number(e.target.value))} className="w-full accent-[var(--accent-ch1)]" />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <label className="inline-flex min-h-[36px] items-center gap-2 font-semibold text-[var(--text-primary)]">
          <input
            type="checkbox"
            checked={showV}
            onChange={(e) => setShowV(e.target.checked)}
            className="h-4 w-4 accent-[var(--color-warn)]"
          />
          <span>Hiện đường vận tốc v–t</span>
        </label>
        <div className="text-[var(--text-secondary)]">
          T = <strong>{formatNumberVN(T, 2)} s</strong> · x = <strong>{formatNumberVN(xNow, 1)} cm</strong>
          {showV ? ` · v = ${formatNumberVN(vNow, 1)} cm/s` : ''}
        </div>
      </div>
    </div>
  );
}
