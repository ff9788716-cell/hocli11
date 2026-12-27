import type {
  ChapterId,
  Difficulty,
  Question,
  QuestionOption,
  QuestionType,
} from '@/content/schemas';
import { formatNumberVN, roundToDecimals } from './number-parse';

/**
 * Deterministic 32-bit PRNG (Mulberry32) so every generated question ID
 * `gen-<templateId>-s<seed>` always reconstructs identically after reload.
 */
function mulberry32(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, list: readonly T[]): T {
  return list[Math.floor(rng() * list.length)];
}

function fmt(n: number, decimals = 2): string {
  return formatNumberVN(roundToDecimals(n, decimals), decimals);
}

function fmtTex(n: number, decimals = 2): string {
  return fmt(n, decimals).replace(',', '{,}');
}

function makeId(templateId: string, seed: number): string {
  return `gen-${templateId}-s${seed}`;
}

function buildShuffledMcOptions(
  rng: () => number,
  correctText: string,
  correctExp: string,
  distractors: readonly [string, string][],
): { options: QuestionOption[]; correctAnswer: 'A' | 'B' | 'C' | 'D' } {
  const raw: { text: string; explanation: string; isCorrect: boolean }[] = [
    { text: correctText, explanation: correctExp, isCorrect: true },
    ...distractors.map(([text, explanation]) => ({ text, explanation, isCorrect: false })),
  ];

  const uniqueTexts = new Set(raw.map((r) => r.text.trim()));
  if (uniqueTexts.size !== 4) {
    throw new Error(`Duplicate MC options generated: ${Array.from(raw.map((r) => r.text)).join(' | ')}`);
  }

  for (let i = raw.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [raw[i], raw[j]] = [raw[j], raw[i]];
  }

  const keys = ['A', 'B', 'C', 'D'] as const;
  let correctAnswer: 'A' | 'B' | 'C' | 'D' = 'A';
  const options: QuestionOption[] = raw.map((item, idx) => {
    if (item.isCorrect) correctAnswer = keys[idx];
    return {
      key: keys[idx],
      text: item.text,
      explanation: item.explanation,
    };
  });

  return { options, correctAnswer };
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) || 1;
}

export interface ParametricQuestionTemplate {
  id: string;
  chapter: ChapterId;
  topicId: string;
  topic: string;
  lessonId: string;
  type: Exclude<QuestionType, 'essay'>;
  difficulty: Difficulty;
  generate: (seed: number) => Question;
  verify: (q: Question, seed: number) => boolean;
}

function matchesExact(actual: unknown, expected: unknown): boolean {
  if (typeof expected === 'number') {
    return typeof actual === 'number' && Math.abs(actual - expected) <= 1e-6;
  }
  if (Array.isArray(expected)) {
    return (
      Array.isArray(actual) &&
      expected.length === actual.length &&
      expected.every((v, i) => v === actual[i])
    );
  }
  return actual === expected;
}

function makeTemplate(
  meta: Omit<ParametricQuestionTemplate, 'generate' | 'verify'>,
  build: (rng: () => number, seed: number) => {
    question: Omit<Question, 'id' | 'chapter' | 'topicId' | 'topic' | 'lessonId' | 'type' | 'difficulty' | 'reviewed' | 'version' | 'source'>;
    verifyExpected: () => unknown;
  },
): ParametricQuestionTemplate {
  return {
    ...meta,
    generate(seed: number): Question {
      const safeSeed = Math.max(1, Math.floor(Math.abs(seed)) % 1_000_000 || 1);
      const rng = mulberry32(hashString(meta.id) ^ Math.imul(safeSeed, 2654435761));
      const { question } = build(rng, safeSeed);
      return {
        id: makeId(meta.id, safeSeed),
        chapter: meta.chapter,
        topicId: meta.topicId,
        topic: meta.topic,
        lessonId: meta.lessonId,
        type: meta.type,
        difficulty: meta.difficulty,
        ...question,
        reviewed: false,
        version: 1,
        source: 'parametric',
      };
    },
    verify(q: Question, seed: number): boolean {
      const safeSeed = Math.max(1, Math.floor(Math.abs(seed)) % 1_000_000 || 1);
      const rng = mulberry32(hashString(meta.id) ^ Math.imul(safeSeed, 2654435761));
      const { verifyExpected } = build(rng, safeSeed);
      if (q.type === 'multiple_choice' && q.options) {
        if (new Set(q.options.map((o) => o.text.trim())).size !== 4) return false;
      }
      return matchesExact(q.correctAnswer, verifyExpected());
    },
  };
}

// =========================================================================
// 14 MULTIPLE_CHOICE TEMPLATES (Ch.0 – Ch.4)
// =========================================================================

