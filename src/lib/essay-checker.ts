import type { Question } from '@/content/schemas';
import { UNIT_CATEGORIES } from '@/lib/unit-converter';

export interface EssayFormatTip {
  kind: 'unit' | 'symbol' | 'structure';
  message: string;
}

export interface EssayPartCheck {
  label: string;
  status: 'pass' | 'partial' | 'missing' | 'empty';
  matchedItems: string[];
  issues: string[];
  suggestedChecked: boolean;
}

export interface EssayCheckSummary {
  parts: EssayPartCheck[];
  matchedCount: number;
  totalCount: number;
  suggestedRubric: Record<string, boolean>;
}

const SHORTHAND_CHECKS: { re: RegExp; hint: string }[] = [
  { re: /\blambda\b/i, hint: 'lambda → λ' },
  { re: /\bomega\b/i, hint: 'omega → ω' },
  { re: /\b(varphi|phi)\b/i, hint: 'phi → φ' },
  { re: /\bDelta\b/, hint: 'Delta → Δ' },
  { re: /\b(Omega|ohm|Ohm)\b/, hint: 'Ohm → Ω' },
  { re: /\bxi\b/i, hint: 'xi → ξ' },
  { re: /\bepsilon\b/i, hint: 'epsilon → ε' },
  { re: /(\d)pi(?=[t\s/)\],.;^+-]|$)|(?<![A-Za-zÀ-ỹ])pi(?![A-Za-zÀ-ỹ])/i, hint: 'pi → π' },
  { re: /(?<![A-Za-zÀ-ỹ])u(m|C|F|A|N|s)\b/, hint: 'um/uC/uF → μm/μC/μF' },
  { re: /(m|cm|mm)\/s\^2/i, hint: 'm/s^2 → m/s²' },
  { re: /\^(2|3|-1)(?![0-9])/, hint: '^2/^3/^-1 → ²/³/⁻¹' },
  { re: /=>/, hint: '=> → ⇒' },
  { re: /->/, hint: '-> → →' },
  { re: /\+-/, hint: '+- → ±' },
  { re: /~=/, hint: '~= → ≈' },
  { re: /sqrt\(/i, hint: 'sqrt( → √(' },
];

/**
 * Converts common ASCII physics shorthands into standard Physics 11 Unicode notation
 * without altering normal Vietnamese words such as "pin" or "tính".
 */
export function normalizePhysicsNotation(raw: string): string {
  return raw
    .replace(/\blambda\b/gi, 'λ')
    .replace(/\bomega\b/gi, 'ω')
    .replace(/\b(varphi|phi)\b/gi, 'φ')
    .replace(/\bDelta\b/g, 'Δ')
    .replace(/\bdelta\b/g, 'δ')
    .replace(/\b(Omega|ohm|Ohm)\b/g, 'Ω')
    .replace(/\bxi\b/gi, 'ξ')
    .replace(/\bepsilon\b/gi, 'ε')
    .replace(/(\d)pi(?=[t\s/)\],.;^+-]|$)/gi, '$1π')
    .replace(/(?<![A-Za-zÀ-ỹ])pi(?![A-Za-zÀ-ỹ])/gi, 'π')
    .replace(/(?<![A-Za-zÀ-ỹ])u(m|C|F|A|N|s)\b/g, 'μ$1')
    .replace(/(m|cm|mm)\/s\^2\b/gi, '$1/s²')
    .replace(/(m|cm|mm)\^2\b/gi, '$1²')
    .replace(/(m|cm|mm)\^3\b/gi, '$1³')
    .replace(/\^2(?![0-9])/g, '²')
    .replace(/\^3(?![0-9])/g, '³')
    .replace(/\^-1(?![0-9])/g, '⁻¹')
    .replace(/=>/g, '⇒')
    .replace(/->/g, '→')
    .replace(/\+-/g, '±')
    .replace(/~=/g, '≈')
    .replace(/<=/g, '≤')
    .replace(/>=/g, '≥')
    .replace(/\bsqrt\(/gi, '√(')
    .replace(/\bv_?max\b/gi, 'v_max')
    .replace(/\ba_?max\b/gi, 'a_max')
    .replace(/\bW_?đ\b/gi, 'W_đ')
    .replace(/\bWd\b/g, 'W_đ')
    .replace(/\bW_?t\b/gi, 'W_t');
}

