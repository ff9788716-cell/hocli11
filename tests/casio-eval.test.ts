import { describe, expect, it } from 'vitest';
import {
  evaluateCasio,
  formatCasioDMS,
  formatCasioEng,
  formatCasioFraction,
  primeFactorize,
  solveEquation,
  solveQuadratic,
} from '@/lib/casio-eval';
import { ALL_CASIO_KEYS } from '@/lib/casio-keys';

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

  it('supports GRAD, memory vars, postfix ³/!/%, roots, logₐ, and combinatorics', () => {
    const valOf = (expr: string) => {
      const r = evaluateCasio(expr);
      expect(r.ok).toBe(true);
      return r.ok ? r.value : NaN;
    };

    const gradSin = evaluateCasio('sin(100)', 'GRAD');
    expect(gradSin.ok && gradSin.value).toBeCloseTo(1, 10);

    const varsRes = evaluateCasio('2A + B - PreAns + x²', 'RAD', 0, { A: 3, B: 4, PreAns: 2, X: 5 });
    expect(varsRes.ok && varsRes.value).toBe(33);

    expect(valOf('5!')).toBe(120);
    expect(valOf('2³')).toBe(8);
    expect(valOf('50%')).toBe(0.5);

    expect(valOf('∛(-8)')).toBeCloseTo(-2, 10);
    expect(valOf('3ˣ√(27)')).toBeCloseTo(3, 10);
    expect(valOf('3ˣ√(-8)')).toBeCloseTo(-2, 10);

    expect(valOf('logₐ(2;8)')).toBeCloseTo(3, 10);
    expect(valOf('5nPr2')).toBe(20);
    expect(valOf('5nCr2')).toBe(10);
  });

  it('supports Pol/Rec, numerical calculus ∫ and d/dx, and SOLVE equation solver', () => {
    const pol = evaluateCasio('Pol(3;4)', 'DEG');
    expect(pol.ok).toBe(true);
    if (pol.ok) {
      expect(pol.value).toBeCloseTo(5, 10);
      expect(pol.sideVars?.X).toBeCloseTo(5, 10);
      expect(pol.sideVars?.Y).toBeCloseTo(53.13010235, 5);
    }

    const rec = evaluateCasio('Rec(5; 0)', 'DEG');
    expect(rec.ok).toBe(true);
    if (rec.ok) {
      expect(rec.sideVars?.X).toBeCloseTo(5, 10);
      expect(rec.sideVars?.Y).toBeCloseTo(0, 10);
    }

    const int1 = evaluateCasio('∫(x²;0;3)', 'RAD');
    expect(int1.ok && int1.value).toBeCloseTo(9, 5);

    const int2 = evaluateCasio('∫(sin(x);0;π)', 'RAD');
    expect(int2.ok && int2.value).toBeCloseTo(2, 5);

    const d1 = evaluateCasio('d/dx(x²;3)', 'RAD');
    expect(d1.ok && d1.value).toBeCloseTo(6, 5);

    const d2 = evaluateCasio('d/dx(cos(x);π/2)', 'RAD');
    expect(d2.ok && d2.value).toBeCloseTo(-1, 5);

    const eq1 = solveEquation('2x - 10 = 0');
    expect(eq1.ok && eq1.root).toBeCloseTo(5, 8);

    const eq2 = solveEquation('1/x + 1/6 = 1/2');
    expect(eq2.ok && eq2.root).toBeCloseTo(3, 8);
  });

  it('formats exact surds, ENG, DMS, FACT, quadratic solver, and 50-key catalog', () => {
    expect(formatCasioFraction(Math.SQRT2 / 2)).toBe('√2/2');
    expect(formatCasioFraction(Math.sqrt(3) / 2)).toBe('√3/2');
    expect(formatCasioFraction(Math.sqrt(8))).toBe('2√2');

    expect(formatCasioEng(0.00045)).toBe('450 × 10^-6');
    expect(formatCasioDMS(30.5)).toBe(`30°30'0"`);
    expect(primeFactorize(360)).toBe('2³×3²×5');
    expect(primeFactorize(17)).toBe('17');
    expect(primeFactorize(3.5)).toBeNull();

    const qReal = solveQuadratic(1, -5, 6);
    expect(qReal.kind).toBe('two_real');
    expect(qReal.lines).toEqual(['x₁ = 3', 'x₂ = 2']);

    const qComplex = solveQuadratic(1, 0, 1);
    expect(qComplex.kind).toBe('complex');
    expect(qComplex.lines).toEqual(['x₁ = i', 'x₂ = -i']);

    expect(ALL_CASIO_KEYS.length).toBe(50);
  });
});
