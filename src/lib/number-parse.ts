export interface ParsedNumberResult {
  ok: boolean;
  value: number;
  normalized: string;
  exceedsMaxChars: boolean;
  error?: string;
}

/**
 * Normalize Vietnamese numeric strings:
 * - trims spaces
 * - converts Unicode minus (−) to ASCII (-)
 * - converts decimal comma (,) to dot (.)
 * - supports scientific notation: "3×10^8", "3*10^8", "3e8", "3E-6"
 */
export function parseNumberInput(raw: string, maxChars?: number): ParsedNumberResult {
  const cleaned = String(raw ?? '').trim().replace(/\s+/g, '');
  if (!cleaned) {
    return { ok: false, value: NaN, normalized: '', exceedsMaxChars: false, error: 'Chưa nhập đáp số' };
  }

  let normalized = cleaned
    .replace(/−/g, '-')
    .replace(/,/g, '.')
    .replace(/[×*xX]10\^(\(?[+-]?\d+\)?)/g, (_, exp: string) => `e${exp.replace(/[()]/g, '')}`);

  const exceedsMaxChars = typeof maxChars === 'number' && maxChars > 0 && cleaned.length > maxChars;

  // Accept optional sign, digits/decimal, optional scientific exponent
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(normalized)) {
    return {
      ok: false,
      value: NaN,
      normalized,
      exceedsMaxChars,
      error: 'Định dạng số chưa hợp lệ',
    };
  }

  const value = Number(normalized);
  if (!Number.isFinite(value)) {
    return {
      ok: false,
      value: NaN,
      normalized,
      exceedsMaxChars,
      error: 'Số vượt quá giới hạn',
    };
  }

  return {
    ok: true,
    value: Object.is(value, -0) ? 0 : value,
    normalized,
    exceedsMaxChars,
    error: exceedsMaxChars ? `Đáp số vượt quá ${maxChars} ký tự` : undefined,
  };
}

export function roundToDecimals(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function formatNumberVN(value: number, maxDecimals = 3): string {
  if (!Number.isFinite(value)) return '';
  const rounded = roundToDecimals(value, maxDecimals);
  return String(Object.is(rounded, -0) ? 0 : rounded).replace('.', ',');
}