/**
 * Lists deduplicated ASCII physics shorthands detected in the text.
 */
export function detectRawShorthands(raw: string): string[] {
  if (!raw.trim()) return [];
  const found: string[] = [];
  for (const item of SHORTHAND_CHECKS) {
    if (item.re.test(raw) && !found.includes(item.hint)) {
      found.push(item.hint);
    }
  }
  return found;
}

const KNOWN_UNIT_RE =
  /(?:cm\/s²|m\/s²|mm\/s²|cm\/s\^2|m\/s\^2|cm\/s|m\/s|km\/h|rad\/s|V\/m|kV\/m|kWh|kHz|MHz|GHz|Hz|mJ|kJ|MJ|eV|keV|MeV|mN|μN|kN|μC|nC|pC|mC|μF|nF|pF|mF|mA|μA|kA|kV|mV|μV|kΩ|MΩ|mΩ|Ω|μm|nm|mm|cm|dm|km|ms|μs|ns|kg|mg|μg|rad|đồng|đ|%|°|(?<![A-Za-zÀ-ỹ])[smgJNVACFW](?![A-Za-zÀ-ỹ²³]))/;

const DIMENSIONLESS_ASSIGN_RE = /(?:^|[\s,;])(?:k|n|N)\s*=\s*-?\d+(?:[.,]\d+)?\s*$/;

/**
 * Provides gentle, non-spoiler formatting tips for a single essay sub-part.
 */
