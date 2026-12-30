// @ts-expect-error no @types/node in repo
import fs from 'node:fs';
// @ts-expect-error no @types/node in repo
import path from 'node:path';
// @ts-expect-error no @types/node in repo
import vm from 'node:vm';
import katex from 'katex';
import { describe, expect, it } from 'vitest';

// @ts-expect-error no @types/node in repo
const ROOT = path.resolve(__dirname, '..');
const TOAN_DIR = path.join(ROOT, 'public', 'toan11');

function loadToanGlobals() {
  const ctx: Record<string, any> = {
    console,
    Math,
    Date,
    Object,
    Array,
    Number,
    String,
    Boolean,
    RegExp,
    JSON,
    parseFloat,
    parseInt,
    isFinite,
    isNaN,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
  };
  ctx.globalThis = ctx;
  ctx.window = undefined;
  vm.createContext(ctx);
  const dataCode = fs.readFileSync(path.join(TOAN_DIR, 'data.js'), 'utf8');
  const appCode = fs.readFileSync(path.join(TOAN_DIR, 'app.js'), 'utf8');
  vm.runInContext(dataCode, ctx, { filename: 'data.js' });
  vm.runInContext(appCode, ctx, { filename: 'app.js' });
  return ctx;
}

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => collectStrings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => collectStrings(v, out));
  return out;
}

