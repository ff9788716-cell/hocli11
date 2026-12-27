import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronDown, ChevronUp, Copy, HelpCircle, Info } from 'lucide-react';
import {
  evaluateCasio,
  formatCasioDMS,
  formatCasioDecimal,
  formatCasioDisplay,
  formatCasioEng,
  primeFactorize,
  solveEquation,
  solveQuadratic,
  type AngleMode,
  type CasioVars,
  type DisplayFormatMode,
} from '@/lib/casio-eval';
import {
  ALL_CASIO_KEYS,
  ATOMIC_TOKENS,
  DPAD_KEYS,
  NUM_ROWS,
  PHYSICS_CONSTANTS,
  PHYSICS_CONVERSIONS,
  SCI_ROWS,
  TOP_LEFT_KEYS,
  TOP_RIGHT_KEYS,
  type CasioKeyAction,
  type CasioKeySpec,
} from '@/lib/casio-keys';

type LcdMode =
  | 'calc'
  | 'menu'
  | 'setup'
  | 'optn'
  | 'const'
  | 'conv'
  | 'reset'
  | 'rcl'
  | 'calc_prompt'
  | 'table'
  | 'eqn';

interface HistoryItem {
  expr: string;
  result: string;
}

const VAR_BY_KEY_ID: Record<string, keyof CasioVars> = {
  neg: 'A',
  dms: 'B',
  inv: 'C',
  sin: 'D',
  cos: 'E',
  tan: 'F',
  rparen: 'X',
  sd: 'Y',
  mplus: 'M',
};

const VAR_LIST: (keyof CasioVars)[] = ['A', 'B', 'C', 'D', 'E', 'F', 'X', 'Y', 'M'];

function stepLeft(expr: string, pos: number): number {
  if (pos <= 0) return 0;
  const before = expr.slice(0, pos);
  for (const tok of ATOMIC_TOKENS) {
    if (before.endsWith(tok)) return pos - tok.length;
  }
  return pos - 1;
}

function stepRight(expr: string, pos: number): number {
  if (pos >= expr.length) return expr.length;
  const after = expr.slice(pos);
  for (const tok of ATOMIC_TOKENS) {
    if (after.startsWith(tok)) return pos + tok.length;
  }
  return pos + 1;
}

function renderKeyTone(tone: CasioKeySpec['capTone'], activeRing = false): string {
  const ring = activeRing ? ' ring-2 ring-[#facc15]' : '';
  switch (tone) {
    case 'shift':
      return `border border-[#92400e] border-b-2 border-b-[#451a03] bg-gradient-to-b from-[#3b3f4a] to-[#242830] text-[#facc15] ${ring}`;
    case 'alpha':
      return `border border-[#9f1239] border-b-2 border-b-[#4c0519] bg-gradient-to-b from-[#3b3f4a] to-[#242830] text-[#fb7185] ${ring}`;
    case 'on':
      return `border border-[#475569] border-b-2 border-b-[#0f172a] bg-gradient-to-b from-[#475569] to-[#293240] text-white ${ring}`;
    case 'metallic':
      return `border border-[#475569] border-b-2 border-b-[#0f172a] bg-gradient-to-b from-[#3a414f] to-[#232833] text-[#f1f5f9] ${ring}`;
    case 'sci':
      return `border border-[#333a47] border-b-2 border-b-[#0a0c10] bg-gradient-to-b from-[#2b313c] to-[#1b1f27] text-[#f8fafc] ${ring}`;
    case 'blue':
      return `border border-[#1d4ed8] border-b-2 border-b-[#1e3a8a] bg-gradient-to-b from-[#3b82f6] to-[#2563eb] text-white ${ring}`;
    case 'op':
      return `border border-[#94a3b8] border-b-2 border-b-[#64748b] bg-gradient-to-b from-[#e2e8f0] to-[#cbd5e1] text-[#0f172a] ${ring}`;
    case 'eq':
      return `border border-[#4338ca] border-b-2 border-b-[#312e81] bg-gradient-to-b from-[#e0e7ff] to-[#c7d2fe] text-[#1e1b4b] ${ring}`;
    case 'num':
    default:
      return `border border-[#cbd5e1] border-b-2 border-b-[#94a3b8] bg-gradient-to-b from-[#ffffff] to-[#e2e8f0] text-[#0f172a] ${ring}`;
  }
}