export function analyzePartFormat(raw: string): EssayFormatTip[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  const tips: EssayFormatTip[] = [];

  const shorthands = detectRawShorthands(trimmed);
  if (shorthands.length > 0) {
    tips.push({
      kind: 'symbol',
      message: `Có thể chuẩn hóa nhanh: ${shorthands.slice(0, 3).join(', ')}.`,
    });
  }

  const hasNumericValue = /=\s*-?\d/.test(trimmed) || /-?\d+(?:[.,]\d+)?$/.test(trimmed);
  const isWaveEq = /(?:cos|sin)\s*\(/i.test(trimmed);
  if (hasNumericValue && !isWaveEq && !DIMENSIONLESS_ASSIGN_RE.test(trimmed) && !KNOWN_UNIT_RE.test(trimmed)) {
    tips.push({
      kind: 'unit',
      message: 'Nhớ ghi đơn vị sau con số (VD: s, cm, m/s, J, Ω...).',
    });
  }

  if (/\d/.test(trimmed) && !trimmed.includes('=') && trimmed.length < 16) {
    tips.push({
      kind: 'structure',
      message: 'Nên ghi rõ ký hiệu và công thức (VD: T = 1/f = 0,1 s) để không mất điểm trình bày.',
    });
  }

  return tips;
}

export function combineEssayDrafts(partDrafts: Record<string, string>, labels: string[]): string {
  const lines: string[] = [];
  for (const label of labels) {
    const text = (partDrafts[label] ?? '').trim();
    if (text) lines.push(`${label}: ${text}`);
  }
  return lines.join('\n');
}

// ============================================================
// Unit equivalence lookup backed by UNIT_CATEGORIES
// ============================================================
interface UnitEquivInfo {
  catId: string;
  toBase: (v: number) => number;
  canonical: string;
}

const EXTRA_UNIT_ALIASES: Record<string, UnitEquivInfo> = {
  'm/s²': { catId: 'accel', toBase: (v) => v, canonical: 'm/s²' },
  'cm/s²': { catId: 'accel', toBase: (v) => v * 1e-2, canonical: 'm/s²' },
  'mm/s²': { catId: 'accel', toBase: (v) => v * 1e-3, canonical: 'm/s²' },
  'v/m': { catId: 'efield', toBase: (v) => v, canonical: 'V/m' },
  'kv/m': { catId: 'efield', toBase: (v) => v * 1e3, canonical: 'V/m' },
  'rad/s': { catId: 'angvel', toBase: (v) => v, canonical: 'rad/s' },
  '%': { catId: 'pct', toBase: (v) => v, canonical: '%' },
  'đ': { catId: 'vnd', toBase: (v) => v, canonical: 'đ' },
  'đồng': { catId: 'vnd', toBase: (v) => v, canonical: 'đ' },
  'dong': { catId: 'vnd', toBase: (v) => v, canonical: 'đ' },
};

const UNIT_MAP = new Map<string, UnitEquivInfo>();
for (const cat of UNIT_CATEGORIES) {
  for (const u of cat.units) {
    const info: UnitEquivInfo = {
      catId: cat.id,
      toBase: u.toBase ? u.toBase : (v) => v * (u.toBaseFactor ?? 1),
      canonical: u.symbol,
    };
    UNIT_MAP.set(u.symbol, info);
    UNIT_MAP.set(u.symbol.toLowerCase(), info);
  }
}
UNIT_MAP.set('ohm', UNIT_MAP.get('Ω')!);
UNIT_MAP.set('Ohm', UNIT_MAP.get('Ω')!);
UNIT_MAP.set('um', UNIT_MAP.get('μm')!);
UNIT_MAP.set('uC', UNIT_MAP.get('μC')!);
UNIT_MAP.set('uF', UNIT_MAP.get('μF')!);
UNIT_MAP.set('uA', UNIT_MAP.get('μA')!);
UNIT_MAP.set('uV', UNIT_MAP.get('μV')!);
UNIT_MAP.set('uN', UNIT_MAP.get('μN')!);
UNIT_MAP.set('us', UNIT_MAP.get('μs')!);
for (const [k, v] of Object.entries(EXTRA_UNIT_ALIASES)) {
  UNIT_MAP.set(k, v);
  UNIT_MAP.set(k.toLowerCase(), v);
}

function lookupUnit(rawUnit: string): UnitEquivInfo | null {
  const cleaned = rawUnit
    .trim()
    .replace(/^[(\s]+|[)\s.,;]+$/g, '')
    .replace(/\^2/g, '²')
    .replace(/\^3/g, '³');
  if (!cleaned) return null;
  if (UNIT_MAP.has(cleaned)) return UNIT_MAP.get(cleaned)!;
  if (UNIT_MAP.has(cleaned.toLowerCase())) return UNIT_MAP.get(cleaned.toLowerCase())!;
  return null;
}

function canonicalizeUnitLabel(rawUnit: string): string {
  const u = rawUnit.trim().replace(/^[(\s]+|[)\s.,;]+$/g, '');
  if (u === 'đ' || u.toLowerCase() === 'đồng') return 'đ';
  return u;
}

function parseValueLiteral(rawNum: string): number {
  let s = rawNum.trim().replace(/−/g, '-').replace(/\s+/g, '');
  let piMult = 1;
  if (s.includes('π')) {
    piMult = Math.PI;
    s = s.replace(/π/g, '');
    if (s === '' || s === '+') s = '1';
    if (s === '-') s = '-1';
  }
  // Scientific notation: e.g. 4×10^-4, 4·10^-4, 4*10^-4, 4e-4, 4×10⁻⁴
  const supMap: Record<string, string> = {
    '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
    '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+',
  };
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g, (ch) => supMap[ch] ?? ch);
  const sci = s.match(/^(-?\d+(?:[.,]\d+)?)(?:[×·*.]10\^?(-?\d+)|e(-?\d+))$/i);
  if (sci) {
    const mant = Number(sci[1].replace(',', '.'));
    const exp = Number(sci[2] ?? sci[3]);
    if (Number.isFinite(mant) && Number.isFinite(exp)) return mant * Math.pow(10, exp) * piMult;
  }
  // Thousands dot separator (e.g. 26.400) when followed by exactly 3 digits and no comma
  if (/^-?\d{1,3}(?:\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, '');
  } else {
    s = s.replace(',', '.');
  }
  const n = Number(s);
  return Number.isFinite(n) ? n * piMult : NaN;
}

interface ExtractedMeasure {
  value: number;
  unitRaw: string;
  unitInfo: UnitEquivInfo | null;
}