const MC_TEMPLATES: ParametricQuestionTemplate[] = [
  makeTemplate(
    { id: 'tpl-c0-unit-mc', chapter: 'ch0', topicId: 'c0-don-vi', topic: 'Đổi đơn vị & lũy thừa 10', lessonId: 'c0-b01', type: 'multiple_choice', difficulty: 'biet' },
    (rng) => {
      const variant = pick(rng, ['cm_m', 'g_kg', 'nm_um', 'mhz_hz', 'min_s'] as const);
      const n = pick(rng, [2, 3, 4, 5, 6, 8, 12, 15, 25, 40]);
      if (variant === 'cm_m') {
        const ans = n / 100;
        const mc = buildShuffledMcOptions(
          rng,
          `$${fmtTex(ans, 2)}\\,\\text{m}$`,
          `Đúng. Chia cho $100$: $${n}\\,\\text{cm} = ${fmtTex(ans, 2)}\\,\\text{m}$.`,
          [
            [`$${fmtTex(n / 10, 1)}\\,\\text{m}$`, `Sai. Đó là đổi từ $\\text{dm}$ sang $\\text{m}$ (chia $10$).`],
            [`$${fmtTex(n / 1000, 3)}\\,\\text{m}$`, `Sai. Đó là đổi từ $\\text{mm}$ sang $\\text{m}$ (chia $1000$).`],
            [`$${n * 100}\\,\\text{m}$`, `Sai. Em nhân ngược thay vì chia $100$.`],
          ],
        );
        return {
          question: {
            skills: ['doi-don-vi'],
            prompt: `Đổi giá trị chiều dài $${n}\\,\\text{cm}$ sang đơn vị chuẩn SI ($\\text{m}$):`,
            ...mc,
            hints: ['Nhớ $1\\,\\text{m} = 100\\,\\text{cm}$.', 'Từ $\\text{cm} \\to \\text{m}$ phải chia $100$.', `Tính $${n} \\div 100$.`],
            solution: {
              formulaAndUnits: '$1\\,\\text{cm} = 10^{-2}\\,\\text{m}$ (chia $100$).',
              finalAnswerAndTrap: `Đáp án **${mc.correctAnswer}** ($${fmtTex(ans, 2)}\\,\\text{m}$). Bẫy: chia nhầm $1000$ hoặc nhân $100$.`,
            },
          },
          verifyExpected: () => mc.correctAnswer,
        };
      }
      if (variant === 'g_kg') {
        const g = n * 10;
        const ans = g / 1000;
        const mc = buildShuffledMcOptions(
          rng,
          `$${fmtTex(ans, 2)}\\,\\text{kg}$`,
          `Đúng. Chia cho $1000$: $${g}\\,\\text{g} = ${fmtTex(ans, 2)}\\,\\text{kg}$.`,
          [
            [`$${fmtTex(g / 100, 2)}\\,\\text{kg}$`, `Sai. Đổi $\\text{g} \\to \\text{kg}$ phải chia $1000$, không phải $100$.`],
            [`$${fmtTex(g / 10000, 4)}\\,\\text{kg}$`, `Sai. Chia dư 1 số $0$.`],
            [`$${g * 1000}\\,\\text{kg}$`, `Sai. Em nhân ngược $1000$ thay vì chia $1000$.`],
          ],
        );
        return {
          question: {
            skills: ['doi-don-vi'],
            prompt: `Một vật có khối lượng $${g}\\,\\text{g}$. Đổi sang đơn vị chuẩn SI ($\\text{kg}$):`,
            ...mc,
            hints: ['$1\\,\\text{kg} = 1000\\,\\text{g}$.', 'Từ $\\text{g} \\to \\text{kg}$ chia $1000$.', `Tính $${g} \\div 1000$.`],
            solution: {
              formulaAndUnits: '$1\\,\\text{g} = 10^{-3}\\,\\text{kg}$.',
              finalAnswerAndTrap: `Đáp án **${mc.correctAnswer}** ($${fmtTex(ans, 2)}\\,\\text{kg}$). Bẫy hay sai khi tính động năng $W_đ = \\frac{1}{2}mv^2$.`,
            },
          },
          verifyExpected: () => mc.correctAnswer,
        };
      }
      if (variant === 'nm_um') {
        const nm = n * 20 + 400;
        const ans = nm / 1000;
        const mc = buildShuffledMcOptions(
          rng,
          `$${fmtTex(ans, 2)}\\,\\mu\\text{m}$`,
          `Đúng. $1\\,\\mu\\text{m} = 1000\\,\\text{nm} \\Rightarrow ${nm}\\,\\text{nm} = ${fmtTex(ans, 2)}\\,\\mu\\text{m}$.`,
          [
            [`$${fmtTex(nm / 100, 2)}\\,\\mu\\text{m}$`, `Sai. Chia $100$ là sai bậc lũy thừa.`],
            [`$${fmtTex(nm / 10000, 4)}\\,\\mu\\text{m}$`, `Sai. Thừa 1 số $0$ khi chia.`],
            [`$${nm * 1000}\\,\\mu\\text{m}$`, `Sai. Nhân ngược thay vì chia $1000$.`],
          ],
        );
        return {
          question: {
            skills: ['doi-don-vi'],
            prompt: `Ánh sáng đơn sắc có bước sóng $${nm}\\,\\text{nm}$. Đổi sang micromét ($\\mu\\text{m}$):`,
            ...mc,
            hints: ['$1\\,\\mu\\text{m} = 10^{-6}\\,\\text{m}$ và $1\\,\\text{nm} = 10^{-9}\\,\\text{m}$.', 'Đổi $\\text{nm} \\to \\mu\\text{m}$ chỉ cần chia $1000$.', `Tính $${nm} \\div 1000$.`],
            solution: {
              formulaAndUnits: '$\\lambda(\\mu\\text{m}) = \\frac{\\lambda(\\text{nm})}{1000}$.',
              finalAnswerAndTrap: `Đáp án **${mc.correctAnswer}** ($${fmtTex(ans, 2)}\\,\\mu\\text{m}$). Rất hay gặp trong bài khe Young.`,
            },
          },
          verifyExpected: () => mc.correctAnswer,
        };
      }
      if (variant === 'mhz_hz') {
        const mc = buildShuffledMcOptions(
          rng,
          `$${n} \\cdot 10^6\\,\\text{Hz}$`,
          `Đúng. $1\\,\\text{MHz} = 10^6\\,\\text{Hz}$.`,
          [
            [`$${n} \\cdot 10^3\\,\\text{Hz}$`, `Sai. $10^3$ là tiền tố $\\text{kHz}$ (kilohertz).`],
            [`$${n} \\cdot 10^9\\,\\text{Hz}$`, `Sai. $10^9$ là tiền tố $\\text{GHz}$.`],
            [`$${n} \\cdot 10^{-6}\\,\\text{Hz}$`, `Sai. Sai dấu số mũ.`],
          ],
        );
        return {
          question: {
            skills: ['doi-don-vi'],
            prompt: `Đài phát thanh phát sóng ở tần số $${n}\\,\\text{MHz}$. Đổi sang $\\text{Hz}$:`,
            ...mc,
            hints: ['Tiền tố M (Mega) nghĩa là 1 triệu.', '$1\\,\\text{MHz} = 10^6\\,\\text{Hz}$.', `Viết thành $${n} \\cdot 10^6\\,\\text{Hz}$.`],
            solution: {
              formulaAndUnits: '$1\\,\\text{MHz} = 10^6\\,\\text{Hz}$.',
              finalAnswerAndTrap: `Đáp án **${mc.correctAnswer}**. Bẫy: nhầm $\\text{MHz}$ ($10^6$) với $\\text{kHz}$ ($10^3$).`,
            },
          },
          verifyExpected: () => mc.correctAnswer,
        };
      }
      const mins = pick(rng, [1, 2, 3, 4, 5]);
      const ans = mins * 60;
      const mc = buildShuffledMcOptions(
        rng,
        `$${ans}\\,\\text{s}$`,
        `Đúng. $1\\,\\text{phút} = 60\\,\\text{s} \\Rightarrow ${mins} \\cdot 60 = ${ans}\\,\\text{s}$.`,
        [
          [`$${mins * 100}\\,\\text{s}$`, `Sai. $1$ phút có $60$ giây, không phải $100$ giây.`],
          [`$${mins * 30}\\,\\text{s}$`, `Sai. Nhân sai hệ số.`],
          [`$${mins * 3600}\\,\\text{s}$`, `Sai. $3600$ giây là $1$ giờ, không phải $1$ phút.`],
        ],
      );
      return {
        question: {
          skills: ['doi-don-vi'],
          prompt: `Một vật dao động liên tục trong thời gian $${mins}$ phút. Đổi sang giây ($\\text{s}$):`,
          ...mc,
          hints: ['$1\\,\\text{phút} = 60\\,\\text{s}$.', 'Nhân số phút với $60$.', `Tính $${mins} \\cdot 60$.`],
          solution: {
            formulaAndUnits: '$\\Delta t(\\text{s}) = \\Delta t(\\text{phút}) \\cdot 60$.',
            finalAnswerAndTrap: `Đáp án **${mc.correctAnswer}** ($${ans}\\,\\text{s}$). Bẫy: quên đổi phút sang giây khi tính chu kì $T = \\Delta t / N$.`,
          },
        },
        verifyExpected: () => mc.correctAnswer,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c1-amp-mc', chapter: 'ch1', topicId: 'c1-dddh', topic: 'Dao động điều hoà', lessonId: 'c1-b01', type: 'multiple_choice', difficulty: 'biet' },
    (rng) => {
      const A = pick(rng, [3, 4, 5, 6, 7, 8, 9, 10, 12]);
      const w = pick(rng, [2, 4, 5, 6, 8, 10]);
      const askPath = rng() < 0.5;
      const ans = askPath ? 4 * A : 2 * A;
      const mc = buildShuffledMcOptions(
        rng,
        `$${ans}\\,\\text{cm}$`,
        askPath
          ? `Đúng. Quãng đường trong 1 chu kì luôn là $S = 4A = 4 \\cdot ${A} = ${ans}\\,\\text{cm}$.`
          : `Đúng. Chiều dài quỹ đạo là $L = 2A = 2 \\cdot ${A} = ${ans}\\,\\text{cm}$.`,
        askPath
          ? [
              [`$${A}\\,\\text{cm}$`, `Sai. $${A}\\,\\text{cm}$ chỉ là biên độ $A$.`],
              [`$${2 * A}\\,\\text{cm}$`, `Sai. $${2 * A}\\,\\text{cm}$ là chiều dài quỹ đạo $L = 2A$.`],
              [`$${8 * A}\\,\\text{cm}$`, `Sai. Đó là quãng đường trong $2$ chu kì.`],
            ]
          : [
              [`$${A}\\,\\text{cm}$`, `Sai. $${A}\\,\\text{cm}$ chỉ là biên độ $A$.`],
              [`$${4 * A}\\,\\text{cm}$`, `Sai. $${4 * A}\\,\\text{cm}$ là quãng đường trong 1 chu kì ($4A$).`],
              [`$${8 * A}\\,\\text{cm}$`, `Sai. Sai hệ số nhân.`],
            ],
      );
      return {
        question: {
          skills: ['chon-cong-thuc'],
          prompt: askPath
            ? `Một vật dao động điều hoà có phương trình $x = ${A}\\cos(${w}\\pi t)\\,(\\text{cm})$. Quãng đường vật đi được trong **1 chu kì** là:`
            : `Một vật dao động điều hoà có phương trình $x = ${A}\\cos(${w}\\pi t)\\,(\\text{cm})$. **Chiều dài quỹ đạo** chuyển động của vật là:`,
          ...mc,
          hints: [
            'So sánh với dạng chuẩn $x = A\\cos(\\omega t + \\varphi)$ để đọc biên độ $A$.',
            askPath ? 'Trong 1 chu kì vật đi được $S = 4A$.' : 'Chiều dài quỹ đạo từ $-A$ đến $+A$ là $L = 2A$.',
            `Thay $A = ${A}\\,\\text{cm}$ vào công thức.`,
          ],
          solution: {
            formulaAndUnits: askPath ? '$S = 4A$ (cm).' : '$L = 2A$ (cm).',
            summaryAndConversion: `$A = ${A}\\,\\text{cm}$, $\\omega = ${w}\\pi\\,\\text{rad/s}$.`,
            calculation: askPath ? `$S = 4 \\cdot ${A} = ${ans}\\,\\text{cm}$.` : `$L = 2 \\cdot ${A} = ${ans}\\,\\text{cm}$.`,
            finalAnswerAndTrap: `Đáp án **${mc.correctAnswer}**. Bẫy: hay nhầm lẫn giữa $A$, $L = 2A$ và $S_{1T} = 4A$.`,
          },
        },
        verifyExpected: () => mc.correctAnswer,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c1-freq-mc', chapter: 'ch1', topicId: 'c1-mo-ta', topic: 'Mô tả dao động điều hoà', lessonId: 'c1-b02', type: 'multiple_choice', difficulty: 'biet' },
    (rng) => {
      const k = pick(rng, [2, 4, 6, 8, 10, 12, 16, 20]);
      const f = k / 2;
      const mc = buildShuffledMcOptions(
        rng,
        `$${f}\\,\\text{Hz}$`,
        `Đúng. $f = \\frac{\\omega}{2\\pi} = \\frac{${k}\\pi}{2\\pi} = ${f}\\,\\text{Hz}$.`,
        [
          [`$${k}\\,\\text{Hz}$`, `Sai. Em quên chia $2$ (lấy trực tiếp hệ số của $\\pi$).`],
          [`$${2 * k}\\,\\text{Hz}$`, `Sai. Em nhân ngược $2$ thay vì chia $2$.`],
          [`$${fmtTex(k / 4, 2)}\\,\\text{Hz}$`, `Sai. Em chia dư cho $4\\pi$.`],
        ],
      );
      return {
        question: {
          skills: ['chon-cong-thuc', 'bien-doi'],
          prompt: `Một vật dao động điều hoà với tần số góc $\\omega = ${k}\\pi\\,\\text{rad/s}$. Tần số $f$ của dao động là:`,
          ...mc,
          hints: ['Nhớ mối liên hệ giữa $\\omega$ và $f$.', '$\\omega = 2\\pi f \\Rightarrow f = \\frac{\\omega}{2\\pi}$.', `Rút gọn $\\frac{${k}\\pi}{2\\pi}$.`],
          solution: {
            formulaAndUnits: '$f = \\frac{\\omega}{2\\pi}$ (Hz).',
            calculation: `$f = \\frac{${k}\\pi}{2\\pi} = ${f}\\,\\text{Hz}$.`,
            finalAnswerAndTrap: `Đáp án **${mc.correctAnswer}**. Bẫy: quên rút gọn $2\\pi$.`,
          },
        },
        verifyExpected: () => mc.correctAnswer,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c1-vmax-mc', chapter: 'ch1', topicId: 'c1-van-toc-gia-toc', topic: 'Vận tốc, gia tốc trong DĐĐH', lessonId: 'c1-b03', type: 'multiple_choice', difficulty: 'hieu' },
    (rng) => {
      const A = pick(rng, [2, 3, 4, 5, 6, 8, 10]);
      const w = pick(rng, [3, 4, 5, 6, 8, 10]);
      const vMax = w * A;
      const mc = buildShuffledMcOptions(
        rng,
        `$${vMax}\\,\\text{cm/s}$`,
        `Đúng. $v_{\\max} = \\omega A = ${w} \\cdot ${A} = ${vMax}\\,\\text{cm/s}$.`,
        [
          [`$${w * w * A}\\,\\text{cm/s}$`, `Sai. $\\omega^2 A$ là gia tốc cực đại $a_{\\max}$, không phải $v_{\\max}$.`],
          [`$${A}\\,\\text{cm/s}$`, `Sai. Em thiếu nhân tần số góc $\\omega$.`],
          [`$${2 * vMax}\\,\\text{cm/s}$`, `Sai. Thừa hệ số $2$.`],
        ],
      );
      return {
        question: {
          skills: ['chon-cong-thuc', 'bam-may'],
          prompt: `Một vật dao động điều hoà với biên độ $A = ${A}\\,\\text{cm}$ và tần số góc $\\omega = ${w}\\,\\text{rad/s}$. Tốc độ cực đại của vật là:`,
          ...mc,
          hints: ['Phân biệt $v_{\\max}$ và $a_{\\max}$.', '$v_{\\max} = \\omega A$.', `Nhân $${w} \\cdot ${A}$ (giữ đơn vị $\\text{cm/s}$).`],
          solution: {
            formulaAndUnits: '$v_{\\max} = \\omega A$ (cm/s).',
            calculation: `$v_{\\max} = ${w} \\cdot ${A} = ${vMax}\\,\\text{cm/s}$.`,
            finalAnswerAndTrap: `Đáp án **${mc.correctAnswer}**. Bẫy: nhầm với $a_{\\max} = \\omega^2 A$.`,
          },
        },
        verifyExpected: () => mc.correctAnswer,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c1-energy-mc', chapter: 'ch1', topicId: 'c1-nang-luong', topic: 'Động năng, thế năng & Năng lượng', lessonId: 'c1-b05', type: 'multiple_choice', difficulty: 'van_dung' },
    (rng) => {
      const k = pick(rng, [40, 50, 80, 100, 120, 160, 200]);
      const A = pick(rng, [2, 4, 5, 6, 8, 10]);
      const W = roundToDecimals(0.5 * k * (A / 100) * (A / 100), 4);
      const mc = buildShuffledMcOptions(
        rng,
        `$${fmtTex(W, 3)}\\,\\text{J}$`,
        `Đúng. Đổi $A = ${A}\\,\\text{cm} = ${fmtTex(A / 100, 2)}\\,\\text{m}$: $W = \\frac{1}{2}kA^2 = ${fmtTex(W, 3)}\\,\\text{J}$.`,
        [
          [`$${fmtTex(2 * W, 3)}\\,\\text{J}$`, `Sai. Em quên hệ số $\\frac{1}{2}$ trong $W = \\frac{1}{2}kA^2$.`],
          [`$${fmtTex(0.5 * k * A * A, 1)}\\,\\text{J}$`, `Sai. Em quên đổi $A$ từ $\\text{cm}$ sang $\\text{m}$ (lệch $10^4$ lần).`],
          [`$${fmtTex(0.5 * k * (A / 100), 3)}\\,\\text{J}$`, `Sai. Em quên bình phương biên độ $A^2$.`],
        ],
      );
      return {
        question: {
          skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
          prompt: `Con lắc lò xo có độ cứng $k = ${k}\\,\\text{N/m}$, dao động với biên độ $A = ${A}\\,\\text{cm}$. Cơ năng của con lắc là:`,
          ...mc,
          hints: ['Phải đổi $A$ sang mét trước khi tính Jun.', '$W = \\frac{1}{2}kA^2$ (J).', `Tính $0{,}5 \\cdot ${k} \\cdot (${fmtTex(A / 100, 2)})^2$.`],
          solution: {
            formulaAndUnits: '$W = \\frac{1}{2}kA^2$ (J), với $k$ (N/m), $A$ (m).',
            summaryAndConversion: `**Đổi đơn vị:** $A = ${A}\\,\\text{cm} = ${fmtTex(A / 100, 2)}\\,\\text{m}$.`,
            calculation: `$W = \\frac{1}{2} \\cdot ${k} \\cdot (${fmtTex(A / 100, 2)})^2 = ${fmtTex(W, 3)}\\,\\text{J}$.`,
            finalAnswerAndTrap: `Đáp án **${mc.correctAnswer}**. Bẫy: quên đổi $\\text{cm} \\to \\text{m}$ hoặc quên $\\frac{1}{2}$.`,
          },
        },
        verifyExpected: () => mc.correctAnswer,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c1-res-mc', chapter: 'ch1', topicId: 'c1-tat-dan-cong-huong', topic: 'Tắt dần, cưỡng bức, cộng hưởng', lessonId: 'c1-b06', type: 'multiple_choice', difficulty: 'biet' },
    (rng) => {
      const f0 = pick(rng, [2, 3, 4, 5, 6, 8, 10, 12, 15, 20]);
      const mc = buildShuffledMcOptions(
        rng,
        `$${f0}\\,\\text{Hz}$`,
        `Đúng. Cộng hưởng xảy ra khi tần số ngoại lực bằng tần số riêng: $f = f_0 = ${f0}\\,\\text{Hz}$.`,
        [
          [`$${2 * f0}\\,\\text{Hz}$`, `Sai. Gấp đôi tần số riêng không gây cộng hưởng.`],
          [`$${fmtTex(f0 / 2, 1)}\\,\\text{Hz}$`, `Sai. Bằng một nửa tần số riêng không gây cộng hưởng.`],
          [`$${f0 + 1}\\,\\text{Hz}$`, `Sai. Tần số lệch $f_0$ nên biên độ nhỏ hơn cực đại.`],
        ],
      );
      return {
        question: {
          skills: ['ly-thuyet'],
          prompt: `Một hệ dao động có tần số riêng $f_0 = ${f0}\\,\\text{Hz}$. Hiện tượng cộng hưởng xảy ra khi ngoại lực cưỡng bức có tần số:`,
          ...mc,
          hints: ['Nhớ điều kiện cộng hưởng cơ.', '$f_{\\text{cưỡng bức}} = f_0$.', `Chọn đúng bằng $${f0}\\,\\text{Hz}$.`],
          solution: {
            formulaAndUnits: 'Điều kiện cộng hưởng: $f = f_0$.',
            finalAnswerAndTrap: `Đáp án **${mc.correctAnswer}**. Bẫy: nhầm với $2f_0$ hoặc $f_0/2$.`,
          },
        },
        verifyExpected: () => mc.correctAnswer,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c2-wave-mc', chapter: 'ch2', topicId: 'c2-mo-ta-song', topic: 'Mô tả sóng', lessonId: 'c2-b08', type: 'multiple_choice', difficulty: 'biet' },
    (rng) => {
      const lam = pick(rng, [0.2, 0.4, 0.5, 1.5, 2, 2.5, 3, 4]);
      const f = pick(rng, [2, 4, 5, 8, 10]);
      const v = roundToDecimals(lam * f, 2);
      const mc = buildShuffledMcOptions(
        rng,
        `$${fmtTex(lam, 2)}\\,\\text{m}$`,
        `Đúng. $\\lambda = \\frac{v}{f} = \\frac{${fmtTex(v, 2)}}{${f}} = ${fmtTex(lam, 2)}\\,\\text{m}$.`,
        [
          [`$${fmtTex(v * f, 2)}\\,\\text{m}$`, `Sai. Em nhân $v \\cdot f$ thay vì chia $v / f$.`],
          [`$${fmtTex(lam * 2, 2)}\\,\\text{m}$`, `Sai. Sai hệ số $2$ (đó là $2\\lambda$).`],
          [`$${fmtTex(lam / 2, 2)}\\,\\text{m}$`, `Sai. Đó chỉ là nửa bước sóng $\\lambda/2$.`],
        ],
      );
      return {
        question: {
          skills: ['chon-cong-thuc', 'bam-may'],
          prompt: `Một sóng cơ truyền với tốc độ $v = ${fmtTex(v, 2)}\\,\\text{m/s}$ và tần số $f = ${f}\\,\\text{Hz}$. Bước sóng $\\lambda$ bằng:`,
          ...mc,
          hints: ['Công thức liên hệ $\\lambda, v, f$.', '$\\lambda = \\frac{v}{f}$.', `Tính $${fmtTex(v, 2)} \\div ${f}$.`],
          solution: {
            formulaAndUnits: '$\\lambda = \\frac{v}{f}$ (m).',
            calculation: `$\\lambda = \\frac{${fmtTex(v, 2)}}{${f}} = ${fmtTex(lam, 2)}\\,\\text{m}$.`,
            finalAnswerAndTrap: `Đáp án **${mc.correctAnswer}**. Bẫy: hay nhân ngược $v \\cdot f$.`,
          },
        },
        verifyExpected: () => mc.correctAnswer,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c2-crest-mc', chapter: 'ch2', topicId: 'c2-mo-ta-song', topic: 'Mô tả sóng', lessonId: 'c2-b08', type: 'multiple_choice', difficulty: 'van_dung' },
    (rng) => {
      const lam = pick(rng, [2, 3, 4, 5, 6, 8, 10, 12]);
      const n = pick(rng, [3, 4, 5, 6, 7, 8]);
      const dist = (n - 1) * lam;
      const mc = buildShuffledMcOptions(
        rng,
        `$${dist}\\,\\text{cm}$`,
        `Đúng. Từ đỉnh 1 đến đỉnh ${n} có $(${n} - 1) = ${n - 1}$ bước sóng: $d = ${n - 1} \\cdot ${lam} = ${dist}\\,\\text{cm}$.`,
        [
          [`$${n * lam}\\,\\text{cm}$`, `Sai. Đếm nhầm ${n} bước sóng thay vì $(${n} - 1)$ bước sóng.`],
          [`$${(n + 1) * lam}\\,\\text{cm}$`, `Sai. Đếm dư 2 khoảng bước sóng.`],
          [`$${fmtTex(dist / 2, 1)}\\,\\text{cm}$`, `Sai. Em lấy nhầm $\\lambda/2$ thay vì $\\lambda$.`],
        ],
      );
      return {
        question: {
          skills: ['chon-cong-thuc', 'doc-de'],
          prompt: `Sóng trên mặt nước có bước sóng $\\lambda = ${lam}\\,\\text{cm}$. Khoảng cách từ **đỉnh sóng thứ 1** đến **đỉnh sóng thứ ${n}** (cùng phương truyền) là:`,
          ...mc,
          hints: ['2 đỉnh liên tiếp cách nhau $1\\lambda$.', 'Từ đỉnh 1 đến đỉnh $n$ chỉ có $(n - 1)$ khoảng.', `Tính $(${n} - 1) \\cdot ${lam}$.`],
          solution: {
            formulaAndUnits: '$d_{1\\to n} = (n - 1)\\lambda$ (cm).',
            calculation: `$d = (${n} - 1) \\cdot ${lam} = ${dist}\\,\\text{cm}$.`,
            finalAnswerAndTrap: `Đáp án **${mc.correctAnswer}**. Bẫy kinh điển: lấy $n\\lambda$ thay vì $(n - 1)\\lambda$.`,
          },
        },
        verifyExpected: () => mc.correctAnswer,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c2-em-mc', chapter: 'ch2', topicId: 'c2-song-dien-tu', topic: 'Sóng điện từ', lessonId: 'c2-b11', type: 'multiple_choice', difficulty: 'biet' },
    (rng) => {
      const fMHz = pick(rng, [15, 20, 25, 30, 50, 60, 75, 100, 120, 150, 200]);
      const lam = roundToDecimals(300 / fMHz, 2);
      const mc = buildShuffledMcOptions(
        rng,
        `$${fmtTex(lam, 2)}\\,\\text{m}$`,
        `Đúng. $\\lambda = \\frac{c}{f} = \\frac{3 \\cdot 10^8}{${fMHz} \\cdot 10^6} = ${fmtTex(lam, 2)}\\,\\text{m}$.`,
        [
          [`$${fmtTex(lam * 10, 1)}\\,\\text{m}$`, `Sai. Lệch 1 bậc lũy thừa $10$ khi đổi $\\text{MHz}$.`],
          [`$${fmtTex(lam / 2, 2)}\\,\\text{m}$`, `Sai. Chia sai hệ số $2$.`],
          [`$${fmtTex(lam * 2, 2)}\\,\\text{m}$`, `Sai. Nhân sai hệ số $2$.`],
        ],
      );
      return {
        question: {
          skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
          prompt: `Sóng điện từ truyền trong chân không ($c = 3\\cdot 10^8\\,\\text{m/s}$) có tần số $f = ${fMHz}\\,\\text{MHz}$. Bước sóng bằng:`,
          ...mc,
          hints: ['Đổi $\\text{MHz} \\to \\text{Hz}$ (nhân $10^6$).', '$\\lambda = \\frac{c}{f}$ (m).', `Tính $\\frac{300}{${fMHz}}$.`],
          solution: {
            formulaAndUnits: '$\\lambda = \\frac{c}{f}$ (m), với $c = 3 \\cdot 10^8\\,\\text{m/s}$.',
            summaryAndConversion: `**Đổi đơn vị:** $f = ${fMHz}\\,\\text{MHz} = ${fMHz} \\cdot 10^6\\,\\text{Hz}$.`,
            calculation: `$\\lambda = \\frac{3 \\cdot 10^8}{${fMHz} \\cdot 10^6} = \\frac{300}{${fMHz}} = ${fmtTex(lam, 2)}\\,\\text{m}$.`,
            finalAnswerAndTrap: `Đáp án **${mc.correctAnswer}**. Bẫy: quên ngoặc khi bấm máy chia $(${fMHz}\\times 10^6)$.`,
          },
        },
        verifyExpected: () => mc.correctAnswer,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c2-young-mc', chapter: 'ch2', topicId: 'c2-giao-thoa', topic: 'Giao thoa ánh sáng', lessonId: 'c2-b12b', type: 'multiple_choice', difficulty: 'hieu' },
    (rng) => {
      const lamNm = pick(rng, [400, 450, 500, 550, 600, 650, 700, 750]);
      const aMm = pick(rng, [0.5, 1, 1.5, 2]);
      const Dm = pick(rng, [1, 1.5, 2, 2.5, 3]);
      const iMm = roundToDecimals(((lamNm / 1000) * Dm) / aMm, 3);
      const mc = buildShuffledMcOptions(
        rng,
        `$${fmtTex(iMm, 3)}\\,\\text{mm}$`,
        `Đúng. Đổi $\\lambda = ${fmtTex(lamNm / 1000, 3)}\\,\\mu\\text{m}$, $i = \\frac{\\lambda D}{a} = ${fmtTex(iMm, 3)}\\,\\text{mm}$.`,
        [
          [`$${fmtTex(iMm * 2, 3)}\\,\\text{mm}$`, `Sai. Em nhân thừa hệ số $2$.`],
          [`$${fmtTex(iMm / 2, 3)}\\,\\text{mm}$`, `Sai. Em chia thừa cho $2$.`],
          [`$${fmtTex(iMm * 10, 2)}\\,\\text{mm}$`, `Sai. Em đổi sai $\\text{nm} \\to \\mu\\text{m}$ (lệch $10$ lần).`],
        ],
      );
      return {
        question: {
          skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
          prompt: `Trong thí nghiệm khe Young, $\\lambda = ${lamNm}\\,\\text{nm}$, $a = ${fmtTex(aMm, 1)}\\,\\text{mm}$, $D = ${fmtTex(Dm, 1)}\\,\\text{m}$. Khoảng vân $i$ là:`,
          ...mc,
          hints: ['Mẹo đơn vị: $\\lambda(\\mu\\text{m}), a(\\text{mm}), D(\\text{m}) \\Rightarrow i(\\text{mm})$.', 'Đổi $\\text{nm} \\to \\mu\\text{m}$ bằng cách chia $1000$.', `Tính $\\frac{${fmtTex(lamNm / 1000, 3)} \\cdot ${fmtTex(Dm, 1)}}{${fmtTex(aMm, 1)}}$.`],
          solution: {
            formulaAndUnits: '$i = \\frac{\\lambda D}{a}$ (mm).',
            summaryAndConversion: `**Đổi đơn vị:** $\\lambda = ${lamNm}\\,\\text{nm} = ${fmtTex(lamNm / 1000, 3)}\\,\\mu\\text{m}$.`,
            calculation: `$i = \\frac{${fmtTex(lamNm / 1000, 3)} \\cdot ${fmtTex(Dm, 1)}}{${fmtTex(aMm, 1)}} = ${fmtTex(iMm, 3)}\\,\\text{mm}$.`,
            finalAnswerAndTrap: `Đáp án **${mc.correctAnswer}**. Bẫy: quên đổi $\\text{nm} \\to \\mu\\text{m}$.`,
          },
        },
        verifyExpected: () => mc.correctAnswer,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c2-sw-mc', chapter: 'ch2', topicId: 'c2-song-dung', topic: 'Sóng dừng', lessonId: 'c2-b13', type: 'multiple_choice', difficulty: 'van_dung' },
    (rng) => {
      const n = pick(rng, [2, 3, 4, 5, 6, 7, 8]);
      const lamCm = pick(rng, [10, 12, 16, 20, 24, 30, 40]);
      const LCm = (n * lamCm) / 2;
      const mc = buildShuffledMcOptions(
        rng,
        `${n} bụng, ${n + 1} nút`,
        `Đúng. Hai đầu cố định: $n = \\frac{2L}{\\lambda} = ${n}$ bụng và có $n + 1 = ${n + 1}$ nút.`,
        [
          [`${n} bụng, ${n} nút`, `Sai. Đó là quy tắc cho dây 1 đầu cố định – 1 đầu tự do.`],
          [`${n + 1} bụng, ${n} nút`, `Sai. Hai đầu cố định luôn có số nút nhiều hơn số bụng 1.`],
          [`${2 * n} bụng, ${2 * n + 1} nút`, `Sai. Em quên chia $2$ (dùng $L = n\\lambda$ thay vì $n\\frac{\\lambda}{2}$).`],
        ],
      );
      return {
        question: {
          skills: ['chon-cong-thuc', 'bien-doi'],
          prompt: `Sợi dây dài $L = ${LCm}\\,\\text{cm}$ **hai đầu cố định** có sóng dừng với bước sóng $\\lambda = ${lamCm}\\,\\text{cm}$. Số bụng và số nút trên dây là:`,
          ...mc,
          hints: ['Hai đầu cố định: $L = n\\frac{\\lambda}{2}$.', 'Giải tìm $n = \\frac{2L}{\\lambda}$.', 'Số bụng $= n$, số nút $= n + 1$ (tính cả 2 đầu).'],
          solution: {
            formulaAndUnits: '$L = n\\frac{\\lambda}{2}$ (bụng $= n$, nút $= n + 1$).',
            calculation: `$n = \\frac{2 \\cdot ${LCm}}{${lamCm}} = ${n} \\Rightarrow$ ${n} bụng, ${n + 1} nút.`,
            finalAnswerAndTrap: `Đáp án **${mc.correctAnswer}**. Bẫy: quên cộng 2 đầu dây vào số nút.`,
          },
        },
        verifyExpected: () => mc.correctAnswer,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c3-coulomb-mc', chapter: 'ch3', topicId: 'c3-coulomb', topic: 'Lực Coulomb', lessonId: 'c3-b16', type: 'multiple_choice', difficulty: 'hieu' },
    (rng) => {
      const q1 = pick(rng, [2, 3, 4, 5, 6, 8]);
      const q2 = pick(rng, [2, 3, 4, 5, 6]);
      const F = roundToDecimals((q1 * q2) / 10, 2); // at r = 30 cm: 9e9 * 1e-12 / 0.09 = 0.1
      const mc = buildShuffledMcOptions(
        rng,
        `$${fmtTex(F, 2)}\\,\\text{N}$`,
        `Đúng. $F = 9\\cdot 10^9\\frac{${q1}\\cdot 10^{-6}\\cdot ${q2}\\cdot 10^{-6}}{0{,}3^2} = ${fmtTex(F, 2)}\\,\\text{N}$.`,
        [
          [`$${fmtTex(F * 2, 2)}\\,\\text{N}$`, `Sai. Tính sai hệ số $2$.`],
          [`$${fmtTex(F / 2, 2)}\\,\\text{N}$`, `Sai. Chia sai hệ số $2$.`],
          [`$${fmtTex(F * 10, 1)}\\,\\text{N}$`, `Sai. Sai bậc lũy thừa $10$ khi đổi đơn vị.`],
        ],
      );
      return {
        question: {
          skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
          prompt: `Hai điện tích điểm $q_1 = ${q1}\\,\\mu\\text{C}$ và $q_2 = ${q2}\\,\\mu\\text{C}$ đặt cách nhau $r = 30\\,\\text{cm}$ trong chân không ($k = 9\\cdot 10^9\\,\\text{N}\\cdot\\text{m}^2/\\text{C}^2$). Độ lớn lực tương tác là:`,
          ...mc,
          hints: ['Đổi $\\mu\\text{C} \\to \\text{C}$ ($\\times 10^{-6}$) và $\\text{cm} \\to \\text{m}$.', '$F = k\\frac{|q_1 q_2|}{r^2}$.', `Tính $9\\cdot 10^9 \\cdot \\frac{${q1}\\cdot ${q2}\\cdot 10^{-12}}{0{,}3^2}$.`],
          solution: {
            formulaAndUnits: '$F = k\\frac{|q_1 q_2|}{r^2}$ (N).',
            summaryAndConversion: `**Đổi đơn vị:** $q_1 = ${q1}\\cdot 10^{-6}\\,\\text{C}$, $q_2 = ${q2}\\cdot 10^{-6}\\,\\text{C}$, $r = 0{,}3\\,\\text{m}$.`,
            calculation: `$F = 9\\cdot 10^9 \\cdot \\frac{${q1 * q2}\\cdot 10^{-12}}{0{,}09} = ${fmtTex(F, 2)}\\,\\text{N}$.`,
            finalAnswerAndTrap: `Đáp án **${mc.correctAnswer}**. Bẫy: quên bình phương $r$ hoặc quên đổi $\\text{cm} \\to \\text{m}$.`,
          },
        },
        verifyExpected: () => mc.correctAnswer,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c3-cap-mc', chapter: 'ch3', topicId: 'c3-tu-dien', topic: 'Tụ điện', lessonId: 'c3-b21', type: 'multiple_choice', difficulty: 'biet' },
    (rng) => {
      const C = pick(rng, [2, 4, 5, 8, 10, 20, 25, 50]);
      const U = pick(rng, [10, 12, 20, 24, 30, 40, 50]);
      const Q = C * U;
      const mc = buildShuffledMcOptions(
        rng,
        `$${Q}\\,\\mu\\text{C}$`,
        `Đúng. $Q = CU = ${C} \\cdot ${U} = ${Q}\\,\\mu\\text{C}$.`,
        [
          [`$${2 * Q}\\,\\mu\\text{C}$`, `Sai. Em nhân thừa $2$.`],
          [`$${fmtTex(Q / 2, 1)}\\,\\mu\\text{C}$`, `Sai. Đó là công thức có hệ số $\\frac{1}{2}$ (giống năng lượng).`],
          [`$${Q * 10}\\,\\mu\\text{C}$`, `Sai. Lệch 1 bậc lũy thừa $10$.`],
        ],
      );
      return {
        question: {
          skills: ['chon-cong-thuc', 'bam-may'],
          prompt: `Một tụ điện có điện dung $C = ${C}\\,\\mu\\text{F}$ được tích điện dưới hiệu điện thế $U = ${U}\\,\\text{V}$. Điện tích của tụ điện là:`,
          ...mc,
          hints: ['Công thức liên hệ $Q, C, U$.', '$Q = C \\cdot U$ (giữ $\\mu\\text{F} \\Rightarrow Q$ ra $\\mu\\text{C}$).', `Nhân $${C} \\cdot ${U}$.`],
          solution: {
            formulaAndUnits: '$Q = CU$ (C hoặc $\\mu\\text{C}$ nếu $C$ tính theo $\\mu\\text{F}$).',
            calculation: `$Q = ${C} \\cdot ${U} = ${Q}\\,\\mu\\text{C}$.`,
            finalAnswerAndTrap: `Đáp án **${mc.correctAnswer}**. Bẫy: nhầm $Q = CU$ với $W = \\frac{1}{2}CU^2$.`,
          },
        },
        verifyExpected: () => mc.correctAnswer,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c4-ohm-mc', chapter: 'ch4', topicId: 'c4-nguon-dien', topic: 'Nguồn điện', lessonId: 'c4-b24', type: 'multiple_choice', difficulty: 'hieu' },
    (rng) => {
      const r = pick(rng, [1, 2, 3]);
      const R = pick(rng, [2, 3, 4, 5, 6, 7, 8, 9]);
      const I = pick(rng, [2, 3, 4, 5]);
      const emf = I * (R + r);
      const mc = buildShuffledMcOptions(
        rng,
        `$${I}\\,\\text{A}$`,
        `Đúng. $I = \\frac{\\xi}{R + r} = \\frac{${emf}}{${R} + ${r}} = ${I}\\,\\text{A}$.`,
        [
          [`$${2 * I}\\,\\text{A}$`, `Sai. Sai hệ số $2$.`],
          [`$${fmtTex(I / 2, 1)}\\,\\text{A}$`, `Sai. Chia sai hệ số $2$.`],
          [`$${I + 1}\\,\\text{A}$`, `Sai. Tính sai tổng điện trở $R + r$.`],
        ],
      );
      return {
        question: {
          skills: ['chon-cong-thuc', 'bam-may'],
          prompt: `Một nguồn điện có suất điện động $\\xi = ${emf}\\,\\text{V}$, điện trở trong $r = ${r}\\,\\Omega$ mắc với mạch ngoài $R = ${R}\\,\\Omega$. Cường độ dòng điện trong mạch là:`,
          ...mc,
          hints: ['Áp dụng định luật Ôm cho toàn mạch.', '$I = \\frac{\\xi}{R + r}$.', `Tính $\\frac{${emf}}{${R} + ${r}}$.`],
          solution: {
            formulaAndUnits: '$I = \\frac{\\xi}{R + r}$ (A).',
            calculation: `$I = \\frac{${emf}}{${R} + ${r}} = ${I}\\,\\text{A}$.`,
            finalAnswerAndTrap: `Đáp án **${mc.correctAnswer}**. Bẫy: quên cộng điện trở trong $r$ dưới mẫu.`,
          },
        },
        verifyExpected: () => mc.correctAnswer,
      };
    },
  ),
];

// =========================================================================
// 10 TRUE_FALSE TEMPLATES (Dynamic statements, FigureSvg attached)
// =========================================================================

const TF_TEMPLATES: ParametricQuestionTemplate[] = [
  makeTemplate(
    { id: 'tpl-c1-dddh-tf', chapter: 'ch1', topicId: 'c1-dddh', topic: 'Dao động điều hoà', lessonId: 'c1-b01', type: 'true_false', difficulty: 'hieu' },
    (rng) => {
      const A = pick(rng, [4, 5, 6, 8, 10]);
      const T = pick(rng, [1, 2, 4]);
      const w = roundToDecimals((2 * Math.PI) / T, 2);
      const aTrue = rng() < 0.5;
      const bTrue = rng() < 0.5;
      const cTrue = rng() < 0.5;
      const dTrue = rng() < 0.5;
      const statedA = aTrue ? A : 2 * A;
      const statedT = bTrue ? T : T * 2;
      const statedL = cTrue ? 2 * A : 4 * A;
      const statedS = dTrue ? 4 * A : 2 * A;
      const answers: [boolean, boolean, boolean, boolean] = [aTrue, bTrue, cTrue, dTrue];
      return {
        question: {
          skills: ['doc-do-thi', 'chon-cong-thuc'],
          prompt: `Một vật dao động điều hoà có đồ thị li độ $x$ theo thời gian $t$ như hình vẽ (tần số góc $\\omega \\approx ${fmtTex(w, 2)}\\,\\text{rad/s}$). Xét tính Đúng/Sai của các nhận định:`,
          figure: { kind: 'xt', A, T, phiRad: 0, unitX: 'cm', cycles: 2, caption: 'Đồ thị x–t của dao động điều hoà' },
          statements: [
            { key: 'a', text: `Biên độ dao động của vật là $${statedA}\\,\\text{cm}$.`, answer: aTrue, level: 'biet', explanation: aTrue ? `Đúng. Đỉnh đồ thị có li độ cực đại $A = ${A}\\,\\text{cm}$.` : `Sai. Biên độ chỉ bằng $A = ${A}\\,\\text{cm}$, không phải $${statedA}\\,\\text{cm}$.` },
            { key: 'b', text: `Chu kì dao động của vật là $${statedT}\\,\\text{s}$.`, answer: bTrue, level: 'hieu', explanation: bTrue ? `Đúng. Thời gian lặp lại 1 dao động toàn phần là $T = ${T}\\,\\text{s}$.` : `Sai. Chu kì đọc từ đồ thị là $T = ${T}\\,\\text{s}$, không phải $${statedT}\\,\\text{s}$.` },
            { key: 'c', text: `Chiều dài quỹ đạo chuyển động là $${statedL}\\,\\text{cm}$.`, answer: cTrue, level: 'hieu', explanation: cTrue ? `Đúng. $L = 2A = ${2 * A}\\,\\text{cm}$.` : `Sai. $L = 2A = ${2 * A}\\,\\text{cm}$, không phải $${statedL}\\,\\text{cm}$.` },
            { key: 'd', text: `Quãng đường vật đi được trong 1 chu kì là $${statedS}\\,\\text{cm}$.`, answer: dTrue, level: 'van_dung', explanation: dTrue ? `Đúng. Trong 1 chu kì, $S = 4A = ${4 * A}\\,\\text{cm}$.` : `Sai. Trong 1 chu kì, $S = 4A = ${4 * A}\\,\\text{cm}$, không phải $${statedS}\\,\\text{cm}$.` },
          ],
          correctAnswer: answers,
          hints: ['Đọc đỉnh đồ thị để tìm $A$.', 'Khoảng cách 2 đỉnh liên tiếp theo trục $t$ là chu kì $T$.', 'Dùng $L = 2A$ và $S_{1T} = 4A$.'],
          solution: {
            formulaAndUnits: '$L = 2A$; $S_{1T} = 4A$.',
            summaryAndConversion: `$A = ${A}\\,\\text{cm}$; $T = ${T}\\,\\text{s}$.`,
            finalAnswerAndTrap: `Đáp án: **a) ${aTrue ? 'Đúng' : 'Sai'} · b) ${bTrue ? 'Đúng' : 'Sai'} · c) ${cTrue ? 'Đúng' : 'Sai'} · d) ${dTrue ? 'Đúng' : 'Sai'}**.`,
          },
        },
        verifyExpected: () => answers,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c1-va-tf', chapter: 'ch1', topicId: 'c1-van-toc-gia-toc', topic: 'Vận tốc, gia tốc trong DĐĐH', lessonId: 'c1-b03', type: 'true_false', difficulty: 'hieu' },
    (rng) => {
      const A = pick(rng, [4, 5, 6, 8, 10]);
      const w = pick(rng, [2, 4, 5, 10]);
      const vMax = w * A;
      const aMax = w * w * A;
      const aTrue = rng() < 0.5;
      const bTrue = rng() < 0.5;
      const cTrue = rng() < 0.5;
      const dTrue = rng() < 0.5;
      const answers: [boolean, boolean, boolean, boolean] = [aTrue, bTrue, cTrue, dTrue];
      return {
        question: {
          skills: ['doc-do-thi', 'chon-cong-thuc'],
          prompt: `Một vật dao động điều hoà với $A = ${A}\\,\\text{cm}$, $\\omega = ${w}\\,\\text{rad/s}$ có đồ thị liên hệ $v$–$x$ như hình. Xét Đúng/Sai:`,
          figure: { kind: 'vx', A, omega: w, unitX: 'cm', unitV: 'cm/s', caption: 'Đồ thị elip v–x' },
          statements: [
            { key: 'a', text: `Tốc độ cực đại của vật là $${aTrue ? vMax : vMax * 2}\\,\\text{cm/s}$.`, answer: aTrue, level: 'biet', explanation: aTrue ? `Đúng. $v_{\\max} = \\omega A = ${vMax}\\,\\text{cm/s}$.` : `Sai. $v_{\\max} = \\omega A = ${vMax}\\,\\text{cm/s}$.` },
            { key: 'b', text: `Gia tốc cực đại của vật là $${bTrue ? aMax : vMax}\\,\\text{cm/s}^2$.`, answer: bTrue, level: 'hieu', explanation: bTrue ? `Đúng. $a_{\\max} = \\omega^2 A = ${aMax}\\,\\text{cm/s}^2$.` : `Sai. $a_{\\max} = \\omega^2 A = ${aMax}\\,\\text{cm/s}^2$.` },
            { key: 'c', text: `Khi vật qua vị trí cân bằng ($x = 0$), độ lớn gia tốc bằng $${cTrue ? 0 : aMax}\\,\\text{cm/s}^2$.`, answer: cTrue, level: 'hieu', explanation: cTrue ? `Đúng. $a = -\\omega^2 x = 0$ tại $x = 0$.` : `Sai. Tại $x = 0$, $a = -\\omega^2 x = 0$, không phải cực đại.` },
            { key: 'd', text: `Ở hai vị trí biên ($x = \\pm A$), tốc độ của vật bằng $${dTrue ? 0 : vMax}\\,\\text{cm/s}$.`, answer: dTrue, level: 'van_dung', explanation: dTrue ? `Đúng. Tại biên vật đổi chiều nên $v = 0$.` : `Sai. Tại biên $v = 0$ (chỉ $|a|$ cực đại).` },
          ],
          correctAnswer: answers,
          hints: ['Đọc $v_{\\max}$ trên trục đứng $v$ và $A$ trên trục ngang $x$.', '$v_{\\max} = \\omega A$, $a_{\\max} = \\omega^2 A$.', 'Nhớ $a = -\\omega^2 x$.'],
          solution: {
            formulaAndUnits: '$v_{\\max} = \\omega A$; $a_{\\max} = \\omega^2 A$; $a = -\\omega^2 x$.',
            finalAnswerAndTrap: `Đáp án: **a) ${aTrue ? 'Đúng' : 'Sai'} · b) ${bTrue ? 'Đúng' : 'Sai'} · c) ${cTrue ? 'Đúng' : 'Sai'} · d) ${dTrue ? 'Đúng' : 'Sai'}**.`,
          },
        },
        verifyExpected: () => answers,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c1-nl-tf', chapter: 'ch1', topicId: 'c1-nang-luong', topic: 'Động năng, thế năng & Năng lượng', lessonId: 'c1-b05', type: 'true_false', difficulty: 'hieu' },
    (rng) => {
      const k = pick(rng, [40, 50, 80, 100, 200]);
      const A = pick(rng, [4, 5, 6, 8, 10]);
      const W_mJ = roundToDecimals(0.5 * k * A * A / 10, 1);
      const T = pick(rng, [0.4, 0.6, 0.8, 1.0, 1.2]);
      const aTrue = rng() < 0.5;
      const bTrue = rng() < 0.5;
      const cTrue = rng() < 0.5;
      const dTrue = rng() < 0.5;
      const answers: [boolean, boolean, boolean, boolean] = [aTrue, bTrue, cTrue, dTrue];
      return {
        question: {
          skills: ['doi-don-vi', 'chon-cong-thuc'],
          prompt: `Con lắc lò xo có $k = ${k}\\,\\text{N/m}$, dao động với biên độ $A = ${A}\\,\\text{cm}$, chu kì $T = ${fmtTex(T, 1)}\\,\\text{s}$. Xét Đúng/Sai:`,
          statements: [
            { key: 'a', text: `Cơ năng của con lắc là $${fmtTex(aTrue ? W_mJ : W_mJ * 2, 1)}\\,\\text{mJ}$.`, answer: aTrue, level: 'biet', explanation: aTrue ? `Đúng. $W = \\frac{1}{2}kA^2 = ${fmtTex(W_mJ / 1000, 4)}\\,\\text{J} = ${fmtTex(W_mJ, 1)}\\,\\text{mJ}$.` : `Sai. $W = ${fmtTex(W_mJ, 1)}\\,\\text{mJ}$ (lưu ý hệ số $\\frac{1}{2}$).` },
            { key: 'b', text: `Động năng biến thiên tuần hoàn với chu kì $${fmtTex(bTrue ? T / 2 : T, 1)}\\,\\text{s}$.`, answer: bTrue, level: 'hieu', explanation: bTrue ? `Đúng. Chu kì của $W_đ, W_t$ là $T' = T/2 = ${fmtTex(T / 2, 1)}\\,\\text{s}$.` : `Sai. $W_đ$ biến thiên với chu kì $T/2 = ${fmtTex(T / 2, 1)}\\,\\text{s}$, không phải $T$.` },
            { key: 'c', text: `Khi qua vị trí cân bằng, thế năng bằng $${cTrue ? 0 : fmtTex(W_mJ, 1)}\\,\\text{mJ}$.`, answer: cTrue, level: 'hieu', explanation: cTrue ? `Đúng. Tại $x = 0$, $W_t = 0$ và $W_đ = W$.` : `Sai. Tại $x = 0$, $W_t = 0$, không bằng cơ năng.` },
            { key: 'd', text: `Nếu tăng biên độ lên gấp đôi ($2A$) thì cơ năng tăng gấp $${dTrue ? 4 : 2}$ lần.`, answer: dTrue, level: 'van_dung', explanation: dTrue ? `Đúng. $W \\propto A^2$ nên tăng $A$ lên $2$ lần thì $W$ tăng $4$ lần.` : `Sai. $W$ tỉ lệ với $A^2$, nên $W$ tăng $4$ lần chứ không phải $2$ lần.` },
          ],
          correctAnswer: answers,
          hints: ['Đổi $A$ sang mét khi tính $W = \\frac{1}{2}kA^2$.', 'Chu kì động năng/thế năng là $T/2$.', '$W$ tỉ lệ bình phương biên độ $A^2$.'],
          solution: {
            formulaAndUnits: '$W = \\frac{1}{2}kA^2$; $T\' = T/2$.',
            summaryAndConversion: `$A = ${fmtTex(A / 100, 2)}\\,\\text{m}$; $W = ${fmtTex(W_mJ, 1)}\\,\\text{mJ}$.`,
            finalAnswerAndTrap: `Đáp án: **a) ${aTrue ? 'Đúng' : 'Sai'} · b) ${bTrue ? 'Đúng' : 'Sai'} · c) ${cTrue ? 'Đúng' : 'Sai'} · d) ${dTrue ? 'Đúng' : 'Sai'}**.`,
          },
        },
        verifyExpected: () => answers,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c2-wave-tf', chapter: 'ch2', topicId: 'c2-mo-ta-song', topic: 'Mô tả sóng', lessonId: 'c2-b08', type: 'true_false', difficulty: 'hieu' },
    (rng) => {
      const A = pick(rng, [2, 3, 4, 5, 6]);
      const lam = pick(rng, [10, 20, 40, 50]);
      const f = pick(rng, [2, 4, 5, 10]);
      const vMs = roundToDecimals((lam / 100) * f, 2);
      const aTrue = rng() < 0.5;
      const bTrue = rng() < 0.5;
      const cTrue = rng() < 0.5;
      const dTrue = rng() < 0.5;
      const answers: [boolean, boolean, boolean, boolean] = [aTrue, bTrue, cTrue, dTrue];
      return {
        question: {
          skills: ['doc-do-thi', 'doi-don-vi', 'chon-cong-thuc'],
          prompt: `Sóng hình sin truyền trên dây với tần số $f = ${f}\\,\\text{Hz}$ có đồ thị $u$–$x$ như hình. Xét tính Đúng/Sai:`,
          figure: { kind: 'ux', A, lambda: lam, unitU: 'cm', unitX: 'cm', cycles: 2, caption: 'Đồ thị u–x của sóng trên dây' },
          statements: [
            { key: 'a', text: `Biên độ của sóng là $${aTrue ? A : A * 10}\\,\\text{cm}$.`, answer: aTrue, level: 'biet', explanation: aTrue ? `Đúng. Đọc đỉnh trục $u$ ta có $A = ${A}\\,\\text{cm}$.` : `Sai. Trục $u$ tính bằng $\\text{cm}$ nên $A = ${A}\\,\\text{cm}$.` },
            { key: 'b', text: `Bước sóng của sóng là $${bTrue ? lam : lam / 2}\\,\\text{cm}$.`, answer: bTrue, level: 'hieu', explanation: bTrue ? `Đúng. Một chu kì không gian có độ dài $\\lambda = ${lam}\\,\\text{cm}$.` : `Sai. $${lam / 2}\\,\\text{cm}$ chỉ là nửa bước sóng $\\lambda/2$.` },
            { key: 'c', text: `Tốc độ truyền sóng là $${fmtTex(cTrue ? vMs : vMs * 2, 2)}\\,\\text{m/s}$.`, answer: cTrue, level: 'hieu', explanation: cTrue ? `Đúng. $v = \\lambda f = ${fmtTex(lam / 100, 2)} \\cdot ${f} = ${fmtTex(vMs, 2)}\\,\\text{m/s}$.` : `Sai. $v = \\lambda f = ${fmtTex(vMs, 2)}\\,\\text{m/s}$.` },
            { key: 'd', text: `Chu kì của sóng là $${fmtTex(dTrue ? 1 / f : f, 2)}\\,\\text{s}$.`, answer: dTrue, level: 'van_dung', explanation: dTrue ? `Đúng. $T = 1/f = ${fmtTex(1 / f, 2)}\\,\\text{s}$.` : `Sai. $T = 1/f = ${fmtTex(1 / f, 2)}\\,\\text{s}$, không phải $f$.` },
          ],
          correctAnswer: answers,
          hints: ['Đọc đơn vị trên trục $u$ và $x$.', 'Khoảng cách 2 đỉnh liên tiếp là $\\lambda$.', 'Dùng $v = \\lambda f$ (nhớ đổi $\\lambda$ sang mét).'],
          solution: {
            formulaAndUnits: '$v = \\lambda f$; $T = 1/f$.',
            summaryAndConversion: `$A = ${A}\\,\\text{cm}$; $\\lambda = ${lam}\\,\\text{cm} = ${fmtTex(lam / 100, 2)}\\,\\text{m}$.`,
            finalAnswerAndTrap: `Đáp án: **a) ${aTrue ? 'Đúng' : 'Sai'} · b) ${bTrue ? 'Đúng' : 'Sai'} · c) ${cTrue ? 'Đúng' : 'Sai'} · d) ${dTrue ? 'Đúng' : 'Sai'}**.`,
          },
        },
        verifyExpected: () => answers,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c2-young-tf', chapter: 'ch2', topicId: 'c2-giao-thoa', topic: 'Giao thoa ánh sáng', lessonId: 'c2-b12b', type: 'true_false', difficulty: 'hieu' },
    (rng) => {
      const lamUm = pick(rng, [0.4, 0.5, 0.6, 0.75]);
      const aMm = pick(rng, [0.5, 1, 1.5]);
      const Dm = pick(rng, [1.5, 2, 3]);
      const iMm = roundToDecimals((lamUm * Dm) / aMm, 2);
      const aTrue = rng() < 0.5;
      const bTrue = rng() < 0.5;
      const cTrue = rng() < 0.5;
      const dTrue = rng() < 0.5;
      const answers: [boolean, boolean, boolean, boolean] = [aTrue, bTrue, cTrue, dTrue];
      return {
        question: {
          skills: ['doi-don-vi', 'chon-cong-thuc'],
          prompt: `Thí nghiệm khe Young với $\\lambda = ${fmtTex(lamUm, 2)}\\,\\mu\\text{m}$, $a = ${fmtTex(aMm, 1)}\\,\\text{mm}$, $D = ${fmtTex(Dm, 1)}\\,\\text{m}$. Xét Đúng/Sai:`,
          figure: { kind: 'young', lambdaUm: lamUm, aMm, Dm, caption: 'Sơ đồ giao thoa khe Young' },
          statements: [
            { key: 'a', text: `Khoảng vân đo được là $${fmtTex(aTrue ? iMm : iMm * 2, 2)}\\,\\text{mm}$.`, answer: aTrue, level: 'biet', explanation: aTrue ? `Đúng. $i = \\frac{\\lambda D}{a} = ${fmtTex(iMm, 2)}\\,\\text{mm}$.` : `Sai. $i = \\frac{\\lambda D}{a} = ${fmtTex(iMm, 2)}\\,\\text{mm}$.` },
            { key: 'b', text: `Vân sáng bậc $2$ cách vân trung tâm $${fmtTex(bTrue ? 2 * iMm : 1.5 * iMm, 2)}\\,\\text{mm}$.`, answer: bTrue, level: 'hieu', explanation: bTrue ? `Đúng. $x_{s2} = 2i = ${fmtTex(2 * iMm, 2)}\\,\\text{mm}$.` : `Sai. $x_{s2} = 2i = ${fmtTex(2 * iMm, 2)}\\,\\text{mm}$ ($1{,}5i$ là vân tối thứ 2).` },
            { key: 'c', text: `Vân tối thứ $2$ cách vân trung tâm $${fmtTex(cTrue ? 1.5 * iMm : 2.5 * iMm, 2)}\\,\\text{mm}$.`, answer: cTrue, level: 'hieu', explanation: cTrue ? `Đúng. $x_{t2} = (2 - 0{,}5)i = 1{,}5i = ${fmtTex(1.5 * iMm, 2)}\\,\\text{mm}$.` : `Sai. Vân tối thứ $n$ là $(n - 0{,}5)i = 1{,}5i$, không phải $2{,}5i$.` },
            { key: 'd', text: `Nếu tăng khoảng cách $D$ lên gấp đôi (giữ nguyên $\\lambda, a$) thì $i$ tăng gấp $${dTrue ? 2 : 4}$ lần.`, answer: dTrue, level: 'van_dung', explanation: dTrue ? `Đúng. $i$ tỉ lệ thuận bậc nhất với $D$.` : `Sai. $i = \\lambda D / a$ tỉ lệ bậc nhất với $D$, nên tăng $2$ lần.` },
          ],
          correctAnswer: answers,
          hints: ['Dùng mẹo đơn vị $\\lambda(\\mu\\text{m}), a(\\text{mm}), D(\\text{m}) \\Rightarrow i(\\text{mm})$.', 'Vân sáng: $ki$; vân tối thứ $n$: $(n - 0{,}5)i$.', 'Quan sát $i$ tỉ lệ thuận hay nghịch với $D$.'],
          solution: {
            formulaAndUnits: '$i = \\frac{\\lambda D}{a}$ (mm); $x_s = ki$; $x_t = (n - 0{,}5)i$.',
            calculation: `$i = ${fmtTex(iMm, 2)}\\,\\text{mm}$.`,
            finalAnswerAndTrap: `Đáp án: **a) ${aTrue ? 'Đúng' : 'Sai'} · b) ${bTrue ? 'Đúng' : 'Sai'} · c) ${cTrue ? 'Đúng' : 'Sai'} · d) ${dTrue ? 'Đúng' : 'Sai'}**.`,
          },
        },
        verifyExpected: () => answers,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c2-sw-tf', chapter: 'ch2', topicId: 'c2-song-dung', topic: 'Sóng dừng', lessonId: 'c2-b13', type: 'true_false', difficulty: 'hieu' },
    (rng) => {
      const n = pick(rng, [2, 3, 4, 5]);
      const lamCm = pick(rng, [20, 30, 40, 50]);
      const LCm = (n * lamCm) / 2;
      const aTrue = rng() < 0.5;
      const bTrue = rng() < 0.5;
      const cTrue = rng() < 0.5;
      const dTrue = rng() < 0.5;
      const answers: [boolean, boolean, boolean, boolean] = [aTrue, bTrue, cTrue, dTrue];
      return {
        question: {
          skills: ['chon-cong-thuc'],
          prompt: `Một sợi dây dài $L = ${LCm}\\,\\text{cm}$, **hai đầu cố định** đang có sóng dừng với bước sóng $\\lambda = ${lamCm}\\,\\text{cm}$. Xét Đúng/Sai:`,
          figure: { kind: 'song-dung', L: LCm, lambda: lamCm, ends: 'two_fixed', unit: 'cm', caption: 'Sóng dừng 2 đầu cố định' },
          statements: [
            { key: 'a', text: `Trên dây có đúng $${aTrue ? n : n + 1}$ bụng sóng.`, answer: aTrue, level: 'biet', explanation: aTrue ? `Đúng. $n = 2L/\\lambda = ${n}$ bụng.` : `Sai. $n = 2L/\\lambda = ${n}$ bụng, không phải $${n + 1}$.` },
            { key: 'b', text: `Trên dây có đúng $${bTrue ? n + 1 : n}$ nút sóng (tính cả 2 đầu).`, answer: bTrue, level: 'hieu', explanation: bTrue ? `Đúng. Hai đầu cố định: số nút $= n + 1 = ${n + 1}$.` : `Sai. Hai đầu cố định có $n + 1 = ${n + 1}$ nút sóng.` },
            { key: 'c', text: `Khoảng cách giữa hai nút sóng liên tiếp là $${cTrue ? lamCm / 2 : lamCm}\\,\\text{cm}$.`, answer: cTrue, level: 'hieu', explanation: cTrue ? `Đúng. Nút–nút liên tiếp cách nhau $\\lambda/2 = ${lamCm / 2}\\,\\text{cm}$.` : `Sai. Nút–nút liên tiếp là $\\lambda/2 = ${lamCm / 2}\\,\\text{cm}$, không phải $\\lambda$.` },
            { key: 'd', text: `Khoảng cách từ một nút đến bụng gần nhất là $${fmtTex(dTrue ? lamCm / 4 : lamCm / 2, 1)}\\,\\text{cm}$.`, answer: dTrue, level: 'van_dung', explanation: dTrue ? `Đúng. Nút–bụng liền kề là $\\lambda/4 = ${fmtTex(lamCm / 4, 1)}\\,\\text{cm}$.` : `Sai. Nút–bụng liền kề là $\\lambda/4 = ${fmtTex(lamCm / 4, 1)}\\,\\text{cm}$.` },
          ],
          correctAnswer: answers,
          hints: ['2 đầu cố định: $L = n\\lambda/2$.', 'Số nút $= n + 1$, số bụng $= n$.', 'Nút–nút là $\\lambda/2$; nút–bụng là $\\lambda/4$.'],
          solution: {
            formulaAndUnits: '$L = n\\frac{\\lambda}{2}$; $d_{\\text{N-N}} = \\lambda/2$; $d_{\\text{N-B}} = \\lambda/4$.',
            finalAnswerAndTrap: `Đáp án: **a) ${aTrue ? 'Đúng' : 'Sai'} · b) ${bTrue ? 'Đúng' : 'Sai'} · c) ${cTrue ? 'Đúng' : 'Sai'} · d) ${dTrue ? 'Đúng' : 'Sai'}**.`,
          },
        },
        verifyExpected: () => answers,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c3-efield-tf', chapter: 'ch3', topicId: 'c3-dien-truong', topic: 'Điện trường', lessonId: 'c3-b17', type: 'true_false', difficulty: 'hieu' },
    (rng) => {
      const Q_nC = pick(rng, [2, 4, 5, 8]);
      const E_Vm = Q_nC * 100; // at r = 0.3 m: 9e9 * Q*1e-9 / 0.09 = 100 * Q
      const aTrue = rng() < 0.5;
      const bTrue = rng() < 0.5;
      const cTrue = rng() < 0.5;
      const dTrue = rng() < 0.5;
      const answers: [boolean, boolean, boolean, boolean] = [aTrue, bTrue, cTrue, dTrue];
      return {
        question: {
          skills: ['doi-don-vi', 'chon-cong-thuc'],
          prompt: `Một điện tích điểm dương $Q = +${Q_nC}\\,\\text{nC}$ đặt cố định trong chân không. Xét điểm $M$ cách $Q$ đoạn $r = 30\\,\\text{cm}$. Xét Đúng/Sai:`,
          statements: [
            { key: 'a', text: `Vectơ cường độ điện trường $\\vec{E}$ tại $M$ hướng ${aTrue ? 'ra xa' : 'lại gần'} $Q$.`, answer: aTrue, level: 'biet', explanation: aTrue ? 'Đúng. Điện tích dương gây điện trường hướng ra xa nó.' : 'Sai. $Q > 0$ nên $\\vec{E}$ hướng ra xa $Q$, không hướng lại gần.' },
            { key: 'b', text: `Cường độ điện trường tại $M$ là $${bTrue ? E_Vm : E_Vm * 10}\\,\\text{V/m}$.`, answer: bTrue, level: 'hieu', explanation: bTrue ? `Đúng. $E = 9\\cdot 10^9 \\frac{${Q_nC}\\cdot 10^{-9}}{0{,}3^2} = ${E_Vm}\\,\\text{V/m}$.` : `Sai. $E = ${E_Vm}\\,\\text{V/m}$.` },
            { key: 'c', text: `Nếu tăng khoảng cách $r$ lên $2$ lần thì $E$ giảm $${cTrue ? 4 : 2}$ lần.`, answer: cTrue, level: 'hieu', explanation: cTrue ? 'Đúng. $E \\propto 1/r^2$ nên tăng $r$ lên $2$ lần thì $E$ giảm $4$ lần.' : 'Sai. $E$ tỉ lệ nghịch với $r^2$, nên giảm $4$ lần.' },
            { key: 'd', text: `Đặt $q = +2\\,\\mu\\text{C}$ tại $M$ thì lực điện tác dụng có độ lớn $${fmtTex(dTrue ? (2e-6 * E_Vm * 1000) : (2e-6 * E_Vm * 100), 2)}\\,\\text{mN}$.`, answer: dTrue, level: 'van_dung', explanation: dTrue ? `Đúng. $F = |q|E = 2\\cdot 10^{-6} \\cdot ${E_Vm} = ${fmtTex(2e-3 * E_Vm, 2)}\\,\\text{mN}$.` : `Sai. $F = |q|E = ${fmtTex(2e-3 * E_Vm, 2)}\\,\\text{mN}$.` },
          ],
          correctAnswer: answers,
          hints: ['$1\\,\\text{nC} = 10^{-9}\\,\\text{C}$, $30\\,\\text{cm} = 0{,}3\\,\\text{m}$.', '$E = k|Q|/r^2$.', '$F = |q|E$.'],
          solution: {
            formulaAndUnits: '$E = k\\frac{|Q|}{r^2}$ (V/m); $F = |q|E$ (N).',
            calculation: `$E = ${E_Vm}\\,\\text{V/m}$; $F = ${fmtTex(2e-3 * E_Vm, 2)}\\,\\text{mN}$.`,
            finalAnswerAndTrap: `Đáp án: **a) ${aTrue ? 'Đúng' : 'Sai'} · b) ${bTrue ? 'Đúng' : 'Sai'} · c) ${cTrue ? 'Đúng' : 'Sai'} · d) ${dTrue ? 'Đúng' : 'Sai'}**.`,
          },
        },
        verifyExpected: () => answers,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c3-cap-tf', chapter: 'ch3', topicId: 'c3-tu-dien', topic: 'Tụ điện', lessonId: 'c3-b21', type: 'true_false', difficulty: 'hieu' },
    (rng) => {
      const C = pick(rng, [10, 20, 40, 50]);
      const U = pick(rng, [10, 20, 30]);
      const Q = C * U;
      const W_mJ = roundToDecimals(0.5 * (C * 1e-6) * U * U * 1000, 1);
      const aTrue = rng() < 0.5;
      const bTrue = rng() < 0.5;
      const cTrue = rng() < 0.5;
      const dTrue = rng() < 0.5;
      const answers: [boolean, boolean, boolean, boolean] = [aTrue, bTrue, cTrue, dTrue];
      return {
        question: {
          skills: ['doi-don-vi', 'chon-cong-thuc'],
          prompt: `Một tụ điện phẳng có $C = ${C}\\,\\mu\\text{F}$ nối vào nguồn $U = ${U}\\,\\text{V}$. Xét Đúng/Sai:`,
          statements: [
            { key: 'a', text: `Điện tích của tụ điện là $${aTrue ? Q : Q * 2}\\,\\mu\\text{C}$.`, answer: aTrue, level: 'biet', explanation: aTrue ? `Đúng. $Q = CU = ${Q}\\,\\mu\\text{C}$.` : `Sai. $Q = CU = ${Q}\\,\\mu\\text{C}$.` },
            { key: 'b', text: `Năng lượng điện trường trong tụ là $${fmtTex(bTrue ? W_mJ : W_mJ * 2, 1)}\\,\\text{mJ}$.`, answer: bTrue, level: 'hieu', explanation: bTrue ? `Đúng. $W = \\frac{1}{2}CU^2 = ${fmtTex(W_mJ, 1)}\\,\\text{mJ}$.` : `Sai. $W = \\frac{1}{2}CU^2 = ${fmtTex(W_mJ, 1)}\\,\\text{mJ}$ (nhớ hệ số $\\frac{1}{2}$).` },
            { key: 'c', text: `Nếu tăng hiệu điện thế $U$ lên gấp đôi thì năng lượng tụ tăng $${cTrue ? 4 : 2}$ lần.`, answer: cTrue, level: 'hieu', explanation: cTrue ? 'Đúng. $W \\propto U^2$ nên tăng $2^2 = 4$ lần.' : 'Sai. $W \\propto U^2$ nên phải tăng $4$ lần.' },
            { key: 'd', text: `Đơn vị chuẩn SI của điện dung là ${dTrue ? 'Fara (F)' : 'Culông (C)'}.`, answer: dTrue, level: 'van_dung', explanation: dTrue ? 'Đúng. Đơn vị chuẩn của điện dung $C$ là Fara (F).' : 'Sai. Culông (C) là đơn vị điện tích, điện dung có đơn vị là Fara (F).' },
          ],
          correctAnswer: answers,
          hints: ['$Q = CU$.', '$W = \\frac{1}{2}CU^2$.', 'Đổi $\\mu\\text{F} \\to \\text{F}$ ($\\times 10^{-6}$) khi tính năng lượng.'],
          solution: {
            formulaAndUnits: '$Q = CU$; $W = \\frac{1}{2}CU^2$.',
            calculation: `$Q = ${Q}\\,\\mu\\text{C}$; $W = ${fmtTex(W_mJ, 1)}\\,\\text{mJ}$.`,
            finalAnswerAndTrap: `Đáp án: **a) ${aTrue ? 'Đúng' : 'Sai'} · b) ${bTrue ? 'Đúng' : 'Sai'} · c) ${cTrue ? 'Đúng' : 'Sai'} · d) ${dTrue ? 'Đúng' : 'Sai'}**.`,
          },
        },
        verifyExpected: () => answers,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c4-src-tf', chapter: 'ch4', topicId: 'c4-nguon-dien', topic: 'Nguồn điện', lessonId: 'c4-b24', type: 'true_false', difficulty: 'hieu' },
    (rng) => {
      const r = pick(rng, [1, 2]);
      const R = pick(rng, [3, 4, 5, 6, 8]);
      const I = pick(rng, [1, 2, 3]);
      const emf = I * (R + r);
      const U = I * R;
      const aTrue = rng() < 0.5;
      const bTrue = rng() < 0.5;
      const cTrue = rng() < 0.5;
      const dTrue = rng() < 0.5;
      const answers: [boolean, boolean, boolean, boolean] = [aTrue, bTrue, cTrue, dTrue];
      return {
        question: {
          skills: ['chon-cong-thuc', 'bam-may'],
          prompt: `Cho mạch điện kín gồm nguồn $(\\xi = ${emf}\\,\\text{V},\\,r = ${r}\\,\\Omega)$ và điện trở ngoài $R = ${R}\\,\\Omega$ như hình. Xét Đúng/Sai:`,
          figure: { kind: 'mach-dien', emf, r, R, topology: 'series', caption: 'Mạch điện kín có nguồn và R ngoài' },
          statements: [
            { key: 'a', text: `Cường độ dòng điện trong mạch là $${aTrue ? I : I + 1}\\,\\text{A}$.`, answer: aTrue, level: 'biet', explanation: aTrue ? `Đúng. $I = \\frac{${emf}}{${R} + ${r}} = ${I}\\,\\text{A}$.` : `Sai. $I = \\frac{${emf}}{${R} + ${r}} = ${I}\\,\\text{A}$.` },
            { key: 'b', text: `Hiệu điện thế mạch ngoài là $${bTrue ? U : emf}\\,\\text{V}$.`, answer: bTrue, level: 'hieu', explanation: bTrue ? `Đúng. $U = \\xi - Ir = ${emf} - ${I}\\cdot${r} = ${U}\\,\\text{V}$.` : `Sai. Có độ giảm thế $Ir = ${I * r}\\,\\text{V}$ nên $U = ${U}\\,\\text{V}$.` },
            { key: 'c', text: `Công suất toàn phần của nguồn là $${cTrue ? emf * I : U * I}\\,\\text{W}$.`, answer: cTrue, level: 'hieu', explanation: cTrue ? `Đúng. $P_{\\text{nguồn}} = \\xi I = ${emf * I}\\,\\text{W}$.` : `Sai. $P_{\\text{nguồn}} = \\xi I = ${emf * I}\\,\\text{W}$ (còn $${U * I}\\,\\text{W}$ là công suất mạch ngoài).` },
            { key: 'd', text: `Công suất toả nhiệt bên trong nguồn là $${dTrue ? I * I * r : U * I}\\,\\text{W}$.`, answer: dTrue, level: 'van_dung', explanation: dTrue ? `Đúng. $P_r = rI^2 = ${I * I * r}\\,\\text{W}$.` : `Sai. $P_r = rI^2 = ${I * I * r}\\,\\text{W}$.` },
          ],
          correctAnswer: answers,
          hints: ['$I = \\frac{\\xi}{R + r}$.', '$U = \\xi - Ir = IR$.', '$P_{\\text{nguồn}} = \\xi I$, $P_r = rI^2$.'],
          solution: {
            formulaAndUnits: '$I = \\frac{\\xi}{R+r}$; $U = \\xi - Ir$; $P_{\\text{ng}} = \\xi I$; $P_r = rI^2$.',
            calculation: `$I = ${I}\\,\\text{A}$; $U = ${U}\\,\\text{V}$; $P_{\\text{ng}} = ${emf * I}\\,\\text{W}$.`,
            finalAnswerAndTrap: `Đáp án: **a) ${aTrue ? 'Đúng' : 'Sai'} · b) ${bTrue ? 'Đúng' : 'Sai'} · c) ${cTrue ? 'Đúng' : 'Sai'} · d) ${dTrue ? 'Đúng' : 'Sai'}**.`,
          },
        },
        verifyExpected: () => answers,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c4-pwr-tf', chapter: 'ch4', topicId: 'c4-cong-suat', topic: 'Công suất điện', lessonId: 'c4-b25', type: 'true_false', difficulty: 'hieu' },
    (rng) => {
      const U = pick(rng, [12, 24, 36, 48]);
      const I = pick(rng, [2, 3, 4, 5]);
      const P = U * I;
      const R = U / I;
      const aTrue = rng() < 0.5;
      const bTrue = rng() < 0.5;
      const cTrue = rng() < 0.5;
      const dTrue = rng() < 0.5;
      const answers: [boolean, boolean, boolean, boolean] = [aTrue, bTrue, cTrue, dTrue];
      return {
        question: {
          skills: ['chon-cong-thuc', 'bam-may'],
          prompt: `Một thiết bị điện thuần trở hoạt động bình thường với $U = ${U}\\,\\text{V}$ và $I = ${I}\\,\\text{A}$. Xét Đúng/Sai:`,
          statements: [
            { key: 'a', text: `Công suất tiêu thụ của thiết bị là $${aTrue ? P : U + I}\\,\\text{W}$.`, answer: aTrue, level: 'biet', explanation: aTrue ? `Đúng. $P = UI = ${U} \\cdot ${I} = ${P}\\,\\text{W}$.` : `Sai. $P = UI = ${P}\\,\\text{W}$.` },
            { key: 'b', text: `Điện trở của thiết bị là $${fmtTex(bTrue ? R : R * 2, 1)}\\,\\Omega$.`, answer: bTrue, level: 'hieu', explanation: bTrue ? `Đúng. $R = U/I = ${fmtTex(R, 1)}\\,\\Omega$.` : `Sai. $R = U/I = ${fmtTex(R, 1)}\\,\\Omega$.` },
            { key: 'c', text: `Trong $10\\,\\text{s}$, điện năng tiêu thụ là $${cTrue ? P * 10 : P}\\,\\text{J}$.`, answer: cTrue, level: 'hieu', explanation: cTrue ? `Đúng. $A = P \\cdot t = ${P} \\cdot 10 = ${P * 10}\\,\\text{J}$.` : `Sai. $A = P \\cdot t = ${P * 10}\\,\\text{J}$ (quên nhân thời gian $10\\,\\text{s}$).` },
            { key: 'd', text: `Nếu giảm $U$ xuống một nửa (giữ nguyên $R$) thì công suất giảm $${dTrue ? 4 : 2}$ lần.`, answer: dTrue, level: 'van_dung', explanation: dTrue ? 'Đúng. $P = U^2/R$ nên $U$ giảm $2$ lần thì $P$ giảm $4$ lần.' : 'Sai. $P = U^2/R$ tỉ lệ bình phương $U$, nên giảm $4$ lần.' },
          ],
          correctAnswer: answers,
          hints: ['$P = UI = U^2/R$.', '$A = Pt$ (J).', 'Quan sát $U^2$ trong $P = U^2/R$.'],
          solution: {
            formulaAndUnits: '$P = UI$; $R = U/I$; $A = Pt$.',
            calculation: `$P = ${P}\\,\\text{W}$; $A = ${P * 10}\\,\\text{J}$.`,
            finalAnswerAndTrap: `Đáp án: **a) ${aTrue ? 'Đúng' : 'Sai'} · b) ${bTrue ? 'Đúng' : 'Sai'} · c) ${cTrue ? 'Đúng' : 'Sai'} · d) ${dTrue ? 'Đúng' : 'Sai'}**.`,
          },
        },
        verifyExpected: () => answers,
      };
    },
  ),
];

// =========================================================================
// 12 SHORT_ANSWER TEMPLATES (Clean VN answers <= 4 chars for THPT compat!)
// =========================================================================

const SA_TEMPLATES: ParametricQuestionTemplate[] = [
  makeTemplate(
    { id: 'tpl-c1-T-sa', chapter: 'ch1', topicId: 'c1-mo-ta', topic: 'Mô tả dao động điều hoà', lessonId: 'c1-b02', type: 'short_answer', difficulty: 'hieu' },
    (rng) => {
      const mins = pick(rng, [1, 2, 3]);
      const T = pick(rng, [0.5, 1, 1.5, 2, 2.5, 3, 4]);
      const N = Math.round((mins * 60) / T);
      return {
        question: {
          skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
          prompt: `Một vật dao động điều hoà thực hiện được $${N}$ dao động toàn phần trong thời gian **${mins} phút**. Tính chu kì $T$ của dao động (đơn vị $\\text{s}$).`,
          correctAnswer: T,
          unit: 's',
          rounding: { decimals: 1, tolerance: 0.01 },
          hints: ['Phải đổi phút sang giây.', '$T = \\frac{\\Delta t}{N}$.', `Tính $\\frac{${mins * 60}}{${N}}$.`],
          solution: {
            formulaAndUnits: '$T = \\frac{\\Delta t}{N}$ (s).',
            summaryAndConversion: `**Đổi đơn vị:** $\\Delta t = ${mins}\\,\\text{phút} = ${mins * 60}\\,\\text{s}$.`,
            calculation: `$T = \\frac{${mins * 60}}{${N}} = ${fmtTex(T, 1)}\\,\\text{s}$.`,
            finalAnswerAndTrap: `Chốt: **${fmt(T, 1)}** ($\\text{s}$). Bẫy: quên đổi phút sang giây.`,
          },
        },
        verifyExpected: () => roundToDecimals((mins * 60) / N, 1),
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c1-indep-sa', chapter: 'ch1', topicId: 'c1-van-toc-gia-toc', topic: 'Vận tốc, gia tốc trong DĐĐH', lessonId: 'c1-b04', type: 'short_answer', difficulty: 'van_dung' },
    (rng) => {
      const [a, b, c] = pick(rng, [[3, 4, 5], [6, 8, 10], [5, 12, 13]] as const);
      const w = pick(rng, [2, 3, 4, 5, 6]);
      const v = w * b;
      return {
        question: {
          skills: ['chon-cong-thuc', 'bien-doi', 'bam-may'],
          prompt: `Vật dao động điều hoà với $A = ${c}\\,\\text{cm}$, $\\omega = ${w}\\,\\text{rad/s}$. Tại li độ $x = ${a}\\,\\text{cm}$, tốc độ $|v|$ của vật bằng bao nhiêu (đơn vị $\\text{cm/s}$)?`,
          correctAnswer: v,
          unit: 'cm/s',
          rounding: { decimals: 0, tolerance: 0.01 },
          hints: ['Dùng hệ thức độc lập thời gian.', '$v^2 = \\omega^2(A^2 - x^2)$.', `Tính $${w}\\sqrt{${c}^2 - ${a}^2}$.`],
          solution: {
            formulaAndUnits: '$|v| = \\omega\\sqrt{A^2 - x^2}$ (cm/s).',
            calculation: `$|v| = ${w}\\sqrt{${c * c} - ${a * a}} = ${w} \\cdot ${b} = ${v}\\,\\text{cm/s}$.`,
            finalAnswerAndTrap: `Chốt: **${v}** ($\\text{cm/s}$). Bẫy: quên khai căn hoặc quên nhân $\\omega$.`,
          },
        },
        verifyExpected: () => w * Math.sqrt(c * c - a * a),
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c1-nl-sa', chapter: 'ch1', topicId: 'c1-nang-luong', topic: 'Động năng, thế năng & Năng lượng', lessonId: 'c1-b05', type: 'short_answer', difficulty: 'van_dung' },
    (rng) => {
      const k = pick(rng, [40, 60, 80, 100, 120, 160, 200]);
      const A = pick(rng, [2, 4, 5, 6, 8]);
      const WmJ = roundToDecimals((0.5 * k * A * A) / 10, 0);
      return {
        question: {
          skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
          prompt: `Con lắc lò xo có $k = ${k}\\,\\text{N/m}$, dao động với biên độ $A = ${A}\\,\\text{cm}$. Tính cơ năng của con lắc (đơn vị $\\text{mJ}$, $1\\,\\text{J} = 1000\\,\\text{mJ}$).`,
          correctAnswer: WmJ,
          unit: 'mJ',
          rounding: { decimals: 0, tolerance: 0.01 },
          hints: ['Đổi $A$ sang mét trước khi tính J.', '$W = \\frac{1}{2}kA^2$ rồi nhân $1000$ để đổi sang $\\text{mJ}$.', `Tính $0{,}5 \\cdot ${k} \\cdot (${fmtTex(A / 100, 2)})^2 \\cdot 1000$.`],
          solution: {
            formulaAndUnits: '$W = \\frac{1}{2}kA^2$ (J), $1\\,\\text{J} = 1000\\,\\text{mJ}$.',
            summaryAndConversion: `**Đổi đơn vị:** $A = ${A}\\,\\text{cm} = ${fmtTex(A / 100, 2)}\\,\\text{m}$.`,
            calculation: `$W = \\frac{1}{2} \\cdot ${k} \\cdot (${fmtTex(A / 100, 2)})^2 = ${fmtTex(WmJ / 1000, 3)}\\,\\text{J} = ${WmJ}\\,\\text{mJ}$.`,
            finalAnswerAndTrap: `Chốt: **${WmJ}** ($\\text{mJ}$). Bẫy: quên đổi $\\text{J} \\to \\text{mJ}$.`,
          },
        },
        verifyExpected: () => 0.5 * k * (A / 100) * (A / 100) * 1000,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c2-wave-sa', chapter: 'ch2', topicId: 'c2-mo-ta-song', topic: 'Mô tả sóng', lessonId: 'c2-b08', type: 'short_answer', difficulty: 'hieu' },
    (rng) => {
      const lamCm = pick(rng, [20, 40, 50, 60, 80, 100]);
      const f = pick(rng, [2, 4, 5, 6, 8, 10]);
      const v = roundToDecimals((lamCm / 100) * f, 1);
      return {
        question: {
          skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
          prompt: `Một sóng cơ có bước sóng $\\lambda = ${lamCm}\\,\\text{cm}$ và tần số $f = ${f}\\,\\text{Hz}$. Tính tốc độ truyền sóng $v$ (đơn vị $\\text{m/s}$, làm tròn 1 chữ số thập phân).`,
          correctAnswer: v,
          unit: 'm/s',
          rounding: { decimals: 1, tolerance: 0.01 },
          hints: ['Đổi $\\lambda$ từ $\\text{cm}$ sang $\\text{m}$.', '$v = \\lambda \\cdot f$.', `Tính $${fmtTex(lamCm / 100, 2)} \\cdot ${f}$.`],
          solution: {
            formulaAndUnits: '$v = \\lambda f$ (m/s).',
            summaryAndConversion: `**Đổi đơn vị:** $\\lambda = ${lamCm}\\,\\text{cm} = ${fmtTex(lamCm / 100, 2)}\\,\\text{m}$.`,
            calculation: `$v = ${fmtTex(lamCm / 100, 2)} \\cdot ${f} = ${fmtTex(v, 1)}\\,\\text{m/s}$.`,
            finalAnswerAndTrap: `Chốt: **${fmt(v, 1)}** ($\\text{m/s}$). Bẫy: quên đổi $\\text{cm/s} \\to \\text{m/s}$.`,
          },
        },
        verifyExpected: () => (lamCm / 100) * f,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c2-em-sa', chapter: 'ch2', topicId: 'c2-song-dien-tu', topic: 'Sóng điện từ', lessonId: 'c2-b11', type: 'short_answer', difficulty: 'hieu' },
    (rng) => {
      const fMHz = pick(rng, [15, 20, 25, 30, 50, 60, 75, 100, 120, 150, 200]);
      const lam = roundToDecimals(300 / fMHz, 1);
      return {
        question: {
          skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
          prompt: `Sóng vô tuyến tần số $f = ${fMHz}\\,\\text{MHz}$ truyền trong chân không ($c = 3\\cdot 10^8\\,\\text{m/s}$). Tính bước sóng $\\lambda$ (đơn vị $\\text{m}$, làm tròn 1 chữ số thập phân).`,
          correctAnswer: lam,
          unit: 'm',
          rounding: { decimals: 1, tolerance: 0.01 },
          hints: ['Đổi $\\text{MHz}$ sang $\\text{Hz}$ ($\\times 10^6$).', '$\\lambda = \\frac{c}{f}$.', `Rút gọn $\\frac{300}{${fMHz}}$.`],
          solution: {
            formulaAndUnits: '$\\lambda = \\frac{c}{f}$ (m).',
            summaryAndConversion: `**Đổi đơn vị:** $f = ${fMHz}\\cdot 10^6\\,\\text{Hz}$.`,
            calculation: `$\\lambda = \\frac{3\\cdot 10^8}{${fMHz}\\cdot 10^6} = ${fmtTex(lam, 1)}\\,\\text{m}$.`,
            finalAnswerAndTrap: `Chốt: **${fmt(lam, 1)}** ($\\text{m}$).`,
          },
        },
        verifyExpected: () => 3e8 / (fMHz * 1e6),
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c2-gt-sa', chapter: 'ch2', topicId: 'c2-giao-thoa', topic: 'Giao thoa sóng', lessonId: 'c2-b12', type: 'short_answer', difficulty: 'van_dung' },
    (rng) => {
      const lam = pick(rng, [2, 3, 4, 5]);
      const kMax = pick(rng, [2, 3, 4, 5, 6]);
      const offset = pick(rng, [1, 1.5]);
      const L = kMax * lam + offset;
      const count = 2 * Math.floor((L - 1e-9) / lam) + 1;
      return {
        question: {
          skills: ['chon-cong-thuc', 'bien-doi'],
          prompt: `Hai nguồn sóng kết hợp cùng pha cách nhau $S_1 S_2 = ${fmtTex(L, 1)}\\,\\text{cm}$, bước sóng $\\lambda = ${lam}\\,\\text{cm}$. Có bao nhiêu điểm **cực đại giao thoa** trên đoạn $S_1 S_2$ (không kể 2 nguồn)?`,
          correctAnswer: count,
          unit: 'điểm',
          rounding: { decimals: 0, tolerance: 0.01 },
          hints: ['Điều kiện cực đại trên $S_1 S_2$.', '$-\\frac{S_1 S_2}{\\lambda} < k < \\frac{S_1 S_2}{\\lambda}$.', `Đếm số nguyên $k$ (đừng quên $k = 0$!).`],
          solution: {
            formulaAndUnits: '$-\\frac{L}{\\lambda} < k < \\frac{L}{\\lambda}$ ($k \\in \\mathbb{Z}$).',
            calculation: `$\\frac{${fmtTex(L, 1)}}{${lam}} = ${fmtTex(L / lam, 2)} \\Rightarrow k \\in \\{-${kMax}, \\dots, 0, \\dots, ${kMax}\\} \\Rightarrow ${count}$ cực đại.`,
            finalAnswerAndTrap: `Chốt: **${count}** điểm. Bẫy: hay quên vân trung tâm $k = 0$.`,
          },
        },
        verifyExpected: () => 2 * Math.floor((L - 1e-9) / lam) + 1,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c2-young-sa', chapter: 'ch2', topicId: 'c2-giao-thoa', topic: 'Giao thoa ánh sáng', lessonId: 'c2-b12b', type: 'short_answer', difficulty: 'van_dung' },
    (rng) => {
      const preset = pick(rng, [
        { lamNm: 600, aMm: 1, Dm: 1, i: 0.6 },
        { lamNm: 400, aMm: 1, Dm: 2, i: 0.8 },
        { lamNm: 500, aMm: 1, Dm: 2, i: 1.0 },
        { lamNm: 600, aMm: 1, Dm: 2, i: 1.2 },
        { lamNm: 600, aMm: 1.5, Dm: 2, i: 0.8 },
        { lamNm: 750, aMm: 1.5, Dm: 2, i: 1.0 },
      ] as const);
      const k = pick(rng, [2, 3, 4]);
      const n = pick(rng, [1, 2, 3]);
      const sameSide = rng() < 0.5;
      const dist = roundToDecimals(sameSide ? Math.abs(k - (n - 0.5)) * preset.i : (k + (n - 0.5)) * preset.i, 1);
      return {
        question: {
          skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
          prompt: `Thí nghiệm khe Young có $\\lambda = ${preset.lamNm}\\,\\text{nm}$, $a = ${fmtTex(preset.aMm, 1)}\\,\\text{mm}$, $D = ${preset.Dm}\\,\\text{m}$. Tính khoảng cách giữa **vân sáng bậc ${k}** và **vân tối thứ ${n}** nằm **${sameSide ? 'cùng phía' : 'khác phía'}** so với vân trung tâm (đơn vị $\\text{mm}$, làm tròn 1 chữ số thập phân).`,
          correctAnswer: dist,
          unit: 'mm',
          rounding: { decimals: 1, tolerance: 0.01 },
          hints: ['Tính khoảng vân $i = \\frac{\\lambda D}{a}$ (đổi $\\text{nm} \\to \\mu\\text{m}$).', `Vân tối thứ ${n}: $x_t = (${n} - 0{,}5)i$.`, sameSide ? 'Cùng phía: lấy $|x_s - x_t|$.' : 'Khác phía: lấy $x_s + x_t$.'],
          solution: {
            formulaAndUnits: '$i = \\frac{\\lambda D}{a}$; $x_s = ki$; $x_t = (n - 0{,}5)i$.',
            summaryAndConversion: `**Đổi đơn vị:** $\\lambda = ${fmtTex(preset.lamNm / 1000, 2)}\\,\\mu\\text{m}$.`,
            calculation: `$i = ${fmtTex(preset.i, 1)}\\,\\text{mm}$; $x_s = ${k}i$; $x_t = ${fmtTex(n - 0.5, 1)}i \\Rightarrow d = ${fmtTex(dist, 1)}\\,\\text{mm}$.`,
            finalAnswerAndTrap: `Chốt: **${fmt(dist, 1)}** ($\\text{mm}$). Bẫy: nhầm vân tối thứ $n$ là $(n + 0{,}5)i$ hoặc nhầm cùng/khác phía.`,
          },
        },
        verifyExpected: () => {
          const i = ((preset.lamNm / 1000) * preset.Dm) / preset.aMm;
          return roundToDecimals(sameSide ? Math.abs(k * i - (n - 0.5) * i) : k * i + (n - 0.5) * i, 1);
        },
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c2-sw-sa', chapter: 'ch2', topicId: 'c2-song-dung', topic: 'Sóng dừng', lessonId: 'c2-b13', type: 'short_answer', difficulty: 'van_dung' },
    (rng) => {
      const n = pick(rng, [2, 3, 4, 5]);
      const Lm = pick(rng, [0.5, 1, 1.5, 2]);
      const step = pick(rng, [5, 10, 12, 15, 20]);
      const f = n * step;
      const v = roundToDecimals((2 * Lm * f) / n, 0);
      return {
        question: {
          skills: ['chon-cong-thuc', 'bien-doi', 'bam-may'],
          prompt: `Dây dài $L = ${fmtTex(Lm, 1)}\\,\\text{m}$ hai đầu cố định có sóng dừng với **${n} bụng sóng** khi rung ở tần số $f = ${f}\\,\\text{Hz}$. Tính tốc độ truyền sóng trên dây (đơn vị $\\text{m/s}$).`,
          correctAnswer: v,
          unit: 'm/s',
          rounding: { decimals: 0, tolerance: 0.01 },
          hints: ['Hai đầu cố định: $L = n\\frac{\\lambda}{2}$.', 'Suy ra $\\lambda = \\frac{2L}{n}$.', 'Rồi tính $v = \\lambda \\cdot f$.'],
          solution: {
            formulaAndUnits: '$L = n\\frac{\\lambda}{2} \\Rightarrow v = \\frac{2Lf}{n}$ (m/s).',
            calculation: `$v = \\frac{2 \\cdot ${fmtTex(Lm, 1)} \\cdot ${f}}{${n}} = ${v}\\,\\text{m/s}$.`,
            finalAnswerAndTrap: `Chốt: **${v}** ($\\text{m/s}$). Bẫy: quên hệ số $2$ trong $\\lambda = 2L/n$.`,
          },
        },
        verifyExpected: () => (2 * Lm * f) / n,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c3-coulomb-sa', chapter: 'ch3', topicId: 'c3-coulomb', topic: 'Lực Coulomb', lessonId: 'c3-b16', type: 'short_answer', difficulty: 'hieu' },
    (rng) => {
      const q1 = pick(rng, [2, 3, 4, 5, 6, 8, 9]);
      const q2 = pick(rng, [2, 3, 4, 5, 6, 8]);
      const F = roundToDecimals((q1 * q2) / 10, 1); // r = 30 cm
      return {
        question: {
          skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
          prompt: `Hai điện tích $q_1 = ${q1}\\,\\mu\\text{C}$ và $q_2 = ${q2}\\,\\mu\\text{C}$ cách nhau $r = 30\\,\\text{cm}$ trong chân không ($k = 9\\cdot 10^9\\,\\text{N}\\cdot\\text{m}^2/\\text{C}^2$). Tính độ lớn lực Coulomb (đơn vị $\\text{N}$, làm tròn 1 chữ số thập phân).`,
          correctAnswer: F,
          unit: 'N',
          rounding: { decimals: 1, tolerance: 0.01 },
          hints: ['Đổi $\\mu\\text{C} \\to \\text{C}$ và $\\text{cm} \\to \\text{m}$.', '$F = k\\frac{|q_1 q_2|}{r^2}$.', `Tính $9\\cdot 10^9 \\cdot \\frac{${q1 * q2}\\cdot 10^{-12}}{0{,}3^2}$.`],
          solution: {
            formulaAndUnits: '$F = k\\frac{|q_1 q_2|}{r^2}$ (N).',
            summaryAndConversion: `**Đổi đơn vị:** $r = 0{,}3\\,\\text{m}$, $q_1 q_2 = ${q1 * q2}\\cdot 10^{-12}\\,\\text{C}^2$.`,
            calculation: `$F = 9\\cdot 10^9 \\cdot \\frac{${q1 * q2}\\cdot 10^{-12}}{0{,}09} = ${fmtTex(F, 1)}\\,\\text{N}$.`,
            finalAnswerAndTrap: `Chốt: **${fmt(F, 1)}** ($\\text{N}$).`,
          },
        },
        verifyExpected: () => (9e9 * q1 * 1e-6 * q2 * 1e-6) / (0.3 * 0.3),
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c3-work-sa', chapter: 'ch3', topicId: 'c3-the-nang-dien', topic: 'Thế năng điện & Hiệu điện thế', lessonId: 'c3-b19', type: 'short_answer', difficulty: 'van_dung' },
    (rng) => {
      const E = pick(rng, [1000, 1500, 2000, 2500, 3000, 4000, 5000]);
      const dCm = pick(rng, [2, 3, 4, 5, 6, 8, 10]);
      const U = Math.round(E * (dCm / 100));
      return {
        question: {
          skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
          prompt: `Trong điện trường đều $E = ${E}\\,\\text{V/m}$, hai điểm $M, N$ dọc theo đường sức cách nhau $d = ${dCm}\\,\\text{cm}$. Tính hiệu điện thế $U_{MN}$ (đơn vị $\\text{V}$).`,
          correctAnswer: U,
          unit: 'V',
          rounding: { decimals: 0, tolerance: 0.01 },
          hints: ['Phải đổi $d$ sang mét.', '$U = E \\cdot d$.', `Tính $${E} \\cdot ${fmtTex(dCm / 100, 2)}$.`],
          solution: {
            formulaAndUnits: '$U = Ed$ (V).',
            summaryAndConversion: `**Đổi đơn vị:** $d = ${dCm}\\,\\text{cm} = ${fmtTex(dCm / 100, 2)}\\,\\text{m}$.`,
            calculation: `$U = ${E} \\cdot ${fmtTex(dCm / 100, 2)} = ${U}\\,\\text{V}$.`,
            finalAnswerAndTrap: `Chốt: **${U}** ($\\text{V}$). Bẫy: quên đổi $\\text{cm} \\to \\text{m}$.`,
          },
        },
        verifyExpected: () => E * (dCm / 100),
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c4-ohm-sa', chapter: 'ch4', topicId: 'c4-nguon-dien', topic: 'Nguồn điện', lessonId: 'c4-b24', type: 'short_answer', difficulty: 'van_dung' },
    (rng) => {
      const r = pick(rng, [1, 2, 3]);
      const R = pick(rng, [2, 3, 4, 5, 6, 7, 8, 9]);
      const I = pick(rng, [1, 2, 3, 4, 5]);
      const emf = I * (R + r);
      const U = I * R;
      return {
        question: {
          skills: ['chon-cong-thuc', 'bam-may'],
          prompt: `Nguồn điện có $\\xi = ${emf}\\,\\text{V}$, $r = ${r}\\,\\Omega$ mắc với điện trở ngoài $R = ${R}\\,\\Omega$. Tính hiệu điện thế $U$ ở hai cực của nguồn (đơn vị $\\text{V}$).`,
          correctAnswer: U,
          unit: 'V',
          rounding: { decimals: 0, tolerance: 0.01 },
          hints: ['Tính dòng điện $I = \\frac{\\xi}{R + r}$ trước.', 'Sau đó dùng $U = \\xi - Ir$ hoặc $U = IR$.', `Thay $I = ${I}\\,\\text{A}$.`],
          solution: {
            formulaAndUnits: '$I = \\frac{\\xi}{R + r}$; $U = \\xi - Ir = IR$ (V).',
            calculation: `$I = \\frac{${emf}}{${R} + ${r}} = ${I}\\,\\text{A} \\Rightarrow U = ${I} \\cdot ${R} = ${U}\\,\\text{V}$.`,
            finalAnswerAndTrap: `Chốt: **${U}** ($\\text{V}$). Bẫy: nhầm $U = \\xi$ (bỏ qua độ giảm thế $Ir$).`,
          },
        },
        verifyExpected: () => (emf / (R + r)) * R,
      };
    },
  ),

  makeTemplate(
    { id: 'tpl-c4-eff-sa', chapter: 'ch4', topicId: 'c4-cong-suat', topic: 'Hiệu suất & Công suất điện', lessonId: 'c4-b25', type: 'short_answer', difficulty: 'van_dung' },
    (rng) => {
      const pair = pick(rng, [
        [1, 1, 50],
        [3, 1, 75],
        [4, 1, 80],
        [9, 1, 90],
        [2, 3, 40],
        [3, 2, 60],
        [7, 3, 70],
        [4, 6, 40],
      ] as const);
      const scale = pick(rng, [1, 2, 3]);
      const R = pair[0] * scale;
      const r = pair[1] * scale;
      const H = pair[2];
      return {
        question: {
          skills: ['chon-cong-thuc', 'bam-may'],
          prompt: `Một nguồn điện có điện trở trong $r = ${r}\\,\\Omega$ cấp điện cho mạch ngoài $R = ${R}\\,\\Omega$. Tính hiệu suất $H$ của nguồn điện (đơn vị $\\%$).`,
          correctAnswer: H,
          unit: '%',
          rounding: { decimals: 0, tolerance: 0.01 },
          hints: ['Công thức hiệu suất nguồn.', '$H = \\frac{R}{R + r} \\cdot 100\\%$.', `Tính $\\frac{${R}}{${R} + ${r}} \\cdot 100\\%$.`],
          solution: {
            formulaAndUnits: '$H = \\frac{R}{R + r} \\cdot 100\\%$ (%).',
            calculation: `$H = \\frac{${R}}{${R} + ${r}} \\cdot 100\\% = ${H}\\%$.`,
            finalAnswerAndTrap: `Chốt: **${H}** ($\\%$). Bẫy: lấy nhầm $R/r$ thay vì $R/(R + r)$.`,
          },
        },
        verifyExpected: () => (R / (R + r)) * 100,
      };
    },
  ),
];

export const PARAMETRIC_TEMPLATES: ParametricQuestionTemplate[] = [
  ...MC_TEMPLATES,
  ...TF_TEMPLATES,
  ...SA_TEMPLATES,
];

const TEMPLATE_MAP = new Map<string, ParametricQuestionTemplate>(
  PARAMETRIC_TEMPLATES.map((t) => [t.id, t]),
);

const GEN_ID_RE = /^gen-(tpl-[A-Za-z0-9-]+)-s(\d+)$/;

export function generateFromTemplate(templateId: string, seed: number): Question {
  const tpl = TEMPLATE_MAP.get(templateId);
  if (!tpl) {
    throw new Error(`Không tìm thấy parametric template: ${templateId}`);
  }
  return tpl.generate(seed);
}

export function resolveParametricQuestionById(id: string): Question | null {
  const m = GEN_ID_RE.exec(id);
  if (!m) return null;
  const [, tplId, seedStr] = m;
  const tpl = TEMPLATE_MAP.get(tplId);
  if (!tpl) return null;
  return tpl.generate(Number(seedStr));
}

export function verifyParametricQuestion(q: Question): boolean {
  const m = GEN_ID_RE.exec(q.id);
  if (!m) return false;
  const [, tplId, seedStr] = m;
  const tpl = TEMPLATE_MAP.get(tplId);
  if (!tpl) return false;
  return tpl.verify(q, Number(seedStr));
}

export function generateStaticParametricQuestions(seedsPerTemplate = 4): Question[] {
  const out: Question[] = [];
  for (const tpl of PARAMETRIC_TEMPLATES) {
    for (let s = 1; s <= seedsPerTemplate; s++) {
      out.push(tpl.generate(s));
    }
  }
  return out;
}

export function generateParametricPoolForChapters(
  chapters: ChapterId[],
  seedBase: number,
  perTemplate = 2,
): Question[] {
  const chSet = new Set(chapters);
  const out: Question[] = [];
  let offset = 0;
  for (const tpl of PARAMETRIC_TEMPLATES) {
    if (!chSet.has(tpl.chapter)) continue;
    for (let i = 0; i < perTemplate; i++) {
      offset++;
      const seed = ((Math.abs(Math.floor(seedBase)) + offset * 97) % 899_999) + 1000;
      out.push(tpl.generate(seed));
    }
  }
  return out;
}

export function generateSimilarQuestion(
  ref: Question,
  excludeIds: Set<string> = new Set(),
  salt = Date.now(),
): Question {
  const matchTpl = GEN_ID_RE.exec(ref.id)?.[1];
  const candidates = matchTpl && TEMPLATE_MAP.has(matchTpl)
    ? [TEMPLATE_MAP.get(matchTpl)!]
    : PARAMETRIC_TEMPLATES.filter((t) => t.topicId === ref.topicId && t.type === ref.type);

  const fallbackSameChapter = candidates.length
    ? candidates
    : PARAMETRIC_TEMPLATES.filter((t) => t.chapter === ref.chapter && t.type === ref.type);

  const pool = fallbackSameChapter.length
    ? fallbackSameChapter
    : PARAMETRIC_TEMPLATES.filter((t) => t.type === ref.type);

  const chosenList = pool.length ? pool : PARAMETRIC_TEMPLATES;
  const tpl = chosenList[Math.abs(Math.floor(salt)) % chosenList.length];

  for (let attempt = 0; attempt < 25; attempt++) {
    const seed = ((Math.abs(Math.floor(salt)) + attempt * 131 + 17) % 899_999) + 100;
    const q = tpl.generate(seed);
    if (q.id !== ref.id && !excludeIds.has(q.id)) return q;
  }
  return tpl.generate(((Math.abs(Math.floor(salt)) + 9973) % 899_999) + 100);
}

export function generatePracticeCluster(
  filters: {
    chapter?: 'all' | ChapterId;
    type?: 'all' | QuestionType;
    difficulty?: 'all' | Difficulty;
  },
  count = 5,
  excludeIds: Set<string> = new Set(),
  salt = Date.now(),
): Question[] {
  let pool = PARAMETRIC_TEMPLATES.filter((t) => {
    if (filters.chapter && filters.chapter !== 'all' && t.chapter !== filters.chapter) return false;
    if (filters.type && filters.type !== 'all' && t.type !== filters.type) return false;
    if (filters.difficulty && filters.difficulty !== 'all' && t.difficulty !== filters.difficulty) return false;
    return true;
  });

  if (!pool.length) {
    pool = PARAMETRIC_TEMPLATES.filter((t) => {
      if (filters.chapter && filters.chapter !== 'all' && t.chapter !== filters.chapter) return false;
      if (filters.type && filters.type !== 'all' && t.type !== filters.type) return false;
      return true;
    });
  }
  if (!pool.length) pool = [...PARAMETRIC_TEMPLATES];

  const rng = mulberry32(Math.abs(Math.floor(salt)) || 1);
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const out: Question[] = [];
  const localUsed = new Set(excludeIds);
  for (let i = 0; i < count; i++) {
    const tpl = shuffled[i % shuffled.length];
    let picked: Question | null = null;
    for (let attempt = 0; attempt < 20; attempt++) {
      const seed = ((Math.abs(Math.floor(salt)) + i * 313 + attempt * 79 + 11) % 899_999) + 100;
      const q = tpl.generate(seed);
      if (!localUsed.has(q.id)) {
        picked = q;
        break;
      }
    }
    if (!picked) {
      picked = tpl.generate(((Math.abs(Math.floor(salt)) + i * 997 + 503) % 899_999) + 100);
    }
    localUsed.add(picked.id);
    out.push(picked);
  }
  return out;
}