export function Casio580Calculator() {
  const [inspectMode, setInspectMode] = useState(false);
  const [inspectedKey, setInspectedKey] = useState<CasioKeySpec>(
    ALL_CASIO_KEYS.find((k) => k.id === 'exp10') ?? ALL_CASIO_KEYS[0],
  );
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideTab, setGuideTab] = useState<'control' | 'sci' | 'num' | 'tips'>('control');

  // Physical calculator state
  const [poweredOn, setPoweredOn] = useState(true);
  const [lcdMode, setLcdMode] = useState<LcdMode>('calc');
  const [expr, setExpr] = useState('');
  const [cursorPos, setCursorPos] = useState(0);
  const [ans, setAns] = useState(0);
  const [vars, setVars] = useState<CasioVars>({ M: 0 });
  const [angleMode, setAngleMode] = useState<AngleMode>('RAD');
  const [formatMode, setFormatMode] = useState<DisplayFormatMode>('Norm');
  const [shiftOn, setShiftOn] = useState(false);
  const [alphaOn, setAlphaOn] = useState(false);
  const [stoPending, setStoPending] = useState(false);

  // Result display state
  const [lastVal, setLastVal] = useState<number | null>(null);
  const [displayDecimal, setDisplayDecimal] = useState('0');
  const [displayFraction, setDisplayFraction] = useState<string | null>(null);
  const [extraLine, setExtraLine] = useState<string | null>(null);
  const [customResult, setCustomResult] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [showFraction, setShowFraction] = useState(true);
  const [engStep, setEngStep] = useState(0);
  const [dmsActive, setDmsActive] = useState(false);
  const [copied, setCopied] = useState(false);

  // History
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [histIdx, setHistIdx] = useState(-1);

  // Interactive CALC / TABLE / EQN sub-forms
  const [calcXInput, setCalcXInput] = useState('1');
  const [tableExpr, setTableExpr] = useState('x² + 1');
  const [tableStart, setTableStart] = useState('0');
  const [tableEnd, setTableEnd] = useState('4');
  const [tableStep, setTableStep] = useState('1');
  const [eqnA, setEqnA] = useState('1');
  const [eqnB, setEqnB] = useState('-5');
  const [eqnC, setEqnC] = useState('6');

  const wrapperRef = useRef<HTMLDivElement>(null);

  const clearModifiers = () => {
    setShiftOn(false);
    setAlphaOn(false);
    setStoPending(false);
  };

  const resetSpecialView = () => {
    setCustomResult(null);
    setExtraLine(null);
    setErrorText(null);
    setEngStep(0);
    setDmsActive(false);
  };

  const insertAtCursor = (tok: string) => {
    resetSpecialView();
    setExpr((prev) => {
      const next = prev.slice(0, cursorPos) + tok + prev.slice(cursorPos);
      return next;
    });
    setCursorPos((p) => p + tok.length);
    clearModifiers();
  };

  const handleDel = () => {
    resetSpecialView();
    setExpr((prev) => {
      const prevPos = stepLeft(prev, cursorPos);
      setCursorPos(prevPos);
      return prev.slice(0, prevPos) + prev.slice(cursorPos);
    });
    clearModifiers();
  };

  const runEval = (forceApprox = false, overrideExpr?: string, overrideVars?: CasioVars) => {
    const targetExpr = (overrideExpr ?? expr).trim();
    if (!targetExpr) return;
    const activeVars = overrideVars ?? vars;
    const res = evaluateCasio(targetExpr, angleMode, ans, activeVars);
    clearModifiers();
    setEngStep(0);
    setDmsActive(false);
    setCustomResult(null);

    if (!res.ok) {
      setErrorText(res.error);
      setDisplayFraction(null);
      setExtraLine(null);
      return;
    }

    setErrorText(null);
    setLastVal(res.value);
    setVars((prev) => ({
      ...prev,
      PreAns: ans,
      ...(res.sideVars ?? {}),
    }));
    setAns(res.value);

    const formattedDec = formatCasioDisplay(res.value, formatMode);
    setDisplayDecimal(formattedDec);
    setDisplayFraction(res.fraction);
    setExtraLine(res.extraDisplay ?? null);
    setShowFraction(!forceApprox && formatMode === 'Norm' && Boolean(res.fraction));

    const histOut = res.extraDisplay ?? (!forceApprox && res.fraction ? res.fraction : formattedDec);
    setHistory((prev) => [{ expr: targetExpr, result: histOut }, ...prev.slice(0, 19)]);
    setHistIdx(-1);
  };

  const runSolve = () => {
    const target = expr.trim();
    clearModifiers();
    if (!target) {
      setErrorText('Syntax ERROR');
      return;
    }
    const solved = solveEquation(target, vars.X ?? 1, angleMode, vars);
    if (!solved.ok) {
      setErrorText(solved.error);
      setCustomResult(null);
      setExtraLine(null);
      return;
    }
    const rootStr = formatCasioDisplay(solved.root, formatMode);
    setErrorText(null);
    setLastVal(solved.root);
    setVars((prev) => ({ ...prev, PreAns: ans, X: solved.root }));
    setAns(solved.root);
    setDisplayDecimal(rootStr);
    setDisplayFraction(null);
    setCustomResult(`x = ${rootStr}`);
    setExtraLine(`L − R = ${solved.residual < 1e-8 ? '0' : solved.residual.toExponential(1)}`);
    setHistory((prev) => [{ expr: `SOLVE(${target})`, result: `x = ${rootStr}` }, ...prev.slice(0, 19)]);
  };

  const handleConversionPick = (factor: number, label: string) => {
    const baseVal = expr.trim()
      ? evaluateCasio(expr, angleMode, ans, vars)
      : lastVal !== null
        ? { ok: true as const, value: lastVal }
        : null;
    if (baseVal && baseVal.ok) {
      const next = baseVal.value * factor;
      const clean = Math.abs(next) < 1e-15 ? 0 : next;
      const fmt = formatCasioDisplay(clean, formatMode);
      setVars((prev) => ({ ...prev, PreAns: ans }));
      setAns(clean);
      setLastVal(clean);
      setDisplayDecimal(fmt);
      setDisplayFraction(null);
      setCustomResult(null);
      setExtraLine(`CONV: ${label}`);
      setErrorText(null);
      setLcdMode('calc');
    } else {
      insertAtCursor(`×${Number(factor.toPrecision(8))}`);
      setLcdMode('calc');
    }
    clearModifiers();
  };

  const runAction = (action: CasioKeyAction) => {
    switch (action) {
      case 'shift':
        setShiftOn((s) => !s);
        setAlphaOn(false);
        setStoPending(false);
        return;
      case 'alpha':
        setAlphaOn((a) => !a);
        setShiftOn(false);
        setStoPending(false);
        return;
      case 'on':
        setPoweredOn(true);
        setLcdMode('calc');
        clearModifiers();
        return;
      case 'off':
        setPoweredOn(false);
        clearModifiers();
        return;
      case 'ac':
        setExpr('');
        setCursorPos(0);
        setDisplayDecimal('0');
        setDisplayFraction(null);
        setLastVal(null);
        resetSpecialView();
        setLcdMode('calc');
        setHistIdx(-1);
        clearModifiers();
        return;
      case 'del':
        handleDel();
        return;
      case 'ins':
        clearModifiers();
        return;
      case 'eq':
        if (lcdMode !== 'calc') setLcdMode('calc');
        runEval(false);
        return;
      case 'approx':
        if (lcdMode !== 'calc') setLcdMode('calc');
        runEval(true);
        return;
      case 'sd':
        setCustomResult(null);
        setDmsActive(false);
        setEngStep(0);
        if (displayFraction) setShowFraction((v) => !v);
        clearModifiers();
        return;
      case 'sto':
        setStoPending((s) => !s);
        setShiftOn(false);
        setAlphaOn(false);
        return;
      case 'rcl':
        setLcdMode('rcl');
        clearModifiers();
        return;
      case 'menu':
        setLcdMode('menu');
        clearModifiers();
        return;
      case 'setup':
        setLcdMode('setup');
        clearModifiers();
        return;
      case 'optn':
        setLcdMode('optn');
        clearModifiers();
        return;
      case 'calc':
        setCalcXInput(String(vars.X ?? 1));
        setLcdMode('calc_prompt');
        clearModifiers();
        return;
      case 'solve':
        setLcdMode('calc');
        runSolve();
        return;
      case 'const':
        setLcdMode('const');
        clearModifiers();
        return;
      case 'conv':
        setLcdMode('conv');
        clearModifiers();
        return;
      case 'reset':
        setLcdMode('reset');
        clearModifiers();
        return;
      case 'eng': {
        const val = lastVal ?? (expr.trim() ? (() => {
          const r = evaluateCasio(expr, angleMode, ans, vars);
          return r.ok ? r.value : null;
        })() : null);
        if (val !== null) {
          const nextStep = customResult?.includes('× 10^') ? engStep - 1 : 0;
          setEngStep(nextStep);
          setLastVal(val);
          setCustomResult(formatCasioEng(val, nextStep));
          setDmsActive(false);
          setErrorText(null);
        }
        clearModifiers();
        return;
      }
      case 'eng_back': {
        const val = lastVal ?? ans;
        const nextStep = customResult?.includes('× 10^') ? engStep + 1 : 1;
        setEngStep(nextStep);
        setLastVal(val);
        setCustomResult(formatCasioEng(val, nextStep));
        setDmsActive(false);
        setErrorText(null);
        clearModifiers();
        return;
      }
      case 'dms': {
        const val = lastVal ?? ans;
        if (!dmsActive) {
          setCustomResult(formatCasioDMS(val));
          setDmsActive(true);
        } else {
          setCustomResult(null);
          setDmsActive(false);
        }
        clearModifiers();
        return;
      }
      case 'fact': {
        const target = lastVal ?? (expr.trim() ? Number(expr.replace(',', '.')) : ans);
        const f = primeFactorize(target);
        if (f) {
          setCustomResult(f);
          setExtraLine('FACT (thừa số nguyên tố)');
          setErrorText(null);
        } else {
          setExtraLine('FACT: chỉ áp dụng số nguyên ≥ 2');
        }
        clearModifiers();
        return;
      }
      case 'mplus': {
        const delta = expr.trim()
          ? (() => {
              const r = evaluateCasio(expr, angleMode, ans, vars);
              return r.ok ? r.value : null;
            })()
          : lastVal ?? ans;
        if (delta !== null) {
          const nextM = (vars.M ?? 0) + delta;
          setVars((prev) => ({ ...prev, M: nextM }));
          setExtraLine(`M = ${formatCasioDecimal(nextM)}`);
        }
        clearModifiers();
        return;
      }
      case 'mminus': {
        const delta = expr.trim()
          ? (() => {
              const r = evaluateCasio(expr, angleMode, ans, vars);
              return r.ok ? r.value : null;
            })()
          : lastVal ?? ans;
        if (delta !== null) {
          const nextM = (vars.M ?? 0) - delta;
          setVars((prev) => ({ ...prev, M: nextM }));
          setExtraLine(`M = ${formatCasioDecimal(nextM)}`);
        }
        clearModifiers();
        return;
      }
      case 'nav_left':
        setCursorPos((p) => stepLeft(expr, p));
        return;
      case 'nav_right':
        setCursorPos((p) => stepRight(expr, p));
        return;
      case 'nav_up':
        if (history.length > 0 && lcdMode === 'calc') {
          const nextIdx = Math.min(history.length - 1, histIdx + 1);
          setHistIdx(nextIdx);
          const item = history[nextIdx];
          setExpr(item.expr);
          setCursorPos(item.expr.length);
          setCustomResult(item.result);
          setErrorText(null);
        }
        return;
      case 'nav_down':
        if (history.length > 0 && lcdMode === 'calc') {
          const nextIdx = histIdx - 1;
          if (nextIdx < 0) {
            setHistIdx(-1);
            setExpr('');
            setCursorPos(0);
            setCustomResult(null);
          } else {
            setHistIdx(nextIdx);
            const item = history[nextIdx];
            setExpr(item.expr);
            setCursorPos(item.expr.length);
            setCustomResult(item.result);
            setErrorText(null);
          }
        }
        return;
    }
  };

  const handleMenuShortcut = (digit: string): boolean => {
    if (lcdMode === 'menu') {
      if (digit === '1') { setLcdMode('calc'); return true; }
      if (digit === '2') { setLcdMode('table'); return true; }
      if (digit === '3') { setLcdMode('eqn'); return true; }
      if (digit === '4') { setLcdMode('const'); return true; }
    }
    if (lcdMode === 'setup') {
      if (digit === '1') { setAngleMode('DEG'); setLcdMode('calc'); return true; }
      if (digit === '2') { setAngleMode('RAD'); setLcdMode('calc'); return true; }
      if (digit === '3') { setAngleMode('GRAD'); setLcdMode('calc'); return true; }
      if (digit === '4') { setFormatMode('Norm'); setLcdMode('calc'); return true; }
      if (digit === '5') { setFormatMode('Fix2'); setLcdMode('calc'); return true; }
      if (digit === '6') { setFormatMode('Sci3'); setLcdMode('calc'); return true; }
    }
    if (lcdMode === 'optn') {
      if (digit === '1') { setLcdMode('const'); return true; }
      if (digit === '2') { setLcdMode('conv'); return true; }
      if (digit === '3') { setLcdMode('calc'); insertAtCursor('d/dx('); return true; }
      if (digit === '4') { setLcdMode('calc'); insertAtCursor('∫('); return true; }
      if (digit === '5') { setLcdMode('calc'); insertAtCursor('abs('); return true; }
    }
    if (lcdMode === 'const') {
      const idx = Number(digit) - 1;
      if (idx >= 0 && idx < PHYSICS_CONSTANTS.length) {
        setLcdMode('calc');
        insertAtCursor(PHYSICS_CONSTANTS[idx].insertToken);
        return true;
      }
    }
    if (lcdMode === 'conv') {
      const idx = Number(digit) - 1;
      if (idx >= 0 && idx < PHYSICS_CONVERSIONS.length) {
        handleConversionPick(PHYSICS_CONVERSIONS[idx].factor, PHYSICS_CONVERSIONS[idx].label);
        return true;
      }
    }
    if (lcdMode === 'reset') {
      if (digit === '1') { setAngleMode('RAD'); setFormatMode('Norm'); setLcdMode('calc'); return true; }
      if (digit === '2') { setVars({ M: 0 }); setAns(0); setLcdMode('calc'); return true; }
      if (digit === '3') {
        setAngleMode('RAD'); setFormatMode('Norm'); setVars({ M: 0 }); setAns(0);
        setExpr(''); setCursorPos(0); setDisplayDecimal('0'); setDisplayFraction(null);
        setLastVal(null); setHistory([]); resetSpecialView(); setLcdMode('calc');
        return true;
      }
    }
    return false;
  };

  const handleKeyPress = (spec: CasioKeySpec) => {
    if (inspectMode) {
      setInspectedKey(spec);
      return;
    }

    if (!poweredOn && spec.action !== 'on') return;

    // Handle pending STO -> variable assignment (A..F, X, Y, M)
    if (stoPending && VAR_BY_KEY_ID[spec.id]) {
      const varName = VAR_BY_KEY_ID[spec.id];
      let valToStore = lastVal ?? ans;
      if (expr.trim()) {
        const res = evaluateCasio(expr, angleMode, ans, vars);
        if (res.ok) valToStore = res.value;
      }
      setVars((prev) => ({ ...prev, [varName]: valToStore }));
      setLastVal(valToStore);
      setAns(valToStore);
      setExtraLine(`Ans → ${varName} = ${formatCasioDecimal(valToStore)}`);
      clearModifiers();
      return;
    }

    // Menu numeric quick-selection
    if (
      lcdMode !== 'calc' &&
      lcdMode !== 'calc_prompt' &&
      lcdMode !== 'table' &&
      lcdMode !== 'eqn' &&
      !shiftOn &&
      !alphaOn &&
      spec.token &&
      /^[1-8]$/.test(spec.token)
    ) {
      if (handleMenuShortcut(spec.token)) return;
    }

    if (shiftOn) {
      if (spec.shiftAction) { runAction(spec.shiftAction); return; }
      if (spec.shiftToken) { if (lcdMode !== 'calc') setLcdMode('calc'); insertAtCursor(spec.shiftToken); return; }
    }
    if (alphaOn) {
      if (spec.alphaAction) { runAction(spec.alphaAction); return; }
      if (spec.alphaToken) { if (lcdMode !== 'calc') setLcdMode('calc'); insertAtCursor(spec.alphaToken); return; }
    }
    if (spec.action) { runAction(spec.action); return; }
    if (spec.token) {
      if (lcdMode !== 'calc') setLcdMode('calc');
      insertAtCursor(spec.token);
    }
  };

  const handleKeyboardInput = (e: KeyboardEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (inspectMode || !poweredOn) return;
    if (e.key === 'Enter') { e.preventDefault(); runEval(false); return; }
    if (e.key === 'Backspace') { e.preventDefault(); handleDel(); return; }
    if (e.key === 'Escape') { e.preventDefault(); runAction('ac'); return; }
    if (e.key === 'ArrowLeft') { e.preventDefault(); runAction('nav_left'); return; }
    if (e.key === 'ArrowRight') { e.preventDefault(); runAction('nav_right'); return; }
    if (e.key === 'ArrowUp') { e.preventDefault(); runAction('nav_up'); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); runAction('nav_down'); return; }
    if (/^[0-9+\-*/^().,;=xXyY]$/.test(e.key)) {
      e.preventDefault();
      if (lcdMode !== 'calc') setLcdMode('calc');
      const mapped = e.key === '*' ? '×' : e.key === '/' ? '÷' : e.key;
      insertAtCursor(mapped);
    }
  };

  const shownResult =
    errorText ??
    customResult ??
    (showFraction && displayFraction ? displayFraction : displayDecimal);

  const handleCopy = async () => {
    if (errorText || !shownResult) return;
    try {
      await navigator.clipboard.writeText(shownResult);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const tableRows = useMemo(() => {
    if (lcdMode !== 'table') return [];
    const s = Number(tableStart.replace(',', '.'));
    const en = Number(tableEnd.replace(',', '.'));
    const st = Number(tableStep.replace(',', '.'));
    if (!Number.isFinite(s) || !Number.isFinite(en) || !Number.isFinite(st) || st <= 0) return [];
    const rows: { x: string; fx: string }[] = [];
    for (let x = s; x <= en + 1e-9 && rows.length < 30; x += st) {
      const cleanX = Number(x.toPrecision(8));
      const res = evaluateCasio(tableExpr, angleMode, ans, { ...vars, X: cleanX });
      rows.push({
        x: formatCasioDecimal(cleanX),
        fx: res.ok ? formatCasioDisplay(res.value, formatMode) : 'ERR',
      });
    }
    return rows;
  }, [lcdMode, tableExpr, tableStart, tableEnd, tableStep, angleMode, ans, vars, formatMode]);

  const eqnResult = useMemo(() => {
    if (lcdMode !== 'eqn') return null;
    const a = Number(eqnA.replace(',', '.'));
    const b = Number(eqnB.replace(',', '.'));
    const c = Number(eqnC.replace(',', '.'));
    return solveQuadratic(a, b, c);
  }, [lcdMode, eqnA, eqnB, eqnC]);

  const renderPhysicalButton = (spec: CasioKeySpec, compact = false) => {
    const isSelectedInspect = inspectMode && inspectedKey.id === spec.id;
    const isModActive =
      (spec.id === 'shift' && shiftOn) ||
      (spec.id === 'alpha' && alphaOn) ||
      (spec.id === 'sto' && stoPending);

    return (
      <button
        key={spec.id}
        type="button"
        onClick={() => handleKeyPress(spec)}
        aria-label={spec.name}
        aria-pressed={isModActive || isSelectedInspect ? true : undefined}
        className={`flex w-full min-w-0 flex-col items-center justify-end focus-visible:rounded-lg ${
          compact ? 'min-h-[44px]' : 'min-h-[48px]'
        }`}
      >
        {/* Dual SHIFT (gold) + ALPHA (pink) printed legends above physical cap */}
        <span className="mb-0.5 flex h-[12px] w-full items-center justify-between gap-0.5 px-0.5 text-[7.5px] font-bold leading-none sm:text-[8.5px]">
          <span className="whitespace-nowrap text-[#facc15]">{spec.shiftLabel ?? ''}</span>
          <span className="whitespace-nowrap text-[#fb7185]">{spec.alphaLabel ?? ''}</span>
        </span>
        {/* Sculpted physical keycap */}
        <span
          className={`flex w-full items-center justify-center rounded-md px-0.5 font-bold leading-none transition-transform active:translate-y-[1px] ${
            compact
              ? 'h-[31px] text-[9.5px] tracking-tight sm:text-[10.5px]'
              : 'h-[36px] text-[13.5px] sm:text-[14.5px]'
          } ${renderKeyTone(spec.capTone, isModActive || isSelectedInspect)}`}
        >
          <span className="whitespace-nowrap">{spec.label}</span>
        </span>
      </button>
    );
  };

  const hasMemM = Math.abs(vars.M ?? 0) > 1e-12;
  const angleChar = angleMode === 'DEG' ? 'D' : angleMode === 'RAD' ? 'R' : 'G';
  const guideGroups = {
    control: [...TOP_LEFT_KEYS, ...DPAD_KEYS, ...TOP_RIGHT_KEYS],
    sci: SCI_ROWS.flat(),
    num: NUM_ROWS.flat(),
  };

  return (
    <div className="space-y-4">
      {/* Top clean mode bar + Copy button (>= 44px touch targets) */}
      <div className="flex flex-wrap items-center gap-2">
        <div
          className="grid min-w-0 flex-1 grid-cols-2 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1"
          role="group"
          aria-label="Chế độ máy tính Casio"
        >
          <button
            type="button"
            onClick={() => setInspectMode(false)}
            aria-pressed={!inspectMode}
            className={`min-h-[44px] rounded-lg px-2 text-xs font-semibold transition-colors sm:text-sm ${
              !inspectMode
                ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            Bấm tính
          </button>
          <button
            type="button"
            onClick={() => setInspectMode(true)}
            aria-pressed={inspectMode}
            className={`inline-flex min-h-[44px] items-center justify-center gap-1 rounded-lg px-2 text-xs font-semibold transition-colors sm:text-sm ${
              inspectMode
                ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">Xem phím</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={Boolean(errorText) || !shownResult}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 text-xs font-semibold text-[var(--text-primary)] disabled:opacity-40"
          aria-label="Sao chép kết quả máy tính"
        >
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copied ? 'Đã chép' : 'Chép'}</span>
        </button>
      </div>

      {/* Inspect Mode Detail Card */}
      {inspectMode && (
        <div
          role="status"
          aria-live="polite"
          className="space-y-2 rounded-2xl border border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] p-3.5 text-sm"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-[var(--accent-ch1)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent-ch1-ink)]">
              Phím {inspectedKey.label}
            </span>
            <strong className="text-[var(--text-primary)]">{inspectedKey.name}</strong>
          </div>
          <p className="text-[var(--text-primary)]">
            <strong>Chính:</strong> {inspectedKey.mainDesc}
          </p>
          {inspectedKey.shiftDesc && (
            <p className="text-[var(--text-primary)]">
              <strong className="text-[#b45309] dark:text-[#facc15]">
                SHIFT + {inspectedKey.label} ({inspectedKey.shiftLabel}):
              </strong>{' '}
              {inspectedKey.shiftDesc}
            </p>
          )}
          {inspectedKey.alphaDesc && (
            <p className="text-[var(--text-primary)]">
              <strong className="text-[#be123c] dark:text-[#fb7185]">
                ALPHA + {inspectedKey.label} ({inspectedKey.alphaLabel}):
              </strong>{' '}
              {inspectedKey.alphaDesc}
            </p>
          )}
          {inspectedKey.physicsTip && (
            <p className="rounded-xl bg-[var(--bg-card)]/80 px-3 py-2 text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Ứng dụng Vật lí 11:</strong>{' '}
              {inspectedKey.physicsTip}
            </p>
          )}
          <p className="text-xs text-[var(--text-secondary)]">
            Chạm vào bất kỳ phím nào trên máy bên dưới để xem chi tiết công dụng.
          </p>
        </div>
      )}

      {/* Authentic Handheld CASIO fx-580VN X ClassWiz Physical Body */}
      <div
        ref={wrapperRef}
        tabIndex={0}
        onKeyDown={handleKeyboardInput}
        aria-label="Máy tính Casio fx-580VN X mô phỏng"
        className="mx-auto w-full max-w-[380px] rounded-[24px] border-2 border-[#3b4252] bg-gradient-to-b from-[#1e222b] via-[#151820] to-[#0f1117] p-2.5 text-white shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ch1)] sm:p-3.5"
      >
        {/* Faceplate Branding + 4-Cell Solar Panel */}
        <div className="mb-2.5 flex items-start justify-between gap-2 px-1">
          <div className="leading-tight">
            <div className="text-sm font-black tracking-[0.18em] text-[#f1f5f9]">CASIO</div>
            <div className="text-[10px] font-semibold tracking-wider text-[#94a3b8]">fx-580VN X</div>
            <div className="mt-0.5 text-[10px] font-bold italic tracking-wider text-[#67e8f9]">
              CLASSWIZ
            </div>
          </div>

          <div className="flex flex-col items-end gap-1">
            {/* Realistic 4-cell glass solar panel */}
            <div
              className="relative grid h-7 w-[92px] grid-cols-4 overflow-hidden rounded border border-[#475569] bg-[#2a1d17]"
              aria-hidden="true"
            >
              <div className="border-r border-[#4f3b32]" />
              <div className="border-r border-[#4f3b32]" />
              <div className="border-r border-[#4f3b32]" />
              <div />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/15 to-transparent" />
            </div>
            <span className="text-[8px] font-semibold tracking-wider text-[#94a3b8]">
              NATURAL-V.P.A.M.
            </span>
          </div>
        </div>

        {/* Recessed Monochrome High-Res ClassWiz LCD */}
        <div className="mb-3 rounded-xl border-[3px] border-[#0b0e14] bg-[#272e3a] p-1.5 shadow-inner">
          <div className="flex min-h-[112px] flex-col justify-between rounded-lg bg-[#cbd7c5] p-2 font-mono text-[#0f1712] shadow-inner">
            {!poweredOn ? (
              <div className="flex flex-1 items-center justify-center text-sm font-black tracking-[0.25em] text-[#0f1712]/25">
                CASIO
              </div>
            ) : (
              <>
                {/* LCD Status Icon Strip */}
                <div className="mb-1 flex items-center justify-between gap-1 border-b border-[#0f1712]/20 pb-1 text-[9px] font-black">
                  <div className="flex items-center gap-1">
                    <span
                      className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded-[2px] ${
                        shiftOn ? 'bg-[#0f1712] text-[#cbd7c5]' : 'text-[#0f1712]/20'
                      }`}
                    >
                      S
                    </span>
                    <span
                      className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded-[2px] ${
                        alphaOn ? 'bg-[#0f1712] text-[#cbd7c5]' : 'text-[#0f1712]/20'
                      }`}
                    >
                      A
                    </span>
                    <span
                      className={`rounded-[2px] px-0.5 ${
                        stoPending ? 'bg-[#0f1712] text-[#cbd7c5]' : 'text-[#0f1712]/20'
                      }`}
                    >
                      STO
                    </span>
                    <span
                      className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded-[2px] ${
                        hasMemM ? 'bg-[#0f1712] text-[#cbd7c5]' : 'text-[#0f1712]/20'
                      }`}
                    >
                      M
                    </span>
                    <span
                      data-testid="casio-angle"
                      className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[2px] bg-[#0f1712] text-[#cbd7c5]"
                    >
                      {angleChar}
                    </span>
                    {formatMode !== 'Norm' && (
                      <span className="rounded-[2px] bg-[#0f1712] px-1 text-[#cbd7c5]">
                        {formatMode === 'Sci3' ? 'Sci' : 'Fix'}
                      </span>
                    )}
                    <span className="px-0.5 text-[#0f1712]/70">Math</span>
                  </div>
                  <span className="text-[#0f1712]/60">
                    {history.length > 0 ? '▲▼' : ''}
                  </span>
                </div>

                {/* LCD Main Body */}
                {lcdMode === 'calc' && (
                  <div className="flex flex-1 flex-col justify-between">
                    <div
                      data-testid="casio-expr"
                      className="min-h-[26px] overflow-x-auto whitespace-nowrap text-sm font-bold text-[#0f1712]"
                    >
                      {expr.slice(0, cursorPos)}
                      <span className="animate-pulse font-black text-[#0f1712]">|</span>
                      {expr.slice(cursorPos)}
                    </div>
                    {extraLine && (
                      <div className="truncate text-[10px] font-bold text-[#1f3327]">
                        {extraLine}
                      </div>
                    )}
                    <div
                      data-testid="casio-result"
                      aria-live="polite"
                      className={`overflow-x-auto whitespace-nowrap text-right text-xl font-black ${
                        errorText ? 'text-[#7f1d1d]' : 'text-[#050d08]'
                      }`}
                    >
                      {shownResult}
                    </div>
                  </div>
                )}

                {lcdMode === 'menu' && (
                  <div className="space-y-0.5 text-[11px] font-bold">
                    <div className="text-[10px] opacity-70">MENU (chạm hoặc bấm số 1–4):</div>
                    <button type="button" onClick={() => setLcdMode('calc')} className="block w-full rounded px-1 py-0.5 text-left hover:bg-[#0f1712]/10">1: Tính thường (Calculate)</button>
                    <button type="button" onClick={() => setLcdMode('table')} className="block w-full rounded px-1 py-0.5 text-left hover:bg-[#0f1712]/10">2: Bảng giá trị f(x) (Table)</button>
                    <button type="button" onClick={() => setLcdMode('eqn')} className="block w-full rounded px-1 py-0.5 text-left hover:bg-[#0f1712]/10">3: PT bậc 2 (ax²+bx+c=0)</button>
                    <button type="button" onClick={() => setLcdMode('const')} className="block w-full rounded px-1 py-0.5 text-left hover:bg-[#0f1712]/10">4: Hằng số Vật lí 11</button>
                  </div>
                )}

                {lcdMode === 'setup' && (
                  <div className="grid grid-cols-2 gap-0.5 text-[11px] font-bold">
                    <div className="col-span-2 text-[10px] opacity-70">SETUP (Góc &amp; định dạng số):</div>
                    <button type="button" onClick={() => handleMenuShortcut('1')} className="rounded px-1 py-0.5 text-left hover:bg-[#0f1712]/10">1: Độ (DEG)</button>
                    <button type="button" onClick={() => handleMenuShortcut('4')} className="rounded px-1 py-0.5 text-left hover:bg-[#0f1712]/10">4: Norm</button>
                    <button type="button" onClick={() => handleMenuShortcut('2')} className="rounded px-1 py-0.5 text-left hover:bg-[#0f1712]/10">2: Radian (RAD)</button>
                    <button type="button" onClick={() => handleMenuShortcut('5')} className="rounded px-1 py-0.5 text-left hover:bg-[#0f1712]/10">5: Fix 2</button>
                    <button type="button" onClick={() => handleMenuShortcut('3')} className="rounded px-1 py-0.5 text-left hover:bg-[#0f1712]/10">3: Grad (GRAD)</button>
                    <button type="button" onClick={() => handleMenuShortcut('6')} className="rounded px-1 py-0.5 text-left hover:bg-[#0f1712]/10">6: Sci 3</button>
                  </div>
                )}

                {lcdMode === 'optn' && (
                  <div className="grid grid-cols-2 gap-0.5 text-[11px] font-bold">
                    <div className="col-span-2 text-[10px] opacity-70">OPTN (Lệnh mở rộng):</div>
                    <button type="button" onClick={() => handleMenuShortcut('1')} className="rounded px-1 py-0.5 text-left hover:bg-[#0f1712]/10">1: Hằng số</button>
                    <button type="button" onClick={() => handleMenuShortcut('3')} className="rounded px-1 py-0.5 text-left hover:bg-[#0f1712]/10">3: d/dx(f;x₀)</button>
                    <button type="button" onClick={() => handleMenuShortcut('2')} className="rounded px-1 py-0.5 text-left hover:bg-[#0f1712]/10">2: Đổi đơn vị</button>
                    <button type="button" onClick={() => handleMenuShortcut('4')} className="rounded px-1 py-0.5 text-left hover:bg-[#0f1712]/10">4: ∫(f;a;b)</button>
                    <button type="button" onClick={() => handleMenuShortcut('5')} className="col-span-2 rounded px-1 py-0.5 text-left hover:bg-[#0f1712]/10">5: Trị tuyệt đối Abs(x)</button>
                  </div>
                )}

                {lcdMode === 'const' && (
                  <div className="max-h-[124px] space-y-0.5 overflow-y-auto text-[10px] font-bold">
                    <div className="opacity-70">CONST (chạm để chèn hằng số):</div>
                    {PHYSICS_CONSTANTS.map((c, i) => (
                      <button
                        key={c.symbol}
                        type="button"
                        onClick={() => handleMenuShortcut(String(i + 1))}
                        className="flex w-full items-center justify-between gap-1 rounded px-1 py-0.5 text-left hover:bg-[#0f1712]/10"
                      >
                        <span className="truncate">{i + 1}:{c.symbol} — {c.name}</span>
                        <span className="shrink-0">{c.valueText}</span>
                      </button>
                    ))}
                  </div>
                )}

                {lcdMode === 'conv' && (
                  <div className="grid grid-cols-2 gap-0.5 text-[10px] font-bold">
                    <div className="col-span-2 opacity-70">CONV (đổi nhanh giá trị hiện tại):</div>
                    {PHYSICS_CONVERSIONS.map((cv, i) => (
                      <button
                        key={cv.id}
                        type="button"
                        onClick={() => handleConversionPick(cv.factor, cv.label)}
                        className="truncate rounded px-1 py-0.5 text-left hover:bg-[#0f1712]/10"
                      >
                        {i + 1}:{cv.label}
                      </button>
                    ))}
                  </div>
                )}

                {lcdMode === 'reset' && (
                  <div className="space-y-0.5 text-[11px] font-bold">
                    <div className="text-[10px] opacity-70">RESET (Đặt lại):</div>
                    <button type="button" onClick={() => handleMenuShortcut('1')} className="block w-full rounded px-1 py-0.5 text-left hover:bg-[#0f1712]/10">1: Cài đặt (RAD, Norm)</button>
                    <button type="button" onClick={() => handleMenuShortcut('2')} className="block w-full rounded px-1 py-0.5 text-left hover:bg-[#0f1712]/10">2: Bộ nhớ biến (A–F,X,Y,M)</button>
                    <button type="button" onClick={() => handleMenuShortcut('3')} className="block w-full rounded px-1 py-0.5 text-left hover:bg-[#0f1712]/10">3: Đặt lại tất cả</button>
                  </div>
                )}

                {lcdMode === 'rcl' && (
                  <div className="grid grid-cols-3 gap-0.5 text-[10px] font-bold">
                    <div className="col-span-3 opacity-70">RCL (chạm biến để chèn):</div>
                    {VAR_LIST.map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => {
                          setLcdMode('calc');
                          insertAtCursor(v);
                        }}
                        className="truncate rounded bg-[#0f1712]/5 px-1 py-0.5 text-left hover:bg-[#0f1712]/15"
                      >
                        {v}={formatCasioDecimal(vars[v] ?? 0)}
                      </button>
                    ))}
                  </div>
                )}

                {lcdMode === 'calc_prompt' && (
                  <div className="space-y-1.5 text-[11px] font-bold">
                    <div className="truncate opacity-80">Biểu thức: {expr || '(trống)'}</div>
                    <div className="flex items-center gap-1.5">
                      <span>x =</span>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={calcXInput}
                        onChange={(e) => setCalcXInput(e.target.value)}
                        className="min-h-[30px] w-20 rounded border border-[#0f1712]/40 bg-white/70 px-1.5 font-mono text-xs text-[#0f1712]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const xVal = Number(calcXInput.replace(',', '.'));
                          if (!Number.isFinite(xVal)) {
                            setErrorText('Syntax ERROR');
                            setLcdMode('calc');
                            return;
                          }
                          const nextVars = { ...vars, X: xVal };
                          setVars(nextVars);
                          setLcdMode('calc');
                          runEval(false, expr, nextVars);
                        }}
                        className="min-h-[30px] rounded bg-[#0f1712] px-2 text-xs text-[#cbd7c5]"
                      >
                        Tính
                      </button>
                    </div>
                  </div>
                )}

                {lcdMode === 'table' && (
                  <div className="space-y-1 text-[10px] font-bold">
                    <div className="flex items-center gap-1">
                      <span>f(x)=</span>
                      <input
                        type="text"
                        value={tableExpr}
                        onChange={(e) => setTableExpr(e.target.value)}
                        className="min-h-[26px] min-w-0 flex-1 rounded border border-[#0f1712]/40 bg-white/70 px-1 font-mono"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      <label className="flex items-center gap-0.5">S:<input type="text" value={tableStart} onChange={(e) => setTableStart(e.target.value)} className="w-full rounded border border-[#0f1712]/40 bg-white/70 px-1" /></label>
                      <label className="flex items-center gap-0.5">E:<input type="text" value={tableEnd} onChange={(e) => setTableEnd(e.target.value)} className="w-full rounded border border-[#0f1712]/40 bg-white/70 px-1" /></label>
                      <label className="flex items-center gap-0.5">B:<input type="text" value={tableStep} onChange={(e) => setTableStep(e.target.value)} className="w-full rounded border border-[#0f1712]/40 bg-white/70 px-1" /></label>
                    </div>
                    <div className="max-h-[68px] overflow-y-auto rounded border border-[#0f1712]/25 bg-white/40 px-1">
                      {tableRows.map((r, i) => (
                        <div key={i} className="flex justify-between border-b border-[#0f1712]/10 py-0.5">
                          <span>x={r.x}</span>
                          <span>{r.fx}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {lcdMode === 'eqn' && (
                  <div className="space-y-1 text-[10px] font-bold">
                    <div>Giải ax² + bx + c = 0:</div>
                    <div className="grid grid-cols-3 gap-1">
                      <label className="flex items-center gap-0.5">a:<input type="text" value={eqnA} onChange={(e) => setEqnA(e.target.value)} className="w-full rounded border border-[#0f1712]/40 bg-white/70 px-1" /></label>
                      <label className="flex items-center gap-0.5">b:<input type="text" value={eqnB} onChange={(e) => setEqnB(e.target.value)} className="w-full rounded border border-[#0f1712]/40 bg-white/70 px-1" /></label>
                      <label className="flex items-center gap-0.5">c:<input type="text" value={eqnC} onChange={(e) => setEqnC(e.target.value)} className="w-full rounded border border-[#0f1712]/40 bg-white/70 px-1" /></label>
                    </div>
                    <div className="rounded border border-[#0f1712]/25 bg-white/40 px-1.5 py-1 text-right text-[11px]">
                      {eqnResult?.lines.map((line, i) => (
                        <div key={i}>{line}</div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Zone 1: Top Control Cluster + Circular Metallic 4-Way D-Pad */}
        <div className="mb-2.5 grid grid-cols-[1fr_1fr_1.65fr_1fr_1fr] items-center gap-1">
          {renderPhysicalButton(TOP_LEFT_KEYS[0], true)}
          {renderPhysicalButton(TOP_LEFT_KEYS[1], true)}

          {/* Circular metallic D-Pad spanning 2 rows */}
          <div className="row-span-2 flex items-center justify-center">
            <div className="relative h-[88px] w-[88px] rounded-full border-2 border-[#525c70] bg-gradient-to-b from-[#434c5e] via-[#2b313d] to-[#1a1e26] shadow-lg">
              <button
                type="button"
                aria-label={DPAD_KEYS[0].name}
                onClick={() => handleKeyPress(DPAD_KEYS[0])}
                className="absolute left-1/2 top-0.5 flex h-7 w-9 -translate-x-1/2 items-center justify-center rounded-t-full text-[11px] font-bold text-[#e2e8f0] active:bg-white/10"
              >
                ▲
              </button>
              <button
                type="button"
                aria-label={DPAD_KEYS[1].name}
                onClick={() => handleKeyPress(DPAD_KEYS[1])}
                className="absolute bottom-0.5 left-1/2 flex h-7 w-9 -translate-x-1/2 items-center justify-center rounded-b-full text-[11px] font-bold text-[#e2e8f0] active:bg-white/10"
              >
                ▼
              </button>
              <button
                type="button"
                aria-label={DPAD_KEYS[2].name}
                onClick={() => handleKeyPress(DPAD_KEYS[2])}
                className="absolute left-0.5 top-1/2 flex h-9 w-8 -translate-y-1/2 items-center justify-center rounded-l-full text-[11px] font-bold text-[#e2e8f0] active:bg-white/10"
              >
                ◀
              </button>
              <button
                type="button"
                aria-label={DPAD_KEYS[3].name}
                onClick={() => handleKeyPress(DPAD_KEYS[3])}
                className="absolute right-0.5 top-1/2 flex h-9 w-8 -translate-y-1/2 items-center justify-center rounded-r-full text-[11px] font-bold text-[#e2e8f0] active:bg-white/10"
              >
                ▶
              </button>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#64748b] bg-[#1e2430]"
              />
            </div>
          </div>

          {renderPhysicalButton(TOP_RIGHT_KEYS[0], true)}
          {renderPhysicalButton(TOP_RIGHT_KEYS[1], true)}
          {renderPhysicalButton(TOP_LEFT_KEYS[2], true)}
          {renderPhysicalButton(TOP_LEFT_KEYS[3], true)}
          {renderPhysicalButton(TOP_RIGHT_KEYS[2], true)}
          {renderPhysicalButton(TOP_RIGHT_KEYS[3], true)}
        </div>

        {/* Zone 2: Scientific Block (3 rows × 6 cols = 18 dark sculpted keys) */}
        <div className="mb-2.5 space-y-1">
          {SCI_ROWS.map((row, rIdx) => (
            <div key={rIdx} className="grid grid-cols-6 gap-1">
              {row.map((spec) => renderPhysicalButton(spec, true))}
            </div>
          ))}
        </div>

        {/* Zone 3: Numeric & Operator Block (4 rows × 5 cols = 20 white + blue DEL/AC keys) */}
        <div className="space-y-1">
          {NUM_ROWS.map((row, rIdx) => (
            <div key={rIdx} className="grid grid-cols-5 gap-1.5">
              {row.map((spec) => renderPhysicalButton(spec, false))}
            </div>
          ))}
        </div>
      </div>

      {/* Collapsible Full 50-Key Reference Guide */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-xs">
        <button
          type="button"
          onClick={() => setGuideOpen((v) => !v)}
          aria-expanded={guideOpen}
          className="flex min-h-[52px] w-full items-center justify-between gap-2 px-4 py-3 text-left text-sm font-bold text-[var(--text-primary)]"
        >
          <span className="inline-flex items-center gap-2">
            <Info className="h-4 w-4 shrink-0 text-[var(--accent-ch1)]" aria-hidden="true" />
            <span>Tra cứu đầy đủ {ALL_CASIO_KEYS.length} phím &amp; công dụng (fx-580VN X)</span>
          </span>
          {guideOpen ? (
            <ChevronUp className="h-5 w-5 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-5 w-5 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
          )}
        </button>

        {guideOpen && (
          <div className="space-y-3 border-t border-[var(--border-subtle)] p-4">
            <div
              className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1 sm:grid-cols-4"
              role="tablist"
              aria-label="Nhóm phím Casio"
            >
              {(
                [
                  ['control', 'Điều khiển (12)'],
                  ['sci', 'Khoa học (18)'],
                  ['num', 'Số & Tính (20)'],
                  ['tips', 'Mẹo Vật lí 11'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={guideTab === id}
                  onClick={() => setGuideTab(id)}
                  className={`min-h-[44px] rounded-lg px-2 text-xs font-semibold transition-colors ${
                    guideTab === id
                      ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {guideTab === 'tips' ? (
              <ul className="space-y-2 text-sm text-[var(--text-primary)]">
                <li className="rounded-xl bg-[var(--bg-subtle)]/70 p-3">
                  <strong>1. Tính bước sóng ánh sáng / điện từ:</strong> Gõ <code>3×10^8 ÷ 150×10^6 =</code> ra thẳng <strong>2 m</strong> (không cần ngoặc vì <code>×10ˣ</code> gắn chặt như máy thật).
                </li>
                <li className="rounded-xl bg-[var(--bg-subtle)]/70 p-3">
                  <strong>2. Đổi tiền tố nhanh bằng ENG:</strong> Ra <code>0,000047</code> → bấm <strong>ENG</strong> → <code>47 × 10^-6</code> (đọc ngay <strong>47 μF</strong>).
                </li>
                <li className="rounded-xl bg-[var(--bg-subtle)]/70 p-3">
                  <strong>3. Tìm pha dao động:</strong> Bật <strong>R (RAD)</strong> trong <code>SHIFT + MENU</code> → gõ <code>cos⁻¹(0,5) =</code> → hiện <strong>π/3</strong> → bấm <strong>S⇔D</strong> ra <strong>1,047197551</strong>.
                </li>
                <li className="rounded-xl bg-[var(--bg-subtle)]/70 p-3">
                  <strong>4. Giải nhanh phương trình Ôm / con lắc:</strong> Gõ <code>2x−10</code>, bấm <strong>ALPHA + CALC</strong> (<code>=</code>), gõ <code>0</code>, bấm <strong>SHIFT + CALC</strong> (<code>SOLVE</code>) → <strong>x = 5</strong>.
                </li>
                <li className="rounded-xl bg-[var(--bg-subtle)]/70 p-3">
                  <strong>5. Tổng hợp 2 lực vuông góc:</strong> Gõ <code>SHIFT + +</code> (<code>Pol(</code>) <code>3 SHIFT+) 4 ) =</code> → <strong>r = 5, θ = 53,13°</strong> (DEG).
                </li>
              </ul>
            ) : (
              <div className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
                {guideGroups[guideTab].map((k) => (
                  <div
                    key={k.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs"
                  >
                    <div className="mb-1 flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-[var(--accent-ch1-soft)] px-2 py-0.5 font-mono font-bold text-[var(--accent-ch1)]">
                        {k.label}
                      </span>
                      <strong className="text-sm text-[var(--text-primary)]">{k.name}</strong>
                    </div>
                    <p className="text-[var(--text-primary)]">{k.mainDesc}</p>
                    {k.shiftDesc && (
                      <p className="mt-1 text-[var(--text-secondary)]">
                        <strong className="text-[#b45309] dark:text-[#facc15]">SHIFT ({k.shiftLabel}):</strong>{' '}
                        {k.shiftDesc}
                      </p>
                    )}
                    {k.alphaDesc && (
                      <p className="mt-0.5 text-[var(--text-secondary)]">
                        <strong className="text-[#be123c] dark:text-[#fb7185]">ALPHA ({k.alphaLabel}):</strong>{' '}
                        {k.alphaDesc}
                      </p>
                    )}
                    {k.physicsTip && (
                      <p className="mt-1 italic text-[var(--text-secondary)]">Mẹo Lý 11: {k.physicsTip}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