const MEASURE_RE =
  /(-?\d+(?:[.,]\d{1,6})?(?:\.\d{3})*(?:\s*(?:[×·*.]\s*10\^?\s*-?\d+|[eE]-?\d+|π))?|-?\s*π)\s*(cm\/s²|m\/s²|mm\/s²|cm\/s|m\/s|km\/h|rad\/s|kV\/m|V\/m|kWh|kHz|MHz|GHz|Hz|mJ|kJ|MJ|eV|keV|MeV|mN|μN|kN|μC|nC|pC|mC|μF|nF|pF|mF|mA|μA|kA|kV|mV|μV|kΩ|MΩ|mΩ|Ω|μm|nm|mm|cm|dm|km|ms|μs|ns|kg|mg|μg|rad|đồng|đ|%|°|[smgJNVACFW])?(?![A-Za-zÀ-ỹ0-9])/g;

function extractMeasures(text: string): ExtractedMeasure[] {
  const norm = normalizePhysicsNotation(text)
    // Collapse Vietnamese thousands spaces like "26 400" -> "26400"
    .replace(/(\d)\s+(\d{3})(?=\D|$)/g, '$1$2');
  const out: ExtractedMeasure[] = [];
  MEASURE_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = MEASURE_RE.exec(norm)) !== null) {
    const val = parseValueLiteral(m[1]);
    if (!Number.isFinite(val)) continue;
    const unitRaw = (m[2] ?? '').trim();
    out.push({
      value: val,
      unitRaw,
      unitInfo: unitRaw ? lookupUnit(unitRaw) : null,
    });
  }
  return out;
}

function approxEq(a: number, b: number): boolean {
  if (b === 0) return Math.abs(a) < 1e-6;
  return Math.abs(a - b) <= Math.max(1e-6, Math.abs(b) * 0.015);
}

function unitsEquivalentValue(
  actual: ExtractedMeasure,
  expectedVal: number,
  expectedUnitInfo: UnitEquivInfo | null,
): 'exact' | 'wrong_unit' | 'no_match' {
  if (!expectedUnitInfo) {
    return approxEq(actual.value, expectedVal) ? 'exact' : 'no_match';
  }
  // Equivalent unit in the same physical category (e.g. 0.4 mJ == 4e-4 J, 0.6 μm == 600 nm)
  if (actual.unitInfo && actual.unitInfo.catId === expectedUnitInfo.catId) {
    const baseA = actual.unitInfo.toBase(actual.value);
    const baseE = expectedUnitInfo.toBase(expectedVal);
    if (approxEq(baseA, baseE)) return 'exact';
  }
  // Right number, missing or wrong unit
  if (approxEq(actual.value, expectedVal)) {
    if (!actual.unitRaw) return 'wrong_unit';
    if (!actual.unitInfo || actual.unitInfo.catId !== expectedUnitInfo.catId) return 'wrong_unit';
  }
  return 'no_match';
}

interface ParsedClause {
  kind: 'wave' | 'numeric';
  raw: string;
  labelSymbol: string;
  expectedValue?: number;
  expectedUnit?: string;
  expectedDisplay: string;
  waveParts?: { amp: string; fn: string; omega: string; phase: string; unit: string };
}

function parseClause(rawClause: string): ParsedClause | null {
  const c = normalizePhysicsNotation(rawClause.trim());
  if (!c) return null;

  // Wave equation clause, e.g. u_N = 4cos(20πt - 2π/3) cm
  const waveRe =
    /^([A-Za-z_À-ỹ0-9]+)\s*=\s*(-?\d+(?:[.,]\d+)?)\s*(cos|sin)\s*\(\s*([^)]+?)\s*\)\s*(?:\(?\s*(cm|m|mm)\s*\)?)?$/i;
  const wm = c.match(waveRe);
  if (wm) {
    const inside = wm[4].replace(/\s+/g, '').replace(/−/g, '-');
    const om = inside.match(/^([0-9.,π]+t)([+-].+)?$/i);
    return {
      kind: 'wave',
      raw: c,
      labelSymbol: wm[1],
      expectedDisplay: `${wm[1]} = ${wm[2]}${wm[3]}(${inside})${wm[5] ? ` ${wm[5]}` : ''}`,
      waveParts: {
        amp: wm[2].replace(',', '.'),
        fn: wm[3].toLowerCase(),
        omega: om ? om[1].toLowerCase() : inside.toLowerCase(),
        phase: om?.[2] ? om[2].toLowerCase() : '',
        unit: wm[5] ?? '',
      },
    };
  }

  // Numeric quantity clause, e.g. Q=Q1=Q2=480μC, vmax=16π cm/s, Tien=26400đ, H=66,7%
  const eqIdx = c.lastIndexOf('=');
  if (eqIdx === -1) return null;
  const lhs = c.slice(0, eqIdx).trim();
  const rhs = c.slice(eqIdx + 1).trim();
  const measures = extractMeasures(rhs);
  if (measures.length === 0) return null;
  const target = measures[0];
  const displaySymbol = lhs.split('=')[0].trim();
  return {
    kind: 'numeric',
    raw: c,
    labelSymbol: displaySymbol,
    expectedValue: target.value,
    expectedUnit: target.unitRaw,
    expectedDisplay: `${lhs} = ${rhs}`,
  };
}

