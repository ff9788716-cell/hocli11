import { describe, expect, it } from 'vitest';
import { evaluateCasio, formatCasioFraction } from '@/lib/casio-eval';

describe('Casio fx-580VN X safe expression evaluator', () => {
  it('handles basic arithmetic, Vietnamese commas, and Casio-bound ×10^ literals', () => {
    const r1 = evaluateCasio('1,5 + 2,5 × 4');
    expect(r1.ok && r1.value).toBe(11.5);

    // Classic Vật lí 11: 3×10^8 ÷ 150×10^6 = 2 directly (without needing extra parens!)
    const r2 = evaluateCasio('3×10^8÷150×10^6');
    expect(r2.ok && r2.value).toBeCloseTo(2, 10);

    // Also works with explicit parens
    const r3 = evaluateCasio('3×10^8÷(150×10^6)');
    expect(r3.ok && r3.value).toBeCloseTo(2, 10);

    // Negative exponent literal
    const r4 = evaluateCasio('1.6×10^-19 × 100');
    expect(r4.ok && r4.value).toBeCloseTo(1.6e-17, 25);
  });

  it('handles implicit multiplication, Ans, postfix ² / ⁻¹, roots, and logs', () => {
    const rMul = evaluateCasio('2(3+4)');
    expect(rMul.ok && rMul.value).toBe(14);
    const rPi = evaluateCasio('2π');
    expect(rPi.ok && rPi.value).toBeCloseTo(2 * Math.PI, 10);

    const rAns = evaluateCasio('2Ans + 1', 'RAD', 5);
    expect(rAns.ok && rAns.value).toBe(11);

    const rSq = evaluateCasio('3² + 4²');
    expect(rSq.ok && rSq.value).toBe(25);

    const rSqrt = evaluateCasio('√(3² + 4²)');
    expect(rSqrt.ok && rSqrt.value).toBe(5);

    const rInv = evaluateCasio('4⁻¹');
    expect(rInv.ok && rInv.value).toBe(0.25);

    const rLog = evaluateCasio('log(1000) + ln(e)');
    expect(rLog.ok && rLog.value).toBeCloseTo(4, 10);
  });

  it('supports RAD / DEG trig and inverse trig correctly', () => {
    const radCos = evaluateCasio('cos(π/3)', 'RAD');
    expect(radCos.ok && radCos.value).toBeCloseTo(0.5, 10);

    const degSin = evaluateCasio('sin(30)', 'DEG');
    expect(degSin.ok && degSin.value).toBeCloseTo(0.5, 10);

    const degAsin = evaluateCasio('sin⁻¹(0.5)', 'DEG');
    expect(degAsin.ok && degAsin.value).toBeCloseTo(30, 8);

    const radAcos = evaluateCasio('cos⁻¹(0.5)', 'RAD');
    expect(radAcos.ok && radAcos.fraction).toBe('π/3');
  });

  it('formats fractions and π multiples cleanly for S⇔D', () => {
    expect(formatCasioFraction(0.5)).toBe('1/2');
    expect(formatCasioFraction(-0.75)).toBe('-3/4');
    expect(formatCasioFraction(Math.PI / 2)).toBe('π/2');
    expect(formatCasioFraction((2 * Math.PI) / 3)).toBe('2π/3');
    expect(formatCasioFraction(-Math.PI / 4)).toBe('-π/4');
  });

  it('returns Math ERROR and Syntax ERROR safely without throwing', () => {
    expect(evaluateCasio('5÷0')).toEqual({ ok: false, error: 'Math ERROR' });
    expect(evaluateCasio('√(-4)')).toEqual({ ok: false, error: 'Math ERROR' });
    expect(evaluateCasio('sin⁻¹(2)')).toEqual({ ok: false, error: 'Math ERROR' });
    expect(evaluateCasio('tan(90)', 'DEG')).toEqual({ ok: false, error: 'Math ERROR' });
    expect(evaluateCasio('2+(3')).toEqual({ ok: false, error: 'Syntax ERROR' });
    expect(evaluateCasio('')).toEqual({ ok: false, error: 'Syntax ERROR' });
  });
});