describe('Toán 11 KNTT Static Vanilla SPA', () => {
  it('contains all 4 standalone files without stray emojis', () => {
    for (const file of ['index.html', 'style.css', 'app.js', 'data.js']) {
      const fullPath = path.join(TOAN_DIR, file);
      expect(fs.existsSync(fullPath), `${file} missing`).toBe(true);
      const content = fs.readFileSync(fullPath, 'utf8');
      expect(content.length).toBeGreaterThan(500);
      // No decorative AI emojis
      expect(content).not.toMatch(/[🚀✨🔥💡🎉🤖⚠️✏️]/u);
    }
  });

  const g = loadToanGlobals();
  const data = g.MATH11_DATA as any[];
  const diagnostic = g.MATH11_DIAGNOSTIC as any[];
  const casioGuides = g.MATH11_CASIO_GUIDES as any[];
  const hooks = g.MATH11_TEST_HOOKS;

  it('has exactly 9 chapters and 33 continuously numbered SGK lessons (1..33)', () => {
    expect(data).toHaveLength(9);
    expect(data.map((c) => c.id)).toEqual(['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9']);

    const lessonNums: number[] = [];
    for (const ch of data) {
      for (const l of ch.lessons) {
        lessonNums.push(l.lessonNumber);
        expect(l.theoryHtml).toBeTruthy();
        expect(l.methodsHtml).toBeTruthy();
        expect(l.casioTipsHtml).toBeTruthy();
        expect(l.trap).toBeTruthy();
      }
    }
    expect(lessonNums).toEqual(Array.from({ length: 33 }, (_, i) => i + 1));
  });

  it('has sufficient flashcards, MCQs, True/False, Short Answer (<=4 chars), Essay, Diagnostic & Casio guides', () => {
    const fcs = data.flatMap((c) => c.flashcards);
    const qs = data.flatMap((c) => c.questions);
    const mcqs = qs.filter((q) => q.type === 'mcq');
    const tfs = qs.filter((q) => q.type === 'true_false');
    const sas = qs.filter((q) => q.type === 'short_answer');
    const essays = qs.filter((q) => q.type === 'essay');

    expect(fcs.length).toBeGreaterThanOrEqual(45);
    expect(mcqs.length).toBeGreaterThanOrEqual(36);
    expect(tfs.length).toBeGreaterThanOrEqual(12);
    expect(sas.length).toBeGreaterThanOrEqual(18);
    expect(essays.length).toBeGreaterThanOrEqual(9);
    expect(diagnostic).toHaveLength(18);
    expect(casioGuides.length).toBeGreaterThanOrEqual(4);

    // Every HK I & HK II has enough TF for 45p exams, and total supports 12/4/6 90p exam
    const hk1 = data.filter((c) => c.semester === 'HK I').flatMap((c) => c.questions);
    const hk2 = data.filter((c) => c.semester === 'HK II').flatMap((c) => c.questions);
    expect(hk1.filter((q) => q.type === 'mcq').length).toBeGreaterThanOrEqual(12);
    expect(hk1.filter((q) => q.type === 'true_false').length).toBeGreaterThanOrEqual(4);
    expect(hk1.filter((q) => q.type === 'short_answer').length).toBeGreaterThanOrEqual(6);
    expect(hk2.filter((q) => q.type === 'mcq').length).toBeGreaterThanOrEqual(12);
    expect(hk2.filter((q) => q.type === 'true_false').length).toBeGreaterThanOrEqual(4);
    expect(hk2.filter((q) => q.type === 'short_answer').length).toBeGreaterThanOrEqual(6);

    // Every TF has 4 statements a, b, c, d
    for (const tf of tfs) {
      expect(tf.statements).toHaveLength(4);
      expect(tf.statements.map((s: any) => s.label)).toEqual(['a', 'b', 'c', 'd']);
      for (const s of tf.statements) {
        expect(typeof s.answer).toBe('boolean');
        expect(s.explain).toBeTruthy();
      }
    }

    // Every Short Answer fits within 4 characters (comma decimal)
    for (const sa of sas) {
      const formatted = String(sa.answer).replace('.', ',');
      expect(formatted.length, `SA ${sa.id} answer "${formatted}" exceeds 4 chars`).toBeLessThanOrEqual(4);
    }

    // Every chapter has exactly 2 diagnostic items
    for (const ch of data) {
      expect(diagnostic.filter((d) => d.chapterId === ch.id)).toHaveLength(2);
    }
  });

  it('passes strict KaTeX parsing and has zero unescaped control chars in LaTeX', () => {
    const strings = [
      ...collectStrings(data),
      ...collectStrings(diagnostic),
      ...collectStrings(casioGuides),
    ];

    const latexErrors: string[] = [];
    let mathCount = 0;

    for (const s of strings) {
      // Detect accidental \t, \f, \b, \r from unescaped LaTeX like \tan, \frac, \beta, \right
      if (/[\x08\x0c\r\t]/.test(s)) {
        latexErrors.push(`Control char found in: ${JSON.stringify(s.slice(0, 80))}`);
      }
      // Match $$...$$ first, then $...$
      const stripped = s.replace(/\$\$([\s\S]*?)\$\$/g, (_, expr: string) => {
        mathCount++;
        try {
          katex.renderToString(expr, { displayMode: true, throwOnError: true, strict: false });
        } catch (err: any) {
          latexErrors.push(`Display KaTeX error [${expr}]: ${err.message}`);
        }
        return '';
      });
      stripped.replace(/\$([^$]+)\$/g, (_, expr: string) => {
        mathCount++;
        try {
          katex.renderToString(expr, { displayMode: false, throwOnError: true, strict: false });
        } catch (err: any) {
          latexErrors.push(`Inline KaTeX error [${expr}]: ${err.message}`);
        }
        return '';
      });
    }

    expect(mathCount).toBeGreaterThan(250);
    expect(latexErrors).toEqual([]);
  });

  it('verifies outward-CCW face normals and closed manifold edges for all 5 3D solids', () => {
    const models = hooks.GEOMETRY_MODELS;
    const keys = Object.keys(models);
    expect(keys).toEqual(['tetra', 'pyr_sa', 'pyr_reg', 'prism', 'box']);

    for (const k of keys) {
      const m = models[k];
      const verts = Object.values(m.vertices) as number[][];
      const centroid = [0, 1, 2].map((axis) => verts.reduce((sum, v) => sum + v[axis], 0) / verts.length);

      const edgeCount = new Map<string, number>();
      for (const face of m.faces as string[][]) {
        const pts = face.map((vk) => m.vertices[vk] as number[]);
        const n = hooks.computeFaceNormal(pts) as number[];
        const toFace = [pts[0][0] - centroid[0], pts[0][1] - centroid[1], pts[0][2] - centroid[2]];
        const dot = n[0] * toFace[0] + n[1] * toFace[1] + n[2] * toFace[2];
        expect(dot, `Solid ${k} face ${face.join('-')} normal points INWARD (dot=${dot})`).toBeGreaterThan(0);

        for (let i = 0; i < face.length; i++) {
          const a = face[i];
          const b = face[(i + 1) % face.length];
          const ek = a < b ? `${a}|${b}` : `${b}|${a}`;
          edgeCount.set(ek, (edgeCount.get(ek) ?? 0) + 1);
        }
      }

      // Every edge in a closed convex polyhedron must be shared by exactly 2 faces
      for (const [edge, count] of edgeCount.entries()) {
        expect(count, `Solid ${k} edge ${edge} has ${count} incident faces`).toBe(2);
      }
    }
  });

  it('accurately computes stepped True/False scoring, smart Short Answer, CSC/CSN, grouped stats & angle conversion', () => {
    expect(hooks.STORAGE_PREFIX).toBe('math11_kntt_');

    // Stepped TF scoring: 0, 0.1, 0.25, 0.5, 1.0
    const stmts = [
      { label: 'a', answer: true },
      { label: 'b', answer: false },
      { label: 'c', answer: true },
      { label: 'd', answer: false },
    ];
    expect(hooks.scoreTrueFalse(stmts, {}).points).toBe(0);
    expect(hooks.scoreTrueFalse(stmts, { a: true }).points).toBe(0.1);
    expect(hooks.scoreTrueFalse(stmts, { a: true, b: false }).points).toBe(0.25);
    expect(hooks.scoreTrueFalse(stmts, { a: true, b: false, c: true }).points).toBe(0.5);
    expect(hooks.scoreTrueFalse(stmts, { a: true, b: false, c: true, d: false }).points).toBe(1.0);

    // Smart Short Answer
    expect(hooks.checkShortAnswer('0,5', 0.5, 0.001, false).ok).toBe(true);
    expect(hooks.checkShortAnswer('0.5', 0.5, 0.001, false).ok).toBe(true);
    const fracPractice = hooks.checkShortAnswer('1/2', 0.5, 0.001, true);
    expect(fracPractice.ok).toBe(true);
    expect(fracPractice.formatReminder).toBe(true);
    expect(fracPractice.message).toContain('0,5');
    expect(hooks.checkShortAnswer('1/2', 0.5, 0.001, false).ok).toBe(false);

    // CSC & CSN
    const csc = hooks.solveArithmeticProgression(3, 4, 5);
    expect(csc.un).toBe(19);
    expect(csc.sn).toBe(55);
    const csn = hooks.solveGeometricProgression(2, 0.5, 4);
    expect(csn.un).toBe(0.25);
    expect(csn.sInf).toBe(4);
    const csn1 = hooks.solveGeometricProgression(5, 1, 6);
    expect(csn1.sn).toBe(30);
    expect(csn1.sInf).toBeNull();

    // Grouped Stats ([0;10):4, [10;20):10, [20;30):6)
    const stats = hooks.solveGroupedStats([
      { a: 0, b: 10, n: 4 },
      { a: 10, b: 20, n: 10 },
      { a: 20, b: 30, n: 6 },
    ]);
    expect(stats.n).toBe(20);
    expect(stats.mean).toBe(16);
    expect(stats.median.value).toBe(16);
    expect(stats.q1.value).toBe(11);
    expect(stats.q3.value).toBe(21.6667);
    expect(stats.mode.value).toBe(16);

    // Angle converter (exact radical/fraction LaTeX + decimal)
    const ang = hooks.convertAngle(150, 'deg');
    expect(ang.piText).toBe('5π/6');
    expect(ang.sin).toBeCloseTo(0.5, 5);
    expect(ang.sinTex).toBe('\\frac{1}{2}');
    expect(ang.cosTex).toBe('-\\frac{\\sqrt{3}}{2}');
    expect(ang.tanTex).toBe('-\\frac{\\sqrt{3}}{3}');
    const ang90 = hooks.convertAngle(90, 'deg');
    expect(ang90.tanTex).toBe('\\text{KXD}');
    expect(ang90.cotTex).toBe('0');

    // renderRichInline: converts ** outside math, preserves * inside math, escapes HTML
    const rendered = hooks.renderRichInline('Tập $\\mathbb{N}^*$ và **cắt nhau** <script>');
    expect(rendered).toContain('$\\mathbb{N}^*$');
    expect(rendered).toContain('<strong>cắt nhau</strong>');
    expect(rendered).not.toContain('**');
    expect(rendered).toContain('&lt;script&gt;');

    // Ensure zero leftover ** and zero literal HTML tags in all renderRichInline fields
    const htmlTagRe = /<\/?(?:strong|em|b|i|code|kbd|br|span)\b[^>]*>/i;
    for (const ch of data) {
      for (const l of ch.lessons) {
        expect(l.trap, `HTML tag in ${l.id}.trap`).not.toMatch(htmlTagRe);
        expect(hooks.renderRichInline(l.trap), `Leftover ** in ${l.id}.trap`).not.toContain('**');
      }
      for (const fc of ch.flashcards) {
        for (const k of ['front', 'back', 'note', 'trap']) {
          expect(fc[k], `HTML tag in ${fc.id}.${k}`).not.toMatch(htmlTagRe);
          expect(hooks.renderRichInline(fc[k]), `Leftover ** in ${fc.id}.${k}`).not.toContain('**');
        }
      }
      for (const q of ch.questions) {
        for (const k of ['stem', 'hint', 'trap', 'explanation']) {
          if (typeof q[k] === 'string') {
            expect(q[k], `HTML tag in ${q.id}.${k}`).not.toMatch(htmlTagRe);
            expect(hooks.renderRichInline(q[k]), `Leftover ** in ${q.id}.${k}`).not.toContain('**');
          }
        }
      }
    }

    // 3D pyr_reg exact perpendicularity: OF ⊥ SE and F lies on line SE
    const pr = hooks.GEOMETRY_MODELS.pyr_reg;
    const S = pr.vertices.S as number[];
    const O = pr.extraPoints.O as number[];
    const E = pr.extraPoints.E as number[];
    const F = pr.extraPoints.F as number[];
    const SE = [E[0] - S[0], E[1] - S[1], E[2] - S[2]];
    const OF = [F[0] - O[0], F[1] - O[1], F[2] - O[2]];
    const dotOFSE = SE[0] * OF[0] + SE[1] * OF[1] + SE[2] * OF[2];
    expect(Math.abs(dotOFSE)).toBeLessThan(0.002);
    const tF = (F[1] - S[1]) / SE[1];
    expect(F[2]).toBeCloseTo(S[2] + tF * SE[2], 3);

    // Rational function derivative tangent at x = 2
    const rat = hooks.evalTangentFn('rat', 2);
    expect(rat.y).toBeCloseTo(3, 5);
    expect(rat.k).toBeCloseTo(-2, 5);

    // Chapter III & IV Turn 2 completeness checks
    const ch3 = data.find((c) => c.id === 'ch3');
    const ch4 = data.find((c) => c.id === 'ch4');
    expect(ch3.lessons.map((l: any) => l.lessonNumber)).toEqual([8, 9]);
    expect(ch3.flashcards.length).toBeGreaterThanOrEqual(10);
    expect(ch3.questions.length).toBeGreaterThanOrEqual(16);
    expect(ch3.questions.filter((q: any) => q.type === 'mcq').length).toBeGreaterThanOrEqual(8);
    expect(ch3.questions.filter((q: any) => q.type === 'true_false').length).toBeGreaterThanOrEqual(2);
    expect(ch3.questions.filter((q: any) => q.type === 'short_answer').length).toBeGreaterThanOrEqual(4);
    expect(ch3.questions.filter((q: any) => q.type === 'essay').length).toBeGreaterThanOrEqual(2);
    expect(ch3.questions.some((q: any) => typeof q.tableHtml === 'string' && q.tableHtml.includes('<table'))).toBe(true);

    expect(ch4.lessons.map((l: any) => l.lessonNumber)).toEqual([10, 11, 12, 13, 14]);
    for (const l of ch4.lessons) {
      expect(l.labLink?.tab, `Lesson ${l.id} missing solid3d labLink`).toBe('solid3d');
    }
    expect(ch4.flashcards.length).toBeGreaterThanOrEqual(10);
    expect(ch4.questions.length).toBeGreaterThanOrEqual(18);
    expect(ch4.questions.filter((q: any) => q.type === 'mcq').length).toBeGreaterThanOrEqual(9);
    expect(ch4.questions.filter((q: any) => q.type === 'true_false').length).toBeGreaterThanOrEqual(3);
    expect(ch4.questions.filter((q: any) => q.type === 'short_answer').length).toBeGreaterThanOrEqual(4);
    expect(ch4.questions.filter((q: any) => q.type === 'essay').length).toBeGreaterThanOrEqual(2);

    // Chapter V & VI completeness checks
    const ch5 = data.find((c) => c.id === 'ch5');
    const ch6 = data.find((c) => c.id === 'ch6');
    expect(ch5.lessons.map((l: any) => l.lessonNumber)).toEqual([15, 16, 17]);
    expect(ch5.flashcards.length).toBeGreaterThanOrEqual(12);
    expect(ch5.questions.length).toBeGreaterThanOrEqual(18);
    expect(ch5.questions.filter((q: any) => q.type === 'mcq').length).toBeGreaterThanOrEqual(9);
    expect(ch5.questions.filter((q: any) => q.type === 'true_false').length).toBeGreaterThanOrEqual(3);
    expect(ch5.questions.filter((q: any) => q.type === 'short_answer').length).toBeGreaterThanOrEqual(4);
    expect(ch5.questions.filter((q: any) => q.type === 'essay').length).toBeGreaterThanOrEqual(2);

    expect(ch6.lessons.map((l: any) => l.lessonNumber)).toEqual([18, 19, 20, 21]);
    const ch6l20 = ch6.lessons.find((l: any) => l.id === 'ch6_l20');
    expect(ch6l20.labLink?.tab).toBe('graph2d');
    expect(ch6l20.labLink?.mode).toBe('explog');
    expect(ch6.flashcards.length).toBeGreaterThanOrEqual(12);
    expect(ch6.questions.length).toBeGreaterThanOrEqual(20);
    expect(ch6.questions.filter((q: any) => q.type === 'mcq').length).toBeGreaterThanOrEqual(10);
    expect(ch6.questions.filter((q: any) => q.type === 'true_false').length).toBeGreaterThanOrEqual(3);
    expect(ch6.questions.filter((q: any) => q.type === 'short_answer').length).toBeGreaterThanOrEqual(5);
    expect(ch6.questions.filter((q: any) => q.type === 'essay').length).toBeGreaterThanOrEqual(2);

    // Chapter VII, VIII & IX completeness checks
    const ch7 = data.find((c) => c.id === 'ch7');
    const ch8 = data.find((c) => c.id === 'ch8');
    const ch9 = data.find((c) => c.id === 'ch9');

    expect(ch7.lessons.map((l: any) => l.lessonNumber)).toEqual([22, 23, 24, 25, 26, 27]);
    for (const l of ch7.lessons) {
      expect(l.labLink?.tab, `Lesson ${l.id} missing solid3d labLink`).toBe('solid3d');
    }
    expect(ch7.flashcards.length).toBeGreaterThanOrEqual(12);
    expect(ch7.questions.length).toBeGreaterThanOrEqual(20);
    expect(ch7.questions.filter((q: any) => q.type === 'mcq').length).toBeGreaterThanOrEqual(10);
    expect(ch7.questions.filter((q: any) => q.type === 'true_false').length).toBeGreaterThanOrEqual(3);
    expect(ch7.questions.filter((q: any) => q.type === 'short_answer').length).toBeGreaterThanOrEqual(5);
    expect(ch7.questions.filter((q: any) => q.type === 'essay').length).toBeGreaterThanOrEqual(2);

    expect(ch8.lessons.map((l: any) => l.lessonNumber)).toEqual([28, 29, 30]);
    expect(ch8.flashcards.length).toBeGreaterThanOrEqual(10);
    expect(ch8.questions.length).toBeGreaterThanOrEqual(16);
    expect(ch8.questions.filter((q: any) => q.type === 'mcq').length).toBeGreaterThanOrEqual(8);
    expect(ch8.questions.filter((q: any) => q.type === 'true_false').length).toBeGreaterThanOrEqual(2);
    expect(ch8.questions.filter((q: any) => q.type === 'short_answer').length).toBeGreaterThanOrEqual(4);
    expect(ch8.questions.filter((q: any) => q.type === 'essay').length).toBeGreaterThanOrEqual(2);

    expect(ch9.lessons.map((l: any) => l.lessonNumber)).toEqual([31, 32, 33]);
    const ch9l31 = ch9.lessons.find((l: any) => l.id === 'ch9_l31');
    expect(ch9l31.labLink?.tab).toBe('graph2d');
    expect(ch9l31.labLink?.mode).toBe('tangent');
    expect(ch9.flashcards.length).toBeGreaterThanOrEqual(12);
    expect(ch9.questions.length).toBeGreaterThanOrEqual(18);
    expect(ch9.questions.filter((q: any) => q.type === 'mcq').length).toBeGreaterThanOrEqual(9);
    expect(ch9.questions.filter((q: any) => q.type === 'true_false').length).toBeGreaterThanOrEqual(3);
    expect(ch9.questions.filter((q: any) => q.type === 'short_answer').length).toBeGreaterThanOrEqual(4);
    expect(ch9.questions.filter((q: any) => q.type === 'essay').length).toBeGreaterThanOrEqual(2);

    // All 5 standard exam presets draw exact counts, right chapters, and zero duplicate IDs
    const examExpectations = [
      { preset: 'gk1', allowed: ['ch1', 'ch2', 'ch3'], mcq: 8, tf: 2, sa: 4 },
      { preset: 'hk1', allowed: ['ch1', 'ch2', 'ch3', 'ch4', 'ch5'], mcq: 8, tf: 2, sa: 4 },
      { preset: 'gk2', allowed: ['ch6', 'ch7'], mcq: 8, tf: 2, sa: 4 },
      { preset: 'hk2', allowed: ['ch6', 'ch7', 'ch8', 'ch9'], mcq: 8, tf: 2, sa: 4 },
      { preset: 'full90', allowed: ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9'], mcq: 12, tf: 4, sa: 6 },
    ];
    for (const exSpec of examExpectations) {
      const built = hooks.buildStandardExamFromData(data, exSpec.preset);
      const qs = built.questions as any[];
      expect(qs.filter((q) => q.type === 'mcq')).toHaveLength(exSpec.mcq);
      expect(qs.filter((q) => q.type === 'true_false')).toHaveLength(exSpec.tf);
      expect(qs.filter((q) => q.type === 'short_answer')).toHaveLength(exSpec.sa);
      expect(new Set(qs.map((q) => q.id)).size, `Duplicate question in ${exSpec.preset}`).toBe(qs.length);
      for (const q of qs) {
        expect(exSpec.allowed, `Out-of-scope chapter ${q.chapterId} in ${exSpec.preset}`).toContain(q.chapterId);
      }
    }

    // 4 Official 90-minute exams (MATH11_EXAMS_90) + global zero-duplicate ID audit
    const exams90 = (g.MATH11_EXAMS_90 || []) as any[];
    expect(exams90).toHaveLength(4);
    expect(exams90.map((e) => e.id)).toEqual(['exam90_1', 'exam90_2', 'exam90_3', 'exam90_4']);

    const exam90Scopes: Record<string, string[]> = {
      exam90_1: ['ch1', 'ch2', 'ch4'],
      exam90_2: ['ch1', 'ch2', 'ch3', 'ch4', 'ch5'],
      exam90_3: ['ch6', 'ch7'],
      exam90_4: ['ch1', 'ch3', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9'],
    };

    for (const ex of exams90) {
      expect(ex.minutes).toBe(90);
      expect(ex.questions).toHaveLength(22);
      const mcqs = ex.questions.filter((q: any) => q.type === 'mcq');
      const tfs = ex.questions.filter((q: any) => q.type === 'true_false');
      const sas = ex.questions.filter((q: any) => q.type === 'short_answer');
      expect(mcqs, `${ex.id} MCQ count`).toHaveLength(12);
      expect(tfs, `${ex.id} TF count`).toHaveLength(4);
      expect(sas, `${ex.id} SA count`).toHaveLength(6);

      for (const tf of tfs) {
        expect(tf.statements).toHaveLength(4);
        expect(tf.statements.map((s: any) => s.label)).toEqual(['a', 'b', 'c', 'd']);
      }
      for (const sa of sas) {
        const s = String(sa.answer).replace('.', ',');
        expect(s.length, `${ex.id} SA ${sa.id} "${s}" > 4 chars`).toBeLessThanOrEqual(4);
      }
      for (const q of ex.questions) {
        expect(exam90Scopes[ex.id], `${ex.id} ${q.id} chapter ${q.chapterId}`).toContain(q.chapterId);
        for (const k of ['stem', 'hint', 'trap', 'explanation']) {
          if (typeof q[k] === 'string') {
            expect(q[k], `HTML tag in ${q.id}.${k}`).not.toMatch(htmlTagRe);
            expect(hooks.renderRichInline(q[k]), `Leftover ** in ${q.id}.${k}`).not.toContain('**');
            expect(/[\x08\x0c\r\t]/.test(q[k]), `Control char in ${q.id}.${k}`).toBe(false);
            expect(q[k], `Emoji in ${q.id}.${k}`).not.toMatch(/[🚀✨🔥💡🎉🤖⚠️✏️🚩]/u);
            const stripped = q[k].replace(/\$\$([\s\S]*?)\$\$/g, (_: string, expr: string) => {
              katex.renderToString(expr, { displayMode: true, throwOnError: true, strict: false });
              return '';
            });
            stripped.replace(/\$([^$]+)\$/g, (_: string, expr: string) => {
              katex.renderToString(expr, { displayMode: false, throwOnError: true, strict: false });
              return '';
            });
          }
        }
      }
    }
    expect(exams90[1].questions.some((q: any) => typeof q.tableHtml === 'string' && q.tableHtml.includes('<table'))).toBe(true);

    // Zero duplicate question IDs across entire repository (33 lessons + 18 diagnostic + 4 official 90p exams)
    const allRepoIds = [
      ...data.flatMap((c) => c.questions.map((q: any) => q.id)),
      ...diagnostic.map((d) => d.id),
      ...exams90.flatMap((e) => e.questions.map((q: any) => q.id)),
    ];
    expect(new Set(allRepoIds).size, 'Duplicate question ID detected across repo').toBe(allRepoIds.length);

    // Parametric generator (all 39 templates, including Turn 5 additions)
    const ch5NewKinds = ['lim_csn_inf', 'lim_zero_over_zero', 'lim_inf_sqrt', 'cont_param', 'lim_inf_conj'];
    const ch6NewKinds = ['exp_log_expr', 'explog_ineq', 'compound_interest', 'log_xy_expr'];
    const ch7NewKinds = ['geo_dist_3lines', 'geo_frustum_vol', 'pyr_rect_suite'];
    const ch8NewKinds = ['prob_union', 'prob_exact_one'];
    const ch9NewKinds = ['deriv_frac', 'deriv_accel', 'deriv_tangent_kb', 'deriv_vmax'];
    const turn5NewKinds = [
      'trig_deg_rad_val', 'trig_count_roots', 'seq_system',
      'stats_5groups', 'lim_inf_conj', 'log_xy_expr',
      'pyr_rect_suite', 'deriv_tangent_kb', 'deriv_vmax',
    ];
    const allGenKinds = [
      'csc_un', 'csc_sn', 'csn_un', 'lim_frac', 'log_eq', 'exp_eq',
      'prob_both', 'prob_atleast', 'deriv_at', 'pyr_vol',
      'stats_mean', 'stats_median', 'stats_quantile', 'stats_mode',
      'geo_thales', 'geo_menelaus', 'geo_section_area',
      'geo_dist_3lines', 'geo_frustum_vol',
      'prob_union', 'prob_exact_one',
      'deriv_frac', 'deriv_accel',
      'lim_csn_inf', 'lim_zero_over_zero', 'lim_inf_sqrt', 'cont_param',
      'exp_log_expr', 'explog_ineq', 'compound_interest',
      ...turn5NewKinds,
    ];
    for (const kind of allGenKinds) {
      const isFuzz =
        kind.startsWith('stats_') ||
        kind.startsWith('geo_') ||
        ch5NewKinds.includes(kind) ||
        ch6NewKinds.includes(kind) ||
        ch7NewKinds.includes(kind) ||
        ch8NewKinds.includes(kind) ||
        ch9NewKinds.includes(kind) ||
        turn5NewKinds.includes(kind);
      const runs = isFuzz ? 15 : 3;
      for (let r = 0; r < runs; r++) {
        const q = hooks.generateParametricQuestion(kind);
        expect(q.isGenerated).toBe(true);
        expect(typeof q.answer).toBe('number');
        expect(Number.isFinite(q.answer)).toBe(true);
        if (kind.startsWith('stats_')) {
          expect(q.chapterId).toBe('ch3');
          expect(q.tableHtml).toContain('<table');
        }
        if (kind === 'geo_thales' || kind === 'geo_menelaus' || kind === 'geo_section_area') {
          expect(q.chapterId).toBe('ch4');
        }
        if (ch5NewKinds.includes(kind)) {
          expect(q.chapterId).toBe('ch5');
        }
        if (ch6NewKinds.includes(kind)) {
          expect(q.chapterId).toBe('ch6');
        }
        if (ch7NewKinds.includes(kind)) {
          expect(q.chapterId).toBe('ch7');
        }
        if (ch8NewKinds.includes(kind)) {
          expect(q.chapterId).toBe('ch8');
        }
        if (ch9NewKinds.includes(kind)) {
          expect(q.chapterId).toBe('ch9');
        }
        if (isFuzz) {
          const ansStr = String(q.answer).replace('.', ',');
          expect(ansStr.length, `Generated ${kind} answer "${ansStr}" exceeds 4 chars`).toBeLessThanOrEqual(4);
        }
        // Strict KaTeX + clean formatting check on generated question strings
        for (const s of [q.stem, q.hint, q.trap, q.explanation, q.tableHtml || '']) {
          expect(/[\x08\x0c\r\t]/.test(s), `Control char in generated ${kind}: ${s}`).toBe(false);
          expect(s.includes('+ -'), `Malformed "+ -" in generated ${kind}: ${s}`).toBe(false);
          if (s) {
            expect(hooks.renderRichInline(s)).not.toContain('**');
          }
          const stripped = s.replace(/\$\$([\s\S]*?)\$\$/g, (_: string, expr: string) => {
            katex.renderToString(expr, { displayMode: true, throwOnError: true, strict: false });
            return '';
          });
          stripped.replace(/\$([^$]+)\$/g, (_: string, expr: string) => {
            katex.renderToString(expr, { displayMode: false, throwOnError: true, strict: false });
            return '';
          });
        }
      }
    }
  });
});