function checkWaveClause(clause: ParsedClause, studentNorm: string): { ok: boolean; detail: string } {
  const wp = clause.waveParts!;
  const compact = studentNorm
    .replace(/\s+/g, '')
    .replace(/−/g, '-')
    .replace(/,/g, '.')
    .replace(/·/g, '')
    .toLowerCase();

  const missing: string[] = [];
  const fnIdx = compact.indexOf(`${wp.fn}(`);
  if (fnIdx === -1) {
    missing.push(`hàm ${wp.fn}(...)`);
  } else {
    const beforeFn = compact.slice(Math.max(0, fnIdx - 8), fnIdx);
    if (!beforeFn.endsWith(wp.amp)) missing.push(`biên độ ${wp.amp}`);
    if (!compact.includes(wp.omega)) missing.push(`tần số góc ${wp.omega}`);
    if (wp.phase && !compact.includes(wp.phase)) missing.push(`pha ${wp.phase}`);
  }
  if (wp.unit && !new RegExp(`(?<![a-z])${wp.unit}(?![a-z/])`).test(compact)) {
    missing.push(`đơn vị ${wp.unit}`);
  }

  if (missing.length === 0) {
    return { ok: true, detail: `Đúng phương trình: ${clause.expectedDisplay}` };
  }
  return { ok: false, detail: `Phương trình thiếu/sai: ${missing.join(', ')} (cần: ${clause.expectedDisplay})` };
}

/**
 * Compares structured student essay drafts (`1a`, `1b`, `1c`...) against a question's
 * `correctAnswer` for Number, Unit (including equivalent SI units), Wave Equation, and Symbol tips.
 */
