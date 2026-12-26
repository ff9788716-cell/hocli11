import { useState } from 'react';
import { formatNumberVN } from '@/lib/number-parse';

const K_COULOMB = 9e9;

function nonZeroCharge(raw: number): number {
  if (raw === 0) return 1;
  return raw;
}

export function ElectricFieldSim() {
  const [mode, setMode] = useState<'single' | 'pair'>('single');
  const [q1Uc, setQ1Uc] = useState(4); // μC (-6..+6, non-zero)
  const [q2Uc, setQ2Uc] = useState(-4); // μC (-6..+6, non-zero)
  const [rCm, setRCm] = useState(30); // cm (10..50)

  const q1 = nonZeroCharge(q1Uc);
  const q2 = nonZeroCharge(q2Uc);
  const rM = rCm / 100;

  // Field magnitude at probe distance r (in kV/m)
  const e1Kv = (K_COULOMB * Math.abs(q1 * 1e-6)) / (rM * rM) / 1000;
  // In pair mode, compute resultant E at the midpoint between Q1 and Q2 (each at distance r)
  const e2Kv = (K_COULOMB * Math.abs(q2 * 1e-6)) / (rM * rM) / 1000;
  const e1Dir = q1 > 0 ? 1 : -1; // right = +1 (away from left Q1), left = -1 (toward left Q1)
  const e2Dir = q2 > 0 ? -1 : 1; // left = -1 (away from right Q2), right = +1 (toward right Q2)
  const eMidSigned = e1Dir * e1Kv + e2Dir * e2Kv;
  const eMidAbs = Math.abs(eMidSigned);
  const pairRelation = q1 * q2 < 0 ? 'Trái dấu → hút nhau (cùng chiều tại M)' : 'Cùng dấu → đẩy nhau (ngược chiều tại M)';

  const W = 460;
  const H = 220;
  const cy = H / 2;
  const cx = W / 2;
  const q1x = mode === 'single' ? cx : 140;
  const q2x = 320;

  const singleRays = [0, 45, 90, 135, 180, 225, 270, 315];

  const renderArrowHead = (x: number, y: number, angleDeg: number, color: string, key: string) => (
    <g key={key} transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${angleDeg})`}>
      <polygon points="0,-4 8,0 0,4" fill={color} />
    </g>
  );

  const chargeColor = (q: number) => (q > 0 ? 'var(--color-error)' : 'var(--accent-ch1)');

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-page)] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-[var(--text-primary)]">
          Mô phỏng đường sức &amp; điện trường (E = k|Q|/r²)
        </h3>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setMode('single')}
            aria-pressed={mode === 'single'}
            className={`min-h-[38px] rounded-xl border px-2.5 text-xs font-bold ${
              mode === 'single'
                ? 'border-[var(--accent-ch3)] bg-[var(--accent-ch3-soft)] text-[var(--accent-ch3)]'
                : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
            }`}
          >
            1 điện tích
          </button>
          <button
            type="button"
            onClick={() => setMode('pair')}
            aria-pressed={mode === 'pair'}
            className={`min-h-[38px] rounded-xl border px-2.5 text-xs font-bold ${
              mode === 'pair'
                ? 'border-[var(--accent-ch3)] bg-[var(--accent-ch3-soft)] text-[var(--accent-ch3)]'
                : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
            }`}
          >
            2 điện tích
          </button>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full rounded-xl border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]"
        role="img"
        aria-label={mode === 'single' ? 'Đường sức quanh một điện tích điểm' : 'Đường sức của hệ hai điện tích điểm'}
      >
        {mode === 'single' ? (
          <>
            {singleRays.map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const rStart = 24;
              const rEnd = 88;
              const rArrow = 58;
              const x1 = cx + Math.cos(rad) * rStart;
              const y1 = cy + Math.sin(rad) * rStart;
              const x2 = cx + Math.cos(rad) * rEnd;
              const y2 = cy + Math.sin(rad) * rEnd;
              const ax = cx + Math.cos(rad) * rArrow;
              const ay = cy + Math.sin(rad) * rArrow;
              const arrowAngle = q1 > 0 ? deg : deg + 180;
              return (
                <g key={deg}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={chargeColor(q1)}
                    strokeWidth="2.2"
                    strokeOpacity="0.85"
                  />
                  {renderArrowHead(ax, ay, arrowAngle, chargeColor(q1), `a-${deg}`)}
                </g>
              );
            })}
            {/* Probe point M */}
            <circle cx={cx + 55 + (rCm - 10) * 1.4} cy={cy} r="5" fill="var(--color-warn)" />
            <text x={cx + 55 + (rCm - 10) * 1.4} y={cy - 10} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--color-warn)">
              M
            </text>
            {/* Central charge Q1 */}
            <circle cx={q1x} cy={cy} r="20" fill={chargeColor(q1)} />
            <text x={q1x} y={cy + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#ffffff">
              {q1 > 0 ? `+${q1}` : `${q1}`} μC
            </text>
            <text x={14} y={H - 12} fontSize="11" fill="currentColor">
              {q1 > 0 ? 'Điện tích dương: đường sức đi RA XA' : 'Điện tích âm: đường sức hướng VÀO GẦN'}
            </text>
          </>
        ) : (
          <>
            {/* Field lines between Q1 and Q2 */}
            {q1 * q2 < 0 ? (
              <>
                <line x1={q1x + 20} y1={cy} x2={q2x - 20} y2={cy} stroke="var(--accent-ch3)" strokeWidth="2.2" />
                <path d={`M ${q1x + 14} ${cy - 14} Q ${cx} ${cy - 56} ${q2x - 14} ${cy - 14}`} fill="none" stroke="var(--accent-ch3)" strokeWidth="2" />
                <path d={`M ${q1x + 14} ${cy + 14} Q ${cx} ${cy + 56} ${q2x - 14} ${cy + 14}`} fill="none" stroke="var(--accent-ch3)" strokeWidth="2" />
                <path d={`M ${q1x + 8} ${cy - 19} Q ${cx} ${cy - 92} ${q2x - 8} ${cy - 19}`} fill="none" stroke="var(--accent-ch3)" strokeWidth="1.8" strokeDasharray="5 3" />
                <path d={`M ${q1x + 8} ${cy + 19} Q ${cx} ${cy + 92} ${q2x - 8} ${cy + 19}`} fill="none" stroke="var(--accent-ch3)" strokeWidth="1.8" strokeDasharray="5 3" />
                {renderArrowHead(cx, cy, q1 > 0 ? 0 : 180, 'var(--accent-ch3)', 'pair-c')}
                {renderArrowHead(cx, cy - 35, q1 > 0 ? 0 : 180, 'var(--accent-ch3)', 'pair-t')}
                {renderArrowHead(cx, cy + 35, q1 > 0 ? 0 : 180, 'var(--accent-ch3)', 'pair-b')}
              </>
            ) : (
              <>
                <path d={`M ${q1x + 16} ${cy - 12} Q ${cx - 24} ${cy - 48} ${cx - 10} ${cy - 92}`} fill="none" stroke={chargeColor(q1)} strokeWidth="2" />
                <path d={`M ${q1x + 16} ${cy + 12} Q ${cx - 24} ${cy + 48} ${cx - 10} ${cy + 92}`} fill="none" stroke={chargeColor(q1)} strokeWidth="2" />
                <path d={`M ${q2x - 16} ${cy - 12} Q ${cx + 24} ${cy - 48} ${cx + 10} ${cy - 92}`} fill="none" stroke={chargeColor(q2)} strokeWidth="2" />
                <path d={`M ${q2x - 16} ${cy + 12} Q ${cx + 24} ${cy + 48} ${cx + 10} ${cy + 92}`} fill="none" stroke={chargeColor(q2)} strokeWidth="2" />
                <line x1={q1x - 20} y1={cy} x2={44} y2={cy} stroke={chargeColor(q1)} strokeWidth="2" />
                <line x1={q2x + 20} y1={cy} x2={W - 44} y2={cy} stroke={chargeColor(q2)} strokeWidth="2" />
                {renderArrowHead(76, cy, q1 > 0 ? 180 : 0, chargeColor(q1), 'rep-l')}
                {renderArrowHead(W - 76, cy, q2 > 0 ? 0 : 180, chargeColor(q2), 'rep-r')}
              </>
            )}

            {/* Midpoint probe M */}
            <circle cx={cx} cy={cy} r="5.5" fill="var(--color-warn)" />
            <text x={cx} y={cy - 11} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--color-warn)">
              M
            </text>
            {/* Charge Q1 */}
            <circle cx={q1x} cy={cy} r="20" fill={chargeColor(q1)} />
            <text x={q1x} y={cy + 5} textAnchor="middle" fontSize="12" fontWeight="700" fill="#ffffff">
              {q1 > 0 ? `+${q1}` : `${q1}`} μC
            </text>
            {/* Charge Q2 */}
            <circle cx={q2x} cy={cy} r="20" fill={chargeColor(q2)} />
            <text x={q2x} y={cy + 5} textAnchor="middle" fontSize="12" fontWeight="700" fill="#ffffff">
              {q2 > 0 ? `+${q2}` : `${q2}`} μC
            </text>
            <text x={14} y={H - 12} fontSize="11" fill="currentColor">
              {pairRelation}
            </text>
          </>
        )}
      </svg>

      {/* Sliders */}
      <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
        <label className="space-y-1">
          <span className="flex justify-between font-semibold">
            <span>Điện tích Q₁</span>
            <span>{q1 > 0 ? `+${q1}` : q1} μC</span>
          </span>
          <input
            type="range"
            min={-6}
            max={6}
            step={1}
            value={q1Uc}
            onChange={(e) => setQ1Uc(nonZeroCharge(Number(e.target.value)))}
            className="w-full accent-[var(--accent-ch3)]"
          />
        </label>

        {mode === 'pair' && (
          <label className="space-y-1">
            <span className="flex justify-between font-semibold">
              <span>Điện tích Q₂</span>
              <span>{q2 > 0 ? `+${q2}` : q2} μC</span>
            </span>
            <input
              type="range"
              min={-6}
              max={6}
              step={1}
              value={q2Uc}
              onChange={(e) => setQ2Uc(nonZeroCharge(Number(e.target.value)))}
              className="w-full accent-[var(--accent-ch3)]"
            />
          </label>
        )}

        <label className="space-y-1">
          <span className="flex justify-between font-semibold">
            <span>Khoảng cách r</span>
            <span>{rCm} cm</span>
          </span>
          <input
            type="range"
            min={10}
            max={50}
            step={5}
            value={rCm}
            onChange={(e) => setRCm(Number(e.target.value))}
            className="w-full accent-[var(--accent-ch3)]"
          />
        </label>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 py-2 text-sm text-[var(--text-primary)]">
        {mode === 'single' ? (
          <>
            Tại M (cách Q₁ đoạn r = {formatNumberVN(rM, 2)} m): <strong>E = {formatNumberVN(e1Kv, 1)} kV/m</strong> ·
            Chiều: <strong>{q1 > 0 ? 'ra xa Q₁' : 'hướng về Q₁'}</strong>
          </>
        ) : (
          <>
            Tại trung điểm M (cách mỗi điện tích r = {formatNumberVN(rM, 2)} m):{' '}
            <strong>E₁ = {formatNumberVN(e1Kv, 1)} kV/m</strong>, <strong>E₂ = {formatNumberVN(e2Kv, 1)} kV/m</strong> ⇒{' '}
            <strong>E<sub>M</sub> = {formatNumberVN(eMidAbs, 1)} kV/m</strong>{' '}
            {eMidAbs === 0 ? '(triệt tiêu)' : eMidSigned > 0 ? '(hướng phải)' : '(hướng trái)'}
          </>
        )}
      </div>
    </div>
  );
}
