import { describe, expect, it } from 'vitest';
import { scanParsedTextIssues, scanRawJsonLatexIssues } from '@/lib/latex-guard';

describe('latex-guard', () => {
  it('flags single-escaped LaTeX commands in raw JSON', () => {
    const raw = '{"prompt": "Bước sóng $\\lambda = \\frac{v}{f}$ với \\text{cm}, \\nu, \\rho, \\beta"}';
    const issues = scanRawJsonLatexIssues(raw);
    const tokens = issues.map((i) => i.token);
    expect(tokens).toContain('\\lambda');
    expect(tokens).toContain('\\frac');
    expect(tokens).toContain('\\text');
    expect(tokens).toContain('\\nu');
    expect(tokens).toContain('\\rho');
    expect(tokens).toContain('\\beta');
  });

  it('allows properly double-escaped LaTeX in raw JSON', () => {
    const raw = '{"prompt": "Bước sóng $\\\\lambda = \\\\frac{v}{f}$ với \\\\text{cm}"}';
    expect(scanRawJsonLatexIssues(raw)).toHaveLength(0);
  });

  it('detects silently corrupted control characters and raw HTML', () => {
    expect(scanParsedTextIssues('giá trị \frac').some((w) => w.kind === 'control_char')).toBe(true);
    expect(scanParsedTextIssues('xuống dòng <br> nhé').some((w) => w.kind === 'raw_html')).toBe(true);
    expect(scanParsedTextIssues('An toàn $x = 5\\,\\text{cm}$')).toHaveLength(0);
  });
});
