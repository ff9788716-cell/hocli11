import { describe, expect, it } from 'vitest';
import { ALL_BUILTIN_QUESTIONS } from '@/content/question-bank';
import {
  analyzePartFormat,
  checkEssayAgainstAnswer,
  combineEssayDrafts,
  detectRawShorthands,
  normalizePhysicsNotation,
} from '@/lib/essay-checker';

const ESSAYS = ALL_BUILTIN_QUESTIONS.filter((q) => q.type === 'essay');
const byId = (id: string) => {
  const found = ESSAYS.find((q) => q.id === id);
  if (!found) throw new Error(`Missing essay ${id}`);
  return found;
};

describe('essay-checker (normalization, format coach & 10 builtin essays)', () => {
  it('normalizes physics ASCII shorthands without corrupting Vietnamese words', () => {
    expect(normalizePhysicsNotation('lambda = 6 cm => d = 18 cm')).toBe('λ = 6 cm ⇒ d = 18 cm');
    expect(normalizePhysicsNotation('vmax = 16pi cm/s, omega = 20pit')).toBe('v_max = 16π cm/s, ω = 20πt');
    expect(normalizePhysicsNotation('phi = -pi/2, Delta = 0,6 um, C = 4 uF, R = 4 Ohm')).toBe(
      'φ = -π/2, Δ = 0,6 μm, C = 4 μF, R = 4 Ω',
    );
    expect(normalizePhysicsNotation('a = 3 m/s^2, x^2 +- 2 -> y ~= 1')).toBe('a = 3 m/s², x² ± 2 → y ≈ 1');
    // Must NOT touch normal Vietnamese words containing "pi"
    expect(normalizePhysicsNotation('Mạch điện có pin 12 V và tính I')).toBe('Mạch điện có pin 12 V và tính I');
    expect(detectRawShorthands('lambda = 0,6 um').length).toBeGreaterThanOrEqual(2);
  });

  it('warns on missing units and stays quiet when units are present', () => {
    const missing = analyzePartFormat('T = 0,1');
    expect(missing.some((t) => t.kind === 'unit')).toBe(true);

    const valid = analyzePartFormat('T = 1/f = 0,1 s');
    expect(valid.some((t) => t.kind === 'unit')).toBe(false);
    expect(valid.length).toBe(0);

    const combined = combineEssayDrafts({ '1a': 'T = 0,1 s', '1b': '' }, ['1a', '1b']);
    expect(combined).toBe('1a: T = 0,1 s');
  });

  it('passes exact answers across all 10 builtin essay questions', () => {
    expect(ESSAYS.length).toBe(10);
    for (const q of ESSAYS) {
      const drafts: Record<string, string> = {};
      const segs = String(q.correctAnswer).split('|').map((s) => s.trim());
      for (const seg of segs) {
        const idx = seg.indexOf(':');
        const label = seg.slice(0, idx).trim();
        const body = seg.slice(idx + 1).trim();
        drafts[label] = body;
      }
      const res = checkEssayAgainstAnswer(q, drafts);
      expect(res.matchedCount, `Essay ${q.id} failed exact check: ${JSON.stringify(res.parts)}`).toBe(
        res.totalCount,
      );
    }
  });

  it('accepts equivalent SI units, decimal π approximations, and flags missing units or wrong numbers', () => {
    // 1. Equivalent SI units: 4×10^-4 J == 0,4 mJ; 600 nm == 0,6 μm
    const qGki2 = byId('exam-giua-ki-2-2026-e1');
    const rGki2 = checkEssayAgainstAnswer(qGki2, {
      '1a': 'E = 4 kV/m',
      '1b': 'A = 4×10^-4 J',
      '1c': 'V_M = 200 V, W_M = 0,0004 J',
    });
    expect(rGki2.matchedCount).toBe(3);

    const qCki1e2 = byId('exam-cuoi-ki-1-2026-e2');
    const rCki1e2 = checkEssayAgainstAnswer(qCki1e2, {
      '2a': 'λ = 600 nm',
      '2b': 'i = 1 mm',
      '2c': 'x_t4 = 3,5 mm',
    });
    expect(rCki1e2.matchedCount).toBe(3);

    // 2. Decimal π approximation: 16π ≈ 50,27 cm/s
    const qGki1 = byId('exam-giua-ki-1-2026-e1');
    const rGki1 = checkEssayAgainstAnswer(qGki1, {
      '1a': 'A = 8 cm, L = 16 cm',
      '1b': 'T = 1 s, f = 1 Hz',
      '1c': 'v_max = 50,27 cm/s, a_max = 320 cm/s²',
    });
    expect(rGki1.matchedCount).toBe(3);

    // 3. Wave equation & missing-unit detection
    const qWave = byId('c2-b08-e001');
    const rMissingUnit = checkEssayAgainstAnswer(qWave, {
      '1a': 'T = 0,1, f = 10 Hz',
      '1b': 'lambda = 6 cm, d = 99 cm',
      '1c': 'u_N = 4cos(20pit - 2pi/3) cm',
    });
    expect(rMissingUnit.parts[0].suggestedChecked).toBe(false);
    expect(rMissingUnit.parts[0].issues.some((s) => s.includes('thiếu/sai đơn vị'))).toBe(true);
    expect(rMissingUnit.parts[1].suggestedChecked).toBe(false);
    expect(rMissingUnit.parts[2].suggestedChecked).toBe(true);

    // 4. Thousands separator for money in HK2 essay
    const qMoney = byId('exam-cuoi-ki-2-2026-e2');
    const rMoney = checkEssayAgainstAnswer(qMoney, {
      '2a': 'I = 0,5 A, R = 440 Ohm',
      '2b': 'A = 0,44 kWh',
      '2c': 'Q = 1584 kJ, Tien = 26.400 đồng',
    });
    expect(rMoney.matchedCount).toBe(3);
  });
});
