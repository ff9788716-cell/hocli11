import { QuestionSchema, type ChapterId, type Difficulty, type Question, type QuestionFigure, type SkillTag } from './schemas';
import { formatNumberVN, roundToDecimals } from '../lib/number-parse';

function fmt(n: number, d = 2): string {
  return formatNumberVN(n, d);
}

function makeMc(opts: {
  id: string;
  lessonId: string;
  chapter: ChapterId;
  topicId: string;
  topic: string;
  difficulty: Difficulty;
  skills: SkillTag[];
  prompt: string;
  figure?: QuestionFigure;
  correctText: string;
  correctExp: string;
  distractors: [{ text: string; exp: string }, { text: string; exp: string }, { text: string; exp: string }];
  correctIndex?: 0 | 1 | 2 | 3;
  hints: [string, string, string];
  solution: Question['solution'];
  examPoolOnly?: boolean;
}): Question {
  const keys = ['A', 'B', 'C', 'D'] as const;
  const idx = opts.correctIndex ?? 0;
  const slots: { text: string; exp: string }[] = [...opts.distractors];
  slots.splice(idx, 0, { text: opts.correctText, exp: opts.correctExp });

  // Guard against duplicate distractor text
  const uniqueTexts = new Set(slots.map((s) => s.text.trim()));
  if (uniqueTexts.size !== 4) {
    throw new Error(`Duplicate option text in question ${opts.id}: ${JSON.stringify(slots.map((s) => s.text))}`);
  }

  return QuestionSchema.parse({
    id: opts.id,
    lessonId: opts.lessonId,
    chapter: opts.chapter,
    topicId: opts.topicId,
    topic: opts.topic,
    difficulty: opts.difficulty,
    type: 'multiple_choice',
    skills: opts.skills,
    prompt: opts.prompt,
    figure: opts.figure,
    options: slots.map((s, i) => ({ key: keys[i], text: s.text, explanation: s.exp })),
    correctAnswer: keys[idx],
    hints: opts.hints,
    solution: opts.solution,
    reviewed: false,
    version: 1,
    source: 'parametric',
    examPoolOnly: opts.examPoolOnly ?? false,
  });
}

function makeSa(opts: {
  id: string;
  lessonId: string;
  chapter: ChapterId;
  topicId: string;
  topic: string;
  difficulty: Difficulty;
  skills: SkillTag[];
  prompt: string;
  figure?: QuestionFigure;
  answer: number;
  unit: string;
  decimals: number;
  tolerance?: number;
  hints: [string, string, string];
  solution: Question['solution'];
  examPoolOnly?: boolean;
}): Question {
  const cleanAns = roundToDecimals(opts.answer, Math.max(opts.decimals, 4));
  return QuestionSchema.parse({
    id: opts.id,
    lessonId: opts.lessonId,
    chapter: opts.chapter,
    topicId: opts.topicId,
    topic: opts.topic,
    difficulty: opts.difficulty,
    type: 'short_answer',
    skills: opts.skills,
    prompt: opts.prompt,
    figure: opts.figure,
    correctAnswer: cleanAns,
    unit: opts.unit,
    rounding: {
      decimals: opts.decimals,
      tolerance: opts.tolerance ?? (opts.decimals === 0 ? 0.05 : opts.decimals === 1 ? 0.02 : 0.005),
    },
    hints: opts.hints,
    solution: opts.solution,
    reviewed: false,
    version: 1,
    source: 'parametric',
    examPoolOnly: opts.examPoolOnly ?? false,
  });
}

