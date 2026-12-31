// @ts-expect-error no @types/node in repo
import fs from 'node:fs';
// @ts-expect-error no @types/node in repo
import path from 'node:path';
// @ts-expect-error no @types/node in repo
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';

// @ts-expect-error no @types/node in repo
const ROOT = path.resolve(__dirname, '..');
const PUB_DIR = path.join(ROOT, 'public');

function loadContext(files: string[]) {
  const ctx: Record<string, any> = {
    console, Math, Date, Object, Array, Number, String, Boolean, RegExp, JSON,
    parseFloat, parseInt, isFinite, isNaN,
    setTimeout, clearTimeout, setInterval, clearInterval
  };
  ctx.globalThis = ctx;
  ctx.window = undefined;
  vm.createContext(ctx);
  for (const rel of files) {
    vm.runInContext(fs.readFileSync(path.join(PUB_DIR, rel), 'utf8'), ctx, { filename: rel });
  }
  return ctx;
}

describe('Hệ Sinh Thái Lớp 11 — Giai đoạn 5 (PWA, Cross-Links & Final Audit)', () => {
  it('passes zero emojis, zero eval, zero undefined CSS classes & zero stale links across all 5 Vanilla SPAs', () => {
    const sharedCss =
      fs.readFileSync(path.join(PUB_DIR, 'toan11', 'style.css'), 'utf8') +
      '\n' +
      fs.readFileSync(path.join(PUB_DIR, 'shared', 'print.css'), 'utf8');
    const sharedDefined = new Set([...sharedCss.matchAll(/\.([a-zA-Z_][a-zA-Z0-9_-]*)/g)].map((m) => m[1]));

    const dirs = ['portal', 'toan11', 'vatli11', 'hoahoc11', 'tienganh11'];
    for (const d of dirs) {
      const localCssPath = path.join(PUB_DIR, d, 'style.css');
      const localCss = fs.existsSync(localCssPath) ? fs.readFileSync(localCssPath, 'utf8') : '';
      const defined = new Set([...sharedDefined, ...[...localCss.matchAll(/\.([a-zA-Z_][a-zA-Z0-9_-]*)/g)].map((m) => m[1])]);

      const html = fs.readFileSync(path.join(PUB_DIR, d, 'index.html'), 'utf8');
      expect(html, `${d}/index.html missing manifest`).toContain('../manifest.webmanifest');
      expect(html, `${d}/index.html missing hub.js`).toContain('../shared/hub.js');

      const files = fs.readdirSync(path.join(PUB_DIR, d)).filter((f: string) => /\.(html|js)$/.test(f) && !/^(data|engine)\.js$/.test(f));
      for (const f of files) {
        const code = fs.readFileSync(path.join(PUB_DIR, d, f), 'utf8');
        expect(code, `emoji in ${d}/${f}`).not.toMatch(/[🚀✨🔥💡🎉🤖⚠️✏️🚩🎯👁️📸⚡📈]/u);
        expect(code, `eval in ${d}/${f}`).not.toMatch(/\beval\s*\(|new\s+Function\s*\(/);
        for (const m of code.matchAll(/class=["']([^"']+)["']/g)) {
          for (const c of m[1].split(/\s+/)) {
            if (!c || /[+$?:(']/.test(c)) continue;
            expect(defined.has(c), `undefined class "${c}" in ${d}/${f}`).toBe(true);
          }
        }
        for (const m of code.matchAll(/href=["']([^"']+)["']/g)) {
          expect(m[1], `stale root link in ${d}/${f}`).not.toMatch(/^\/(hoa|anh|thi)?$/);
        }
      }
    }
  });

  it('wires HUB11 relative routes and exact SGK syllabus counts across all 4 subjects', () => {
    const ctx = loadContext(['shared/hub.js']);
    const subjects = ctx.HUB11.SUBJECTS;
    expect(subjects.length).toBe(4);
    expect(subjects.map((s: any) => s.chaptersLabel)).toEqual([
      '9 chương · 33 bài',
      '4 chương · 26 bài',
      '6 chương · 25 bài',
      '10 Units · 4 Reviews',
    ]);
    for (const s of subjects) {
      expect(s.href).toMatch(/^\.\.\/[a-z0-9]+\/$/);
      expect(s.examHref).toMatch(/^\.\.\/[a-z0-9]+\/$/);
      const target = path.join(PUB_DIR, s.href.replace(/^\.\.\//, ''), 'index.html');
      expect(fs.existsSync(target), `missing target ${target}`).toBe(true);
    }

    const expectedHomeTitles: Array<[string, string]> = [
      ['toan11/app.js', "chapters.length + ' chương · ' + getAllLessons().length + ' bài)"],
      ['vatli11/app.js', "chs.length + ' chương · ' + totalL + ' bài)"],
      ['hoahoc11/app.js', '6 chương · 25 bài'],
      ['tienganh11/app.js', '10 Units · 4 Reviews'],
    ];
    for (const [rel, expected] of expectedHomeTitles) {
      const code = fs.readFileSync(path.join(PUB_DIR, rel), 'utf8');
      expect(code, `${rel} missing "${expected}"`).toContain(expected);
    }
    const mathCtx = loadContext(['toan11/data.js']);
    expect(mathCtx.MATH11_DATA.length).toBe(9);
    expect(mathCtx.MATH11_DATA.reduce((s: number, c: any) => s + c.lessons.length, 0)).toBe(33);
    const physCtx = loadContext(['vatli11/data.js']);
    expect(physCtx.PHYS11_DATA.length).toBe(4);
    expect(physCtx.PHYS11_DATA.reduce((s: number, c: any) => s + c.lessons.length, 0)).toBe(26);
  });

  it('fixes Reading word-tap popup to exact/stemmed matching (never habit -> habitat)', () => {
    const ctx = loadContext(['tienganh11/data.js', 'tienganh11/tools.js']);
    const T = ctx.ENG11_TOOLS;
    const habit = T.lookupWord('habit', { exactOnly: true });
    expect(habit.length).toBeGreaterThanOrEqual(1);
    expect(habit[0].word.toLowerCase()).toBe('habit');

    const energetic = T.lookupWord('energetic', { exactOnly: true });
    expect(energetic.length).toBeGreaterThanOrEqual(1);
    expect(energetic[0].word.toLowerCase()).toBe('energetic');

    expect(T.lookupWord('nonexistentxyz', { exactOnly: true })).toEqual([]);
  });

  it('configures PWA Workbox runtimeCaching for KaTeX/Fonts and denylist for all 6 routes', () => {
    const cfg = fs.readFileSync(path.join(ROOT, 'vite.config.ts'), 'utf8');
    expect(cfg).toContain('katex-cdn-cache');
    expect(cfg).toContain('google-fonts-cache');
    for (const route of ['portal', 'shared', 'toan11', 'vatli11', 'hoahoc11', 'tienganh11']) {
      expect(cfg).toContain(`/${route}(\\/|$)`);
    }
  });
});
