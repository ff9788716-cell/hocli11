import { describe, expect, it } from 'vitest';
import { formatNumberVN, parseNumberInput, roundToDecimals } from '@/lib/number-parse';

describe('number-parse', () => {
  it('accepts Vietnamese comma and dot decimals', () => {
    expect(parseNumberInput('0,5').value).toBe(0.5);
    expect(parseNumberInput('0.5').value).toBe(0.5);
    expect(parseNumberInput('  1,25  ').value).toBe(1.25);
  });

  it('handles ASCII and Unicode minus signs and scientific notation', () => {
    expect(parseNumberInput('-2,4').value).toBe(-2.4);
    expect(parseNumberInput('−2,4').value).toBe(-2.4);
    expect(parseNumberInput('3×10^8').value).toBe(3e8);
    expect(parseNumberInput('6e-7').value).toBe(6e-7);
    expect(parseNumberInput('1,5×10^(-3)').value).toBeCloseTo(0.0015, 10);
  });

  it('enforces maxChars limit including minus and comma', () => {
    expect(parseNumberInput('-1,5', 4).exceedsMaxChars).toBe(false);
    expect(parseNumberInput('-12,5', 4).exceedsMaxChars).toBe(true);
    expect(parseNumberInput('abc').ok).toBe(false);
    expect(parseNumberInput('').ok).toBe(false);
  });

  it('rounds and formats Vietnamese numbers cleanly', () => {
    expect(roundToDecimals(1.255, 2)).toBe(1.26);
    expect(formatNumberVN(1.5, 2)).toBe('1,5');
    expect(formatNumberVN(-0, 2)).toBe('0');
  });
});
