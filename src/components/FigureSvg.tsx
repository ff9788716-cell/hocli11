import type { QuestionFigure } from '@/content/schemas';
import { formatNumberVN } from '@/lib/number-parse';

interface FigureSvgProps {
  figure: QuestionFigure;
}

export function FigureSvg({ figure }: FigureSvgProps) {
  if (figure.kind === 'ux' || figure.kind === 'xt') {
    const isUx = figure.kind === 'ux';
    const A = figure.A;
    const period = isUx ? figure.lambda : figure.T;
    const cycles = figure.cycles ?? 2;
    const phi = isUx ? 0 : figure.phiRad;
    const xLabel = isUx ? `x (${figure.unitX})` : 't (s)';
    const yLabel = isUx ? `u (${figure.unitU})` : `x (${figure.unitX})`;

    const W = 480;
    const H = 200;
    const padL = 52;
    const padR = 24;
    const padT = 26;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const midY = padT + plotH / 2;
    const ampPx = plotH * 0.37;
    const maxX = period * cycles;

    const toX = (x: number) => padL + (x / maxX) * plotW;
    const toY = (y: number) => midY - (y / A) * ampPx;

    let pathD = '';
    const samples = 100;
    for (let i = 0; i <= samples; i++) {
      const xv = (i / samples) * maxX;
      const yv = isUx
        ? A * Math.sin((2 * Math.PI * xv) / period)
        : A * Math.cos((2 * Math.PI * xv) / period + phi);
      const px = toX(xv).toFixed(1);
      const py = toY(yv).toFixed(1);
      pathD += i === 0 ? `M ${px} ${py}` : ` L ${px} ${py}`;
    }

    const ticks: { px: number; label: string }[] = [];
    for (let q = 1; q <= cycles * 2; q++) {
      const val = (q * period) / 2;
      ticks.push({ px: toX(val), label: formatNumberVN(val, 2) });
    }

    return (
      <figure className="my-3 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-2.5">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full text-[var(--text-primary)]"
          role="img"
          aria-label={figure.caption ?? `Đồ thị ${yLabel} theo ${xLabel}`}
        >
          {/* Reference lines */}
          <line x1={padL} y1={toY(A)} x2={W - padR} y2={toY(A)} stroke="currentColor" strokeOpacity="0.2" strokeDasharray="4 4" />
          <line x1={padL} y1={toY(-A)} x2={W - padR} y2={toY(-A)} stroke="currentColor" strokeOpacity="0.2" strokeDasharray="4 4" />
          {ticks.map((t, i) => (
            <line key={i} x1={t.px} y1={padT} x2={t.px} y2={H - padB} stroke="currentColor" strokeOpacity="0.12" strokeDasharray="3 3" />
          ))}
          {/* Axes */}
          <line x1={padL} y1={H - padB + 4} x2={padL} y2={padT - 8} stroke="currentColor" strokeWidth="1.5" />
          <line x1={padL - 4} y1={midY} x2={W - padR + 8} y2={midY} stroke="currentColor" strokeWidth="1.5" />
          <text x={padL + 8} y={padT - 6} fontSize="12" fontWeight="700" fill="currentColor">{yLabel}</text>
          <text x={W - padR} y={midY - 8} textAnchor="end" fontSize="12" fontWeight="700" fill="currentColor">{xLabel}</text>
          <text x={padL - 8} y={toY(A) + 4} textAnchor="end" fontSize="11" fontWeight="700" fill="var(--color-error)">+{formatNumberVN(A, 1)}</text>
          <text x={padL - 8} y={midY + 4} textAnchor="end" fontSize="11" fill="currentColor">0</text>
          <text x={padL - 8} y={toY(-A) + 4} textAnchor="end" fontSize="11" fontWeight="700" fill="var(--color-error)">-{formatNumberVN(A, 1)}</text>
          {ticks.map((t, i) => (
            <text key={i} x={t.px} y={midY + 18} textAnchor="middle" fontSize="11" fill="currentColor">{t.label}</text>
          ))}
          <path d={pathD} fill="none" stroke="var(--accent-ch2)" strokeWidth="3" strokeLinecap="round" />
        </svg>
        {figure.caption && (
          <figcaption className="mt-1.5 text-center text-sm text-[var(--text-secondary)]">
            {figure.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (figure.kind === 'mach-dien') {
    const isParallel = figure.topology === 'parallel';
    return (
      <figure className="my-3 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-2.5">
        <svg
          viewBox="0 0 420 156"
          className="h-auto w-full text-[var(--text-primary)]"
          role="img"
          aria-label={figure.caption ?? `Sơ đồ mạch điện ${isParallel ? 'song song' : 'nối tiếp'}`}
        >
          <path d="M 56 124 L 56 36 L 364 36 L 364 124 Z" fill="none" stroke="currentColor" strokeWidth="2.2" />
          {/* Source (emf, r) */}
          <rect x="148" y="106" width="124" height="36" rx="6" fill="var(--bg-card)" stroke="var(--accent-ch4)" strokeWidth="2" />
          <line x1="176" y1="112" x2="176" y2="136" stroke="var(--accent-ch4)" strokeWidth="3" />
          <line x1="186" y1="117" x2="186" y2="131" stroke="var(--accent-ch4)" strokeWidth="2" />
          <text x="228" y="129" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">
            ξ={formatNumberVN(figure.emf, 1)}V · r={formatNumberVN(figure.r, 1)}Ω
          </text>
          {/* Resistor(s) */}
          {isParallel ? (
            <>
              <rect x="156" y="23" width="108" height="26" rx="4" fill="var(--accent-ch4-soft)" stroke="var(--accent-ch4)" strokeWidth="2" />
              <text x="210" y="40" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">
                R₁ = {formatNumberVN(figure.R, 1)}Ω
              </text>
              <path d="M 124 36 L 124 74 L 296 74 L 296 36" fill="none" stroke="currentColor" strokeWidth="2" />
              <rect x="156" y="61" width="108" height="26" rx="4" fill="var(--accent-ch4-soft)" stroke="var(--accent-ch4)" strokeWidth="2" />
              <text x="210" y="78" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">
                R₂ = {formatNumberVN(figure.R, 1)}Ω
              </text>
            </>
          ) : (
            <>
              <rect x="156" y="23" width="108" height="26" rx="4" fill="var(--accent-ch4-soft)" stroke="var(--accent-ch4)" strokeWidth="2" />
              <text x="210" y="40" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">
                R = {formatNumberVN(figure.R, 1)}Ω
              </text>
            </>
          )}
          <polygon points="104,31 116,36 104,41" fill="var(--accent-ch4)" />
          <text x="82" y="84" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-ch4)">
            I
          </text>
        </svg>
        {figure.caption && (
          <figcaption className="mt-1.5 text-center text-sm text-[var(--text-secondary)]">
            {figure.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (figure.kind === 'vx') {
    const W = 420;
    const H = 200;
    const cx = W / 2;
    const cy = H / 2;
    const rx = 132;
    const ry = 66;
    const vMax = figure.omega * figure.A;
    return (
      <figure className="my-3 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-2.5">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full text-[var(--text-primary)]"
          role="img"
          aria-label={figure.caption ?? `Đồ thị elip pha v theo x`}
        >
          {/* Bounding guides */}
          <rect
            x={cx - rx}
            y={cy - ry}
            width={rx * 2}
            height={ry * 2}
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.16"
            strokeDasharray="4 4"
          />
          {/* Axes */}
          <line x1={32} y1={cy} x2={W - 24} y2={cy} stroke="currentColor" strokeWidth="1.5" />
          <line x1={cx} y1={H - 18} x2={cx} y2={16} stroke="currentColor" strokeWidth="1.5" />
          {/* Ellipse */}
          <ellipse
            cx={cx}
            cy={cy}
            rx={rx}
            ry={ry}
            fill="var(--accent-ch1-soft)"
            fillOpacity="0.35"
            stroke="var(--accent-ch1)"
            strokeWidth="3"
          />
          {/* Labels */}
          <text x={W - 22} y={cy - 8} textAnchor="end" fontSize="11" fontWeight="700" fill="currentColor">
            x ({figure.unitX})
          </text>
          <text x={cx + 8} y={22} fontSize="11" fontWeight="700" fill="currentColor">
            v ({figure.unitV})
          </text>
          <text x={cx + rx} y={cy + 16} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--color-error)">
            +{formatNumberVN(figure.A, 1)}
          </text>
          <text x={cx - rx} y={cy + 16} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--color-error)">
            -{formatNumberVN(figure.A, 1)}
          </text>
          <text x={cx - 8} y={cy - ry - 5} textAnchor="end" fontSize="11" fontWeight="700" fill="var(--accent-ch1)">
            +{formatNumberVN(vMax, 1)}
          </text>
          <text x={cx - 8} y={cy + ry + 14} textAnchor="end" fontSize="11" fontWeight="700" fill="var(--accent-ch1)">
            -{formatNumberVN(vMax, 1)}
          </text>
        </svg>
        {figure.caption && (
          <figcaption className="mt-1.5 text-center text-sm text-[var(--text-secondary)]">
            {figure.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (figure.kind === 'song-dung') {
    const isTwoFixed = figure.ends === 'two_fixed';
    const rawRatio = (2 * figure.L) / figure.lambda;
    const halfWaves = Math.max(1, isTwoFixed ? Math.round(rawRatio) : Math.max(1, Math.round(rawRatio - 0.5) + 0.5));
    const nAntinodes = isTwoFixed ? Math.max(1, Math.round(rawRatio)) : Math.max(1, Math.ceil((2 * figure.L) / figure.lambda / 2));
    const nNodes = isTwoFixed ? nAntinodes + 1 : nAntinodes;

    const W = 440;
    const H = 160;
    const padL = 30;
    const padR = 30;
    const plotW = W - padL - padR;
    const midY = H / 2 - 4;
    const ampPx = 42;
    const samples = 100;
    let pathUp = '';
    let pathDown = '';
    for (let i = 0; i <= samples; i++) {
      const frac = i / samples;
      const x = padL + frac * plotW;
      const yOff = Math.sin(frac * halfWaves * Math.PI) * ampPx;
      pathUp += i === 0 ? `M ${x.toFixed(1)} ${(midY - yOff).toFixed(1)}` : ` L ${x.toFixed(1)} ${(midY - yOff).toFixed(1)}`;
      pathDown += i === 0 ? `M ${x.toFixed(1)} ${(midY + yOff).toFixed(1)}` : ` L ${x.toFixed(1)} ${(midY + yOff).toFixed(1)}`;
    }

    const nodeXs: number[] = [];
    for (let k = 0; k < nNodes; k++) {
      const frac = k / halfWaves;
      if (frac <= 1.01) nodeXs.push(padL + frac * plotW);
    }
    const antiXs: number[] = [];
    for (let k = 0; k < nAntinodes; k++) {
      const frac = (k + 0.5) / halfWaves;
      if (frac <= 1.01) antiXs.push(padL + frac * plotW);
    }

    return (
      <figure className="my-3 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-2.5">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full text-[var(--text-primary)]"
          role="img"
          aria-label={figure.caption ?? 'Sơ đồ sóng dừng trên sợi dây'}
        >
          <line x1={padL} y1={midY} x2={W - padR} y2={midY} stroke="currentColor" strokeOpacity="0.3" strokeDasharray="4 4" />
          <rect x={padL - 7} y={midY - 34} width="7" height="68" rx="2" fill="currentColor" fillOpacity="0.55" />
          {isTwoFixed && (
            <rect x={W - padR} y={midY - 34} width="7" height="68" rx="2" fill="currentColor" fillOpacity="0.55" />
          )}
          <path d={pathUp} fill="none" stroke="var(--accent-ch2)" strokeWidth="2.8" />
          <path d={pathDown} fill="none" stroke="var(--accent-ch2)" strokeWidth="2" strokeDasharray="5 4" strokeOpacity="0.7" />
          {nodeXs.map((cx, i) => (
            <circle key={`n-${i}`} cx={cx} cy={midY} r="5" fill="var(--color-error)" />
          ))}
          {antiXs.map((cx, i) => (
            <circle key={`a-${i}`} cx={cx} cy={midY - ampPx} r="4.5" fill="var(--color-success)" />
          ))}
          <text x={padL} y={H - 10} fontSize="11" fontWeight="700" fill="var(--color-error)">● Nút ({nodeXs.length})</text>
          <text x={padL + 84} y={H - 10} fontSize="11" fontWeight="700" fill="var(--color-success)">● Bụng ({antiXs.length})</text>
          <text x={W - padR} y={H - 10} textAnchor="end" fontSize="11" fontWeight="600" fill="currentColor">
            L={formatNumberVN(figure.L, 1)}{figure.unit} · λ={formatNumberVN(figure.lambda, 1)}{figure.unit}
          </text>
        </svg>
        {figure.caption && (
          <figcaption className="mt-1.5 text-center text-sm text-[var(--text-secondary)]">
            {figure.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (figure.kind === 'giao-thoa') {
    const W = 440;
    const H = 170;
    const s1x = 136;
    const s2x = 304;
    const sy = 122;
    const rings = [26, 52, 78, 104];
    return (
      <figure className="my-3 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-2.5">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full text-[var(--text-primary)]"
          role="img"
          aria-label={figure.caption ?? 'Sơ đồ giao thoa sóng cơ hai nguồn cùng pha'}
        >
          {/* Concentric wavefronts */}
          {rings.map((r) => (
            <g key={r}>
              <circle cx={s1x} cy={sy} r={r} fill="none" stroke="var(--accent-ch2)" strokeOpacity="0.45" strokeWidth="1.4" />
              <circle cx={s2x} cy={sy} r={r} fill="none" stroke="var(--accent-ch2)" strokeOpacity="0.45" strokeWidth="1.4" />
            </g>
          ))}
          {/* Central maximum k = 0 and flanking maxima */}
          <line x1={W / 2} y1={14} x2={W / 2} y2={sy + 26} stroke="var(--color-error)" strokeWidth="2.2" />
          <path d={`M ${W / 2 - 22} ${sy + 14} Q ${W / 2 - 36} 66 ${W / 2 - 84} 16`} fill="none" stroke="var(--color-error)" strokeWidth="1.6" strokeDasharray="5 3" />
          <path d={`M ${W / 2 + 22} ${sy + 14} Q ${W / 2 + 36} 66 ${W / 2 + 84} 16`} fill="none" stroke="var(--color-error)" strokeWidth="1.6" strokeDasharray="5 3" />
          {/* Baseline S1S2 */}
          <line x1={s1x} y1={sy} x2={s2x} y2={sy} stroke="currentColor" strokeWidth="1.6" />
          <circle cx={s1x} cy={sy} r="6" fill="var(--accent-ch1)" />
          <circle cx={s2x} cy={sy} r="6" fill="var(--accent-ch1)" />
          <text x={s1x} y={sy + 22} textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">S₁</text>
          <text x={s2x} y={sy + 22} textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">S₂</text>
          <text x={W / 2} y={13} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--color-error)">k = 0 (CĐ)</text>
          <text x={W / 2} y={H - 8} textAnchor="middle" fontSize="11" fontWeight="600" fill="currentColor">
            S₁S₂ = {formatNumberVN(figure.S1S2, 1)} {figure.unit} · λ = {formatNumberVN(figure.lambda, 1)} {figure.unit}
          </text>
        </svg>
        {figure.caption && (
          <figcaption className="mt-1.5 text-center text-sm text-[var(--text-secondary)]">
            {figure.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (figure.kind === 'young') {
    const W = 440;
    const H = 160;
    const nm = Math.round(figure.lambdaUm * 1000);
    const fringeColor =
      nm < 440 ? '#7c3aed' : nm < 490 ? '#2563eb' : nm < 520 ? '#06b6d4' : nm < 565 ? '#16a34a' : nm < 590 ? '#eab308' : nm < 625 ? '#f97316' : '#ef4444';
    const iMm = (figure.lambdaUm * figure.Dm) / figure.aMm;
    const slitX = 94;
    const screenX = 356;
    const cy = 76;
    const fringeYs = [28, 44, 60, 76, 92, 108, 124];

    return (
      <figure className="my-3 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-2.5">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full text-[var(--text-primary)]"
          role="img"
          aria-label={figure.caption ?? 'Sơ đồ thí nghiệm giao thoa khe Young'}
        >
          {/* Slit plate with two openings */}
          <rect x={slitX - 4} y={18} width="8" height="32" fill="currentColor" fillOpacity="0.65" />
          <rect x={slitX - 4} y={60} width="8" height="32" fill="currentColor" fillOpacity="0.65" />
          <rect x={slitX - 4} y={102} width="8" height="32" fill="currentColor" fillOpacity="0.65" />
          <text x={slitX - 12} y={56} textAnchor="end" fontSize="11" fontWeight="700" fill="currentColor">S₁</text>
          <text x={slitX - 12} y={100} textAnchor="end" fontSize="11" fontWeight="700" fill="currentColor">S₂</text>
          <text x={42} y={cy + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--accent-ch2)">
            a={formatNumberVN(figure.aMm, 1)}mm
          </text>
          {/* Rays to center O */}
          <line x1={slitX + 4} y1={55} x2={screenX - 8} y2={cy} stroke={fringeColor} strokeWidth="1.5" strokeDasharray="4 3" />
          <line x1={slitX + 4} y1={97} x2={screenX - 8} y2={cy} stroke={fringeColor} strokeWidth="1.5" strokeDasharray="4 3" />
          {/* Distance D line */}
          <line x1={slitX} y1={142} x2={screenX - 8} y2={142} stroke="currentColor" strokeWidth="1.3" strokeDasharray="3 3" />
          <text x={(slitX + screenX) / 2} y={154} textAnchor="middle" fontSize="11" fontWeight="600" fill="currentColor">
            D = {formatNumberVN(figure.Dm, 1)} m · λ = {nm} nm · i = {formatNumberVN(iMm, 2)} mm
          </text>
          {/* Dark screen + bright fringes */}
          <rect x={screenX - 8} y={18} width="26" height="116" rx="4" fill="#090d16" />
          {fringeYs.map((fy, idx) => (
            <rect
              key={fy}
              x={screenX - 4}
              y={fy - 3.5}
              width="18"
              height="7"
              rx="2"
              fill={fringeColor}
              fillOpacity={idx === 3 ? 1 : 0.72}
            />
          ))}
          <text x={screenX + 26} y={cy + 4} fontSize="10" fontWeight="700" fill="currentColor">O (k=0)</text>
        </svg>
        {figure.caption && (
          <figcaption className="mt-1.5 text-center text-sm text-[var(--text-secondary)]">
            {figure.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  return null;
}