export function checkEssayAgainstAnswer(
  question: Question,
  partDrafts: Record<string, string>,
): EssayCheckSummary {
  const rubric = question.rubric ?? [];
  const labels = rubric.length > 0 ? rubric.map((r) => r.label) : ['Bài làm'];
  const segments = String(question.correctAnswer ?? '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  const segmentMap = new Map<string, string>();
  segments.forEach((seg, idx) => {
    const colonIdx = seg.indexOf(':');
    if (colonIdx > 0) {
      const lbl = seg.slice(0, colonIdx).trim();
      segmentMap.set(lbl, seg.slice(colonIdx + 1).trim());
    } else if (labels[idx]) {
      segmentMap.set(labels[idx], seg);
    }
  });

  const combinedRaw = labels.map((l) => partDrafts[l] ?? '').join('\n');
  const combinedNorm = normalizePhysicsNotation(combinedRaw);
  const combinedMeasures = extractMeasures(combinedRaw);

  const parts: EssayPartCheck[] = [];
  const suggestedRubric: Record<string, boolean> = {};
  let matchedCount = 0;

  for (const label of labels) {
    const partRaw = (partDrafts[label] ?? '').trim();
    const partNorm = normalizePhysicsNotation(partRaw);
    const partMeasures = extractMeasures(partRaw);

    if (!partRaw) {
      parts.push({
        label,
        status: 'empty',
        matchedItems: [],
        issues: ['Chưa viết bài làm cho ý này.'],
        suggestedChecked: false,
      });
      suggestedRubric[label] = false;
      continue;
    }

    const segText = segmentMap.get(label);
    if (!segText) {
      parts.push({
        label,
        status: 'partial',
        matchedItems: ['Đã ghi bài làm — hãy tự đối chiếu thang điểm.'],
        issues: [],
        suggestedChecked: false,
      });
      suggestedRubric[label] = false;
      continue;
    }

    // Split clauses on commas NOT between two digits (keep Vietnamese decimal 0,1 intact)
    const rawClauses = segText.split(/(?<!\d),(?!\d)/).map((s) => s.trim()).filter(Boolean);
    const parsedClauses = rawClauses.map(parseClause).filter((c): c is ParsedClause => c !== null);

    if (parsedClauses.length === 0) {
      parts.push({
        label,
        status: 'partial',
        matchedItems: ['Đã ghi bài làm — tự đối chiếu lời giải mẫu.'],
        issues: [],
        suggestedChecked: false,
      });
      suggestedRubric[label] = false;
      continue;
    }

    const matchedItems: string[] = [];
    const issues: string[] = [];
    let clauseOkCount = 0;

    for (const cl of parsedClauses) {
      if (cl.kind === 'wave') {
        const res = checkWaveClause(cl, partNorm);
        const fallbackRes = !res.ok && combinedNorm !== partNorm ? checkWaveClause(cl, combinedNorm) : null;
        if (res.ok || fallbackRes?.ok) {
          clauseOkCount++;
          matchedItems.push(res.ok ? res.detail : fallbackRes!.detail);
        } else {
          issues.push(res.detail);
        }
        continue;
      }

      const expVal = cl.expectedValue!;
      const expUnitInfo = cl.expectedUnit ? lookupUnit(cl.expectedUnit) : null;
      const expUnitDisp = canonicalizeUnitLabel(cl.expectedUnit ?? '');

      const checkAgainstList = (list: ExtractedMeasure[]) => {
        let sawWrongUnit = false;
        for (const m of list) {
          const cmp = unitsEquivalentValue(m, expVal, expUnitInfo);
          if (cmp === 'exact') return 'exact' as const;
          if (cmp === 'wrong_unit') sawWrongUnit = true;
        }
        return sawWrongUnit ? ('wrong_unit' as const) : ('no_match' as const);
      };

      let outcome = checkAgainstList(partMeasures);
      if (outcome !== 'exact' && combinedMeasures.length > partMeasures.length) {
        const fb = checkAgainstList(combinedMeasures);
        if (fb === 'exact' || (outcome === 'no_match' && fb === 'wrong_unit')) {
          outcome = fb;
        }
      }

      if (outcome === 'exact') {
        clauseOkCount++;
        matchedItems.push(`Đúng số & đơn vị: ${cl.expectedDisplay}`);
        // Gentle advisory note if expected symbol is missing (does not block credit)
        const symCheck = cl.labelSymbol.replace(/[^A-Za-zÀ-ỹλΔωφΩξε0-9_]/g, '');
        if (symCheck && symCheck.length <= 4 && !partNorm.toLowerCase().includes(symCheck.toLowerCase())) {
          if (symCheck !== 'Tien') {
            issues.push(`Gợi ý ký hiệu: nên ghi rõ "${symCheck} =" trước đáp số.`);
          }
        }
      } else if (outcome === 'wrong_unit') {
        issues.push(
          `Đúng số nhưng thiếu/sai đơn vị cho ${cl.labelSymbol} (cần: ${expUnitDisp || cl.expectedUnit}).`,
        );
      } else {
        issues.push(`Chưa thấy đáp số đúng cho ${cl.labelSymbol} (cần: ${cl.expectedDisplay}).`);
      }
    }

    const allClausesOk = clauseOkCount === parsedClauses.length;
    if (allClausesOk) matchedCount++;
    const status: EssayPartCheck['status'] = allClausesOk
      ? 'pass'
      : clauseOkCount > 0 || matchedItems.length > 0
        ? 'partial'
        : 'missing';

    parts.push({
      label,
      status,
      matchedItems,
      issues,
      suggestedChecked: allClausesOk,
    });
    suggestedRubric[label] = allClausesOk;
  }

  return {
    parts,
    matchedCount,
    totalCount: labels.length,
    suggestedRubric,
  };
}
