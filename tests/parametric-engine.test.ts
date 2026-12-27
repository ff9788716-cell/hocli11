import katex from 'katex';
import { describe, expect, it } from 'vitest';
import {
  ALL_BUILTIN_QUESTIONS,
  EXTRA_EXAM_CONFIGS,
  MOCK_EXAM_CONFIGS,
  PARAMETRIC_STATIC_QUESTIONS,
  PRACTICE_QUESTIONS,
  resolveQuestionById,
} from '@/content/question-bank';
import { QuestionSchema } from '@/content/schemas';
import {
  buildCustomRandomExam,
  buildExamFromConfig,
  buildFreshRandomExam,
} from '@/lib/exam-generator';
import { gradeExam, gradeQuestion } from '@/lib/grading';
import { formatNumberVN } from '@/lib/number-parse';
import {
  PARAMETRIC_TEMPLATES,
  generatePracticeCluster,
  generateSimilarQuestion,
  resolveParametricQuestionById,
  verifyParametricQuestion,
} from '@/lib/parametric-engine';

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => collectStrings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => collectStrings(v, out));
  return out;
}

describe('Parametric Question Engine (36 templates · infinite generation)', () => {
  it('defines 36 templates (14 MC + 10 TF + 12 SA) and expands static bank to 445 questions', () => {
    expect(PARAMETRIC_TEMPLATES.length).toBe(36);
    expect(PARAMETRIC_TEMPLATES.filter((t) => t.type === 'multiple_choice').length).toBe(14);
    expect(PARAMETRIC_TEMPLATES.filter((t) => t.type === 'true_false').length).toBe(10);
    expect(PARAMETRIC_TEMPLATES.filter((t) => t.type === 'short_answer').length).toBe(12);
    expect(PARAMETRIC_STATIC_QUESTIONS.length).toBe(144);
    expect(ALL_BUILTIN_QUESTIONS.length).toBe(445);
    expect(PRACTICE_QUESTIONS.length).toBe(365);
  });

  it('passes Zod, Layer-1 verify, strict KaTeX, VN/dot SA grading, and roundtrip restore across multiple seeds', () => {
    const seeds = [1, 7, 23, 89];
    for (const tpl of PARAMETRIC_TEMPLATES) {
      for (const seed of seeds) {
        const q = tpl.generate(seed);
        QuestionSchema.parse(q);
        expect(verifyParametricQuestion(q), `verify failed ${q.id}`).toBe(true);
        expect(q.source).toBe('parametric');
        expect(q.reviewed).toBe(false);

        // Roundtrip reconstruct from ID
        const restored = resolveParametricQuestionById(q.id);
        expect(restored?.id).toBe(q.id);
        expect(restored?.correctAnswer).toEqual(q.correctAnswer);
        expect(resolveQuestionById(q.id)?.id).toBe(q.id);

        // Strict KaTeX check
        for (const s of collectStrings(q)) {
          for (const m of s.matchAll(/\$\$([^$]+)\$\$|\$([^$]+)\$/g)) {
            const tex = m[1] ?? m[2];
            expect(() =>
              katex.renderToString(tex, { displayMode: Boolean(m[1]), throwOnError: true, trust: false, strict: 'ignore' }),
              `KaTeX error in ${q.id}: ${tex}`,
            ).not.toThrow();
          }
        }

        // Semantic checks
        if (q.type === 'multiple_choice' && q.options) {
          expect(new Set(q.options.map((o) => o.text.trim())).size, `dup options ${q.id}`).toBe(4);
          for (const o of q.options) {
            const isRight = /^Đúng\b/i.test(o.explanation.trim());
            expect(isRight, `MC exp mismatch ${q.id} ${o.key}`).toBe(o.key === q.correctAnswer);
          }
        }
        if (q.type === 'true_false' && q.statements) {
          for (const st of q.statements) {
            if (st.answer) expect(/^Đúng\b/i.test(st.explanation.trim()), `${q.id} ${st.key}`).toBe(true);
            else expect(/^Sai\b/i.test(st.explanation.trim()), `${q.id} ${st.key}`).toBe(true);
          }
        }
        if (q.type === 'short_answer') {
          const dec = q.rounding?.decimals ?? 1;
          const vn = formatNumberVN(Number(q.correctAnswer), dec);
          expect(vn.length, `SA > 4 chars (${vn}) in ${q.id}`).toBeLessThanOrEqual(4);
          expect(gradeQuestion(q, vn).isCorrect, `SA VN failed ${q.id}=${vn}`).toBe(true);
          expect(gradeQuestion(q, vn.replace(',', '.')).isCorrect, `SA DOT failed ${q.id}`).toBe(true);
        }
      }
    }
  });

  it('generates distinct similar questions and filtered 5-question practice clusters', () => {
    const ref = PARAMETRIC_STATIC_QUESTIONS.find((q) => q.type === 'short_answer')!;
    const sim = generateSimilarQuestion(ref, new Set([ref.id]), 2026);
    expect(sim.id).not.toBe(ref.id);
    expect(sim.type).toBe(ref.type);
    expect(verifyParametricQuestion(sim)).toBe(true);

    const cluster = generatePracticeCluster({ chapter: 'ch2', type: 'multiple_choice' }, 5, new Set(), 999);
    expect(cluster).toHaveLength(5);
    expect(new Set(cluster.map((q) => q.id)).size).toBe(5);
    expect(cluster.every((q) => q.chapter === 'ch2' && q.type === 'multiple_choice')).toBe(true);
  });

  it('builds all 4 extra exam configs cleanly and generates unique fresh exams on demand', () => {
    expect(EXTRA_EXAM_CONFIGS.map((c) => c.id)).toEqual([
      'tong-hop-hk1-2026',
      'tong-hop-hk2-2026',
      'thpt-chuan-2026',
      'nhanh-15-phut',
    ]);
    for (const cfg of EXTRA_EXAM_CONFIGS) {
      const built = buildExamFromConfig(cfg, ALL_BUILTIN_QUESTIONS);
      expect(built.warnings, `warnings in ${cfg.id}`).toEqual([]);
    }

    // THPT 28-question exam grades cleanly to 10.0 machine + 0 self-graded
    const thptCfg = EXTRA_EXAM_CONFIGS.find((c) => c.id === 'thpt-chuan-2026')!;
    const thpt = buildFreshRandomExam(thptCfg, ALL_BUILTIN_QUESTIONS, 12345);
    expect(thpt.questions).toHaveLength(28);
    expect(thpt.totalPoints).toBe(10);
    expect(thpt.warnings).toEqual([]);
    const perfectAnswers = Object.fromEntries(thpt.questions.map((q) => [q.id, q.correctAnswer]));
    const graded = gradeExam(thpt.questions, perfectAnswers, {
      tfScoring: 'bac_thang',
      shortAnswerPoints: thpt.shortAnswerPoints,
      shortAnswerMaxChars: thpt.shortAnswerMaxChars,
    });
    expect(graded.machineScore).toBe(10);
    expect(graded.selfGradedScore).toBe(0);
    expect(graded.maxMachineScore).toBe(10);
    expect(graded.maxSelfGradedScore).toBe(0);

    // Two consecutive fresh exams produce different question IDs
    const g1 = buildFreshRandomExam(MOCK_EXAM_CONFIGS[0], ALL_BUILTIN_QUESTIONS, 1111);
    const g2 = buildFreshRandomExam(MOCK_EXAM_CONFIGS[0], ALL_BUILTIN_QUESTIONS, 2222);
    expect(g1.questions).toHaveLength(20);
    expect(g2.questions).toHaveLength(20);
    expect(g1.questions.map((q) => q.id)).not.toEqual(g2.questions.map((q) => q.id));

    // Custom builder presets across scopes
    const c45 = buildCustomRandomExam({ chapters: ['ch1', 'ch2'], preset: 'standard_45', basePool: ALL_BUILTIN_QUESTIONS, seed: 303 });
    expect(c45.questions).toHaveLength(20);
    expect(c45.totalPoints).toBe(10);
    expect(c45.warnings).toEqual([]);

    const c50 = buildCustomRandomExam({ chapters: ['ch1', 'ch2', 'ch3', 'ch4'], preset: 'thpt_50', basePool: ALL_BUILTIN_QUESTIONS, seed: 404 });
    expect(c50.questions).toHaveLength(28);
    expect(c50.totalPoints).toBe(10);
    expect(c50.warnings).toEqual([]);

    const c15 = buildCustomRandomExam({ chapters: ['ch3'], preset: 'quick_15', basePool: ALL_BUILTIN_QUESTIONS, seed: 505 });
    expect(c15.questions).toHaveLength(13);
    expect(c15.totalPoints).toBe(5);
    expect(c15.warnings).toEqual([]);
  });
});
