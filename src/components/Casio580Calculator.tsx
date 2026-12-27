import { useState } from 'react';
import { Copy, Delete } from 'lucide-react';
import { evaluateCasio, type AngleMode } from '@/lib/casio-eval';

interface CasioKey {
  label: string;
  shiftLabel?: string;
  token?: string;
  shiftToken?: string;
  action?: 'shift' | 'mode' | 'sd' | 'del' | 'ac' | 'eq' | 'copy';
  tone?: 'ctrl' | 'sci' | 'num' | 'op' | 'eq' | 'shift';
}

const ROWS: CasioKey[][] = [
  [
    { label: 'SHIFT', action: 'shift', tone: 'shift' },
    { label: 'R/D', action: 'mode', tone: 'ctrl' },
    { label: 'S⇔D', action: 'sd', tone: 'ctrl' },
    { label: 'DEL', action: 'del', tone: 'ctrl' },
    { label: 'AC', action: 'ac', tone: 'ctrl' },
  ],
  [
    { label: 'x⁻¹', token: '⁻¹', shiftLabel: '|x|', shiftToken: 'abs(', tone: 'sci' },
    { label: '√', token: '√(', shiftLabel: 'x²', shiftToken: '²', tone: 'sci' },
    { label: 'x²', token: '²', shiftLabel: 'xʸ', shiftToken: '^', tone: 'sci' },
    { label: 'xʸ', token: '^', shiftLabel: '10ˣ', shiftToken: '10^', tone: 'sci' },
    { label: 'log', token: 'log(', shiftLabel: 'eˣ', shiftToken: 'e^', tone: 'sci' },
  ],
  [
    { label: 'ln', token: 'ln(', shiftLabel: 'e', shiftToken: 'e', tone: 'sci' },
    { label: 'sin', token: 'sin(', shiftLabel: 'sin⁻¹', shiftToken: 'sin⁻¹(', tone: 'sci' },
    { label: 'cos', token: 'cos(', shiftLabel: 'cos⁻¹', shiftToken: 'cos⁻¹(', tone: 'sci' },
    { label: 'tan', token: 'tan(', shiftLabel: 'tan⁻¹', shiftToken: 'tan⁻¹(', tone: 'sci' },
    { label: '(-)', token: '−', shiftLabel: 'π', shiftToken: 'π', tone: 'sci' },
  ],
  [
    { label: '(', token: '(', tone: 'sci' },
    { label: ')', token: ')', tone: 'sci' },
    { label: 'π', token: 'π', tone: 'sci' },
    { label: 'Ans', token: 'Ans', tone: 'sci' },
    { label: '÷', token: '÷', tone: 'op' },
  ],
  [
    { label: '7', token: '7', tone: 'num' },
    { label: '8', token: '8', tone: 'num' },
    { label: '9', token: '9', tone: 'num' },
    { label: '×10ˣ', token: '×10^', tone: 'sci' },
    { label: '×', token: '×', tone: 'op' },
  ],
  [
    { label: '4', token: '4', tone: 'num' },
    { label: '5', token: '5', tone: 'num' },
    { label: '6', token: '6', tone: 'num' },
    { label: '0', token: '0', tone: 'num' },
    { label: '−', token: '−', tone: 'op' },
  ],
  [
    { label: '1', token: '1', tone: 'num' },
    { label: '2', token: '2', tone: 'num' },
    { label: '3', token: '3', tone: 'num' },
    { label: '.', token: '.', tone: 'num' },
    { label: '+', token: '+', tone: 'op' },
  ],
];

const KEY_TONE: Record<NonNullable<CasioKey['tone']>, string> = {
  shift: 'border-[#b45309] bg-[#fef3c7] text-[#78350f] dark:border-[#fbbf24] dark:bg-[#451a03] dark:text-[#fde68a]',
  ctrl: 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)]',
  sci: 'border-[var(--border)] bg-[#1e293b] text-[#f8fafc] dark:bg-[#1e293b] dark:text-[#f1f5f9]',
  num: 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]',
  op: 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]',
  eq: 'border-[var(--accent-ch1)] bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]',
};

