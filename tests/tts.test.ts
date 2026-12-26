import { describe, expect, it } from 'vitest';
import { latexToVietnameseSpeech } from '@/lib/tts';

describe('tts (latexToVietnameseSpeech)', () => {
  it('converts common HK1 & HK2 physics formulas with zero leftover LaTeX markers', () => {
    const samples = [
      { raw: 'Khoảng vân **i**: $i = \\frac{\\lambda D}{a}$', expectParts: ['i', 'lam-đa', 'chia', 'a'] },
      { raw: '$x = A\\cos(\\omega t + \\varphi)$', expectParts: ['cô-sin', 'ô-mê-ga', 'phi'] },
      { raw: '$I = \\frac{\\xi}{R + r}$', expectParts: ['xơ-xi', 'chia', 'R + r'] },
      { raw: '$Q = RI^2 t$ ($\\Omega$)', expectParts: ['bình phương', 'ôm'] },
      { raw: '$\\lambda = 0{,}6\\,\\mu\\text{m}$', expectParts: ['lam-đa', '0,6', 'mi-crô', 'm'] },
    ];

    for (const s of samples) {
      const spoken = latexToVietnameseSpeech(s.raw);
      expect(spoken).not.toContain('\\');
      expect(spoken).not.toContain('$');
      expect(spoken).not.toContain('**');
      for (const part of s.expectParts) {
        expect(spoken).toContain(part);
      }
    }
  });
});