// =====================================================================
// PRACTICE QUESTIONS (examPoolOnly: false) — 112 generated items
// Combined with 24 SEED_QUESTIONS => 136 practice questions total!
// =====================================================================
function buildPracticeQuestions(): Question[] {
  const out: Question[] = [];

  // ----- CHẶNG 0 (+11 => total 14) -----
  const c0LengthCm = [15, 25, 80];
  c0LengthCm.forEach((cm, i) => {
    const m = roundToDecimals(cm / 100, 3);
    out.push(
      makeSa({
        id: `pf-c0-len-${i + 1}`,
        lessonId: 'c0-b01',
        chapter: 'ch0',
        topicId: 'c0-don-vi',
        topic: 'Đổi đơn vị & lũy thừa 10',
        difficulty: 'biet',
        skills: ['doi-don-vi'],
        prompt: `Đổi chiều dài $L = ${cm}\\,\\text{cm}$ sang đơn vị mét ($\\text{m}$).`,
        answer: m,
        unit: 'm',
        decimals: 2,
        hints: ['Nhớ $1\\,\\text{m} = 100\\,\\text{cm}$.', 'Chia số đo cho $100$.', `Tính $${cm} \\div 100$.`],
        solution: {
          formulaAndUnits: '$1\\,\\text{m} = 100\\,\\text{cm} \\Rightarrow L(\\text{m}) = L(\\text{cm}) / 100$.',
          calculation: `$${cm} \\div 100 = ${fmt(m, 2)}\\,\\text{m}$.`,
          finalAnswerAndTrap: `Chốt: **${fmt(m, 2)}** ($\\text{m}$). Bẫy: chia nhầm cho $10$ hoặc $1000$.`,
        },
      }),
    );
  });

  const c0MassG = [200, 400];
  c0MassG.forEach((g, i) => {
    const kg = roundToDecimals(g / 1000, 3);
    out.push(
      makeMc({
        id: `pf-c0-mass-${i + 1}`,
        lessonId: 'c0-b01',
        chapter: 'ch0',
        topicId: 'c0-don-vi',
        topic: 'Đổi đơn vị & lũy thừa 10',
        difficulty: 'biet',
        skills: ['doi-don-vi'],
        prompt: `Khối lượng $m = ${g}\\,\\text{g}$ khi đổi sang đơn vị chuẩn SI ($\\text{kg}$) bằng:`,
        correctIndex: (i % 4) as 0 | 1 | 2 | 3,
        correctText: `$${fmt(kg, 2)}\\,\\text{kg}$`,
        correctExp: `Đúng. $${g} \\div 1000 = ${fmt(kg, 2)}\\,\\text{kg}$.`,
        distractors: [
          { text: `$${fmt(g / 100, 1)}\\,\\text{kg}$`, exp: 'Sai. Bạn mới chia cho $100$.' },
          { text: `$${fmt(g / 10, 0)}\\,\\text{kg}$`, exp: 'Sai. Bạn mới chia cho $10$.' },
          { text: `$${fmt(g / 10000, 3)}\\,\\text{kg}$`, exp: 'Sai. Chia dư một chữ số $0$.' },
        ],
        hints: ['Chuẩn SI của khối lượng là $\\text{kg}$.', '$1\\,\\text{kg} = 1000\\,\\text{g}$.', `Bấm $${g} \\div 1000$.`],
        solution: {
          formulaAndUnits: '$1\\,\\text{kg} = 1000\\,\\text{g}$.',
          calculation: `$${g} \\div 1000 = ${fmt(kg, 2)}\\,\\text{kg}$.`,
          finalAnswerAndTrap: `Chốt: **$${fmt(kg, 2)}\\,\\text{kg}$**. Bẫy: chia nhầm $100$ như $\\text{cm} \\to \\text{m}$.`,
        },
      }),
    );
  });

  const c0Nm = [450, 650];
  c0Nm.forEach((nm, i) => {
    const um = roundToDecimals(nm / 1000, 3);
    out.push(
      makeSa({
        id: `pf-c0-nm-${i + 1}`,
        lessonId: 'c0-b01',
        chapter: 'ch0',
        topicId: 'c0-don-vi',
        topic: 'Đổi đơn vị & lũy thừa 10',
        difficulty: 'biet',
        skills: ['doi-don-vi'],
        prompt: `Đổi bước sóng ánh sáng $\\lambda = ${nm}\\,\\text{nm}$ sang micrômét ($\\mu\\text{m}$).`,
        answer: um,
        unit: 'μm',
        decimals: 2,
        hints: ['$1\\,\\mu\\text{m} = 1000\\,\\text{nm}$.', 'Đổi $\\text{nm} \\to \\mu\\text{m}$ ta chia cho $1000$.', `Tính $${nm} \\div 1000$.`],
        solution: {
          formulaAndUnits: '$1\\,\\mu\\text{m} = 10^{-6}\\,\\text{m} = 10^3\\,\\text{nm}$.',
          calculation: `$${nm} \\div 1000 = ${fmt(um, 2)}\\,\\mu\\text{m}$.`,
          finalAnswerAndTrap: `Chốt: **${fmt(um, 2)}** ($\\mu\\text{m}$).`,
        },
      }),
    );
  });

  // 0.2 Biến đổi công thức (2 câu)
  out.push(
    makeMc({
      id: 'pf-c0-alg-1',
      lessonId: 'c0-b02',
      chapter: 'ch0',
      topicId: 'c0-bien-doi',
      topic: 'Biến đổi công thức',
      difficulty: 'biet',
      skills: ['bien-doi'],
      prompt: 'Từ công thức bước sóng $\\lambda = \\frac{v}{f}$, khi muốn tính tần số $f$ ta rút ra được:',
      correctIndex: 1,
      correctText: '$f = \\frac{v}{\\lambda}$',
      correctExp: 'Đúng. Nhân chéo $f\\lambda = v \\Rightarrow f = v/\\lambda$.',
      distractors: [
        { text: '$f = v \\cdot \\lambda$', exp: 'Sai. Phải chia, không phải nhân.' },
        { text: '$f = \\frac{\\lambda}{v}$', exp: 'Sai. Đã đảo ngược tử và mẫu.' },
        { text: '$f = v - \\lambda$', exp: 'Sai phép toán.' },
      ],
      hints: ['Dùng quy tắc đổi chỗ mẫu số $f$ với $\\lambda$.', '$f\\lambda = v$.', 'Chia hai vế cho $\\lambda$.'],
      solution: {
        formulaAndUnits: '$\\lambda = \\frac{v}{f} \\Leftrightarrow f = \\frac{v}{\\lambda}$.',
        finalAnswerAndTrap: 'Chốt: **$f = v/\\lambda$**. Bẫy: hay viết nhầm $\\lambda/v$.',
      },
    }),
    makeMc({
      id: 'pf-c0-trig-1',
      lessonId: 'c0-b03',
      chapter: 'ch0',
      topicId: 'c0-luong-giac',
      topic: 'Lượng giác cơ bản',
      difficulty: 'biet',
      skills: ['bien-doi'],
      prompt: 'Góc $60^\\circ$ đổi sang đơn vị radian ($\\text{rad}$) bằng:',
      correctIndex: 2,
      correctText: '$\\frac{\\pi}{3}\\,\\text{rad}$',
      correctExp: 'Đúng. $60^\\circ = \\frac{60}{180}\\pi = \\frac{\\pi}{3}\\,\\text{rad}$.',
      distractors: [
        { text: '$\\frac{\\pi}{6}\\,\\text{rad}$', exp: 'Sai. $\\pi/6$ tương ứng $30^\\circ$.' },
        { text: '$\\frac{\\pi}{4}\\,\\text{rad}$', exp: 'Sai. $\\pi/4$ tương ứng $45^\\circ$.' },
        { text: '$\\frac{\\pi}{2}\\,\\text{rad}$', exp: 'Sai. $\\pi/2$ tương ứng $90^\\circ$.' },
      ],
      hints: ['Mốc chuẩn: $180^\\circ = \\pi\\,\\text{rad}$.', 'Lấy $60 \\div 180$ rồi nhân $\\pi$.', 'Rút gọn phân số $60/180 = 1/3$.'],
      solution: {
        formulaAndUnits: '$\\alpha(\\text{rad}) = \\frac{\\alpha^\\circ}{180^\\circ}\\pi$.',
        calculation: '$\\frac{60}{180}\\pi = \\frac{\\pi}{3}\\,\\text{rad}$.',
        finalAnswerAndTrap: 'Chốt: **$\\pi/3$**. Lưu ý bấm máy tính Vật lí 11 lượng giác phải để chế độ **RAD**.',
      },
    }),
    makeMc({
      id: 'pf-c0-trig-2',
      lessonId: 'c0-b03',
      chapter: 'ch0',
      topicId: 'c0-luong-giac',
      topic: 'Lượng giác cơ bản',
      difficulty: 'biet',
      skills: ['bien-doi'],
      prompt: 'Giá trị của $\\cos(\\pi)$ bằng bao nhiêu?',
      correctIndex: 3,
      correctText: '$-1$',
      correctExp: 'Đúng. Trên đường tròn lượng giác, góc $\\pi$ nằm ở biên âm nên $\\cos(\\pi) = -1$.',
      distractors: [
        { text: '$1$', exp: 'Sai. $\\cos(0) = 1$, không phải $\\cos(\\pi)$.' },
        { text: '$0$', exp: 'Sai. $\\cos(\\pi/2) = 0$.' },
        { text: '$0{,}5$', exp: 'Sai. $\\cos(\\pi/3) = 0{,}5$.' },
      ],
      hints: ['Vị trí góc $\\pi$ là nửa vòng tròn bên trái.', 'Trục $\\cos$ là trục hoành (ngang).', 'Hoành độ bên trái của đường tròn đơn vị là $-1$.'],
      solution: {
        formulaAndUnits: '$\\cos(0)=1$, $\\cos(\\pi/2)=0$, $\\cos(\\pi)=-1$.',
        finalAnswerAndTrap: 'Chốt: **$-1$**. Khi $\\varphi = \\pi$, tại $t = 0$ vật đang ở **biên âm** $-A$.',
      },
    }),
    makeSa({
      id: 'pf-c0-hz-1',
      lessonId: 'c0-b01',
      chapter: 'ch0',
      topicId: 'c0-don-vi',
      topic: 'Đổi đơn vị & lũy thừa 10',
      difficulty: 'biet',
      skills: ['doi-don-vi'],
      prompt: 'Một đài phát thanh phát ở tần số $f = 2{,}5\\,\\text{kHz}$. Đổi sang đơn vị Héc ($\\text{Hz}$).',
      answer: 2500,
      unit: 'Hz',
      decimals: 0,
      hints: ['Chữ k (kilo) nghĩa là nhân $1000$.', 'Lấy $2{,}5 \\times 1000$.', 'Dịch dấu phẩy sang phải 3 chữ số.'],
      solution: {
        formulaAndUnits: '$1\\,\\text{kHz} = 1000\\,\\text{Hz}$.',
        calculation: '$2{,}5 \\cdot 1000 = 2500\\,\\text{Hz}$.',
        finalAnswerAndTrap: 'Chốt: **2500** ($\\text{Hz}$).',
      },
    }),
  );

  // ----- CHƯƠNG 1: DAO ĐỘNG (+44 => total 52) -----
  // c1-dddh (+9)
  const dddhL = [8, 12, 14, 18];
  dddhL.forEach((L, i) => {
    const A = L / 2;
    out.push(
      makeMc({
        id: `pf-c1-dddh-mc-${i + 1}`,
        lessonId: 'c1-b01',
        chapter: 'ch1',
        topicId: 'c1-dddh',
        topic: 'Dao động điều hoà',
        difficulty: 'biet',
        skills: ['chon-cong-thuc'],
        prompt: `Một vật dao động điều hòa trên quỹ đạo thẳng có chiều dài $L = ${L}\\,\\text{cm}$. Biên độ dao động của vật là:`,
        correctIndex: ((i + 1) % 4) as 0 | 1 | 2 | 3,
        correctText: `$${fmt(A, 1)}\\,\\text{cm}$`,
        correctExp: `Đúng. $A = \\frac{L}{2} = \\frac{${L}}{2} = ${fmt(A, 1)}\\,\\text{cm}$.`,
        distractors: [
          { text: `$${fmt(L, 1)}\\,\\text{cm}$`, exp: 'Sai. Đây là cả chiều dài quỹ đạo $L = 2A$.' },
          { text: `$${fmt(L * 2, 1)}\\,\\text{cm}$`, exp: 'Sai. Đã nhân đôi thay vì chia đôi.' },
          { text: `$${fmt(L / 4, 1)}\\,\\text{cm}$`, exp: 'Sai. Đã chia tư thay vì chia đôi.' },
        ],
        hints: ['Quỹ đạo đi từ $-A$ đến $+A$ nên dài $2A$.', 'Muốn tìm $A$ thì chia đôi $L$.', `Tính $${L} \\div 2$.`],
        solution: {
          formulaAndUnits: '$L = 2A \\Rightarrow A = \\frac{L}{2}$.',
          calculation: `$A = \\frac{${L}}{2} = ${fmt(A, 1)}\\,\\text{cm}$.`,
          finalAnswerAndTrap: `Chốt: **$${fmt(A, 1)}\\,\\text{cm}$**.`,
        },
      }),
    );
  });

  const dddhEqA = [3, 4, 7, 8];
  dddhEqA.forEach((A, i) => {
    const S = 4 * A;
    out.push(
      makeSa({
        id: `pf-c1-dddh-sa-${i + 1}`,
        lessonId: 'c1-b01',
        chapter: 'ch1',
        topicId: 'c1-dddh',
        topic: 'Dao động điều hoà',
        difficulty: i < 2 ? 'hieu' : 'van_dung',
        skills: ['chon-cong-thuc', 'doc-de'],
        prompt:
          i < 2
            ? `Vật dao động với phương trình $x = ${A}\\cos(2\\pi t)\\,(\\text{cm})$. Tính quãng đường vật đi được trong **1 chu kì** (đơn vị $\\text{cm}$).`
            : `Vật dao động điều hòa với phương trình $x = ${A}\\cos(4\\pi t)\\,(\\text{cm})$. Tính quãng đường vật đi được trong **1,5 chu kì** (đơn vị $\\text{cm}$).`,
        answer: i < 2 ? S : 6 * A,
        unit: 'cm',
        decimals: 0,
        hints: [
          'Đọc biên độ $A$ ngay trước chữ $\\cos$.',
          i < 2 ? 'Trong 1 chu kì: $S = 4A$.' : 'Trong $1$ chu kì đi $4A$, nửa chu kì đi $2A \\Rightarrow S = 6A$.',
          i < 2 ? `Tính $4 \\times ${A}$.` : `Tính $6 \\times ${A}$.`,
        ],
        solution: {
          formulaAndUnits: i < 2 ? '$S_{1T} = 4A$.' : '$S_{1{,}5T} = 4A + 2A = 6A$.',
          calculation: i < 2 ? `$S = 4 \\cdot ${A} = ${S}\\,\\text{cm}$.` : `$S = 6 \\cdot ${A} = ${6 * A}\\,\\text{cm}$.`,
          finalAnswerAndTrap: `Chốt: **${i < 2 ? S : 6 * A}** ($\\text{cm}$). Bẫy: nhầm $S_{1T}$ với $L = 2A$.`,
        },
      }),
    );
  });

  // 1 true_false for c1-dddh
  out.push(
    QuestionSchema.parse({
      id: 'pf-c1-dddh-tf-1',
      lessonId: 'c1-b01',
      chapter: 'ch1',
      topicId: 'c1-dddh',
      topic: 'Dao động điều hoà',
      difficulty: 'hieu',
      type: 'true_false',
      skills: ['doc-do-thi', 'chon-cong-thuc'],
      prompt: 'Quan sát đồ thị li độ $x$ theo thời gian $t$ của một vật dao động điều hòa. Xét tính Đúng/Sai của từng nhận định:',
      figure: { kind: 'xt', A: 4, T: 0.4, phiRad: 0, unitX: 'cm', cycles: 2, caption: 'Đồ thị x–t (A = 4 cm, T = 0,4 s)' },
      statements: [
        { key: 'a', text: 'Biên độ dao động của vật là $4\\,\\text{cm}$.', answer: true, level: 'biet', explanation: 'Đúng. Giá trị cực đại của $x$ trên đồ thị là $+4\\,\\text{cm}$.' },
        { key: 'b', text: 'Chiều dài quỹ đạo của vật là $4\\,\\text{cm}$.', answer: false, level: 'hieu', explanation: 'Sai. Quỹ đạo $L = 2A = 8\\,\\text{cm}$.' },
        { key: 'c', text: 'Chu kì dao động của vật là $0{,}4\\,\\text{s}$.', answer: true, level: 'hieu', explanation: 'Đúng. Từ $t = 0$ đến đỉnh kế tiếp là $0{,}4\\,\\text{s}$.' },
        { key: 'd', text: 'Quãng đường vật đi trong $0{,}8\\,\\text{s}$ là $32\\,\\text{cm}$.', answer: true, level: 'van_dung', explanation: 'Đúng. $0{,}8\\,\\text{s} = 2T \\Rightarrow S = 2 \\cdot 4A = 8 \\cdot 4 = 32\\,\\text{cm}$.' },
      ],
      correctAnswer: [true, false, true, true],
      hints: ['Đọc cực đại $A$ trên trục tung.', 'Phân biệt $L = 2A$ và $S_{1T} = 4A$.', '$0{,}8\\,\\text{s} = 2T$.'],
      solution: {
        formulaAndUnits: '$L = 2A$; $S_{1T} = 4A$.',
        calculation: '$L = 8\\,\\text{cm}$; $S_{2T} = 8 \\cdot 4 = 32\\,\\text{cm}$.',
        finalAnswerAndTrap: 'Đáp án: **a) Đ · b) S · c) Đ · d) Đ**.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: false,
    }),
  );

  // c1-mo-ta (+9)
  const motaCases = [
    { dt: 30, N: 60, w: 4 },
    { dt: 60, N: 240, w: 8 },
    { dt: 20, N: 50, w: 5 },
    { dt: 120, N: 60, w: 6 },
  ];
  motaCases.forEach((c, i) => {
    const T = roundToDecimals(c.dt / c.N, 3);
    const f = roundToDecimals(c.N / c.dt, 3);
    out.push(
      makeSa({
        id: `pf-c1-mota-sa-${i + 1}`,
        lessonId: 'c1-b02',
        chapter: 'ch1',
        topicId: 'c1-mo-ta',
        topic: 'Mô tả dao động điều hoà',
        difficulty: i < 2 ? 'hieu' : 'van_dung',
        skills: ['chon-cong-thuc', 'bam-may'],
        prompt: `Một vật thực hiện được $${c.N}$ dao động toàn phần trong thời gian $\\Delta t = ${c.dt}\\,\\text{s}$. Tính chu kì dao động $T$ (đơn vị $\\text{s}$).`,
        answer: T,
        unit: 's',
        decimals: 2,
        hints: ['Dùng $T = \\Delta t / N$.', 'Thời gian $\\Delta t$ luôn ở trên tử.', `Bấm $${c.dt} \\div ${c.N}$.`],
        solution: {
          formulaAndUnits: '$T = \\frac{\\Delta t}{N}$.',
          calculation: `$T = \\frac{${c.dt}}{${c.N}} = ${fmt(T, 2)}\\,\\text{s}$.`,
          finalAnswerAndTrap: `Chốt: **${fmt(T, 2)}** ($\\text{s}$). Bẫy: bấm ngược $N/\\Delta t = ${fmt(f, 2)}$ (đó là tần số $f$).`,
        },
      }),
    );

    const wT = roundToDecimals(2 / c.w, 3);
    out.push(
      makeMc({
        id: `pf-c1-mota-mc-${i + 1}`,
        lessonId: 'c1-b02',
        chapter: 'ch1',
        topicId: 'c1-mo-ta',
        topic: 'Mô tả dao động điều hoà',
        difficulty: 'biet',
        skills: ['chon-cong-thuc'],
        prompt: `Dao động điều hòa có tần số góc $\\omega = ${c.w}\\pi\\,\\text{rad/s}$. Tần số $f$ của dao động là:`,
        correctIndex: (i % 4) as 0 | 1 | 2 | 3,
        correctText: `$${fmt(c.w / 2, 2)}\\,\\text{Hz}$`,
        correctExp: `Đúng. $f = \\frac{\\omega}{2\\pi} = \\frac{${c.w}\\pi}{2\\pi} = ${fmt(c.w / 2, 2)}\\,\\text{Hz}$.`,
        distractors: [
          { text: `$${fmt(c.w, 2)}\\,\\text{Hz}$`, exp: 'Sai. Quên chia cho $2$.' },
          { text: `$${fmt(c.w * 2, 2)}\\,\\text{Hz}$`, exp: 'Sai. Đã nhân $2$ thay vì chia $2$.' },
          { text: `$${fmt(wT, 2)}\\,\\text{Hz}$`, exp: 'Sai. Đây là giá trị chu kì $T$ (đơn vị s), không phải $f$.' },
        ],
        hints: ['Dùng $f = \\frac{\\omega}{2\\pi}$.', 'Rút gọn $\\pi$ ở tử và mẫu.', `Tính $${c.w} \\div 2$.`],
        solution: {
          formulaAndUnits: '$f = \\frac{\\omega}{2\\pi}$.',
          calculation: `$f = \\frac{${c.w}\\pi}{2\\pi} = ${fmt(c.w / 2, 2)}\\,\\text{Hz}$.`,
          finalAnswerAndTrap: `Chốt: **$${fmt(c.w / 2, 2)}\\,\\text{Hz}$**.`,
        },
      }),
    );
  });
  out.push(
    makeMc({
      id: 'pf-c1-mota-mc-5',
      lessonId: 'c1-b02',
      chapter: 'ch1',
      topicId: 'c1-mo-ta',
      topic: 'Mô tả dao động điều hoà',
      difficulty: 'hieu',
      skills: ['ly-thuyet'],
      prompt: 'Hai dao động điều hòa cùng tần số có độ lệch pha $\\Delta\\varphi = \\pi\\,\\text{rad}$ thì chúng dao động:',
      correctIndex: 1,
      correctText: 'ngược pha nhau',
      correctExp: 'Đúng. Khi $\\Delta\\varphi = (2k+1)\\pi$, hai dao động ngược pha.',
      distractors: [
        { text: 'cùng pha nhau', exp: 'Sai. Cùng pha khi $\\Delta\\varphi = 2k\\pi$.' },
        { text: 'vuông pha nhau', exp: 'Sai. Vuông pha khi $\\Delta\\varphi = (2k+1)\\frac{\\pi}{2}$.' },
        { text: 'lệch pha $\\frac{\\pi}{3}$', exp: 'Sai.' },
      ],
      hints: ['Lệch nhau nửa vòng tròn ($\\pi$) là luôn trái chiều nhau.', 'Nhớ: $2\\pi$ cùng pha, $\\pi$ ngược pha.', 'Chọn ngược pha.'],
      solution: {
        formulaAndUnits: 'Ngược pha: $\\Delta\\varphi = (2k+1)\\pi$.',
        finalAnswerAndTrap: 'Chốt: **ngược pha nhau**.',
      },
    }),
  );

  // c1-van-toc-gia-toc (+10)
  const vgCases = [
    { A: 5, w: 2 },
    { A: 4, w: 5 },
    { A: 6, w: 3 },
    { A: 10, w: 4 },
  ];
  vgCases.forEach((c, i) => {
    const vmax = c.w * c.A;
    const amax = c.w * c.w * c.A;
    out.push(
      makeSa({
        id: `pf-c1-vg-vmax-${i + 1}`,
        lessonId: 'c1-b03',
        chapter: 'ch1',
        topicId: 'c1-van-toc-gia-toc',
        topic: 'Vận tốc, gia tốc trong DĐĐH',
        difficulty: i < 2 ? 'biet' : 'hieu',
        skills: ['chon-cong-thuc', 'bam-may'],
        prompt: `Một vật dao động điều hòa với biên độ $A = ${c.A}\\,\\text{cm}$ và tần số góc $\\omega = ${c.w}\\,\\text{rad/s}$. Tính tốc độ cực đại $v_{\\max}$ (đơn vị $\\text{cm/s}$).`,
        answer: vmax,
        unit: 'cm/s',
        decimals: 0,
        hints: ['Dùng $v_{\\max} = \\omega A$.', 'Đơn vị $A$ là cm nên $v_{\\max}$ ra ngay cm/s.', `Tính $${c.w} \\times ${c.A}$.`],
        solution: {
          formulaAndUnits: '$v_{\\max} = \\omega A$.',
          calculation: `$v_{\\max} = ${c.w} \\cdot ${c.A} = ${vmax}\\,\\text{cm/s}$.`,
          finalAnswerAndTrap: `Chốt: **${vmax}** ($\\text{cm/s}$). Bẫy: nhầm sang $a_{\\max} = \\omega^2 A = ${amax}\\,\\text{cm/s}^2$.`,
        },
      }),
      makeSa({
        id: `pf-c1-vg-amax-${i + 1}`,
        lessonId: 'c1-b03',
        chapter: 'ch1',
        topicId: 'c1-van-toc-gia-toc',
        topic: 'Vận tốc, gia tốc trong DĐĐH',
        difficulty: 'van_dung',
        skills: ['chon-cong-thuc', 'bam-may'],
        prompt: `Một vật dao động điều hòa với biên độ $A = ${c.A}\\,\\text{cm}$ và tần số góc $\\omega = ${c.w}\\,\\text{rad/s}$. Tính gia tốc cực đại $a_{\\max}$ (đơn vị $\\text{cm/s}^2$).`,
        answer: amax,
        unit: 'cm/s²',
        decimals: 0,
        hints: ['Nhớ bình phương tần số góc $\\omega$!', 'Dùng $a_{\\max} = \\omega^2 A$.', `Tính $${c.w}^2 \\times ${c.A}$.`],
        solution: {
          formulaAndUnits: '$a_{\\max} = \\omega^2 A$.',
          calculation: `$a_{\\max} = ${c.w}^2 \\cdot ${c.A} = ${amax}\\,\\text{cm/s}^2$.`,
          finalAnswerAndTrap: `Chốt: **${amax}** ($\\text{cm/s}^2$). Bẫy: quên bình phương $\\omega$.`,
        },
      }),
    );
  });
  out.push(
    makeMc({
      id: 'pf-c1-vg-mc-1',
      lessonId: 'c1-b03',
      chapter: 'ch1',
      topicId: 'c1-van-toc-gia-toc',
      topic: 'Vận tốc, gia tốc trong DĐĐH',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Trong dao động điều hòa, vectơ gia tốc của vật luôn:',
      correctIndex: 0,
      correctText: 'hướng về vị trí cân bằng và tỉ lệ với độ lớn li độ',
      correctExp: 'Đúng. $a = -\\omega^2 x$ nên luôn ngược dấu với $x$ (hướng về VTCB).',
      distractors: [
        { text: 'hướng ra hai biên', exp: 'Sai. Dấu trừ trong $a = -\\omega^2 x$ luôn kéo hướng về VTCB.' },
        { text: 'cùng chiều với vận tốc', exp: 'Sai. Chỉ cùng chiều khi đi về VTCB.' },
        { text: 'không đổi theo thời gian', exp: 'Sai. Gia tốc biến thiên điều hòa.' },
      ],
      hints: ['Xem dấu trong công thức $a = -\\omega^2 x$.', 'Dấu trừ nghĩa là ngược chiều với vectơ li độ $\\vec{x}$.', 'Ngược chiều ra biên tức là hướng về VTCB.'],
      solution: {
        formulaAndUnits: '$a = -\\omega^2 x$.',
        finalAnswerAndTrap: 'Chốt: **hướng về vị trí cân bằng**.',
      },
    }),
    makeSa({
      id: 'pf-c1-vg-ind-1',
      lessonId: 'c1-b04',
      chapter: 'ch1',
      topicId: 'c1-van-toc-gia-toc',
      topic: 'Vận tốc, gia tốc trong DĐĐH',
      difficulty: 'van_dung',
      skills: ['chon-cong-thuc', 'bam-may'],
      prompt: 'Vật dao động điều hòa với $\\omega = 2\\,\\text{rad/s}$. Tại thời điểm vật có li độ $x = 3\\,\\text{cm}$ và vận tốc $v = 8\\,\\text{cm/s}$, tính biên độ $A$ (đơn vị $\\text{cm}$).',
      answer: 5,
      unit: 'cm',
      decimals: 0,
      hints: ['Dùng hệ thức độc lập thời gian.', '$A = \\sqrt{x^2 + (v/\\omega)^2}$.', 'Bộ số Pythagoras $3^2 + 4^2 = 5^2$.'],
      solution: {
        formulaAndUnits: '$A = \\sqrt{x^2 + \\left(\\frac{v}{\\omega}\\right)^2}$.',
        calculation: '$A = \\sqrt{3^2 + (8/2)^2} = \\sqrt{9 + 16} = 5\\,\\text{cm}$.',
        finalAnswerAndTrap: 'Chốt: **5** ($\\text{cm}$). Bẫy: quên chia $v$ cho $\\omega$ trước khi bình phương.',
      },
    }),
  );

  // c1-nang-luong (+10)
  const nlCases = [
    { k: 100, A_cm: 2 },
    { k: 80, A_cm: 5 },
    { k: 40, A_cm: 5 },
    { k: 200, A_cm: 4 },
  ];
  nlCases.forEach((c, i) => {
    const A_m = c.A_cm / 100;
    const W = roundToDecimals(0.5 * c.k * A_m * A_m, 4);
    out.push(
      makeSa({
        id: `pf-c1-nl-sa-${i + 1}`,
        lessonId: 'c1-b05',
        chapter: 'ch1',
        topicId: 'c1-nang-luong',
        topic: 'Động năng, thế năng & Con lắc',
        difficulty: i < 2 ? 'hieu' : 'van_dung',
        skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
        prompt: `Con lắc lò xo có độ cứng $k = ${c.k}\\,\\text{N/m}$, dao động với biên độ $A = ${c.A_cm}\\,\\text{cm}$. Tính cơ năng $W$ của con lắc (đơn vị $\\text{J}$).`,
        answer: W,
        unit: 'J',
        decimals: 2,
        hints: ['Bắt buộc đổi $A$ từ $\\text{cm}$ sang $\\text{m}$.', 'Dùng $W = \\frac{1}{2}kA^2$.', `Tính $0{,}5 \\times ${c.k} \\times (${fmt(A_m, 2)})^2$.`],
        solution: {
          formulaAndUnits: '$W = \\frac{1}{2}kA^2$ ($k$: N/m, $A$: m).',
          summaryAndConversion: `**Đổi đơn vị:** $A = ${c.A_cm}\\,\\text{cm} = ${fmt(A_m, 2)}\\,\\text{m}$.`,
          calculation: `$W = \\frac{1}{2} \\cdot ${c.k} \\cdot (${fmt(A_m, 2)})^2 = ${fmt(W, 2)}\\,\\text{J}$.`,
          finalAnswerAndTrap: `Chốt: **${fmt(W, 2)}** ($\\text{J}$). Bẫy: quên đổi cm → m làm sai gấp $10\\,000$ lần.`,
        },
      }),
    );
  });
  const cllxCases = [
    { k: 100, m_g: 250 },
    { k: 40, m_g: 100 },
  ];
  cllxCases.forEach((c, i) => {
    const m_kg = c.m_g / 1000;
    const w = roundToDecimals(Math.sqrt(c.k / m_kg), 2);
    out.push(
      makeSa({
        id: `pf-c1-nl-omega-${i + 1}`,
        lessonId: 'c1-b05',
        chapter: 'ch1',
        topicId: 'c1-nang-luong',
        topic: 'Động năng, thế năng & Con lắc',
        difficulty: 'hieu',
        skills: ['doi-don-vi', 'chon-cong-thuc'],
        prompt: `Con lắc lò xo có $k = ${c.k}\\,\\text{N/m}$, vật nặng $m = ${c.m_g}\\,\\text{g}$. Tính tần số góc $\\omega$ (đơn vị $\\text{rad/s}$).`,
        answer: w,
        unit: 'rad/s',
        decimals: 0,
        hints: ['Đổi khối lượng $m$ từ $\\text{g}$ sang $\\text{kg}$!', 'Dùng $\\omega = \\sqrt{\\frac{k}{m}}$.', `Bấm $\\sqrt{${c.k} / ${fmt(m_kg, 2)}}$.`],
        solution: {
          formulaAndUnits: '$\\omega = \\sqrt{\\frac{k}{m}}$.',
          summaryAndConversion: `**Đổi đơn vị:** $m = ${c.m_g}\\,\\text{g} = ${fmt(m_kg, 2)}\\,\\text{kg}$.`,
          calculation: `$\\omega = \\sqrt{\\frac{${c.k}}{${fmt(m_kg, 2)}}} = ${fmt(w, 0)}\\,\\text{rad/s}$.`,
          finalAnswerAndTrap: `Chốt: **${fmt(w, 0)}** ($\\text{rad/s}$).`,
        },
      }),
    );
  });
  out.push(
    makeMc({
      id: 'pf-c1-nl-mc-1',
      lessonId: 'c1-b07',
      chapter: 'ch1',
      topicId: 'c1-nang-luong',
      topic: 'Động năng, thế năng & Con lắc',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Một vật dao động điều hòa với chu kì $T$. Động năng và thế năng của vật biến thiên tuần hoàn với chu kì:',
      correctIndex: 1,
      correctText: '$\\frac{T}{2}$',
      correctExp: 'Đúng. Năng lượng dao động có chu kì bằng nửa chu kì li độ ($T/2$) và tần số gấp đôi ($2f$).',
      distractors: [
        { text: '$T$', exp: 'Sai. Đây là chu kì của li độ $x$, $v$, $a$.' },
        { text: '$2T$', exp: 'Sai. Đã nhân đôi thay vì chia đôi.' },
        { text: '$\\frac{T}{4}$', exp: 'Sai.' },
      ],
      hints: ['Trong 1 chu kì, vật đi qua VTCB 2 lần (động năng cực đại 2 lần).', 'Năng lượng lặp lại nhanh gấp đôi li độ.', 'Chọn $T/2$.'],
      solution: {
        formulaAndUnits: '$T_{W_d} = T_{W_t} = \\frac{T}{2}$; $f_{W_d} = 2f$.',
        finalAnswerAndTrap: 'Chốt: **$T/2$**. Bẫy kinh điển: hay chọn nhầm $T$.',
      },
    }),
    makeMc({
      id: 'pf-c1-nl-mc-2',
      lessonId: 'c1-b05',
      chapter: 'ch1',
      topicId: 'c1-nang-luong',
      topic: 'Động năng, thế năng & Con lắc',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Khi vật dao động điều hòa đi qua **vị trí cân bằng**, đại lượng nào đạt giá trị cực đại?',
      correctIndex: 2,
      correctText: 'Động năng',
      correctExp: 'Đúng. Ở VTCB tốc độ lớn nhất nên động năng đạt cực đại ($W_{\\text{đ max}} = W$).',
      distractors: [
        { text: 'Thế năng', exp: 'Sai. Ở VTCB $x = 0$ nên thế năng bằng $0$.' },
        { text: 'Li độ', exp: 'Sai. Ở VTCB $x = 0$.' },
        { text: 'Độ lớn gia tốc', exp: 'Sai. Ở VTCB $a = 0$.' },
      ],
      hints: ['Ở VTCB vật chuyển động nhanh nhất.', 'Năng lượng liên quan tốc độ là động năng.', 'Chọn Động năng.'],
      solution: {
        formulaAndUnits: 'Tại VTCB: $x = 0, a = 0, W_t = 0, |v| = v_{\\max}, W_d = W$.',
        finalAnswerAndTrap: 'Chốt: **Động năng**.',
      },
    }),
    makeMc({
      id: 'pf-c1-nl-mc-3',
      lessonId: 'c1-b05',
      chapter: 'ch1',
      topicId: 'c1-nang-luong',
      topic: 'Động năng, thế năng & Con lắc',
      difficulty: 'hieu',
      skills: ['chon-cong-thuc'],
      prompt: 'Khi tăng biên độ dao động của con lắc lò xo lên **2 lần** (giữ nguyên độ cứng $k$), cơ năng của con lắc sẽ:',
      correctIndex: 3,
      correctText: 'tăng 4 lần',
      correctExp: 'Đúng. $W = \\frac{1}{2}kA^2$ tỉ lệ với bình phương biên độ nên tăng $2^2 = 4$ lần.',
      distractors: [
        { text: 'tăng 2 lần', exp: 'Sai. Quên bình phương biên độ $A^2$.' },
        { text: 'không đổi', exp: 'Sai.' },
        { text: 'giảm 2 lần', exp: 'Sai.' },
      ],
      hints: ['Xem số mũ của $A$ trong $W = \\frac{1}{2}kA^2$.', 'Số mũ là $2$.', 'Tính $2^2 = 4$.'],
      solution: {
        formulaAndUnits: '$W = \\frac{1}{2}kA^2 \\Rightarrow W \\propto A^2$.',
        finalAnswerAndTrap: 'Chốt: **tăng 4 lần**.',
      },
    }),
    QuestionSchema.parse({
      id: 'pf-c1-nl-tf-1',
      lessonId: 'c1-b05',
      chapter: 'ch1',
      topicId: 'c1-nang-luong',
      topic: 'Động năng, thế năng & Con lắc',
      difficulty: 'hieu',
      type: 'true_false',
      skills: ['doi-don-vi', 'chon-cong-thuc'],
      prompt: 'Một con lắc lò xo có $k = 100\\,\\text{N/m}$, vật nặng $m = 0{,}25\\,\\text{kg}$ dao động với biên độ $A = 4\\,\\text{cm}$. Xét tính Đúng/Sai:',
      statements: [
        { key: 'a', text: 'Tần số góc riêng của con lắc là $20\\,\\text{rad/s}$.', answer: true, level: 'biet', explanation: 'Đúng. $\\omega = \\sqrt{100 / 0{,}25} = \\sqrt{400} = 20\\,\\text{rad/s}$.' },
        { key: 'b', text: 'Cơ năng của con lắc là $0{,}8\\,\\text{J}$.', answer: false, level: 'hieu', explanation: 'Sai. $W = 0{,}5 \\cdot 100 \\cdot 0{,}04^2 = 0{,}08\\,\\text{J}$.' },
        { key: 'c', text: 'Tại vị trí $x = 2\\,\\text{cm}$, thế năng bằng $0{,}02\\,\\text{J}$.', answer: true, level: 'hieu', explanation: 'Đúng. $W_t = 0{,}5 \\cdot 100 \\cdot 0{,}02^2 = 0{,}02\\,\\text{J}$.' },
        { key: 'd', text: 'Tại vị trí $x = 2\\,\\text{cm}$, động năng bằng $0{,}06\\,\\text{J}$.', answer: true, level: 'van_dung', explanation: 'Đúng. $W_d = W - W_t = 0{,}08 - 0{,}02 = 0{,}06\\,\\text{J}$.' },
      ],
      correctAnswer: [true, false, true, true],
      hints: ['Đổi $A = 4\\,\\text{cm} = 0{,}04\\,\\text{m}$.', 'Tính $W = \\frac{1}{2}kA^2$.', 'Dùng $W_d = W - W_t$.'],
      solution: {
        formulaAndUnits: '$\\omega = \\sqrt{k/m}$; $W = \\frac{1}{2}kA^2$; $W_t = \\frac{1}{2}kx^2$.',
        calculation: '$W = 0{,}08\\,\\text{J}$; $W_t = 0{,}02\\,\\text{J}$; $W_d = 0{,}06\\,\\text{J}$.',
        finalAnswerAndTrap: 'Đáp án: **a) Đ · b) S · c) Đ · d) Đ**.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: false,
    }),
  );

  // c1-tat-dan-cong-huong (+6)
  const chConcepts = [
    {
      p: 'Nguyên nhân chính gây ra dao động tắt dần trong thực tế là do:',
      ok: 'lực cản và ma sát của môi trường',
      d: ['trọng lực của Trái Đất', 'nội lực bên trong vật', 'lực đàn hồi của lò xo'],
    },
    {
      p: 'Thiết bị nào sau đây ứng dụng hiện tượng **dao động tắt dần** có lợi?',
      ok: 'Bộ phận giảm xóc của xe máy, ô tô',
      d: ['Quả lắc đồng hồ', 'Dây đàn ghi-ta đang ngân', 'Mạch phát sóng vô tuyến'],
    },
    {
      p: 'Tần số của dao động cưỡng bức khi đã ổn định luôn bằng:',
      ok: 'tần số của lực cưỡng bức',
      d: ['tần số dao động riêng của hệ', 'hiệu hai tần số', 'không đổi bằng 1 Hz'],
    },
    {
      p: 'Biên độ của dao động cưỡng bức **không** phụ thuộc vào yếu tố nào?',
      ok: 'pha ban đầu của ngoại lực cưỡng bức',
      d: ['biên độ của ngoại lực cưỡng bức', 'lực cản của môi trường', 'độ chênh lệch $|f - f_0|$'],
    },
    {
      p: 'Hiện tượng cộng hưởng có thể gây hại trong trường hợp nào?',
      ok: 'Đoàn quân đi đều bước qua cầu treo nhịp lớn',
      d: ['Hộp đàn ghi-ta khuếch đại âm thanh', 'Lò vi sóng làm nóng thức ăn', 'Chỉnh tần số thu sóng radio'],
    },
    {
      p: 'Con lắc đồng hồ hoạt động lâu dài không bị dừng là ví dụ về:',
      ok: 'dao động duy trì',
      d: ['dao động tắt dần', 'sóng dừng', 'dao động cưỡng bức thuần túy'],
    },
  ];
  chConcepts.forEach((c, i) => {
    out.push(
      makeMc({
        id: `pf-c1-ch-mc-${i + 1}`,
        lessonId: 'c1-b06',
        chapter: 'ch1',
        topicId: 'c1-tat-dan-cong-huong',
        topic: 'Dao động tắt dần, cưỡng bức, cộng hưởng',
        difficulty: i < 4 ? 'biet' : 'hieu',
        skills: ['ly-thuyet'],
        prompt: c.p,
        correctIndex: (i % 4) as 0 | 1 | 2 | 3,
        correctText: c.ok,
        correctExp: `Đúng. ${c.ok}.`,
        distractors: [
          { text: c.d[0], exp: 'Sai. Chưa đúng bản chất vật lí.' },
          { text: c.d[1], exp: 'Sai. Xem lại phân biệt tắt dần, duy trì, cưỡng bức.' },
          { text: c.d[2], exp: 'Sai.' },
        ],
        hints: ['Đọc kỹ từ khóa trong đề.', 'Nhớ sự khác nhau giữa tắt dần / duy trì / cưỡng bức / cộng hưởng.', 'Chọn phương án khớp định nghĩa SGK.'],
        solution: {
          formulaAndUnits: 'Lý thuyết Bài 6: Dao động tắt dần, duy trì, cưỡng bức và cộng hưởng.',
          finalAnswerAndTrap: `Chốt: **${c.ok}**.`,
        },
      }),
    );
  });

  // ----- CHƯƠNG 2: SÓNG (+49 => total 58) -----
  // c2-mo-ta-song (+11)
  const songCases = [
    { v: 100, lam_cm: 25 },
    { v: 60, lam_cm: 30 },
    { v: 150, lam_cm: 50 },
    { v: 80, lam_cm: 20 },
  ];
  songCases.forEach((c, i) => {
    const f = roundToDecimals(c.v / (c.lam_cm / 100), 1);
    out.push(
      makeSa({
        id: `pf-c2-song-sa-${i + 1}`,
        lessonId: 'c2-b08',
        chapter: 'ch2',
        topicId: 'c2-mo-ta-song',
        topic: 'Mô tả sóng & PT truyền sóng',
        difficulty: i < 2 ? 'hieu' : 'van_dung',
        skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
        prompt: `Một sóng truyền với tốc độ $v = ${c.v}\\,\\text{m/s}$, bước sóng $\\lambda = ${c.lam_cm}\\,\\text{cm}$. Tính tần số $f$ của sóng (đơn vị $\\text{Hz}$).`,
        answer: f,
        unit: 'Hz',
        decimals: 0,
        hints: ['Đổi $\\lambda$ từ $\\text{cm}$ sang $\\text{m}$.', 'Dùng $f = \\frac{v}{\\lambda}$.', `Tính $${c.v} \\div ${fmt(c.lam_cm / 100, 2)}$.`],
        solution: {
          formulaAndUnits: '$f = \\frac{v}{\\lambda}$.',
          summaryAndConversion: `**Đổi đơn vị:** $\\lambda = ${c.lam_cm}\\,\\text{cm} = ${fmt(c.lam_cm / 100, 2)}\\,\\text{m}$.`,
          calculation: `$f = \\frac{${c.v}}{${fmt(c.lam_cm / 100, 2)}} = ${fmt(f, 0)}\\,\\text{Hz}$.`,
          finalAnswerAndTrap: `Chốt: **${fmt(f, 0)}** ($\\text{Hz}$). Bẫy: quên đổi cm → m.`,
        },
      }),
    );
  });

  const peakCases = [
    { lam: 4, n: 5 },
    { lam: 5, n: 6 },
    { lam: 3, n: 7 },
    { lam: 8, n: 4 },
  ];
  peakCases.forEach((c, i) => {
    const d = (c.n - 1) * c.lam;
    out.push(
      makeMc({
        id: `pf-c2-peak-mc-${i + 1}`,
        lessonId: 'c2-b08',
        chapter: 'ch2',
        topicId: 'c2-mo-ta-song',
        topic: 'Mô tả sóng & PT truyền sóng',
        difficulty: i < 2 ? 'biet' : 'hieu',
        skills: ['chon-cong-thuc', 'doc-de'],
        prompt: `Trên mặt nước có sóng truyền với bước sóng $\\lambda = ${c.lam}\\,\\text{cm}$. Khoảng cách từ **đỉnh sóng thứ 1** đến **đỉnh sóng thứ ${c.n}** liên tiếp là:`,
        correctIndex: ((i + 2) % 4) as 0 | 1 | 2 | 3,
        correctText: `$${d}\\,\\text{cm}$`,
        correctExp: `Đúng. Từ đỉnh 1 đến đỉnh ${c.n} có $${c.n - 1}$ khoảng bước sóng: $d = ${c.n - 1} \\cdot ${c.lam} = ${d}\\,\\text{cm}$.`,
        distractors: [
          { text: `$${c.n * c.lam}\\,\\text{cm}$`, exp: 'Sai. Bẫy đếm dư 1 khoảng $\\lambda$!' },
          { text: `$${(c.n - 2) * c.lam}\\,\\text{cm}$`, exp: 'Sai. Đếm thiếu 1 khoảng.' },
          { text: `$${fmt(d / 2, 1)}\\,\\text{cm}$`, exp: 'Sai. Đã chia đôi.' },
        ],
        hints: ['Đỉnh 1 đến đỉnh 2 chỉ có 1 khoảng $\\lambda$.', 'Đỉnh 1 đến đỉnh $n$ có $(n - 1)$ khoảng.', `Tính $(${c.n} - 1) \\times ${c.lam}$.`],
        solution: {
          formulaAndUnits: '$d_{1\\to n} = (n - 1)\\lambda$.',
          calculation: `$d = (${c.n} - 1) \\cdot ${c.lam} = ${d}\\,\\text{cm}$.`,
          finalAnswerAndTrap: `Chốt: **$${d}\\,\\text{cm}$**. Bẫy: lấy nhầm $${c.n}\\lambda$.`,
        },
      }),
    );
  });

  out.push(
    makeSa({
      id: 'pf-c2-I-sa-1',
      lessonId: 'c2-b08',
      chapter: 'ch2',
      topicId: 'c2-mo-ta-song',
      topic: 'Mô tả sóng & PT truyền sóng',
      difficulty: 'hieu',
      skills: ['chon-cong-thuc'],
      prompt: 'Một nguồn sóng phát công suất $P = 20\\,\\text{W}$ truyền đều qua diện tích $S = 4\\,\\text{m}^2$. Tính cường độ sóng $I$ (đơn vị $\\text{W/m}^2$).',
      answer: 5,
      unit: 'W/m²',
      decimals: 0,
      hints: ['Dùng $I = \\frac{P}{S}$.', 'Đơn vị đều chuẩn SI.', 'Bấm $20 \\div 4$.'],
      solution: {
        formulaAndUnits: '$I = \\frac{P}{S}$ ($P$: W, $S$: m², $I$: W/m²).',
        calculation: '$I = \\frac{20}{4} = 5\\,\\text{W/m}^2$.',
        finalAnswerAndTrap: 'Chốt: **5** ($\\text{W/m}^2$).',
      },
    }),
    makeMc({
      id: 'pf-c2-eq-mc-1',
      lessonId: 'c2-b08',
      chapter: 'ch2',
      topicId: 'c2-mo-ta-song',
      topic: 'Mô tả sóng & PT truyền sóng',
      difficulty: 'van_dung',
      skills: ['chon-cong-thuc', 'bam-may'],
      prompt: 'Sóng cơ truyền theo phương trình $u = 5\\cos(20\\pi t - 0{,}4\\pi x)$ ($u, x$: cm; $t$: s). Bước sóng $\\lambda$ là:',
      correctIndex: 0,
      correctText: '$5\\,\\text{cm}$',
      correctExp: 'Đúng. $v = \\frac{20\\pi}{0{,}4\\pi} = 50\\,\\text{cm/s}$, $T = 0{,}1\\,\\text{s} \\Rightarrow \\lambda = 5\\,\\text{cm}$ (hoặc $\\frac{2\\pi}{0{,}4\\pi} = 5$).',
      distractors: [
        { text: '$50\\,\\text{cm}$', exp: 'Sai. Đây là tốc độ sóng $v = 50\\,\\text{cm/s}$.' },
        { text: '$2{,}5\\,\\text{cm}$', exp: 'Sai.' },
        { text: '$10\\,\\text{cm}$', exp: 'Sai.' },
      ],
      hints: ['Hệ số trước $x$ chính là $\\frac{2\\pi}{\\lambda}$.', 'Giải $\\frac{2\\pi}{\\lambda} = 0{,}4\\pi$.', 'Tính $2 \\div 0{,}4$.'],
      solution: {
        formulaAndUnits: '$\\frac{2\\pi}{\\lambda} = k \\Rightarrow \\lambda = \\frac{2\\pi}{k}$.',
        calculation: '$\\lambda = \\frac{2\\pi}{0{,}4\\pi} = 5\\,\\text{cm}$.',
        finalAnswerAndTrap: 'Chốt: **$5\\,\\text{cm}$**.',
      },
    }),
    QuestionSchema.parse({
      id: 'pf-c2-song-tf-1',
      lessonId: 'c2-b08',
      chapter: 'ch2',
      topicId: 'c2-mo-ta-song',
      topic: 'Mô tả sóng & PT truyền sóng',
      difficulty: 'hieu',
      type: 'true_false',
      skills: ['doc-do-thi', 'doi-don-vi', 'chon-cong-thuc'],
      prompt: 'Sóng hình sin có tần số $f = 2\\,\\text{Hz}$ truyền trên dây với đồ thị $u-x$ như hình. Xét tính Đúng/Sai:',
      figure: { kind: 'ux', A: 4, lambda: 40, unitU: 'cm', unitX: 'cm', cycles: 2, caption: 'Đồ thị u–x của sóng (f = 2 Hz)' },
      statements: [
        { key: 'a', text: 'Biên độ sóng bằng $4\\,\\text{cm}$.', answer: true, level: 'biet', explanation: 'Đúng. Cực đại trên trục $u$ là $4\\,\\text{cm}$.' },
        { key: 'b', text: 'Bước sóng bằng $20\\,\\text{cm}$.', answer: false, level: 'hieu', explanation: 'Sai. $20\\,\\text{cm}$ chỉ là nửa bước sóng $\\lambda/2 \\Rightarrow \\lambda = 40\\,\\text{cm}$.' },
        { key: 'c', text: 'Tốc độ truyền sóng bằng $0{,}8\\,\\text{m/s}$.', answer: true, level: 'hieu', explanation: 'Đúng. $v = \\lambda f = 0{,}4 \\cdot 2 = 0{,}8\\,\\text{m/s}$.' },
        { key: 'd', text: 'Chu kì dao động của phần tử dây là $0{,}5\\,\\text{s}$.', answer: true, level: 'van_dung', explanation: 'Đúng. $T = 1/f = 0{,}5\\,\\text{s}$.' },
      ],
      correctAnswer: [true, false, true, true],
      hints: ['Hai điểm cắt $Ox$ liên tiếp cách nhau $\\lambda/2$.', 'Đổi $\\lambda$ sang mét rồi nhân $f$.', 'Dùng $T = 1/f$.'],
      solution: {
        formulaAndUnits: '$\\lambda = 40\\,\\text{cm} = 0{,}4\\,\\text{m}$; $v = \\lambda f$.',
        calculation: '$v = 0{,}4 \\cdot 2 = 0{,}8\\,\\text{m/s}$; $T = 1/2 = 0{,}5\\,\\text{s}$.',
        finalAnswerAndTrap: 'Đáp án: **a) Đ · b) S · c) Đ · d) Đ**.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: false,
    }),
  );

  // c2-song-ngang-doc (+9)
  const sndList = [
    { p: 'Sóng ngang là sóng có phương dao động của các phần tử môi trường:', ok: 'vuông góc với phương truyền sóng', d: ['trùng với phương truyền sóng', 'lập góc $45^\\circ$ với phương truyền sóng', 'luôn thẳng đứng hướng lên'] },
    { p: 'Sóng âm truyền trong không khí thuộc loại sóng nào?', ok: 'Sóng dọc', d: ['Sóng ngang', 'Sóng điện từ', 'Sóng ánh sáng'] },
    { p: 'Quá trình truyền sóng cơ thực chất là quá trình truyền đi:', ok: 'pha dao động và năng lượng', d: ['các phần tử vật chất', 'khối lượng riêng', 'lực ma sát'] },
    { p: 'Sóng cơ truyền nhanh nhất trong môi trường:', ok: 'chất rắn', d: ['chất lỏng', 'chất khí', 'chân không'] },
    { p: 'Sóng ngang cơ học truyền được trong:', ok: 'chất rắn và bề mặt chất lỏng', d: ['chỉ trong chân không', 'chỉ trong chất khí', 'mọi môi trường kể cả lòng chất khí'] },
    { p: 'Trong các tần số sau, sóng âm nào tai người nghe được?', ok: '$1000\\,\\text{Hz}$', d: ['$5\\,\\text{Hz}$', '$50\\,000\\,\\text{Hz}$', '$2\\,\\text{Hz}$'] },
  ];
  sndList.forEach((c, i) => {
    out.push(
      makeMc({
        id: `pf-c2-snd-mc-${i + 1}`,
        lessonId: 'c2-b09',
        chapter: 'ch2',
        topicId: 'c2-song-ngang-doc',
        topic: 'Sóng ngang, sóng dọc, năng lượng',
        difficulty: 'biet',
        skills: ['ly-thuyet'],
        prompt: c.p,
        correctIndex: (i % 4) as 0 | 1 | 2 | 3,
        correctText: c.ok,
        correctExp: `Đúng. ${c.ok}.`,
        distractors: c.d.map((t) => ({ text: t, exp: 'Sai. Xem lại lý thuyết Bài 9.' })) as [{ text: string; exp: string }, { text: string; exp: string }, { text: string; exp: string }],
        hints: ['Nhớ câu ngắn: Ngang vuông góc, Dọc trùng phương.', 'Sóng âm nghe được từ $16\\,\\text{Hz}$ đến $20\\,000\\,\\text{Hz}$.', 'Chọn đáp án đúng nhất.'],
        solution: {
          formulaAndUnits: 'Lý thuyết Bài 9: Sóng ngang, sóng dọc và sự truyền năng lượng.',
          finalAnswerAndTrap: `Chốt: **${c.ok}**.`,
        },
      }),
    );
  });
  [340, 330, 1500].forEach((v, i) => {
    const f = i < 2 ? 170 - i * 5 : 500;
    const lam = roundToDecimals(v / f, 2);
    out.push(
      makeSa({
        id: `pf-c2-snd-sa-${i + 1}`,
        lessonId: 'c2-b09',
        chapter: 'ch2',
        topicId: 'c2-song-ngang-doc',
        topic: 'Sóng ngang, sóng dọc, năng lượng',
        difficulty: 'hieu',
        skills: ['chon-cong-thuc', 'bam-may'],
        prompt: `Sóng âm tần số $f = ${f}\\,\\text{Hz}$ truyền với tốc độ $v = ${v}\\,\\text{m/s}$. Tính bước sóng $\\lambda$ (đơn vị $\\text{m}$).`,
        answer: lam,
        unit: 'm',
        decimals: 1,
        hints: ['Dùng $\\lambda = v / f$.', 'Đơn vị đều chuẩn SI.', `Tính $${v} \\div ${f}$.`],
        solution: {
          formulaAndUnits: '$\\lambda = \\frac{v}{f}$.',
          calculation: `$\\lambda = \\frac{${v}}{${f}} = ${fmt(lam, 1)}\\,\\text{m}$.`,
          finalAnswerAndTrap: `Chốt: **${fmt(lam, 1)}** ($\\text{m}$).`,
        },
      }),
    );
  });

  // c2-song-dien-tu (+9)
  const sdtFreqMHz = [100, 60, 150, 30];
  sdtFreqMHz.forEach((MHz, i) => {
    const lam = roundToDecimals(3e8 / (MHz * 1e6), 2);
    out.push(
      makeSa({
        id: `pf-c2-sdt-sa-${i + 1}`,
        lessonId: 'c2-b11',
        chapter: 'ch2',
        topicId: 'c2-song-dien-tu',
        topic: 'Sóng điện từ',
        difficulty: i < 2 ? 'hieu' : 'van_dung',
        skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
        prompt: `Sóng vô tuyến có tần số $f = ${MHz}\\,\\text{MHz}$ truyền trong chân không ($c = 3 \\cdot 10^8\\,\\text{m/s}$). Tính bước sóng $\\lambda$ (đơn vị $\\text{m}$).`,
        answer: lam,
        unit: 'm',
        decimals: 1,
        hints: ['Đổi $\\text{MHz} \\to \\text{Hz}$ bằng cách nhân $10^6$.', 'Dùng $\\lambda = \\frac{c}{f}$.', `Tính $300 \\div ${MHz}$.`],
        solution: {
          formulaAndUnits: '$\\lambda = \\frac{c}{f}$.',
          summaryAndConversion: `**Đổi đơn vị:** $f = ${MHz}\\,\\text{MHz} = ${MHz} \\cdot 10^6\\,\\text{Hz}$.`,
          calculation: `$\\lambda = \\frac{3 \\cdot 10^8}{${MHz} \\cdot 10^6} = ${fmt(lam, 1)}\\,\\text{m}$.`,
          finalAnswerAndTrap: `Chốt: **${fmt(lam, 1)}** ($\\text{m}$). Bẫy: quên đổi MHz sang Hz.`,
        },
      }),
    );
  });
  const sdtMc = [
    { p: 'Sóng điện từ **khác** sóng cơ ở điểm nào sau đây?', ok: 'Truyền được trong chân không', d: ['Có mang năng lượng', 'Có bước sóng và tần số', 'Có hiện tượng giao thoa'] },
    { p: 'Tốc độ truyền sóng điện từ trong chân không là:', ok: '$3 \\cdot 10^8\\,\\text{m/s}$', d: ['$340\\,\\text{m/s}$', '$3 \\cdot 10^5\\,\\text{m/s}$', '$3 \\cdot 10^6\\,\\text{m/s}$'] },
    { p: 'Bức xạ dùng trong điều khiển từ xa (remote TV) là:', ok: 'tia hồng ngoại', d: ['tia tử ngoại', 'tia X', 'tia gamma'] },
    { p: 'Bức xạ dùng để chụp phim xương trong y tế là:', ok: 'tia X', d: ['tia hồng ngoại', 'sóng radio', 'ánh sáng nhìn thấy'] },
    { p: 'Ánh sáng nhìn thấy có bước sóng nằm khoảng:', ok: '$0{,}38\\,\\mu\\text{m}$ đến $0{,}76\\,\\mu\\text{m}$', d: ['$380\\,\\mu\\text{m}$ đến $760\\,\\mu\\text{m}$', '$0{,}38\\,\\text{nm}$ đến $0{,}76\\,\\text{nm}$', '$1\\,\\text{mm}$ đến $1\\,\\text{m}$'] },
  ];
  sdtMc.forEach((c, i) => {
    out.push(
      makeMc({
        id: `pf-c2-sdt-mc-${i + 1}`,
        lessonId: 'c2-b11',
        chapter: 'ch2',
        topicId: 'c2-song-dien-tu',
        topic: 'Sóng điện từ',
        difficulty: 'biet',
        skills: ['ly-thuyet'],
        prompt: c.p,
        correctIndex: (i % 4) as 0 | 1 | 2 | 3,
        correctText: c.ok,
        correctExp: `Đúng. ${c.ok}.`,
        distractors: c.d.map((t) => ({ text: t, exp: 'Sai. Xem lại thang sóng điện từ Bài 11.' })) as [{ text: string; exp: string }, { text: string; exp: string }, { text: string; exp: string }],
        hints: ['Nhớ $c = 3\\cdot 10^8\\,\\text{m/s}$ và khoảng $380\\text{–}760\\,\\text{nm}$.', 'Tia X xuyên mô mềm; hồng ngoại dùng remote.', 'Chọn phương án đúng nhất.'],
        solution: {
          formulaAndUnits: 'Lý thuyết Bài 11: Sóng điện từ và thang sóng điện từ.',
          finalAnswerAndTrap: `Chốt: **${c.ok}**.`,
        },
      }),
    );
  });

  // c2-giao-thoa (+12)
  const youngCases = [
    { lamNm: 500, a: 1.0, D: 1.6 },
    { lamNm: 600, a: 1.0, D: 2.0 },
    { lamNm: 450, a: 1.5, D: 2.0 },
    { lamNm: 750, a: 1.5, D: 1.2 },
  ];
  youngCases.forEach((c, i) => {
    const lamUm = c.lamNm / 1000;
    const iMm = roundToDecimals((lamUm * c.D) / c.a, 3);
    out.push(
      makeSa({
        id: `pf-c2-young-i-${i + 1}`,
        lessonId: 'c2-b12b',
        chapter: 'ch2',
        topicId: 'c2-giao-thoa',
        topic: 'Giao thoa ánh sáng khe Young',
        difficulty: i < 2 ? 'hieu' : 'van_dung',
        skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
        prompt: `Trong thí nghiệm khe Young: $\\lambda = ${c.lamNm}\\,\\text{nm}$, $a = ${fmt(c.a, 1)}\\,\\text{mm}$, $D = ${fmt(c.D, 1)}\\,\\text{m}$. Tính khoảng vân $i$ (đơn vị $\\text{mm}$).`,
        answer: iMm,
        unit: 'mm',
        decimals: 2,
        hints: ['Mẹo: đổi $\\lambda$ sang $\\mu\\text{m}$ rồi tính thẳng.', '$i = \\frac{\\lambda D}{a}$ ra đơn vị $\\text{mm}$.', `Tính $${fmt(lamUm, 2)} \\times ${fmt(c.D, 1)} \\div ${fmt(c.a, 1)}$.`],
        solution: {
          formulaAndUnits: '$i = \\frac{\\lambda D}{a}$ ($\\lambda$: $\\mu$m, $D$: m, $a$: mm $\\Rightarrow i$: mm).',
          summaryAndConversion: `**Đổi đơn vị:** $\\lambda = ${c.lamNm}\\,\\text{nm} = ${fmt(lamUm, 2)}\\,\\mu\\text{m}$.`,
          calculation: `$i = \\frac{${fmt(lamUm, 2)} \\cdot ${fmt(c.D, 1)}}{${fmt(c.a, 1)}} = ${fmt(iMm, 2)}\\,\\text{mm}$.`,
          finalAnswerAndTrap: `Chốt: **${fmt(iMm, 2)}** ($\\text{mm}$).`,
        },
      }),
    );
  });

  // 2-source mechanical interference (4 MC + 3 SA + 1 TF)
  const gtMech = [
    { d1: 12, d2: 18, lam: 3, kind: 'cực đại bậc 2' },
    { d1: 10, d2: 15, lam: 2, kind: 'cực tiểu' },
    { d1: 20, d2: 28, lam: 4, kind: 'cực đại bậc 2' },
    { d1: 14, d2: 17, lam: 2, kind: 'cực tiểu' },
  ];
  gtMech.forEach((c, i) => {
    const ratio = (c.d2 - c.d1) / c.lam;
    const isMax = Math.abs(ratio - Math.round(ratio)) < 1e-6;
    out.push(
      makeMc({
        id: `pf-c2-gt-mc-${i + 1}`,
        lessonId: 'c2-b12',
        chapter: 'ch2',
        topicId: 'c2-giao-thoa',
        topic: 'Giao thoa sóng cơ (2 nguồn cùng pha)',
        difficulty: 'biet',
        skills: ['chon-cong-thuc'],
        prompt: `Hai nguồn sóng kết hợp cùng pha có bước sóng $\\lambda = ${c.lam}\\,\\text{cm}$. Tại điểm $M$ cách hai nguồn $d_1 = ${c.d1}\\,\\text{cm}$, $d_2 = ${c.d2}\\,\\text{cm}$ là:`,
        correctIndex: (i % 4) as 0 | 1 | 2 | 3,
        correctText: isMax ? `cực đại giao thoa (bậc ${Math.round(ratio)})` : `cực tiểu giao thoa`,
        correctExp: `Đúng. $\\frac{d_2 - d_1}{\\lambda} = ${fmt(ratio, 1)}$ nên là ${isMax ? 'cực đại' : 'cực tiểu'}.`,
        distractors: isMax
          ? [
              { text: 'cực tiểu giao thoa', exp: 'Sai. Tỉ số là số nguyên nên phải là cực đại.' },
              { text: 'điểm đứng yên hoàn toàn', exp: 'Sai.' },
              { text: `cực đại bậc ${Math.round(ratio) + 1}`, exp: 'Sai bậc.' },
            ]
          : [
              { text: 'cực đại giao thoa bậc 2', exp: 'Sai. Tỉ số bán nguyên nên là cực tiểu.' },
              { text: 'cực đại trung tâm', exp: 'Sai.' },
              { text: 'dao động với biên độ gấp ba', exp: 'Sai.' },
            ],
        hints: ['Tính hiệu đường đi $d_2 - d_1$ rồi chia cho $\\lambda$.', 'Số nguyên → cực đại; bán nguyên ($k+0{,}5$) → cực tiểu.', `Tính $(${c.d2} - ${c.d1}) \\div ${c.lam}$.`],
        solution: {
          formulaAndUnits: 'Cực đại: $d_2 - d_1 = k\\lambda$; cực tiểu: $(k + 0{,}5)\\lambda$.',
          calculation: `$\\frac{${c.d2} - ${c.d1}}{${c.lam}} = ${fmt(ratio, 1)}$.`,
          finalAnswerAndTrap: `Chốt: **${isMax ? `cực đại bậc ${Math.round(ratio)}` : 'cực tiểu'}**.`,
        },
      }),
    );
  });

  // Count maxima between two same-phase sources
  const gtCount = [
    { AB: 10, lam: 4 }, // floor(10/4)=2 -> 2*2+1 = 5
    { AB: 14, lam: 4 }, // floor(14/4)=3 -> 7
    { AB: 18, lam: 4 }, // floor(18/4)=4 -> 9
  ];
  gtCount.forEach((c, i) => {
    const kMax = Math.floor((c.AB - 1e-9) / c.lam);
    const totalMax = 2 * kMax + 1;
    out.push(
      makeSa({
        id: `pf-c2-gt-cnt-${i + 1}`,
        lessonId: 'c2-b12',
        chapter: 'ch2',
        topicId: 'c2-giao-thoa',
        topic: 'Giao thoa sóng cơ (2 nguồn cùng pha)',
        difficulty: 'van_dung',
        skills: ['chon-cong-thuc', 'bien-doi'],
        prompt: `Hai nguồn cùng pha $A, B$ cách nhau $${c.AB}\\,\\text{cm}$, bước sóng $\\lambda = ${c.lam}\\,\\text{cm}$. Tính số điểm **cực đại** trên đoạn $AB$ (không kể 2 nguồn).`,
        answer: totalMax,
        unit: 'điểm',
        decimals: 0,
        hints: ['Kẹp bất đẳng thức $-AB < k\\lambda < AB$.', `Tính $-${c.AB}/${c.lam} < k < ${c.AB}/${c.lam}$.`, 'Đếm đủ số nguyên $k$ (nhớ cả $k = 0$!).'],
        solution: {
          formulaAndUnits: '$-\\frac{AB}{\\lambda} < k < \\frac{AB}{\\lambda}$.',
          calculation: `$-${fmt(c.AB / c.lam, 2)} < k < ${fmt(c.AB / c.lam, 2)} \\Rightarrow k \\in \\{-${kMax},\\dots,${kMax}\\}$ ($${totalMax}$ giá trị).`,
          finalAnswerAndTrap: `Chốt: **${totalMax}** điểm. Bẫy: hay quên vân trung tâm $k = 0$.`,
        },
      }),
    );
  });
  out.push(
    QuestionSchema.parse({
      id: 'pf-c2-gt-tf-1',
      lessonId: 'c2-b12b',
      chapter: 'ch2',
      topicId: 'c2-giao-thoa',
      topic: 'Giao thoa ánh sáng khe Young',
      difficulty: 'hieu',
      type: 'true_false',
      skills: ['doi-don-vi', 'chon-cong-thuc'],
      prompt: 'Trong thí nghiệm khe Young: $\\lambda = 0{,}6\\,\\mu\\text{m}$, $a = 1\\,\\text{mm}$, $D = 2\\,\\text{m}$. Xét tính Đúng/Sai:',
      statements: [
        { key: 'a', text: 'Khoảng vân trên màn là $i = 1{,}2\\,\\text{mm}$.', answer: true, level: 'biet', explanation: 'Đúng. $i = 0{,}6 \\cdot 2 / 1 = 1{,}2\\,\\text{mm}$.' },
        { key: 'b', text: 'Vân sáng bậc 3 cách vân trung tâm $3{,}6\\,\\text{mm}$.', answer: true, level: 'hieu', explanation: 'Đúng. $x_{s3} = 3i = 3{,}6\\,\\text{mm}$.' },
        { key: 'c', text: 'Vân tối thứ 2 cách vân trung tâm $3{,}0\\,\\text{mm}$.', answer: false, level: 'hieu', explanation: 'Sai. Vân tối thứ 2 là $1{,}5i = 1{,}8\\,\\text{mm}$ (KHÔNG phải $2{,}5i$).' },
        { key: 'd', text: 'Khoảng cách vân sáng bậc 3 và vân tối thứ 2 cùng phía là $1{,}8\\,\\text{mm}$.', answer: true, level: 'van_dung', explanation: 'Đúng. $|3{,}6 - 1{,}8| = 1{,}8\\,\\text{mm}$.' },
      ],
      correctAnswer: [true, true, false, true],
      hints: ['Dùng $i = \\lambda D / a$.', 'Vân tối thứ $n$ là $(n - 0{,}5)i$.', 'Cùng phía trừ nhau.'],
      solution: {
        formulaAndUnits: '$i = \\frac{\\lambda D}{a}$; $x_t = (n - 0{,}5)i$.',
        calculation: '$i = 1{,}2\\,\\text{mm}$; $x_{s3} = 3{,}6\\,\\text{mm}$; $x_{t2} = 1{,}8\\,\\text{mm}$.',
        finalAnswerAndTrap: 'Đáp án: **a) Đ · b) Đ · c) S · d) Đ**.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: false,
    }),
  );

  // c2-song-dung (+8)
  const sdCases = [
    { L: 60, n: 2 },
    { L: 90, n: 3 },
    { L: 80, n: 4 },
    { L: 100, n: 5 },
  ];
  sdCases.forEach((c, i) => {
    const lam = roundToDecimals((2 * c.L) / c.n, 1);
    out.push(
      makeSa({
        id: `pf-c2-sd-sa-${i + 1}`,
        lessonId: 'c2-b13',
        chapter: 'ch2',
        topicId: 'c2-song-dung',
        topic: 'Sóng dừng',
        difficulty: i < 2 ? 'hieu' : 'van_dung',
        skills: ['chon-cong-thuc', 'bien-doi'],
        prompt: `Sóng dừng trên dây dài $L = ${c.L}\\,\\text{cm}$ có hai đầu cố định, quan sát thấy **${c.n + 1} nút sóng** (kể cả 2 đầu). Tính bước sóng $\\lambda$ (đơn vị $\\text{cm}$).`,
        answer: lam,
        unit: 'cm',
        decimals: 0,
        hints: ['2 đầu cố định: số bụng $n =$ số nút $- 1$.', 'Dùng $\\lambda = \\frac{2L}{n}$.', `Tính $2 \\times ${c.L} \\div ${c.n}$.`],
        solution: {
          formulaAndUnits: '$L = n\\frac{\\lambda}{2}$; $n_{\\text{bụng}} = n_{\\text{nút}} - 1$.',
          calculation: `$n = ${c.n + 1} - 1 = ${c.n} \\Rightarrow \\lambda = \\frac{2 \\cdot ${c.L}}{${c.n}} = ${fmt(lam, 0)}\\,\\text{cm}$.`,
          finalAnswerAndTrap: `Chốt: **${fmt(lam, 0)}** ($\\text{cm}$). Bẫy: quên trừ 1 từ số nút.`,
        },
      }),
      makeMc({
        id: `pf-c2-sd-mc-${i + 1}`,
        lessonId: 'c2-b13',
        chapter: 'ch2',
        topicId: 'c2-song-dung',
        topic: 'Sóng dừng',
        difficulty: 'biet',
        skills: ['chon-cong-thuc'],
        prompt: `Một sợi dây hai đầu cố định có sóng dừng với **${c.n} bó sóng (bụng sóng)**. Tổng số nút sóng (kể cả 2 đầu dây) là:`,
        correctIndex: (i % 4) as 0 | 1 | 2 | 3,
        correctText: `${c.n + 1} nút`,
        correctExp: `Đúng. Với 2 đầu cố định: số nút = số bụng + 1 = ${c.n + 1}.`,
        distractors: [
          { text: `${c.n} nút`, exp: 'Sai. Đó là trường hợp 1 đầu cố định – 1 đầu tự do.' },
          { text: `${Math.max(1, c.n - 1)} nút`, exp: 'Sai. Thiếu 2 nút.' },
          { text: `${c.n * 2} nút`, exp: 'Sai. Đã nhân đôi.' },
        ],
        hints: ['Vẽ nhanh 1 bó sóng: có 1 bụng và 2 nút ở hai đầu.', 'Số nút = số bó + 1.', `Tính $${c.n} + 1$.`],
        solution: {
          formulaAndUnits: 'Hai đầu cố định: $n_{\\text{nút}} = n_{\\text{bụng}} + 1$.',
          finalAnswerAndTrap: `Chốt: **${c.n + 1} nút**.`,
        },
      }),
    );
  });

  // ----- CHƯƠNG 3: ĐIỆN TRƯỜNG (+4 => total 6) -----
  out.push(
    makeSa({
      id: 'pf-c3-E-sa-1',
      lessonId: 'c3-b18',
      chapter: 'ch3',
      topicId: 'c3-dien-truong-deu',
      topic: 'Điện trường đều',
      difficulty: 'hieu',
      skills: ['doi-don-vi', 'chon-cong-thuc'],
      prompt: 'Hai bản kim loại phẳng cách nhau $d = 2\\,\\text{cm}$ đặt dưới hiệu điện thế $U = 100\\,\\text{V}$. Tính cường độ điện trường đều $E$ giữa hai bản (đơn vị $\\text{V/m}$).',
      answer: 5000,
      unit: 'V/m',
      decimals: 0,
      hints: ['Đổi $d$ từ $\\text{cm}$ sang $\\text{m}$.', 'Dùng $E = U / d$.', 'Tính $100 \\div 0{,}02$.'],
      solution: {
        formulaAndUnits: '$E = \\frac{U}{d}$.',
        summaryAndConversion: '**Đổi đơn vị:** $d = 2\\,\\text{cm} = 0{,}02\\,\\text{m}$.',
        calculation: '$E = \\frac{100}{0{,}02} = 5000\\,\\text{V/m}$.',
        finalAnswerAndTrap: 'Chốt: **5000** ($\\text{V/m}$).',
      },
    }),
    makeSa({
      id: 'pf-c3-tu-sa-1',
      lessonId: 'c3-b21',
      chapter: 'ch3',
      topicId: 'c3-tu-dien',
      topic: 'Tụ điện',
      difficulty: 'hieu',
      skills: ['doi-don-vi', 'chon-cong-thuc'],
      prompt: 'Tụ điện có điện dung $C = 10\\,\\mu\\text{F}$ nạp dưới hiệu điện thế $U = 20\\,\\text{V}$. Tính năng lượng của tụ theo đơn vị $\\text{mJ}$ (milijun).',
      answer: 2,
      unit: 'mJ',
      decimals: 1,
      hints: ['Dùng $W = \\frac{1}{2}CU^2$ (đổi $C = 10^{-5}\\,\\text{F}$).', 'Tính ra Jun rồi nhân $1000$ sang $\\text{mJ}$.', '$W = 0{,}5 \\cdot 10^{-5} \\cdot 400 = 0{,}002\\,\\text{J}$.'],
      solution: {
        formulaAndUnits: '$W = \\frac{1}{2}CU^2$.',
        summaryAndConversion: '**Đổi đơn vị:** $C = 10\\,\\mu\\text{F} = 10 \\cdot 10^{-6}\\,\\text{F}$.',
        calculation: '$W = \\frac{1}{2} \\cdot 10^{-5} \\cdot 20^2 = 0{,}002\\,\\text{J} = 2\\,\\text{mJ}$.',
        finalAnswerAndTrap: 'Chốt: **2** ($\\text{mJ}$).',
      },
    }),
    makeMc({
      id: 'pf-c3-coul-mc-1',
      lessonId: 'c3-b16',
      chapter: 'ch3',
      topicId: 'c3-coulomb',
      topic: 'Lực tương tác giữa hai điện tích',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Nếu khoảng cách giữa hai điện tích điểm **tăng lên 2 lần** (giữ nguyên độ lớn điện tích), lực Coulomb sẽ:',
      correctIndex: 1,
      correctText: 'giảm 4 lần',
      correctExp: 'Đúng. $F \\propto 1/r^2$ nên tăng $r$ 2 lần thì $F$ giảm $2^2 = 4$ lần.',
      distractors: [
        { text: 'giảm 2 lần', exp: 'Sai. Quên bình phương $r$.' },
        { text: 'tăng 4 lần', exp: 'Sai. Khoảng cách tăng thì lực phải giảm.' },
        { text: 'không đổi', exp: 'Sai.' },
      ],
      hints: ['Nhìn mẫu số $r^2$ trong định luật Coulomb.', 'Khoảng cách càng xa lực càng yếu.', 'Tính $2^2 = 4$.'],
      solution: {
        formulaAndUnits: '$F = k\\frac{|q_1 q_2|}{\\varepsilon r^2} \\propto \\frac{1}{r^2}$.',
        finalAnswerAndTrap: 'Chốt: **giảm 4 lần**.',
      },
    }),
    makeMc({
      id: 'pf-c3-V-mc-1',
      lessonId: 'c3-b20',
      chapter: 'ch3',
      topicId: 'c3-dien-the',
      topic: 'Điện thế',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Đơn vị đo điện thế $V$ và hiệu điện thế $U$ trong hệ SI là:',
      correctIndex: 0,
      correctText: 'Vôn ($\\text{V}$)',
      correctExp: 'Đúng. Điện thế và hiệu điện thế đều đo bằng Vôn (V).',
      distractors: [
        { text: 'Cu-lông ($\\text{C}$)', exp: 'Sai. Đơn vị điện tích.' },
        { text: 'Fa-ra ($\\text{F}$)', exp: 'Sai. Đơn vị điện dung.' },
        { text: 'Vôn/mét ($\\text{V/m}$)', exp: 'Sai. Đơn vị cường độ điện trường.' },
      ],
      hints: ['Ghi nhớ đơn vị chuẩn bảng HK2.', 'Hiệu điện thế giống trên pin 1,5 V.', 'Chọn Vôn.'],
      solution: {
        formulaAndUnits: '$[V] = [U] = \\text{V}$.',
        finalAnswerAndTrap: 'Chốt: **Vôn (V)**.',
      },
    }),
  );

  // ----- CHƯƠNG 4: DÒNG ĐIỆN, MẠCH ĐIỆN (+4 => total 6) -----
  out.push(
    makeSa({
      id: 'pf-c4-om-sa-1',
      lessonId: 'c4-b23',
      chapter: 'ch4',
      topicId: 'c4-dien-tro',
      topic: 'Điện trở & Định luật Ôm',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Đặt hiệu điện thế $U = 12\\,\\text{V}$ vào hai đầu điện trở $R = 6\\,\\Omega$. Tính cường độ dòng điện $I$ (đơn vị $\\text{A}$).',
      answer: 2,
      unit: 'A',
      decimals: 0,
      hints: ['Dùng định luật Ôm $I = U/R$.', 'Tính $12 \\div 6$.', 'Đơn vị đều chuẩn SI.'],
      solution: {
        formulaAndUnits: '$I = \\frac{U}{R}$.',
        calculation: '$I = \\frac{12}{6} = 2\\,\\text{A}$.',
        finalAnswerAndTrap: 'Chốt: **2** ($\\text{A}$).',
      },
    }),
    makeSa({
      id: 'pf-c4-P-sa-1',
      lessonId: 'c4-b25',
      chapter: 'ch4',
      topicId: 'c4-cong-suat',
      topic: 'Năng lượng và công suất điện',
      difficulty: 'hieu',
      skills: ['chon-cong-thuc'],
      prompt: 'Một bóng đèn có ghi $220\\,\\text{V} - 110\\,\\text{W}$ hoạt động bình thường. Tính cường độ dòng điện qua đèn (đơn vị $\\text{A}$).',
      answer: 0.5,
      unit: 'A',
      decimals: 1,
      hints: ['Dùng $P = U \\cdot I \\Rightarrow I = P / U$.', 'Tính $110 \\div 220$.', 'Đáp số nhỏ hơn 1.'],
      solution: {
        formulaAndUnits: '$P = UI \\Rightarrow I = \\frac{P}{U}$.',
        calculation: '$I = \\frac{110}{220} = 0{,}5\\,\\text{A}$.',
        finalAnswerAndTrap: 'Chốt: **0,5** ($\\text{A}$).',
      },
    }),
    makeMc({
      id: 'pf-c4-U-mc-1',
      lessonId: 'c4-b24',
      chapter: 'ch4',
      topicId: 'c4-nguon-dien',
      topic: 'Nguồn điện',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Công thức tính hiệu điện thế mạch ngoài $U$ của nguồn điện có suất điện động $\\xi$ và điện trở trong $r$ là:',
      correctIndex: 2,
      correctText: '$U = \\xi - Ir$',
      correctExp: 'Đúng. Khi phát dòng điện, hiệu điện thế mạch ngoài giảm đi một lượng $Ir$.',
      distractors: [
        { text: '$U = \\xi + Ir$', exp: 'Sai. Dấu cộng chỉ dùng khi nguồn đang bị nạp.' },
        { text: '$U = \\frac{\\xi}{R + r}$', exp: 'Sai. Đó là cường độ dòng điện $I$.' },
        { text: '$U = \\xi \\cdot r$', exp: 'Sai.' },
      ],
      hints: ['Hiệu điện thế mạch ngoài luôn nhỏ hơn $\\xi$ một chút.', 'Lượng sụt áp trong nguồn là $Ir$.', 'Chọn dấu trừ.'],
      solution: {
        formulaAndUnits: '$U = \\xi - Ir = IR$.',
        finalAnswerAndTrap: 'Chốt: **$U = \\xi - Ir$**.',
      },
    }),
    makeMc({
      id: 'pf-c4-Q-mc-1',
      lessonId: 'c4-b25',
      chapter: 'ch4',
      topicId: 'c4-cong-suat',
      topic: 'Năng lượng và công suất điện',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Nhiệt lượng tỏa ra trên điện trở $R$ trong thời gian $t$ khi có dòng điện $I$ chạy qua là:',
      correctIndex: 0,
      correctText: '$Q = RI^2 t$',
      correctExp: 'Đúng. Định luật Jun–Len-xơ: $Q = RI^2 t$.',
      distractors: [
        { text: '$Q = R^2 I t$', exp: 'Sai. Bình phương phải nằm ở $I$, không phải $R$.' },
        { text: '$Q = RIt$', exp: 'Sai. Thiếu bình phương $I$.' },
        { text: '$Q = \\frac{R}{I^2} t$', exp: 'Sai.' },
      ],
      hints: ['Bình phương nằm ở cường độ dòng điện $I$.', 'Nhớ $P = RI^2$ rồi nhân thời gian $t$.', 'Chọn $RI^2 t$.'],
      solution: {
        formulaAndUnits: '$Q = RI^2 t$ ($\\text{J}$).',
        finalAnswerAndTrap: 'Chốt: **$Q = RI^2 t$**.',
      },
    }),

    // ----- CHẶNG 0 BỔ SUNG (9 câu -> đủ >= 2 câu cho cả 7 mô-đun 0.1–0.7) -----
    makeMc({
      id: 'pf-c0-alg-2',
      lessonId: 'c0-b02',
      chapter: 'ch0',
      topicId: 'c0-bien-doi',
      topic: 'Biến đổi công thức',
      difficulty: 'biet',
      skills: ['bien-doi'],
      prompt: 'Từ công thức $\\omega = \\frac{2\\pi}{T}$, rút ra biểu thức tính chu kì $T$:',
      correctIndex: 0,
      correctText: '$T = \\frac{2\\pi}{\\omega}$',
      correctExp: 'Đúng. Đổi chéo $T$ và $\\omega$ cho nhau.',
      distractors: [
        { text: '$T = 2\\pi\\omega$', exp: 'Sai. Phải chia cho $\\omega$.' },
        { text: '$T = \\frac{\\omega}{2\\pi}$', exp: 'Sai. Đó là tần số $f$.' },
        { text: '$T = \\frac{\\pi}{\\omega}$', exp: 'Sai. Thiếu hệ số $2$.' },
      ],
      hints: ['Nhân chéo $\\omega T = 2\\pi$.', 'Chia hai vế cho $\\omega$.', 'Chọn $2\\pi / \\omega$.'],
      solution: {
        formulaAndUnits: '$\\omega = \\frac{2\\pi}{T} \\Leftrightarrow T = \\frac{2\\pi}{\\omega}$.',
        finalAnswerAndTrap: 'Chốt: **$T = 2\\pi/\\omega$**. Bẫy: hay viết nhầm $\\omega/(2\\pi)$ (đó là $f$).',
      },
    }),
    makeSa({
      id: 'pf-c0-graph-1',
      lessonId: 'c0-b04',
      chapter: 'ch0',
      topicId: 'c0-do-thi',
      topic: 'Đọc đồ thị',
      difficulty: 'biet',
      skills: ['doc-do-thi'],
      prompt: 'Quan sát đồ thị li độ $x$ theo thời gian $t$ bên dưới. Giá trị cực đại (biên độ $A$) trên trục tung là bao nhiêu $\\text{cm}$?',
      figure: { kind: 'xt', A: 6, T: 0.4, phiRad: 0, unitX: 'cm', cycles: 2, caption: 'Đồ thị x–t mẫu (Chặng 0.4)' },
      answer: 6,
      unit: 'cm',
      decimals: 0,
      hints: ['Nhìn trục dọc $x$ (cm).', 'Đọc đỉnh cao nhất của đường cong.', 'Đỉnh đạt mức $+6\\,\\text{cm}$.'],
      solution: {
        formulaAndUnits: 'Biên độ $A = x_{\\max}$ đọc trên trục tung.',
        finalAnswerAndTrap: 'Chốt: **6** ($\\text{cm}$). Bẫy: đọc khoảng từ $-6$ đến $+6$ (ra $12\\,\\text{cm}$ là $L = 2A$).',
      },
    }),
    makeSa({
      id: 'pf-c0-graph-2',
      lessonId: 'c0-b04',
      chapter: 'ch0',
      topicId: 'c0-do-thi',
      topic: 'Đọc đồ thị',
      difficulty: 'hieu',
      skills: ['doc-do-thi'],
      prompt: 'Từ cùng đồ thị $x-t$ bên dưới, hãy đọc chu kì dao động $T$ (đơn vị $\\text{s}$).',
      figure: { kind: 'xt', A: 6, T: 0.4, phiRad: 0, unitX: 'cm', cycles: 2, caption: 'Khoảng thời gian giữa 2 đỉnh liên tiếp là 1 chu kì T' },
      answer: 0.4,
      unit: 's',
      decimals: 1,
      hints: ['Nhìn trục ngang $t$ (giây).', 'Chu kì $T$ là thời gian từ 1 đỉnh đến đỉnh kế tiếp.', 'Từ $t = 0$ đến $t = 0{,}4\\,\\text{s}$ là 1 vòng đầy đủ.'],
      solution: {
        formulaAndUnits: 'Chu kì $T$ = khoảng cách ngang giữa 2 đỉnh liên tiếp.',
        finalAnswerAndTrap: 'Chốt: **0,4** ($\\text{s}$). Bẫy: đọc nhầm $0{,}2\\,\\text{s}$ (mới đi nửa chu kì).',
      },
    }),
    makeSa({
      id: 'pf-c0-vec-1',
      lessonId: 'c0-b05',
      chapter: 'ch0',
      topicId: 'c0-vecto',
      topic: 'Vectơ',
      difficulty: 'biet',
      skills: ['bien-doi'],
      prompt: 'Hai vectơ lực cùng phương, **cùng chiều** có độ lớn $F_1 = 6\\,\\text{N}$ và $F_2 = 4\\,\\text{N}$. Tính độ lớn hợp lực $F$ (đơn vị $\\text{N}$).',
      answer: 10,
      unit: 'N',
      decimals: 0,
      hints: ['Cùng chiều thì cộng thẳng độ lớn.', 'Dùng $F = F_1 + F_2$.', 'Tính $6 + 4$.'],
      solution: {
        formulaAndUnits: 'Cùng chiều: $F = F_1 + F_2$.',
        calculation: '$F = 6 + 4 = 10\\,\\text{N}$.',
        finalAnswerAndTrap: 'Chốt: **10** ($\\text{N}$).',
      },
    }),
    makeSa({
      id: 'pf-c0-vec-2',
      lessonId: 'c0-b05',
      chapter: 'ch0',
      topicId: 'c0-vecto',
      topic: 'Vectơ',
      difficulty: 'hieu',
      skills: ['bien-doi'],
      prompt: 'Hai vectơ **vuông góc** nhau có độ lớn $a = 3$ và $b = 4$. Tính độ lớn vectơ tổng $c = \\sqrt{a^2 + b^2}$.',
      answer: 5,
      unit: 'đv',
      decimals: 0,
      hints: ['Hai vectơ vuông góc dùng định lí Pythagoras.', 'Tính $3^2 + 4^2 = 25$.', 'Lấy căn bậc hai của $25$.'],
      solution: {
        formulaAndUnits: 'Vuông góc: $c = \\sqrt{a^2 + b^2}$.',
        calculation: '$c = \\sqrt{9 + 16} = \\sqrt{25} = 5$.',
        finalAnswerAndTrap: 'Chốt: **5**. Bẫy: cộng thẳng $3 + 4 = 7$ (sai khi vuông góc).',
      },
    }),
    makeSa({
      id: 'pf-c0-mech-1',
      lessonId: 'c0-b06',
      chapter: 'ch0',
      topicId: 'c0-co-hoc-10',
      topic: 'Cơ học lớp 10',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Vật khối lượng $m = 2\\,\\text{kg}$ chịu tác dụng hợp lực $F = 10\\,\\text{N}$. Tính độ lớn gia tốc $a$ của vật (đơn vị $\\text{m/s}^2$).',
      answer: 5,
      unit: 'm/s²',
      decimals: 0,
      hints: ['Dùng định luật II Newton $F = ma$.', 'Rút ra $a = F/m$.', 'Tính $10 \\div 2$.'],
      solution: {
        formulaAndUnits: '$F = ma \\Rightarrow a = \\frac{F}{m}$.',
        calculation: '$a = \\frac{10}{2} = 5\\,\\text{m/s}^2$.',
        finalAnswerAndTrap: 'Chốt: **5** ($\\text{m/s}^2$).',
      },
    }),
    makeSa({
      id: 'pf-c0-mech-2',
      lessonId: 'c0-b06',
      chapter: 'ch0',
      topicId: 'c0-co-hoc-10',
      topic: 'Cơ học lớp 10',
      difficulty: 'hieu',
      skills: ['chon-cong-thuc'],
      prompt: 'Một vật khối lượng $m = 1\\,\\text{kg}$ chuyển động với vận tốc $v = 4\\,\\text{m/s}$. Tính động năng $W_d$ của vật (đơn vị $\\text{J}$).',
      answer: 8,
      unit: 'J',
      decimals: 0,
      hints: ['Dùng $W_d = \\frac{1}{2}mv^2$.', 'Nhớ bình phương vận tốc $v$!', 'Tính $0{,}5 \\times 1 \\times 16$.'],
      solution: {
        formulaAndUnits: '$W_d = \\frac{1}{2}mv^2$.',
        calculation: '$W_d = 0{,}5 \\cdot 1 \\cdot 4^2 = 8\\,\\text{J}$.',
        finalAnswerAndTrap: 'Chốt: **8** ($\\text{J}$). Bẫy: quên bình phương $v$ hoặc quên $\\frac{1}{2}$.',
      },
    }),
    makeMc({
      id: 'pf-c0-elec-1',
      lessonId: 'c0-b07',
      chapter: 'ch0',
      topicId: 'c0-dien-thcs',
      topic: 'Điện cơ bản THCS',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Mắc hai điện trở $R_1 = 3\\,\\Omega$ và $R_2 = 7\\,\\Omega$ **nối tiếp** nhau. Điện trở tương đương của đoạn mạch là:',
      correctIndex: 1,
      correctText: '$10\\,\\Omega$',
      correctExp: 'Đúng. Nối tiếp: $R_{\\text{nt}} = R_1 + R_2 = 3 + 7 = 10\\,\\Omega$.',
      distractors: [
        { text: '$2{,}1\\,\\Omega$', exp: 'Sai. Đó là mắc song song.' },
        { text: '$4\\,\\Omega$', exp: 'Sai.' },
        { text: '$21\\,\\Omega$', exp: 'Sai.' },
      ],
      hints: ['Mắc nối tiếp thì cộng thẳng hai điện trở.', 'Tính $3 + 7$.', 'Chọn $10\\,\\Omega$.'],
      solution: {
        formulaAndUnits: '$R_{\\text{nt}} = R_1 + R_2$.',
        calculation: '$R_{\\text{nt}} = 3 + 7 = 10\\,\\Omega$.',
        finalAnswerAndTrap: 'Chốt: **$10\\,\\Omega$**.',
      },
    }),
    makeSa({
      id: 'pf-c0-elec-2',
      lessonId: 'c0-b07',
      chapter: 'ch0',
      topicId: 'c0-dien-thcs',
      topic: 'Điện cơ bản THCS',
      difficulty: 'hieu',
      skills: ['chon-cong-thuc'],
      prompt: 'Mắc hai điện trở giống nhau $R_1 = R_2 = 8\\,\\Omega$ **song song** nhau. Tính điện trở tương đương của đoạn mạch (đơn vị $\\Omega$).',
      answer: 4,
      unit: 'Ω',
      decimals: 0,
      hints: ['Mắc song song: $R_{\\text{ss}} = \\frac{R_1 R_2}{R_1 + R_2}$.', 'Hai điện trở giống nhau thì chia đôi.', 'Tính $8 \\div 2$.'],
      solution: {
        formulaAndUnits: '$R_{\\text{ss}} = \\frac{R_1 R_2}{R_1 + R_2}$.',
        calculation: '$R_{\\text{ss}} = \\frac{8 \\cdot 8}{8 + 8} = 4\\,\\Omega$.',
        finalAnswerAndTrap: 'Chốt: **4** ($\\Omega$).',
      },
    }),
  );

  return out;
}

// =====================================================================
// OFFICIAL EXAM-ONLY QUESTIONS (examPoolOnly: true) — EXACTLY 40 ITEMS
// 20 items for giua-ki-1-2026 + 20 items for cuoi-ki-1-2026
// =====================================================================
function buildExamOnlyQuestions(): Question[] {
  const out: Question[] = [];

  // ----------------- GIỮA KÌ I 2026–2027 (20 câu · 100% Ch.1) -----------------
  // c1-dddh: 2 MC biet, 1 SA hieu
  out.push(
    makeMc({
      id: 'exam-giua-ki-1-2026-c1-dddh-mc1',
      lessonId: 'c1-b01',
      chapter: 'ch1',
      topicId: 'c1-dddh',
      topic: 'Dao động điều hoà',
      difficulty: 'biet',
      skills: ['doc-de'],
      prompt: 'Phương trình li độ của một vật dao động điều hòa là $x = 6\\cos(5\\pi t - \\frac{\\pi}{4})\\,(\\text{cm})$. Pha ban đầu của dao động là:',
      correctIndex: 1,
      correctText: '$-\\frac{\\pi}{4}\\,\\text{rad}$',
      correctExp: 'Đúng. Lấy cả dấu trừ đứng trước $\\frac{\\pi}{4}$.',
      distractors: [
        { text: '$\\frac{\\pi}{4}\\,\\text{rad}$', exp: 'Sai. Bỏ mất dấu trừ.' },
        { text: '$5\\pi\\,\\text{rad}$', exp: 'Sai. Đó là tần số góc $\\omega$.' },
        { text: '$6\\,\\text{rad}$', exp: 'Sai. Đó là biên độ $A$.' },
      ],
      hints: ['Đối chiếu $x = A\\cos(\\omega t + \\varphi)$.', 'Pha ban đầu $\\varphi$ là hằng số trong ngoặc.', 'Chú ý dấu âm!'],
      solution: { formulaAndUnits: '$x = A\\cos(\\omega t + \\varphi)$.', finalAnswerAndTrap: 'Chốt: **$-\\pi/4$ rad**. Bẫy: quên dấu trừ.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-giua-ki-1-2026-c1-dddh-mc2',
      lessonId: 'c1-b01',
      chapter: 'ch1',
      topicId: 'c1-dddh',
      topic: 'Dao động điều hoà',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Vật dao động điều hòa trên đoạn thẳng dài $16\\,\\text{cm}$. Biên độ dao động của vật bằng:',
      correctIndex: 2,
      correctText: '$8\\,\\text{cm}$',
      correctExp: 'Đúng. $A = L/2 = 16/2 = 8\\,\\text{cm}$.',
      distractors: [
        { text: '$16\\,\\text{cm}$', exp: 'Sai. Đây là chiều dài quỹ đạo $L$.' },
        { text: '$4\\,\\text{cm}$', exp: 'Sai. Đã chia 4.' },
        { text: '$32\\,\\text{cm}$', exp: 'Sai. Đã nhân đôi.' },
      ],
      hints: ['$L = 2A$.', 'Chia đôi $16$.', 'Chọn $8\\,\\text{cm}$.'],
      solution: { formulaAndUnits: '$A = L/2$.', calculation: '$A = 16/2 = 8\\,\\text{cm}$.', finalAnswerAndTrap: 'Chốt: **$8\\,\\text{cm}$**.' },
      examPoolOnly: true,
    }),
    makeSa({
      id: 'exam-giua-ki-1-2026-c1-dddh-sa1',
      lessonId: 'c1-b01',
      chapter: 'ch1',
      topicId: 'c1-dddh',
      topic: 'Dao động điều hoà',
      difficulty: 'hieu',
      skills: ['chon-cong-thuc'],
      prompt: 'Một vật dao động điều hòa với phương trình $x = 5\\cos(4\\pi t)\\,(\\text{cm})$. Tính quãng đường vật đi được sau đúng **1 chu kì** (đơn vị $\\text{cm}$).',
      answer: 20,
      unit: 'cm',
      decimals: 0,
      hints: ['Biên độ $A = 5\\,\\text{cm}$.', '$S_{1T} = 4A$.', 'Tính $4 \\times 5$.'],
      solution: { formulaAndUnits: '$S_{1T} = 4A$.', calculation: '$S = 4 \\cdot 5 = 20\\,\\text{cm}$.', finalAnswerAndTrap: 'Chốt: **20** ($\\text{cm}$).' },
      examPoolOnly: true,
    }),

    // c1-mo-ta: 2 MC biet, 1 MC vd, 1 SA vd
    makeMc({
      id: 'exam-giua-ki-1-2026-c1-mo-ta-mc1',
      lessonId: 'c1-b02',
      chapter: 'ch1',
      topicId: 'c1-mo-ta',
      topic: 'Mô tả dao động điều hoà',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Đơn vị đo của tần số góc $\\omega$ trong hệ SI là:',
      correctIndex: 0,
      correctText: '$\\text{rad/s}$',
      correctExp: 'Đúng. Tần số góc đo bằng radian trên giây.',
      distractors: [
        { text: '$\\text{Hz}$', exp: 'Sai. Đơn vị tần số $f$.' },
        { text: '$\\text{s}$', exp: 'Sai. Đơn vị chu kì $T$.' },
        { text: '$\\text{rad}$', exp: 'Sai. Đơn vị pha dao động.' },
      ],
      hints: ['Trong $\\omega t$, đơn vị kết quả phải là rad.', 'Chia cho $t$ (s).', 'Chọn rad/s.'],
      solution: { formulaAndUnits: '$[\\omega] = \\text{rad/s}$.', finalAnswerAndTrap: 'Chốt: **rad/s**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-giua-ki-1-2026-c1-mo-ta-mc2',
      lessonId: 'c1-b02',
      chapter: 'ch1',
      topicId: 'c1-mo-ta',
      topic: 'Mô tả dao động điều hoà',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Vật dao động có chu kì $T = 0{,}5\\,\\text{s}$. Tần số dao động $f$ là:',
      correctIndex: 3,
      correctText: '$2\\,\\text{Hz}$',
      correctExp: 'Đúng. $f = 1/T = 1/0{,}5 = 2\\,\\text{Hz}$.',
      distractors: [
        { text: '$0{,}5\\,\\text{Hz}$', exp: 'Sai. Giữ nguyên chu kì.' },
        { text: '$4\\,\\text{Hz}$', exp: 'Sai.' },
        { text: '$1\\,\\text{Hz}$', exp: 'Sai.' },
      ],
      hints: ['$f = 1/T$.', 'Nghịch đảo $0{,}5$.', 'Tính $1 \\div 0{,}5$.'],
      solution: { formulaAndUnits: '$f = 1/T$.', calculation: '$f = 1/0{,}5 = 2\\,\\text{Hz}$.', finalAnswerAndTrap: 'Chốt: **$2\\,\\text{Hz}$**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-giua-ki-1-2026-c1-mo-ta-mc3',
      lessonId: 'c1-b02',
      chapter: 'ch1',
      topicId: 'c1-mo-ta',
      topic: 'Mô tả dao động điều hoà',
      difficulty: 'van_dung',
      skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
      prompt: 'Một chất điểm thực hiện $300$ dao động toàn phần trong $2{,}5$ phút. Tần số góc $\\omega$ của chất điểm là:',
      correctIndex: 1,
      correctText: '$4\\pi\\,\\text{rad/s}$',
      correctExp: 'Đúng. $\\Delta t = 150\\,\\text{s} \\Rightarrow T = 0{,}5\\,\\text{s} \\Rightarrow \\omega = 2\\pi/0{,}5 = 4\\pi\\,\\text{rad/s}$.',
      distractors: [
        { text: '$2\\pi\\,\\text{rad/s}$', exp: 'Sai. Thiếu hệ số 2.' },
        { text: '$\\pi\\,\\text{rad/s}$', exp: 'Sai.' },
        { text: '$8\\pi\\,\\text{rad/s}$', exp: 'Sai.' },
      ],
      hints: ['Đổi $2{,}5$ phút $= 150\\,\\text{s}$.', 'Tính $f = N/\\Delta t = 2\\,\\text{Hz}$.', 'Dùng $\\omega = 2\\pi f$.'],
      solution: {
        formulaAndUnits: '$f = \\frac{N}{\\Delta t}$; $\\omega = 2\\pi f$.',
        summaryAndConversion: '**Đổi đơn vị:** $\\Delta t = 2{,}5 \\cdot 60 = 150\\,\\text{s}$.',
        calculation: '$f = 300/150 = 2\\,\\text{Hz} \\Rightarrow \\omega = 4\\pi\\,\\text{rad/s}$.',
        finalAnswerAndTrap: 'Chốt: **$4\\pi$ rad/s**.',
      },
      examPoolOnly: true,
    }),
    makeSa({
      id: 'exam-giua-ki-1-2026-c1-mo-ta-sa1',
      lessonId: 'c1-b02',
      chapter: 'ch1',
      topicId: 'c1-mo-ta',
      topic: 'Mô tả dao động điều hoà',
      difficulty: 'van_dung',
      skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
      prompt: 'Một vật thực hiện $150$ dao động toàn phần trong thời gian $1$ phút $15$ giây. Tính chu kì dao động $T$ (đơn vị $\\text{s}$).',
      answer: 0.5,
      unit: 's',
      decimals: 1,
      hints: ['Đổi 1 phút 15 giây = 75 giây.', '$T = \\Delta t / N$.', 'Tính $75 \\div 150$.'],
      solution: {
        formulaAndUnits: '$T = \\frac{\\Delta t}{N}$.',
        summaryAndConversion: '**Đổi đơn vị:** $\\Delta t = 60 + 15 = 75\\,\\text{s}$.',
        calculation: '$T = 75/150 = 0{,}5\\,\\text{s}$.',
        finalAnswerAndTrap: 'Chốt: **0,5** ($\\text{s}$).',
      },
      examPoolOnly: true,
    }),

    // c1-van-toc-gia-toc: 2 MC biet, 1 TF hieu (xt SVG), 1 SA hieu
    makeMc({
      id: 'exam-giua-ki-1-2026-c1-vg-mc1',
      lessonId: 'c1-b03',
      chapter: 'ch1',
      topicId: 'c1-van-toc-gia-toc',
      topic: 'Vận tốc, gia tốc trong DĐĐH',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Vận tốc trong dao động điều hòa biến thiên:',
      correctIndex: 0,
      correctText: 'sớm pha $\\frac{\\pi}{2}$ so với li độ',
      correctExp: 'Đúng. $v$ sớm pha $\\pi/2$ so với $x$; $a$ ngược pha với $x$.',
      distractors: [
        { text: 'trễ pha $\\frac{\\pi}{2}$ so với li độ', exp: 'Sai. Ngược dấu.' },
        { text: 'cùng pha với li độ', exp: 'Sai.' },
        { text: 'ngược pha với li độ', exp: 'Sai. Đó là gia tốc $a$.' },
      ],
      hints: ['Đạo hàm $\\cos$ ra $-\\sin$ = $\\cos(\\dots + \\pi/2)$.', 'Nhớ thứ tự trễ → sớm: $x \\to v \\to a$.', 'Chọn sớm pha $\\pi/2$.'],
      solution: { formulaAndUnits: '$v = \\omega A\\cos(\\omega t + \\varphi + \\pi/2)$.', finalAnswerAndTrap: 'Chốt: **sớm pha $\\pi/2$**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-giua-ki-1-2026-c1-vg-mc2',
      lessonId: 'c1-b03',
      chapter: 'ch1',
      topicId: 'c1-van-toc-gia-toc',
      topic: 'Vận tốc, gia tốc trong DĐĐH',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Công thức liên hệ đúng giữa gia tốc $a$ và li độ $x$ trong dao động điều hòa là:',
      correctIndex: 2,
      correctText: '$a = -\\omega^2 x$',
      correctExp: 'Đúng. Gia tốc luôn tỉ lệ và trái dấu với li độ.',
      distractors: [
        { text: '$a = \\omega^2 x$', exp: 'Sai. Thiếu dấu trừ.' },
        { text: '$a = -\\omega x$', exp: 'Sai. Thiếu bình phương $\\omega$.' },
        { text: '$a = -\\omega x^2$', exp: 'Sai.' },
      ],
      hints: ['Gia tốc kéo vật về VTCB nên có dấu âm.', 'Hệ số là $\\omega^2$.', 'Chọn $a = -\\omega^2 x$.'],
      solution: { formulaAndUnits: '$a = -\\omega^2 x$.', finalAnswerAndTrap: 'Chốt: **$a = -\\omega^2 x$**.' },
      examPoolOnly: true,
    }),
    QuestionSchema.parse({
      id: 'exam-giua-ki-1-2026-c1-vg-tf1',
      lessonId: 'c1-b04',
      chapter: 'ch1',
      topicId: 'c1-van-toc-gia-toc',
      topic: 'Vận tốc, gia tốc trong DĐĐH',
      difficulty: 'hieu',
      type: 'true_false',
      skills: ['doc-do-thi', 'chon-cong-thuc', 'bam-may'],
      prompt: 'Một vật dao động điều hòa có đồ thị li độ $x$ theo thời gian $t$ như hình vẽ (lấy $\\pi^2 \\approx 10$). Xét tính Đúng/Sai của các nhận định:',
      figure: { kind: 'xt', A: 5, T: 1.0, phiRad: 0, unitX: 'cm', cycles: 2, caption: 'Đồ thị x–t của vật (A = 5 cm, T = 1,0 s)' },
      statements: [
        { key: 'a', text: 'Tại thời điểm $t = 0$, vật đang ở vị trí biên dương $x = +5\\,\\text{cm}$.', answer: true, level: 'biet', explanation: 'Đúng. Đọc trực tiếp từ đồ thị tại $t = 0$.' },
        { key: 'b', text: 'Tần số góc của dao động là $\\omega = 2\\pi\\,\\text{rad/s}$.', answer: true, level: 'hieu', explanation: 'Đúng. $\\omega = 2\\pi/T = 2\\pi/1 = 2\\pi\\,\\text{rad/s}$.' },
        { key: 'c', text: 'Tốc độ cực đại của vật là $5\\pi\\,\\text{cm/s}$.', answer: false, level: 'hieu', explanation: 'Sai. $v_{\\max} = \\omega A = 2\\pi \\cdot 5 = 10\\pi\\,\\text{cm/s}$.' },
        { key: 'd', text: 'Độ lớn gia tốc cực đại của vật xấp xỉ $2\\,\\text{m/s}^2$.', answer: true, level: 'van_dung', explanation: 'Đúng. $a_{\\max} = (2\\pi)^2 \\cdot 0{,}05 = 4 \\cdot 10 \\cdot 0{,}05 = 2\\,\\text{m/s}^2$.' },
      ],
      correctAnswer: [true, true, false, true],
      hints: ['Đọc $A = 5\\,\\text{cm}$, $T = 1\\,\\text{s}$.', '$v_{\\max} = \\omega A$.', 'Đổi $A = 0{,}05\\,\\text{m}$ khi tính $a_{\\max}$ theo $\\text{m/s}^2$.'],
      solution: {
        formulaAndUnits: '$\\omega = 2\\pi/T$; $v_{\\max} = \\omega A$; $a_{\\max} = \\omega^2 A$.',
        summaryAndConversion: '$A = 5\\,\\text{cm} = 0{,}05\\,\\text{m}$; $T = 1\\,\\text{s}$.',
        calculation: '$\\omega = 2\\pi\\,\\text{rad/s}$; $v_{\\max} = 10\\pi\\,\\text{cm/s}$; $a_{\\max} = 40 \\cdot 0{,}05 = 2\\,\\text{m/s}^2$.',
        finalAnswerAndTrap: 'Đáp án: **a) Đ · b) Đ · c) S · d) Đ**.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: true,
    }),
    makeSa({
      id: 'exam-giua-ki-1-2026-c1-vg-sa1',
      lessonId: 'c1-b03',
      chapter: 'ch1',
      topicId: 'c1-van-toc-gia-toc',
      topic: 'Vận tốc, gia tốc trong DĐĐH',
      difficulty: 'hieu',
      skills: ['chon-cong-thuc'],
      prompt: 'Vật dao động điều hòa có $\\omega = 5\\,\\text{rad/s}$. Tại thời điểm li độ $x = -4\\,\\text{cm}$, tính gia tốc $a$ của vật (đơn vị $\\text{cm/s}^2$, chú ý dấu).',
      answer: 100,
      unit: 'cm/s²',
      decimals: 0,
      hints: ['Dùng $a = -\\omega^2 x$.', 'Chú ý hai dấu trừ nhân nhau thành dấu cộng!', 'Tính $-25 \\times (-4)$.'],
      solution: { formulaAndUnits: '$a = -\\omega^2 x$.', calculation: '$a = -5^2 \\cdot (-4) = +100\\,\\text{cm/s}^2$.', finalAnswerAndTrap: 'Chốt: **100** ($\\text{cm/s}^2$). Bẫy: hay viết nhầm $-100$.' },
      examPoolOnly: true,
    }),

    // c1-nang-luong: 2 MC biet, 1 MC vd, 1 TF hieu, 1 SA vd
    makeMc({
      id: 'exam-giua-ki-1-2026-c1-nl-mc1',
      lessonId: 'c1-b05',
      chapter: 'ch1',
      topicId: 'c1-nang-luong',
      topic: 'Động năng, thế năng & Con lắc',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Cơ năng của con lắc lò xo có độ cứng $k$ dao động với biên độ $A$ là:',
      correctIndex: 1,
      correctText: '$W = \\frac{1}{2}kA^2$',
      correctExp: 'Đúng. Cơ năng bảo toàn nếu bỏ qua ma sát.',
      distractors: [
        { text: '$W = kA^2$', exp: 'Sai. Thiếu hệ số $\\frac{1}{2}$.' },
        { text: '$W = \\frac{1}{2}kA$', exp: 'Sai. Thiếu bình phương $A$.' },
        { text: '$W = \\frac{1}{2}mA^2$', exp: 'Sai. Nhầm $k$ thành $m$.' },
      ],
      hints: ['Tương tự thế năng đàn hồi cực đại.', 'Có hệ số $\\frac{1}{2}$ và $A^2$.', 'Chọn $\\frac{1}{2}kA^2$.'],
      solution: { formulaAndUnits: '$W = \\frac{1}{2}kA^2$.', finalAnswerAndTrap: 'Chốt: **$\\frac{1}{2}kA^2$**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-giua-ki-1-2026-c1-nl-mc2',
      lessonId: 'c1-b05',
      chapter: 'ch1',
      topicId: 'c1-nang-luong',
      topic: 'Động năng, thế năng & Con lắc',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Trong suốt quá trình dao động điều hòa (bỏ qua ma sát), đại lượng nào **không đổi**?',
      correctIndex: 3,
      correctText: 'Cơ năng của vật',
      correctExp: 'Đúng. Động năng và thế năng biến thiên ngược chiều nhau, tổng cơ năng bảo toàn.',
      distractors: [
        { text: 'Động năng của vật', exp: 'Sai. Thay đổi theo $v^2$.' },
        { text: 'Thế năng của vật', exp: 'Sai. Thay đổi theo $x^2$.' },
        { text: 'Li độ của vật', exp: 'Sai.' },
      ],
      hints: ['$W = W_d + W_t$.', 'Khi $W_d$ giảm thì $W_t$ tăng.', 'Tổng $W$ luôn hằng số.'],
      solution: { formulaAndUnits: '$W = W_d + W_t = \\text{const}$.', finalAnswerAndTrap: 'Chốt: **Cơ năng**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-giua-ki-1-2026-c1-nl-mc3',
      lessonId: 'c1-b07',
      chapter: 'ch1',
      topicId: 'c1-nang-luong',
      topic: 'Động năng, thế năng & Con lắc',
      difficulty: 'van_dung',
      skills: ['chon-cong-thuc', 'bien-doi'],
      prompt: 'Tại vị trí vật có li độ $x = \\frac{A}{2}$, tỉ số giữa động năng và thế năng $\\frac{W_d}{W_t}$ là:',
      correctIndex: 2,
      correctText: '$3$',
      correctExp: 'Đúng. $W_t = \\frac{1}{4}W \\Rightarrow W_d = \\frac{3}{4}W \\Rightarrow W_d/W_t = 3$.',
      distractors: [
        { text: '$1$', exp: 'Sai. $W_d = W_t$ tại $x = \\pm A/\\sqrt{2}$.' },
        { text: '$2$', exp: 'Sai.' },
        { text: '$4$', exp: 'Sai. Đó là $W/W_t$.' },
      ],
      hints: ['$W_t / W = (x/A)^2 = 1/4$.', 'Vậy $W_d / W = 3/4$.', 'Chia $3/4$ cho $1/4$.'],
      solution: { formulaAndUnits: '$\\frac{W_d}{W_t} = \\frac{A^2}{x^2} - 1$.', calculation: '$\\frac{W_d}{W_t} = 4 - 1 = 3$.', finalAnswerAndTrap: 'Chốt: **3**.' },
      examPoolOnly: true,
    }),
    QuestionSchema.parse({
      id: 'exam-giua-ki-1-2026-c1-nl-tf1',
      lessonId: 'c1-b07',
      chapter: 'ch1',
      topicId: 'c1-nang-luong',
      topic: 'Động năng, thế năng & Con lắc',
      difficulty: 'hieu',
      type: 'true_false',
      skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
      prompt: 'Một con lắc lò xo có $k = 50\\,\\text{N/m}$, vật $m = 0{,}5\\,\\text{kg}$ dao động với biên độ $A = 6\\,\\text{cm}$. Xét tính Đúng/Sai:',
      statements: [
        { key: 'a', text: 'Tần số góc dao động của con lắc là $10\\,\\text{rad/s}$.', answer: true, level: 'biet', explanation: 'Đúng. $\\omega = \\sqrt{50/0{,}5} = 10\\,\\text{rad/s}$.' },
        { key: 'b', text: 'Cơ năng của con lắc là $0{,}09\\,\\text{J}$.', answer: true, level: 'hieu', explanation: 'Đúng. $W = 0{,}5 \\cdot 50 \\cdot 0{,}06^2 = 0{,}09\\,\\text{J}$.' },
        { key: 'c', text: 'Động năng cực đại bằng $0{,}09\\,\\text{J}$.', answer: true, level: 'hieu', explanation: 'Đúng. $W_{d\\max} = W = 0{,}09\\,\\text{J}$.' },
        { key: 'd', text: 'Khi đi qua biên dương, động năng đạt giá trị cực đại.', answer: false, level: 'van_dung', explanation: 'Sai. Ở biên $v = 0$ nên động năng bằng $0$ (thế năng cực đại).' },
      ],
      correctAnswer: [true, true, true, false],
      hints: ['Đổi $A = 0{,}06\\,\\text{m}$.', 'Tính $W = \\frac{1}{2}kA^2$.', 'Nhớ ở biên tốc độ bằng 0.'],
      solution: {
        formulaAndUnits: '$\\omega = \\sqrt{k/m}$; $W = \\frac{1}{2}kA^2$.',
        calculation: '$\\omega = 10\\,\\text{rad/s}$; $W = 0{,}09\\,\\text{J}$.',
        finalAnswerAndTrap: 'Đáp án: **a) Đ · b) Đ · c) Đ · d) S**.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: true,
    }),
    makeSa({
      id: 'exam-giua-ki-1-2026-c1-nl-sa1',
      lessonId: 'c1-b05',
      chapter: 'ch1',
      topicId: 'c1-nang-luong',
      topic: 'Động năng, thế năng & Con lắc',
      difficulty: 'van_dung',
      skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
      prompt: 'Một con lắc lò xo có $k = 80\\,\\text{N/m}$, dao động với biên độ $A = 5\\,\\text{cm}$. Tính động năng của vật khi đi qua vị trí có li độ $x = 3\\,\\text{cm}$ (đơn vị $\\text{J}$).',
      answer: 0.064,
      unit: 'J',
      decimals: 3,
      tolerance: 0.002,
      hints: ['Đổi $A = 0{,}05\\,\\text{m}$, $x = 0{,}03\\,\\text{m}$.', 'Dùng $W_d = \\frac{1}{2}k(A^2 - x^2)$.', 'Tính $40 \\cdot (0{,}0025 - 0{,}0009)$.'],
      solution: {
        formulaAndUnits: '$W_d = W - W_t = \\frac{1}{2}k(A^2 - x^2)$.',
        summaryAndConversion: '**Đổi đơn vị:** $A = 0{,}05\\,\\text{m}$; $x = 0{,}03\\,\\text{m}$.',
        calculation: '$W_d = 40 \\cdot (0{,}0025 - 0{,}0009) = 0{,}064\\,\\text{J}$.',
        finalAnswerAndTrap: 'Chốt: **0,064** ($\\text{J}$).',
      },
      examPoolOnly: true,
    }),

    // c1-tat-dan-cong-huong: 2 MC biet
    makeMc({
      id: 'exam-giua-ki-1-2026-c1-ch-mc1',
      lessonId: 'c1-b06',
      chapter: 'ch1',
      topicId: 'c1-tat-dan-cong-huong',
      topic: 'Dao động tắt dần, cưỡng bức, cộng hưởng',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Dao động tắt dần là dao động có:',
      correctIndex: 0,
      correctText: 'biên độ giảm dần theo thời gian',
      correctExp: 'Đúng. Ma sát làm tiêu hao cơ năng nên biên độ giảm dần.',
      distractors: [
        { text: 'biên độ tăng dần theo thời gian', exp: 'Sai.' },
        { text: 'chu kì tăng gấp đôi sau mỗi phút', exp: 'Sai.' },
        { text: 'cơ năng luôn bảo toàn', exp: 'Sai. Cơ năng giảm dần.' },
      ],
      hints: ['Lực cản lấy bớt năng lượng.', 'Năng lượng giảm thì biên độ giảm.', 'Chọn phương án đầu.'],
      solution: { formulaAndUnits: 'Tắt dần: $A$ và $W$ giảm dần.', finalAnswerAndTrap: 'Chốt: **biên độ giảm dần**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-giua-ki-1-2026-c1-ch-mc2',
      lessonId: 'c1-b06',
      chapter: 'ch1',
      topicId: 'c1-tat-dan-cong-huong',
      topic: 'Dao động tắt dần, cưỡng bức, cộng hưởng',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Hiện tượng cộng hưởng xảy ra rõ nét nhất khi tần số lực cưỡng bức $f$ thỏa mãn:',
      correctIndex: 2,
      correctText: '$f = f_0$',
      correctExp: 'Đúng. Khi tần số lực cưỡng bức bằng tần số riêng $f_0$.',
      distractors: [
        { text: '$f = 2f_0$', exp: 'Sai.' },
        { text: '$f = 0{,}5f_0$', exp: 'Sai.' },
        { text: '$f = 0$', exp: 'Sai.' },
      ],
      hints: ['Cần hai tần số khớp nhịp nhau.', 'Bằng tần số riêng $f_0$.', 'Chọn $f = f_0$.'],
      solution: { formulaAndUnits: 'Điều kiện cộng hưởng: $f = f_0$.', finalAnswerAndTrap: 'Chốt: **$f = f_0$**.' },
      examPoolOnly: true,
    }),

    // Essay 1 (cross-topic: 1a c1-dddh biet, 1b c1-mo-ta hieu, 1c c1-van-toc-gia-toc vd)
    QuestionSchema.parse({
      id: 'exam-giua-ki-1-2026-e1',
      lessonId: 'c1-b03',
      chapter: 'ch1',
      topicId: 'c1-dddh',
      topic: 'Dao động điều hoà (Tổng hợp)',
      difficulty: 'hieu',
      type: 'essay',
      skills: ['chon-cong-thuc', 'bam-may'],
      prompt: 'Một vật dao động điều hòa với phương trình $x = 8\\cos(2\\pi t)\\,(\\text{cm})$.\n1a. Xác định biên độ $A$ và chiều dài quỹ đạo $L$ của vật.\n1b. Tính chu kì $T$ và tần số $f$ của dao động.\n1c. Tính tốc độ cực đại $v_{\\max}$ và gia tốc cực đại $a_{\\max}$ (lấy $\\pi^2 \\approx 10$).',
      correctAnswer: '1a: A=8cm, L=16cm | 1b: T=1s, f=1Hz | 1c: vmax=16π cm/s, amax=320 cm/s²',
      rubric: [
        { label: '1a', topicId: 'c1-dddh', level: 'biet', criterion: 'Nêu đúng $A = 8\\,\\text{cm}$ và $L = 2A = 16\\,\\text{cm}$.', points: 0.5 },
        { label: '1b', topicId: 'c1-mo-ta', level: 'hieu', criterion: 'Tính đúng $T = 1\\,\\text{s}$ và $f = 1\\,\\text{Hz}$.', points: 0.5 },
        { label: '1c', topicId: 'c1-van-toc-gia-toc', level: 'van_dung', criterion: 'Tính đúng $v_{\\max} = 16\\pi\\,\\text{cm/s}$ và $a_{\\max} = 320\\,\\text{cm/s}^2$.', points: 0.5 },
      ],
      hints: ['Đọc $A = 8\\,\\text{cm}$, $\\omega = 2\\pi\\,\\text{rad/s}$.', 'Dùng $T = 2\\pi/\\omega$, $f = 1/T$.', 'Dùng $v_{\\max} = \\omega A$, $a_{\\max} = \\omega^2 A$.'],
      solution: {
        formulaAndUnits: '$L = 2A$; $T = 2\\pi/\\omega$; $v_{\\max} = \\omega A$; $a_{\\max} = \\omega^2 A$.',
        calculation: '1a) $A = 8\\,\\text{cm}, L = 16\\,\\text{cm}$.\n1b) $T = 1\\,\\text{s}, f = 1\\,\\text{Hz}$.\n1c) $v_{\\max} = 16\\pi\\,\\text{cm/s}$; $a_{\\max} = 4\\pi^2 \\cdot 8 \\approx 320\\,\\text{cm/s}^2$.',
        finalAnswerAndTrap: 'Bẫy hay sai: quên bình phương $\\omega$ khi tính $a_{\\max}$.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: true,
    }),

    // Essay 2 (c1-nang-luong: 2a biet, 2b hieu, 2c vd)
    QuestionSchema.parse({
      id: 'exam-giua-ki-1-2026-e2',
      lessonId: 'c1-b05',
      chapter: 'ch1',
      topicId: 'c1-nang-luong',
      topic: 'Động năng, thế năng & Con lắc',
      difficulty: 'hieu',
      type: 'essay',
      skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
      prompt: 'Một con lắc lò xo có độ cứng $k = 100\\,\\text{N/m}$, vật nặng $m = 250\\,\\text{g}$ dao động với biên độ $A = 4\\,\\text{cm}$.\n2a. Đổi $m$ sang $\\text{kg}$, $A$ sang $\\text{m}$ và viết công thức tính cơ năng $W$.\n2b. Tính cơ năng $W$ của con lắc (theo đơn vị $\\text{J}$).\n2c. Tính vận tốc cực đại của vật khi đi qua vị trí cân bằng.',
      correctAnswer: '2a: m=0,25kg, A=0,04m | 2b: W=0,08J | 2c: vmax=0,8m/s',
      rubric: [
        { label: '2a', topicId: 'c1-nang-luong', level: 'biet', criterion: 'Đổi đúng $m = 0{,}25\\,\\text{kg}$, $A = 0{,}04\\,\\text{m}$ và nêu $W = \\frac{1}{2}kA^2$.', points: 0.5 },
        { label: '2b', topicId: 'c1-nang-luong', level: 'hieu', criterion: 'Tính đúng $W = 0{,}08\\,\\text{J}$.', points: 0.5 },
        { label: '2c', topicId: 'c1-nang-luong', level: 'van_dung', criterion: 'Tính đúng $v_{\\max} = \\sqrt{2W/m} = 0{,}8\\,\\text{m/s}$.', points: 0.5 },
      ],
      hints: ['Đổi $\\text{g} \\to \\text{kg}$ ($\\div 1000$) và $\\text{cm} \\to \\text{m}$ ($\\div 100$).', 'Dùng $W = \\frac{1}{2}kA^2$.', 'Dùng $W = \\frac{1}{2}mv_{\\max}^2$ hoặc $v_{\\max} = \\omega A$.'],
      solution: {
        formulaAndUnits: '$W = \\frac{1}{2}kA^2 = \\frac{1}{2}mv_{\\max}^2$.',
        summaryAndConversion: '2a) $m = 0{,}25\\,\\text{kg}$; $A = 0{,}04\\,\\text{m}$.',
        calculation: '2b) $W = 0{,}5 \\cdot 100 \\cdot 0{,}04^2 = 0{,}08\\,\\text{J}$.\n2c) $v_{\\max} = \\sqrt{\\frac{2 \\cdot 0{,}08}{0{,}25}} = \\sqrt{0{,}64} = 0{,}8\\,\\text{m/s}$.',
        finalAnswerAndTrap: 'Bẫy: quên đổi đơn vị ở ý 2a sẽ kéo sai toàn bộ 2b và 2c.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: true,
    }),
  );

  // ----------------- CUỐI KÌ I 2026–2027 (20 câu · 100% Ch.2) -----------------
  // c2-mo-ta-song: 2 MC biet, 1 MC vd, 1 TF hieu (ux SVG), 1 SA vd
  out.push(
    makeMc({
      id: 'exam-cuoi-ki-1-2026-c2-ms-mc1',
      lessonId: 'c2-b08',
      chapter: 'ch2',
      topicId: 'c2-mo-ta-song',
      topic: 'Mô tả sóng & PT truyền sóng',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Mối liên hệ đúng giữa bước sóng $\\lambda$, tốc độ truyền sóng $v$ và tần số $f$ là:',
      correctIndex: 0,
      correctText: '$\\lambda = \\frac{v}{f}$',
      correctExp: 'Đúng. Nhớ mẹo: nhân $T$, chia $f$.',
      distractors: [
        { text: '$\\lambda = v \\cdot f$', exp: 'Sai. Phải là $v \\cdot T$.' },
        { text: '$\\lambda = \\frac{f}{v}$', exp: 'Sai. Ngược tử mẫu.' },
        { text: '$\\lambda = \\frac{v}{T}$', exp: 'Sai. Phải là $v \\cdot T$.' },
      ],
      hints: ['Quãng đường = vận tốc × thời gian.', '1 chu kì sóng đi được $1\\lambda = vT$.', 'Thay $T = 1/f$.'],
      solution: { formulaAndUnits: '$\\lambda = vT = v/f$.', finalAnswerAndTrap: 'Chốt: **$\\lambda = v/f$**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-cuoi-ki-1-2026-c2-ms-mc2',
      lessonId: 'c2-b08',
      chapter: 'ch2',
      topicId: 'c2-mo-ta-song',
      topic: 'Mô tả sóng & PT truyền sóng',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Khi một sóng cơ truyền từ không khí vào nước thì đại lượng nào **không thay đổi**?',
      correctIndex: 1,
      correctText: 'Tần số sóng $f$',
      correctExp: 'Đúng. Tần số $f$ chỉ phụ thuộc vào nguồn phát sóng.',
      distractors: [
        { text: 'Bước sóng $\\lambda$', exp: 'Sai. Thay đổi theo tốc độ $v$.' },
        { text: 'Tốc độ truyền sóng $v$', exp: 'Sai. Thay đổi theo môi trường.' },
        { text: 'Biên độ sóng', exp: 'Sai. Có thể thay đổi do mất năng lượng.' },
      ],
      hints: ['Nguồn phát quyết định đại lượng nào?', 'Tần số $f$ và chu kì $T$ giữ nguyên.', 'Chọn tần số $f$.'],
      solution: { formulaAndUnits: 'Truyền qua môi trường khác: $f, T$ không đổi.', finalAnswerAndTrap: 'Chốt: **Tần số sóng $f$**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-cuoi-ki-1-2026-c2-ms-mc3',
      lessonId: 'c2-b08',
      chapter: 'ch2',
      topicId: 'c2-mo-ta-song',
      topic: 'Mô tả sóng & PT truyền sóng',
      difficulty: 'van_dung',
      skills: ['chon-cong-thuc', 'bam-may'],
      prompt: 'Một sóng cơ có phương trình $u = 4\\cos(10\\pi t - 0{,}2\\pi x)$ ($u, x$: cm; $t$: s). Tốc độ truyền sóng là:',
      correctIndex: 2,
      correctText: '$50\\,\\text{cm/s}$',
      correctExp: 'Đúng. $v = \\frac{10\\pi}{0{,}2\\pi} = 50\\,\\text{cm/s}$.',
      distractors: [
        { text: '$5\\,\\text{cm/s}$', exp: 'Sai.' },
        { text: '$2\\,\\text{cm/s}$', exp: 'Sai.' },
        { text: '$50\\pi\\,\\text{cm/s}$', exp: 'Sai. Chữ $\\pi$ triệt tiêu.' },
      ],
      hints: ['Lấy hệ số trước $t$ chia cho hệ số trước $x$.', 'Tính $10 \\div 0{,}2$.', 'Đơn vị theo $x, t$ là cm/s.'],
      solution: { formulaAndUnits: '$v = \\omega/k$.', calculation: '$v = 10\\pi / 0{,}2\\pi = 50\\,\\text{cm/s}$.', finalAnswerAndTrap: 'Chốt: **$50\\,\\text{cm/s}$**.' },
      examPoolOnly: true,
    }),
    QuestionSchema.parse({
      id: 'exam-cuoi-ki-1-2026-c2-ms-tf1',
      lessonId: 'c2-b08',
      chapter: 'ch2',
      topicId: 'c2-mo-ta-song',
      topic: 'Mô tả sóng & PT truyền sóng',
      difficulty: 'hieu',
      type: 'true_false',
      skills: ['doc-do-thi', 'doi-don-vi', 'chon-cong-thuc'],
      prompt: 'Quan sát đồ thị li độ $u$ theo vị trí $x$ của một sóng hình sin truyền trên dây với tần số $f = 4\\,\\text{Hz}$. Xét tính Đúng/Sai:',
      figure: { kind: 'ux', A: 5, lambda: 25, unitU: 'cm', unitX: 'cm', cycles: 2, caption: 'Đồ thị u–x của sóng trên dây (f = 4 Hz)' },
      statements: [
        { key: 'a', text: 'Biên độ sóng là $5\\,\\text{cm}$.', answer: true, level: 'biet', explanation: 'Đúng. Đỉnh cao nhất trên trục $u$ là $5\\,\\text{cm}$.' },
        { key: 'b', text: 'Bước sóng trên dây là $25\\,\\text{cm}$.', answer: true, level: 'hieu', explanation: 'Đúng. Hai nút sóng liên tiếp cách nhau $12{,}5\\,\\text{cm} \\Rightarrow \\lambda = 25\\,\\text{cm}$.' },
        { key: 'c', text: 'Tốc độ truyền sóng trên dây là $1\\,\\text{m/s}$.', answer: true, level: 'hieu', explanation: 'Đúng. $v = 0{,}25 \\cdot 4 = 1\\,\\text{m/s}$.' },
        { key: 'd', text: 'Tốc độ dao động cực đại của phần tử dây bằng $1\\,\\text{m/s}$.', answer: false, level: 'van_dung', explanation: 'Sai. $v_{\\max} = 2\\pi f A = 2\\pi \\cdot 4 \\cdot 0{,}05 = 0{,}4\\pi \\approx 1{,}26\\,\\text{m/s}$.' },
      ],
      correctAnswer: [true, true, true, false],
      hints: ['Đọc $\\lambda = 25\\,\\text{cm} = 0{,}25\\,\\text{m}$.', 'Tốc độ sóng $v = \\lambda f$.', 'Phân biệt $v$ (truyền sóng) với $v_{\\max} = \\omega A$ (dao động phần tử).'],
      solution: {
        formulaAndUnits: '$v = \\lambda f$; $v_{\\max} = 2\\pi f A$.',
        calculation: '$v = 0{,}25 \\cdot 4 = 1\\,\\text{m/s}$; $v_{\\max} = 0{,}4\\pi\\,\\text{m/s}$.',
        finalAnswerAndTrap: 'Đáp án: **a) Đ · b) Đ · c) Đ · d) S**.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: true,
    }),
    makeSa({
      id: 'exam-cuoi-ki-1-2026-c2-ms-sa1',
      lessonId: 'c2-b08',
      chapter: 'ch2',
      topicId: 'c2-mo-ta-song',
      topic: 'Mô tả sóng & PT truyền sóng',
      difficulty: 'van_dung',
      skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
      prompt: 'Một sóng truyền trên mặt nước, khoảng cách giữa **5 đỉnh sóng liên tiếp** là $24\\,\\text{cm}$, tốc độ truyền sóng $v = 0{,}6\\,\\text{m/s}$. Tính tần số $f$ (đơn vị $\\text{Hz}$).',
      answer: 10,
      unit: 'Hz',
      decimals: 0,
      hints: ['5 đỉnh liên tiếp có $4$ khoảng $\\lambda \\Rightarrow \\lambda = 6\\,\\text{cm}$.', 'Đổi $\\lambda = 0{,}06\\,\\text{m}$.', 'Tính $f = 0{,}6 \\div 0{,}06$.'],
      solution: {
        formulaAndUnits: '$d = (n-1)\\lambda$; $f = v/\\lambda$.',
        summaryAndConversion: '**Đổi đơn vị:** $\\lambda = 24/4 = 6\\,\\text{cm} = 0{,}06\\,\\text{m}$.',
        calculation: '$f = 0{,}6/0{,}06 = 10\\,\\text{Hz}$.',
        finalAnswerAndTrap: 'Chốt: **10** ($\\text{Hz}$). Bẫy: lấy $24/5$ thay vì $24/4$.',
      },
      examPoolOnly: true,
    }),

    // c2-song-ngang-doc: 2 MC biet, 1 SA hieu
    makeMc({
      id: 'exam-cuoi-ki-1-2026-c2-snd-mc1',
      lessonId: 'c2-b09',
      chapter: 'ch2',
      topicId: 'c2-song-ngang-doc',
      topic: 'Sóng ngang, sóng dọc, năng lượng',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Sóng dọc là sóng có phương dao động của các phần tử môi trường:',
      correctIndex: 1,
      correctText: 'trùng với phương truyền sóng',
      correctExp: 'Đúng. Dọc = trùng phương; ngang = vuông góc.',
      distractors: [
        { text: 'vuông góc với phương truyền sóng', exp: 'Sai. Đó là sóng ngang.' },
        { text: 'tạo góc $30^\\circ$', exp: 'Sai.' },
        { text: 'luôn theo phương thẳng đứng', exp: 'Sai.' },
      ],
      hints: ['Sóng dọc giống lò xo nén–dãn dọc theo thân lò xo.', 'Nhớ cặp từ khóa: Dọc – trùng, Ngang – vuông.', 'Chọn trùng phương truyền sóng.'],
      solution: { formulaAndUnits: 'Sóng dọc: $\\vec{u} \\parallel \\vec{v}$.', finalAnswerAndTrap: 'Chốt: **trùng với phương truyền sóng**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-cuoi-ki-1-2026-c2-snd-mc2',
      lessonId: 'c2-b09',
      chapter: 'ch2',
      topicId: 'c2-song-ngang-doc',
      topic: 'Sóng ngang, sóng dọc, năng lượng',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Đơn vị đo cường độ sóng $I$ trong hệ SI là:',
      correctIndex: 2,
      correctText: '$\\text{W/m}^2$',
      correctExp: 'Đúng. Từ $I = P/S$ suy ra đơn vị $\\text{W/m}^2$.',
      distractors: [
        { text: '$\\text{J/m}$', exp: 'Sai.' },
        { text: '$\\text{W} \\cdot \\text{m}^2$', exp: 'Sai.' },
        { text: '$\\text{Hz}$', exp: 'Sai.' },
      ],
      hints: ['Công suất chia diện tích.', 'W chia m².', 'Chọn W/m².'],
      solution: { formulaAndUnits: '$I = P/S \\Rightarrow [I] = \\text{W/m}^2$.', finalAnswerAndTrap: 'Chốt: **W/m²**.' },
      examPoolOnly: true,
    }),
    makeSa({
      id: 'exam-cuoi-ki-1-2026-c2-snd-sa1',
      lessonId: 'c2-b09',
      chapter: 'ch2',
      topicId: 'c2-song-ngang-doc',
      topic: 'Sóng ngang, sóng dọc, năng lượng',
      difficulty: 'hieu',
      skills: ['chon-cong-thuc'],
      prompt: 'Một nguồn sóng âm phát công suất $P = 36\\,\\text{W}$ truyền qua bề mặt diện tích $S = 9\\,\\text{m}^2$. Tính cường độ sóng $I$ (đơn vị $\\text{W/m}^2$).',
      answer: 4,
      unit: 'W/m²',
      decimals: 0,
      hints: ['Dùng $I = P/S$.', 'Tính $36 \\div 9$.', 'Đơn vị đều chuẩn SI.'],
      solution: { formulaAndUnits: '$I = P/S$.', calculation: '$I = 36/9 = 4\\,\\text{W/m}^2$.', finalAnswerAndTrap: 'Chốt: **4** ($\\text{W/m}^2$).' },
      examPoolOnly: true,
    }),

    // c2-song-dien-tu: 2 MC biet, 1 SA hieu
    makeMc({
      id: 'exam-cuoi-ki-1-2026-c2-sdt-mc1',
      lessonId: 'c2-b11',
      chapter: 'ch2',
      topicId: 'c2-song-dien-tu',
      topic: 'Sóng điện từ',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Trong thang sóng điện từ, loại tia nào có **tần số lớn nhất**?',
      correctIndex: 3,
      correctText: 'Tia gamma',
      correctExp: 'Đúng. Tia gamma có bước sóng ngắn nhất nên tần số lớn nhất.',
      distractors: [
        { text: 'Sóng vô tuyến', exp: 'Sai. Bước sóng dài nhất.' },
        { text: 'Tia hồng ngoại', exp: 'Sai.' },
        { text: 'Tia tử ngoại', exp: 'Sai. Thấp hơn tia X và gamma.' },
      ],
      hints: ['Bước sóng càng ngắn tần số càng lớn.', 'Đứng cuối thang sóng.', 'Chọn Tia gamma.'],
      solution: { formulaAndUnits: '$f = c/\\lambda$: gamma có $f$ lớn nhất.', finalAnswerAndTrap: 'Chốt: **Tia gamma**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-cuoi-ki-1-2026-c2-sdt-mc2',
      lessonId: 'c2-b11',
      chapter: 'ch2',
      topicId: 'c2-song-dien-tu',
      topic: 'Sóng điện từ',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Trong chân không, tất cả các sóng điện từ đều truyền với tốc độ bằng nhau là:',
      correctIndex: 0,
      correctText: '$c = 3 \\cdot 10^8\\,\\text{m/s}$',
      correctExp: 'Đúng. Mọi bức xạ điện từ trong chân không đều truyền với tốc độ ánh sáng $c$.',
      distractors: [
        { text: '$340\\,\\text{m/s}$', exp: 'Sai. Tốc độ âm trong không khí.' },
        { text: '$1500\\,\\text{m/s}$', exp: 'Sai. Tốc độ âm trong nước.' },
        { text: '$3 \\cdot 10^6\\,\\text{m/s}$', exp: 'Sai số mũ.' },
      ],
      hints: ['Hằng số ánh sáng trong chân không.', 'Số mũ là $10^8$.', 'Chọn $3 \\cdot 10^8$ m/s.'],
      solution: { formulaAndUnits: '$c = 3 \\cdot 10^8\\,\\text{m/s}$.', finalAnswerAndTrap: 'Chốt: **$3 \\cdot 10^8$ m/s**.' },
      examPoolOnly: true,
    }),
    makeSa({
      id: 'exam-cuoi-ki-1-2026-c2-sdt-sa1',
      lessonId: 'c2-b11',
      chapter: 'ch2',
      topicId: 'c2-song-dien-tu',
      topic: 'Sóng điện từ',
      difficulty: 'hieu',
      skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
      prompt: 'Sóng phát thanh FM có tần số $f = 75\\,\\text{MHz}$. Tính bước sóng của sóng này trong chân không (đơn vị $\\text{m}$).',
      answer: 4,
      unit: 'm',
      decimals: 0,
      hints: ['Đổi $75\\,\\text{MHz} = 75 \\cdot 10^6\\,\\text{Hz}$.', 'Dùng $\\lambda = c/f$.', 'Tính $300 \\div 75$.'],
      solution: {
        formulaAndUnits: '$\\lambda = c/f$.',
        summaryAndConversion: '**Đổi đơn vị:** $f = 75 \\cdot 10^6\\,\\text{Hz}$.',
        calculation: '$\\lambda = \\frac{3 \\cdot 10^8}{75 \\cdot 10^6} = 4\\,\\text{m}$.',
        finalAnswerAndTrap: 'Chốt: **4** ($\\text{m}$).',
      },
      examPoolOnly: true,
    }),

    // c2-giao-thoa: 2 MC biet, 1 TF hieu (2-source interference), 1 SA vd
    makeMc({
      id: 'exam-cuoi-ki-1-2026-c2-gt-mc1',
      lessonId: 'c2-b12',
      chapter: 'ch2',
      topicId: 'c2-giao-thoa',
      topic: 'Giao thoa sóng cơ (2 nguồn cùng pha)',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Hai nguồn sóng kết hợp cùng pha. Điều kiện để điểm $M$ có **cực đại giao thoa** là hiệu đường đi $d_2 - d_1$ bằng:',
      correctIndex: 1,
      correctText: '$k\\lambda$ ($k \\in \\mathbb{Z}$)',
      correctExp: 'Đúng. Hiệu đường đi bằng số nguyên lần bước sóng.',
      distractors: [
        { text: '$(k + 0{,}5)\\lambda$', exp: 'Sai. Đây là cực tiểu.' },
        { text: '$k\\frac{\\lambda}{2}$', exp: 'Sai. Gồm cả cực đại lẫn cực tiểu.' },
        { text: '$2k\\lambda$', exp: 'Sai. Thiếu các bậc lẻ.' },
      ],
      hints: ['Cùng pha tăng cường nhau khi lệch $0, \\lambda, 2\\lambda\\dots$', 'Số nguyên lần $\\lambda$.', 'Chọn $k\\lambda$.'],
      solution: { formulaAndUnits: '$d_2 - d_1 = k\\lambda$.', finalAnswerAndTrap: 'Chốt: **$k\\lambda$**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-cuoi-ki-1-2026-c2-gt-mc2',
      lessonId: 'c2-b12b',
      chapter: 'ch2',
      topicId: 'c2-giao-thoa',
      topic: 'Giao thoa ánh sáng khe Young',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Công thức tính khoảng vân $i$ trong thí nghiệm giao thoa ánh sáng khe Young là:',
      correctIndex: 0,
      correctText: '$i = \\frac{\\lambda D}{a}$',
      correctExp: 'Đúng. $D$ xa màn hơn thì $i$ rộng hơn; $a$ hẹp hơn thì $i$ rộng hơn.',
      distractors: [
        { text: '$i = \\frac{\\lambda a}{D}$', exp: 'Sai. Đổi chỗ $a$ và $D$.' },
        { text: '$i = \\frac{a D}{\\lambda}$', exp: 'Sai.' },
        { text: '$i = \\frac{2\\lambda D}{a}$', exp: 'Sai. Thừa số 2.' },
      ],
      hints: ['Màn càng xa ($D$ lớn) vân càng thưa ($i$ lớn).', '$D$ ở trên tử, $a$ ở dưới mẫu.', 'Chọn $\\lambda D / a$.'],
      solution: { formulaAndUnits: '$i = \\frac{\\lambda D}{a}$.', finalAnswerAndTrap: 'Chốt: **$i = \\lambda D/a$**.' },
      examPoolOnly: true,
    }),
    QuestionSchema.parse({
      id: 'exam-cuoi-ki-1-2026-c2-gt-tf1',
      lessonId: 'c2-b12',
      chapter: 'ch2',
      topicId: 'c2-giao-thoa',
      topic: 'Giao thoa sóng cơ (2 nguồn cùng pha)',
      difficulty: 'hieu',
      type: 'true_false',
      skills: ['chon-cong-thuc', 'bien-doi'],
      prompt: 'Trên mặt nước có hai nguồn sóng kết hợp cùng pha $A, B$ cách nhau $AB = 14\\,\\text{cm}$, bước sóng $\\lambda = 4\\,\\text{cm}$. Xét tính Đúng/Sai:',
      statements: [
        { key: 'a', text: 'Trung điểm $O$ của đoạn $AB$ là một cực đại giao thoa.', answer: true, level: 'biet', explanation: 'Đúng. Hai nguồn cùng pha nên đường trung trực là cực đại trung tâm ($k = 0$).' },
        { key: 'b', text: 'Điểm $M$ cách $A$ là $8\\,\\text{cm}$ và cách $B$ là $16\\,\\text{cm}$ là cực đại bậc 2.', answer: true, level: 'hieu', explanation: 'Đúng. $(16 - 8)/4 = 2$ (số nguyên bậc 2).' },
        { key: 'c', text: 'Điểm $N$ cách $A$ là $10\\,\\text{cm}$ và cách $B$ là $16\\,\\text{cm}$ là cực đại.', answer: false, level: 'hieu', explanation: 'Sai. $(16 - 10)/4 = 1{,}5$ (bán nguyên) nên là **cực tiểu**.' },
        { key: 'd', text: 'Trên đoạn $AB$ có tất cả $7$ điểm cực đại (không kể hai nguồn).', answer: true, level: 'van_dung', explanation: 'Đúng. $-14/4 < k < 14/4 \\Rightarrow k \\in \\{-3,-2,-1,0,1,2,3\\}$ (7 điểm).' },
      ],
      correctAnswer: [true, true, false, true],
      hints: ['Dùng tỉ số $(d_2 - d_1)/\\lambda$.', 'Nguyên = cực đại; bán nguyên = cực tiểu.', 'Đếm $k$ từ $-3$ đến $+3$.'],
      solution: {
        formulaAndUnits: 'Cực đại: $d_2 - d_1 = k\\lambda$; $-AB/\\lambda < k < AB/\\lambda$.',
        calculation: '$(16-8)/4 = 2$; $(16-10)/4 = 1{,}5$; $-3{,}5 < k < 3{,}5 \\Rightarrow 7$ cực đại.',
        finalAnswerAndTrap: 'Đáp án: **a) Đ · b) Đ · c) S · d) Đ**.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: true,
    }),
    makeSa({
      id: 'exam-cuoi-ki-1-2026-c2-gt-sa1',
      lessonId: 'c2-b12b',
      chapter: 'ch2',
      topicId: 'c2-giao-thoa',
      topic: 'Giao thoa ánh sáng khe Young',
      difficulty: 'van_dung',
      skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
      prompt: 'Thí nghiệm khe Young có $\\lambda = 500\\,\\text{nm}$, $a = 1\\,\\text{mm}$, $D = 2\\,\\text{m}$. Tính khoảng cách giữa **vân sáng bậc 2** và **vân tối thứ 3** nằm **khác phía** so với vân trung tâm (đơn vị $\\text{mm}$).',
      answer: 4.5,
      unit: 'mm',
      decimals: 1,
      hints: ['Đổi $\\lambda = 0{,}5\\,\\mu\\text{m} \\Rightarrow i = 1\\,\\text{mm}$.', 'Vân tối thứ 3 là $(3 - 0{,}5)i = 2{,}5i$.', 'Khác phía thì cộng: $2i + 2{,}5i$.'],
      solution: {
        formulaAndUnits: '$i = \\frac{\\lambda D}{a}$; $x_t = (n - 0{,}5)i$.',
        summaryAndConversion: '**Đổi đơn vị:** $\\lambda = 500\\,\\text{nm} = 0{,}5\\,\\mu\\text{m}$.',
        calculation: '$i = 1\\,\\text{mm}$; $d = |2i| + |2{,}5i| = 4{,}5\\,\\text{mm}$.',
        finalAnswerAndTrap: 'Chốt: **4,5** ($\\text{mm}$). Bẫy: lấy nhầm $3{,}5i$ cho vân tối thứ 3.',
      },
      examPoolOnly: true,
    }),

    // c2-song-dung: 2 MC biet, 1 MC vd
    makeMc({
      id: 'exam-cuoi-ki-1-2026-c2-sd-mc1',
      lessonId: 'c2-b13',
      chapter: 'ch2',
      topicId: 'c2-song-dung',
      topic: 'Sóng dừng',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Khoảng cách giữa hai nút sóng liên tiếp (hoặc hai bụng sóng liên tiếp) trong sóng dừng là:',
      correctIndex: 1,
      correctText: '$\\frac{\\lambda}{2}$',
      correctExp: 'Đúng. Một bó sóng dài đúng nửa bước sóng.',
      distractors: [
        { text: '$\\lambda$', exp: 'Sai. Gồm 2 bó sóng.' },
        { text: '$\\frac{\\lambda}{4}$', exp: 'Sai. Đó là khoảng cách 1 nút đến 1 bụng kề nhau.' },
        { text: '$2\\lambda$', exp: 'Sai.' },
      ],
      hints: ['Một bó sóng nằm giữa 2 nút liên tiếp.', 'Chiều dài 1 bó là $\\lambda/2$.', 'Chọn $\\lambda/2$.'],
      solution: { formulaAndUnits: '$d_{\\text{nút-nút}} = d_{\\text{bụng-bụng}} = \\lambda/2$.', finalAnswerAndTrap: 'Chốt: **$\\lambda/2$**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-cuoi-ki-1-2026-c2-sd-mc2',
      lessonId: 'c2-b13',
      chapter: 'ch2',
      topicId: 'c2-song-dung',
      topic: 'Sóng dừng',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Điều kiện để có sóng dừng trên sợi dây chiều dài $L$ có **hai đầu cố định** là:',
      correctIndex: 2,
      correctText: '$L = n\\frac{\\lambda}{2}$ ($n = 1,2,3,\\dots$)',
      correctExp: 'Đúng. Dây chứa đúng số nguyên bó sóng.',
      distractors: [
        { text: '$L = (2k+1)\\frac{\\lambda}{4}$', exp: 'Sai. Đây là 1 đầu cố định – 1 đầu tự do.' },
        { text: '$L = n\\lambda$', exp: 'Sai.' },
        { text: '$L = \\frac{\\lambda}{4}$', exp: 'Sai.' },
      ],
      hints: ['Hai đầu cố định đều là nút.', 'Mỗi bó dài $\\lambda/2$.', 'Chọn $L = n\\lambda/2$.'],
      solution: { formulaAndUnits: '$L = n\\frac{\\lambda}{2}$.', finalAnswerAndTrap: 'Chốt: **$L = n\\lambda/2$**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-cuoi-ki-1-2026-c2-sd-mc3',
      lessonId: 'c2-b13',
      chapter: 'ch2',
      topicId: 'c2-song-dung',
      topic: 'Sóng dừng',
      difficulty: 'van_dung',
      skills: ['chon-cong-thuc', 'bien-doi'],
      prompt: 'Sợi dây dài $L = 75\\,\\text{cm}$ có **một đầu cố định, một đầu tự do**. Sóng dừng trên dây có bước sóng $\\lambda = 60\\,\\text{cm}$. Số bụng sóng trên dây là:',
      correctIndex: 0,
      correctText: '$3$ bụng sóng',
      correctExp: 'Đúng. $L = (2k+1)\\frac{\\lambda}{4} \\Rightarrow 75 = (2k+1) \\cdot 15 \\Rightarrow 2k+1 = 5 \\Rightarrow k = 2 \\Rightarrow$ có $k+1 = 3$ bụng sóng.',
      distractors: [
        { text: '$2$ bụng sóng', exp: 'Sai. Đó là giá trị $k = 2$, chưa cộng $1$.' },
        { text: '$4$ bụng sóng', exp: 'Sai.' },
        { text: '$5$ bụng sóng', exp: 'Sai. Nhầm $2k+1$ là số bụng.' },
      ],
      hints: ['Dùng $L = (2k+1)\\frac{\\lambda}{4}$.', 'Tính $k$ rồi nhớ số bụng $= k + 1$.', '$\\lambda/4 = 15\\,\\text{cm}$, $75/15 = 5$.'],
      solution: {
        formulaAndUnits: '$L = (2k+1)\\frac{\\lambda}{4}$; số bụng = số nút = $k+1$.',
        calculation: '$2k + 1 = \\frac{4 \\cdot 75}{60} = 5 \\Rightarrow k = 2 \\Rightarrow 3$ bụng.',
        finalAnswerAndTrap: 'Chốt: **3 bụng sóng**.',
      },
      examPoolOnly: true,
    }),

    // Essay 1 (c2-mo-ta-song: 1a biet, 1b hieu, 1c vd)
    QuestionSchema.parse({
      id: 'exam-cuoi-ki-1-2026-e1',
      lessonId: 'c2-b08',
      chapter: 'ch2',
      topicId: 'c2-mo-ta-song',
      topic: 'Mô tả sóng & PT truyền sóng',
      difficulty: 'hieu',
      type: 'essay',
      skills: ['chon-cong-thuc', 'bien-doi', 'bam-may'],
      prompt: 'Một nguồn sóng tại $O$ dao động với phương trình $u_O = 3\\cos(10\\pi t)\\,(\\text{cm})$, sóng truyền đi với tốc độ $v = 40\\,\\text{cm/s}$.\n1a. Tính chu kì $T$ và tần số $f$ của sóng.\n1b. Tính bước sóng $\\lambda$ và khoảng cách từ đỉnh sóng thứ 1 đến đỉnh sóng thứ 3.\n1c. Viết phương trình dao động tại $M$ cách $O$ một đoạn $d = 2\\,\\text{cm}$ theo chiều truyền sóng.',
      correctAnswer: '1a: T=0,2s, f=5Hz | 1b: lambda=8cm, d=16cm | 1c: u_M = 3cos(10πt - π/2) cm',
      rubric: [
        { label: '1a', topicId: 'c2-mo-ta-song', level: 'biet', criterion: 'Tính đúng $T = 0{,}2\\,\\text{s}$ và $f = 5\\,\\text{Hz}$.', points: 0.5 },
        { label: '1b', topicId: 'c2-mo-ta-song', level: 'hieu', criterion: 'Tính đúng $\\lambda = 8\\,\\text{cm}$ và $d_{1\\to 3} = 2\\lambda = 16\\,\\text{cm}$.', points: 0.5 },
        { label: '1c', topicId: 'c2-mo-ta-song', level: 'van_dung', criterion: 'Viết đúng $u_M = 3\\cos(10\\pi t - \\frac{\\pi}{2})\\,(\\text{cm})$.', points: 0.5 },
      ],
      hints: ['$T = 2\\pi/\\omega$, $f = 1/T$.', '$\\lambda = vT$, đỉnh 1→3 là $2\\lambda$.', 'Trễ pha góc $\\frac{2\\pi d}{\\lambda}$.'],
      solution: {
        formulaAndUnits: '$T = 2\\pi/\\omega$; $\\lambda = vT$; $u_M = A\\cos(\\omega t - 2\\pi d/\\lambda)$.',
        calculation: '1a) $T = 0{,}2\\,\\text{s}$; $f = 5\\,\\text{Hz}$.\n1b) $\\lambda = 8\\,\\text{cm}$; $d_{1\\to 3} = 16\\,\\text{cm}$.\n1c) $\\Delta\\varphi = \\frac{2\\pi \\cdot 2}{8} = \\frac{\\pi}{2} \\Rightarrow u_M = 3\\cos(10\\pi t - \\frac{\\pi}{2})\\,(\\text{cm})$.',
        finalAnswerAndTrap: 'Bẫy: viết nhầm dấu cộng trong pha của điểm $M$ sau nguồn.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: true,
    }),

    // Essay 2 (c2-giao-thoa: 2a biet, 2b hieu, 2c vd)
    QuestionSchema.parse({
      id: 'exam-cuoi-ki-1-2026-e2',
      lessonId: 'c2-b12b',
      chapter: 'ch2',
      topicId: 'c2-giao-thoa',
      topic: 'Giao thoa ánh sáng khe Young',
      difficulty: 'hieu',
      type: 'essay',
      skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
      prompt: 'Trong thí nghiệm giao thoa ánh sáng khe Young: $\\lambda = 600\\,\\text{nm}$, khoảng cách hai khe $a = 1{,}2\\,\\text{mm}$, khoảng cách hai khe đến màn $D = 2\\,\\text{m}$.\n2a. Đổi $\\lambda$ sang $\\mu\\text{m}$ và nêu công thức tính khoảng vân $i$.\n2b. Tính khoảng vân $i$ trên màn.\n2c. Tính khoảng cách từ vân trung tâm đến vân tối thứ 4.',
      correctAnswer: '2a: lambda=0,6μm | 2b: i=1mm | 2c: xt4=3,5mm',
      rubric: [
        { label: '2a', topicId: 'c2-giao-thoa', level: 'biet', criterion: 'Đổi đúng $\\lambda = 0{,}6\\,\\mu\\text{m}$ và viết $i = \\frac{\\lambda D}{a}$.', points: 0.5 },
        { label: '2b', topicId: 'c2-giao-thoa', level: 'hieu', criterion: 'Tính đúng $i = 1{,}0\\,\\text{mm}$.', points: 0.5 },
        { label: '2c', topicId: 'c2-giao-thoa', level: 'van_dung', criterion: 'Tính đúng $x_{t4} = (4 - 0{,}5)i = 3{,}5\\,\\text{mm}$.', points: 0.5 },
      ],
      hints: ['Đổi $\\text{nm} \\to \\mu\\text{m}$ bằng cách chia $1000$.', 'Mẹo: $\\mu$m · m ÷ mm = mm.', 'Vân tối thứ 4 nằm ở $(4 - 0{,}5)i$.'],
      solution: {
        formulaAndUnits: '$i = \\frac{\\lambda D}{a}$; $x_{tn} = (n - 0{,}5)i$.',
        summaryAndConversion: '2a) $\\lambda = 600\\,\\text{nm} = 0{,}6\\,\\mu\\text{m}$.',
        calculation: '2b) $i = \\frac{0{,}6 \\cdot 2}{1{,}2} = 1{,}0\\,\\text{mm}$.\n2c) $x_{t4} = (4 - 0{,}5) \\cdot 1{,}0 = 3{,}5\\,\\text{mm}$.',
        finalAnswerAndTrap: 'Bẫy: viết nhầm vân tối thứ 4 là $4{,}5i$ thay vì $3{,}5i$.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: true,
    }),
  );

  return out;
}

export const GENERATED_PRACTICE_QUESTIONS: Question[] = buildPracticeQuestions();
export const GENERATED_EXAM_ONLY_QUESTIONS: Question[] = buildExamOnlyQuestions();