export function Casio580Calculator() {
  const [expr, setExpr] = useState('');
  const [ans, setAns] = useState(0);
  const [angleMode, setAngleMode] = useState<AngleMode>('RAD');
  const [shiftOn, setShiftOn] = useState(false);
  const [showFraction, setShowFraction] = useState(true);
  const [displayDecimal, setDisplayDecimal] = useState('0');
  const [displayFraction, setDisplayFraction] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const insertToken = (tok: string) => {
    setErrorText(null);
    setExpr((prev) => prev + tok);
    setShiftOn(false);
  };

  const handleDel = () => {
    setErrorText(null);
    setExpr((prev) => {
      for (const multi of ['sin⁻¹(', 'cos⁻¹(', 'tan⁻¹(', '×10^', 'sqrt(', 'sin(', 'cos(', 'tan(', 'log(', 'abs(', 'Ans', 'ln(', '⁻¹']) {
        if (prev.endsWith(multi)) return prev.slice(0, -multi.length);
      }
      return prev.slice(0, -1);
    });
  };

  const handleEval = () => {
    if (!expr.trim()) return;
    const res = evaluateCasio(expr, angleMode, ans);
    if (!res.ok) {
      setErrorText(res.error);
      setDisplayFraction(null);
      return;
    }
    setErrorText(null);
    setAns(res.value);
    setDisplayDecimal(res.decimal);
    setDisplayFraction(res.fraction);
    setShowFraction(Boolean(res.fraction));
    setShiftOn(false);
  };

  const handleCopy = async () => {
    const textToCopy = errorText ? '' : (showFraction && displayFraction ? displayFraction : displayDecimal);
    if (!textToCopy) return;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handlePress = (key: CasioKey) => {
    if (key.action === 'shift') {
      setShiftOn((s) => !s);
      return;
    }
    if (key.action === 'mode') {
      setAngleMode((m) => (m === 'RAD' ? 'DEG' : 'RAD'));
      setShiftOn(false);
      return;
    }
    if (key.action === 'sd') {
      if (displayFraction) setShowFraction((v) => !v);
      setShiftOn(false);
      return;
    }
    if (key.action === 'del') {
      handleDel();
      return;
    }
    if (key.action === 'ac') {
      setExpr('');
      setDisplayDecimal('0');
      setDisplayFraction(null);
      setErrorText(null);
      setShiftOn(false);
      return;
    }
    if (key.action === 'eq') {
      handleEval();
      return;
    }
    const chosen = shiftOn && key.shiftToken ? key.shiftToken : key.token;
    if (chosen) insertToken(chosen);
  };

  const shownResult = errorText ?? (showFraction && displayFraction ? displayFraction : displayDecimal);

  return (
    <div className="space-y-3">
      {/* Body */}
      <div className="rounded-2xl border-2 border-[#334155] bg-[#0f172a] p-3 text-white shadow-sm">
        <div className="mb-2 flex items-center justify-between text-xs font-bold tracking-wide text-[#cbd5e1]">
          <span>CASIO fx-580VN X (Mô phỏng)</span>
          <span className="rounded bg-[#1e293b] px-1.5 py-0.5 text-[11px] text-[#93c5fd]">
            NATURAL-V.P.A.M.
          </span>
        </div>

        {/* LCD Screen */}
        <div className="mb-3 rounded-xl border-2 border-[#475569] bg-[#dbeafe] p-2.5 text-[#0f172a] dark:bg-[#cbd5e1]">
          <div className="mb-1 flex items-center justify-between gap-2 text-[11px] font-bold">
            <div className="flex items-center gap-1.5">
              <span
                className={`rounded px-1.5 py-0.5 ${
                  shiftOn ? 'bg-[#b45309] text-white' : 'bg-[#bfdbfe] text-[#475569]'
                }`}
              >
                S
              </span>
              <span className="rounded bg-[#0f172a] px-1.5 py-0.5 text-white">
                {angleMode === 'RAD' ? 'R · RAD' : 'D · DEG'}
              </span>
              {displayFraction && !errorText && (
                <span className="rounded bg-[#0e7490] px-1.5 py-0.5 text-white">
                  {showFraction ? 'Phân số' : 'Thập phân'}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex min-h-[28px] items-center gap-1 rounded bg-[#0f172a]/10 px-2 text-[11px] font-bold text-[#0f172a] hover:bg-[#0f172a]/20"
              aria-label="Sao chép kết quả máy tính"
            >
              <Copy className="h-3 w-3" aria-hidden="true" />
              <span>{copied ? 'Đã chép' : 'Chép'}</span>
            </button>
          </div>

          <div
            data-testid="casio-expr"
            className="min-h-[26px] overflow-x-auto whitespace-nowrap font-mono text-base font-semibold text-[#1e293b]"
          >
            {expr || ' '}
          </div>
          <div
            data-testid="casio-result"
            aria-live="polite"
            className={`mt-1 min-h-[34px] overflow-x-auto whitespace-nowrap text-right font-mono text-2xl font-bold ${
              errorText ? 'text-[#b91c1c]' : 'text-[#020617]'
            }`}
          >
            {shownResult}
          </div>
        </div>

        {/* 5-column Keypad */}
        <div className="space-y-1.5">
          {ROWS.map((row, rIdx) => (
            <div key={rIdx} className="grid grid-cols-5 gap-1.5">
              {row.map((key) => {
                const isShiftActive = key.action === 'shift' && shiftOn;
                const displayLbl = shiftOn && key.shiftLabel ? key.shiftLabel : key.label;
                return (
                  <button
                    key={`${rIdx}-${key.label}`}
                    type="button"
                    onClick={() => handlePress(key)}
                    aria-label={key.action === 'del' ? 'Xóa 1 ký tự' : displayLbl}
                    aria-pressed={key.action === 'shift' ? shiftOn : undefined}
                    className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl border px-0.5 text-sm font-bold transition-transform active:scale-95 ${
                      KEY_TONE[key.tone ?? 'num']
                    } ${isShiftActive ? 'ring-2 ring-[#fbbf24]' : ''}`}
                  >
                    {key.shiftLabel && !shiftOn && (
                      <span className="text-[9px] leading-none text-[#fbbf24]">{key.shiftLabel}</span>
                    )}
                    <span className="inline-flex items-center gap-0.5 leading-tight">
                      {key.action === 'del' && <Delete className="h-3.5 w-3.5" aria-hidden="true" />}
                      {displayLbl}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}

          {/* Bottom wide "=" row */}
          <div className="grid grid-cols-5 gap-1.5">
            <button
              type="button"
              onClick={() => insertToken('3×10^8')}
              className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[#1e293b] px-1 text-xs font-bold text-[#93c5fd]"
              title="Nhập nhanh tốc độ ánh sáng c = 3×10^8"
            >
              c (3·10⁸)
            </button>
            <button
              type="button"
              onClick={() => insertToken('2π')}
              className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[#1e293b] px-1 text-sm font-bold text-[#f8fafc]"
            >
              2π
            </button>
            <button
              type="button"
              onClick={() => insertToken(',')}
              className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-1 text-sm font-bold text-[var(--text-primary)]"
            >
              ,
            </button>
            <button
              type="button"
              onClick={handleEval}
              className={`col-span-2 min-h-[44px] rounded-xl border text-lg font-bold transition-transform active:scale-95 ${KEY_TONE.eq}`}
            >
              =
            </button>
          </div>
        </div>
      </div>

      {/* Tips for physics students */}
      <div className="rounded-xl border border-[var(--color-warn)] bg-[var(--color-warn-soft)] p-3 text-sm text-[var(--text-primary)]">
        <strong>Mẹo bấm Vật lí 11:</strong> Bật <strong>R · RAD</strong> khi bấm{' '}
        <code>cos(ωt + φ)</code> có <code>π</code>. Phím <strong>×10ˣ</strong> gắn chặt với số như Casio 580 thật (bấm{' '}
        <code>3 ×10^ 8 ÷ 150 ×10^ 6 =</code> ra thẳng <strong>2</strong>!). Bấm <strong>S⇔D</strong> để đổi phân số / bội <code>π</code> ↔ thập phân.
      </div>
    </div>
  );
}
