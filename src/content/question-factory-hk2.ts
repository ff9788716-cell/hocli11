import {
  QuestionSchema,
  type ChapterId,
  type Difficulty,
  type Question,
  type QuestionFigure,
  type SkillTag,
} from './schemas';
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
// HK2 PRACTICE QUESTIONS (examPoolOnly: false)
// Ch.3 Điện trường (38 câu) + Ch.4 Dòng điện, mạch điện (38 câu) = 76 câu
// =====================================================================
function buildHk2PracticeQuestions(): Question[] {
  const out: Question[] = [];

  // ----- CHƯƠNG 3: ĐIỆN TRƯỜNG (38 câu) -----
  // c3-coulomb (7 câu: 3 MC, 4 SA)
  const coulombCases = [
    { q1Uc: 3, q2Uc: 3, rCm: 30 }, // F = 9e9 * 9e-12 / 0.09 = 0.9 N
    { q1Uc: 4, q2Uc: 2, rCm: 20 }, // F = 9e9 * 8e-12 / 0.04 = 1.8 N
    { q1Uc: 6, q2Uc: 2, rCm: 60 }, // F = 9e9 * 12e-12 / 0.36 = 0.3 N
    { q1Uc: 5, q2Uc: 4, rCm: 50 }, // F = 9e9 * 20e-12 / 0.25 = 0.72 N
  ];
  coulombCases.forEach((c, i) => {
    const rM = c.rCm / 100;
    const F = Number(((9e9 * (c.q1Uc * 1e-6) * (c.q2Uc * 1e-6)) / (rM * rM)).toPrecision(12));
    out.push(
      makeSa({
        id: `pf-c3-coul-sa-${i + 1}`,
        lessonId: 'c3-b16',
        chapter: 'ch3',
        topicId: 'c3-coulomb',
        topic: 'Lực tương tác giữa hai điện tích',
        difficulty: i < 2 ? 'hieu' : 'van_dung',
        skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
        prompt: `Hai điện tích điểm $q_1 = ${c.q1Uc}\\,\\mu\\text{C}$ và $q_2 = ${c.q2Uc}\\,\\mu\\text{C}$ đặt cách nhau $r = ${c.rCm}\\,\\text{cm}$ trong chân không ($k = 9 \\cdot 10^9\\,\\text{N}\\cdot\\text{m}^2/\\text{C}^2$). Tính độ lớn lực Coulomb giữa hai điện tích (đơn vị $\\text{N}$).`,
        answer: F,
        unit: 'N',
        decimals: i === 3 ? 2 : 1,
        hints: [
          'Đổi $\\mu\\text{C} \\to \\text{C}$ ($\\times 10^{-6}$) và $\\text{cm} \\to \\text{m}$ ($\\div 100$).',
          'Dùng định luật Coulomb $F = k\\frac{|q_1 q_2|}{r^2}$ (chân không $\\varepsilon = 1$).',
          `Nhớ bình phương $r = ${fmt(rM, 2)}\\,\\text{m}$ ở mẫu số.`,
        ],
        solution: {
          formulaAndUnits: '$F = k\\frac{|q_1 q_2|}{\\varepsilon r^2}$ ($q$: C, $r$: m, $F$: N).',
          summaryAndConversion: `**Đổi đơn vị:** $q_1 = ${c.q1Uc} \\cdot 10^{-6}\\,\\text{C}$; $q_2 = ${c.q2Uc} \\cdot 10^{-6}\\,\\text{C}$; $r = ${fmt(rM, 2)}\\,\\text{m}$.`,
          calculation: `$F = 9 \\cdot 10^9 \\cdot \\frac{${c.q1Uc * c.q2Uc} \\cdot 10^{-12}}{${fmt(rM, 2)}^2} = ${fmt(F, i === 3 ? 2 : 1)}\\,\\text{N}$.`,
          finalAnswerAndTrap: `Chốt: **${fmt(F, i === 3 ? 2 : 1)}** ($\\text{N}$). Bẫy: quên bình phương $r$ hoặc quên đổi $\\mu\\text{C}$ sang $\\text{C}$.`,
        },
      }),
    );
  });

  const coulombTheory = [
    {
      p: 'Hai điện tích điểm trái dấu đặt gần nhau trong không khí sẽ:',
      ok: 'hút nhau',
      d: ['đẩy nhau', 'không tương tác', 'quay quanh nhau mãi mãi'],
      exp: 'Đúng. Hai điện tích trái dấu hút nhau; cùng dấu đẩy nhau.',
    },
    {
      p: 'Khi đặt hai điện tích vào môi trường có hằng số điện môi $\\varepsilon = 2$ (giữ nguyên $q_1, q_2, r$), lực tương tác giữa chúng:',
      ok: 'giảm 2 lần',
      d: ['tăng 2 lần', 'giảm 4 lần', 'không đổi'],
      exp: 'Đúng. $F = k\\frac{|q_1 q_2|}{\\varepsilon r^2}$ tỉ lệ nghịch với $\\varepsilon$.',
    },
    {
      p: 'Khi đồng thời tăng $q_1$ gấp 2 lần và giữ nguyên khoảng cách $r$, độ lớn lực Coulomb sẽ:',
      ok: 'tăng 2 lần',
      d: ['giảm 2 lần', 'tăng 4 lần', 'không đổi'],
      exp: 'Đúng. $F$ tỉ lệ thuận với tích $|q_1 q_2|$.',
    },
  ];
  coulombTheory.forEach((t, i) => {
    out.push(
      makeMc({
        id: `pf-c3-coul-mc-${i + 2}`,
        lessonId: 'c3-b16',
        chapter: 'ch3',
        topicId: 'c3-coulomb',
        topic: 'Lực tương tác giữa hai điện tích',
        difficulty: i === 1 ? 'hieu' : 'biet',
        skills: ['ly-thuyet'],
        prompt: t.p,
        correctIndex: (i % 4) as 0 | 1 | 2 | 3,
        correctText: t.ok,
        correctExp: t.exp,
        distractors: t.d.map((text) => ({ text, exp: 'Sai. Xem lại định luật Coulomb Bài 16.' })) as [
          { text: string; exp: string },
          { text: string; exp: string },
          { text: string; exp: string },
        ],
        hints: [
          'Nhớ biểu thức $F = k\\frac{|q_1 q_2|}{\\varepsilon r^2}$.',
          'Chú ý đại lượng ở tử số (tỉ lệ thuận) và mẫu số (tỉ lệ nghịch).',
          'Chọn phương án khớp quy tắc.',
        ],
        solution: {
          formulaAndUnits: '$F = k\\frac{|q_1 q_2|}{\\varepsilon r^2}$.',
          finalAnswerAndTrap: `Chốt: **${t.ok}**.`,
        },
      }),
    );
  });

  // c3-dien-truong (7 câu: 3 MC, 3 SA, 1 TF)
  const eFieldCases = [
    { qUc: 2, rCm: 30 }, // E = 9e9*2e-6/0.09 = 200000 V/m = 200 kV/m
    { qUc: 4, rCm: 20 }, // E = 9e9*4e-6/0.04 = 900 kV/m
    { qUc: 8, rCm: 40 }, // E = 9e9*8e-6/0.16 = 450 kV/m
  ];
  eFieldCases.forEach((c, i) => {
    const rM = c.rCm / 100;
    const eKv = Number(((9e9 * c.qUc * 1e-6) / (rM * rM) / 1000).toPrecision(12));
    out.push(
      makeSa({
        id: `pf-c3-e-sa-${i + 1}`,
        lessonId: 'c3-b17',
        chapter: 'ch3',
        topicId: 'c3-dien-truong',
        topic: 'Khái niệm điện trường',
        difficulty: i === 0 ? 'biet' : 'hieu',
        skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
        prompt: `Một điện tích điểm $Q = ${c.qUc}\\,\\mu\\text{C}$ đặt trong chân không. Tính cường độ điện trường tại điểm $M$ cách $Q$ đoạn $r = ${c.rCm}\\,\\text{cm}$ (đơn vị $\\text{kV/m}$).`,
        answer: eKv,
        unit: 'kV/m',
        decimals: 0,
        hints: [
          'Đổi $\\mu\\text{C} \\to \\text{C}$ và $\\text{cm} \\to \\text{m}$.',
          'Dùng $E = k\\frac{|Q|}{r^2}$ (ra V/m) rồi chia $1000$ để đổi sang kV/m.',
          `Tính $9 \\cdot 10^9 \\cdot ${c.qUc} \\cdot 10^{-6} \\div (${fmt(rM, 2)}^2)$.`,
        ],
        solution: {
          formulaAndUnits: '$E = k\\frac{|Q|}{\\varepsilon r^2}$ ($1\\,\\text{kV/m} = 1000\\,\\text{V/m}$).',
          summaryAndConversion: `**Đổi đơn vị:** $Q = ${c.qUc} \\cdot 10^{-6}\\,\\text{C}$; $r = ${fmt(rM, 2)}\\,\\text{m}$.`,
          calculation: `$E = \\frac{9 \\cdot 10^9 \\cdot ${c.qUc} \\cdot 10^{-6}}{${fmt(rM, 2)}^2} = ${eKv * 1000}\\,\\text{V/m} = ${eKv}\\,\\text{kV/m}$.`,
          finalAnswerAndTrap: `Chốt: **${eKv}** ($\\text{kV/m}$). Bẫy: quên chia $1000$ khi đề hỏi $\\text{kV/m}$.`,
        },
      }),
    );
  });

  const eFieldMc = [
    {
      p: 'Đường sức điện quanh một điện tích điểm **dương** cô lập có đặc điểm nào?',
      ok: 'Những đường thẳng đi ra xa điện tích',
      d: ['Những đường thẳng hướng vào điện tích', 'Các đường tròn đồng tâm khép kín', 'Các đường song song cách đều'],
      exp: 'Đúng. Đường sức luôn đi ra từ điện tích dương và đi vào điện tích âm.',
    },
    {
      p: 'Công thức định nghĩa cường độ điện trường tại một điểm là:',
      ok: '$E = \\frac{F}{|q|}$',
      d: ['$E = F \\cdot |q|$', '$E = \\frac{|q|}{F}$', '$E = k \\cdot q$'],
      exp: 'Đúng. $E$ đặc trưng cho lực điện tác dụng lên một đơn vị điện tích thử dương.',
    },
    {
      p: 'Hai vectơ điện trường $\\vec{E}_1, \\vec{E}_2$ tại điểm $M$ vuông góc nhau, với $E_1 = 30\\,\\text{kV/m}$ và $E_2 = 40\\,\\text{kV/m}$. Độ lớn điện trường tổng hợp $E_M$ là:',
      ok: '$50\\,\\text{kV/m}$',
      d: ['$70\\,\\text{kV/m}$', '$10\\,\\text{kV/m}$', '$1200\\,\\text{kV/m}$'],
      exp: 'Đúng. Vuông góc nên dùng Pythagoras: $E = \\sqrt{30^2 + 40^2} = 50\\,\\text{kV/m}$.',
    },
  ];
  eFieldMc.forEach((c, i) => {
    out.push(
      makeMc({
        id: `pf-c3-e-mc-${i + 1}`,
        lessonId: 'c3-b17',
        chapter: 'ch3',
        topicId: 'c3-dien-truong',
        topic: 'Khái niệm điện trường',
        difficulty: i === 2 ? 'van_dung' : 'biet',
        skills: i === 2 ? ['chon-cong-thuc', 'bien-doi'] : ['ly-thuyet'],
        prompt: c.p,
        correctIndex: ((i + 1) % 4) as 0 | 1 | 2 | 3,
        correctText: c.ok,
        correctExp: c.exp,
        distractors: c.d.map((text) => ({ text, exp: 'Sai. Xem lại lý thuyết Bài 17.' })) as [
          { text: string; exp: string },
          { text: string; exp: string },
          { text: string; exp: string },
        ],
        hints: [
          i === 2 ? 'Hai vectơ vuông góc dùng định lí Pythagoras.' : 'Nhớ quy tắc dương tỏa ra, âm hút vào.',
          i === 2 ? 'Bộ số $3 - 4 - 5$.' : 'Đơn vị của $E$ là N/C = V/m.',
          'Chọn phương án chính xác.',
        ],
        solution: {
          formulaAndUnits: i === 2 ? '$E = \\sqrt{E_1^2 + E_2^2}$.' : '$E = F/|q|$.',
          finalAnswerAndTrap: `Chốt: **${c.ok}**.`,
        },
      }),
    );
  });

  out.push(
    QuestionSchema.parse({
      id: 'pf-c3-e-tf-1',
      lessonId: 'c3-b17',
      chapter: 'ch3',
      topicId: 'c3-dien-truong',
      topic: 'Khái niệm điện trường',
      difficulty: 'hieu',
      type: 'true_false',
      skills: ['doi-don-vi', 'chon-cong-thuc', 'ly-thuyet'],
      prompt: 'Một điện tích điểm $Q = +4\\,\\mu\\text{C}$ đặt trong chân không ($k = 9 \\cdot 10^9\\,\\text{N}\\cdot\\text{m}^2/\\text{C}^2$). Xét tính Đúng/Sai:',
      statements: [
        { key: 'a', text: 'Vectơ điện trường do $Q$ gây ra luôn hướng ra xa $Q$.', answer: true, level: 'biet', explanation: 'Đúng. Vì $Q > 0$.' },
        { key: 'b', text: 'Cường độ điện trường tại điểm cách $Q$ đoạn $r = 30\\,\\text{cm}$ là $400\\,\\text{kV/m}$.', answer: true, level: 'hieu', explanation: 'Đúng. $E = 9\\cdot 10^9 \\cdot 4\\cdot 10^{-6} / 0{,}3^2 = 400\\,000\\,\\text{V/m} = 400\\,\\text{kV/m}$.' },
        { key: 'c', text: 'Nếu tăng khoảng cách lên $r = 60\\,\\text{cm}$ thì $E$ giảm 2 lần.', answer: false, level: 'hieu', explanation: 'Sai. $E \\propto 1/r^2$ nên tăng $r$ 2 lần thì $E$ giảm **4 lần** (còn $100\\,\\text{kV/m}$).' },
        { key: 'd', text: 'Đặt điện tích thử $q = 1\\,\\mu\\text{C}$ tại $r = 30\\,\\text{cm}$ thì lực điện tác dụng lên $q$ có độ lớn $0{,}4\\,\\text{N}$.', answer: true, level: 'van_dung', explanation: 'Đúng. $F = |q|E = 10^{-6} \\cdot 4 \\cdot 10^5 = 0{,}4\\,\\text{N}$.' },
      ],
      correctAnswer: [true, true, false, true],
      hints: ['Dương thì đường sức hướng ra xa.', 'Đổi $r = 0{,}3\\,\\text{m}$ khi tính $E$.', 'Dùng $F = |q|E$.'],
      solution: {
        formulaAndUnits: '$E = k|Q|/r^2$; $F = |q|E$.',
        calculation: '$E(0{,}3) = 400\\,\\text{kV/m}$; $F = 10^{-6} \\cdot 4\\cdot 10^5 = 0{,}4\\,\\text{N}$.',
        finalAnswerAndTrap: 'Đáp án: **a) Đ · b) Đ · c) S · d) Đ**.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: false,
    }),
  );

  // c3-dien-truong-deu (6 câu: 3 MC, 3 SA)
  const deuCases = [
    { U: 200, dCm: 4 }, // E = 5000 V/m
    { U: 150, dCm: 5 }, // E = 3000 V/m
    { U: 600, dCm: 3 }, // E = 20000 V/m
  ];
  deuCases.forEach((c, i) => {
    const E = Math.round(c.U / (c.dCm / 100));
    out.push(
      makeSa({
        id: `pf-c3-deu-sa-${i + 1}`,
        lessonId: 'c3-b18',
        chapter: 'ch3',
        topicId: 'c3-dien-truong-deu',
        topic: 'Điện trường đều',
        difficulty: i === 0 ? 'biet' : 'hieu',
        skills: ['doi-don-vi', 'chon-cong-thuc'],
        prompt: `Hai bản kim loại phẳng song song cách nhau $d = ${c.dCm}\\,\\text{cm}$, hiệu điện thế $U = ${c.U}\\,\\text{V}$. Tính cường độ điện trường đều $E$ (đơn vị $\\text{V/m}$).`,
        answer: E,
        unit: 'V/m',
        decimals: 0,
        hints: ['Đổi $d$ từ $\\text{cm}$ sang $\\text{m}$.', 'Dùng $E = U/d$.', `Tính $${c.U} \\div ${fmt(c.dCm / 100, 2)}$.`],
        solution: {
          formulaAndUnits: '$E = \\frac{U}{d}$.',
          summaryAndConversion: `**Đổi đơn vị:** $d = ${c.dCm}\\,\\text{cm} = ${fmt(c.dCm / 100, 2)}\\,\\text{m}$.`,
          calculation: `$E = \\frac{${c.U}}{${fmt(c.dCm / 100, 2)}} = ${E}\\,\\text{V/m}$.`,
          finalAnswerAndTrap: `Chốt: **${E}** ($\\text{V/m}$). Bẫy: quên đổi cm sang m.`,
        },
      }),
    );
  });

  [
    {
      p: 'Các đường sức điện của điện trường đều giữa hai bản phẳng tích điện trái dấu là:',
      ok: 'những đường thẳng song song, cách đều nhau',
      d: ['những đường cong tỏa ra mọi phía', 'những đường tròn đồng tâm', 'những đường gấp khúc'],
    },
    {
      p: 'Công thức liên hệ đúng giữa hiệu điện thế $U$, cường độ điện trường đều $E$ và khoảng cách $d$ dọc theo đường sức là:',
      ok: '$U = E \\cdot d$',
      d: ['$U = \\frac{E}{d}$', '$U = \\frac{d}{E}$', '$U = E \\cdot d^2$'],
    },
    {
      p: 'Lực điện tác dụng lên điện tích $q$ đặt trong điện trường đều $\\vec{E}$ luôn có độ lớn:',
      ok: '$F = |q|E$',
      d: ['$F = \\frac{E}{|q|}$', '$F = \\frac{|q|}{E}$', '$F = |q|E^2$'],
    },
  ].forEach((c, i) => {
    out.push(
      makeMc({
        id: `pf-c3-deu-mc-${i + 1}`,
        lessonId: 'c3-b18',
        chapter: 'ch3',
        topicId: 'c3-dien-truong-deu',
        topic: 'Điện trường đều',
        difficulty: 'biet',
        skills: ['ly-thuyet'],
        prompt: c.p,
        correctIndex: (i % 4) as 0 | 1 | 2 | 3,
        correctText: c.ok,
        correctExp: `Đúng. ${c.ok}.`,
        distractors: c.d.map((text) => ({ text, exp: 'Sai. Xem lại Bài 18: Điện trường đều.' })) as [
          { text: string; exp: string },
          { text: string; exp: string },
          { text: string; exp: string },
        ],
        hints: ['Mẹo nhớ: $U = Ed$ ("U Em Đẹp").', 'Đường sức điện trường đều luôn song song cách đều.', 'Chọn đáp án khớp định nghĩa.'],
        solution: {
          formulaAndUnits: '$U = E\\cdot d$; $F = |q|E$.',
          finalAnswerAndTrap: `Chốt: **${c.ok}**.`,
        },
      }),
    );
  });

  // c3-the-nang-dien (5 câu: 2 MC, 3 SA)
  const workCases = [
    { qUc: 2, E: 3000, dCm: 10 }, // A = 2e-6 * 3000 * 0.1 = 6e-4 J = 0.6 mJ
    { qUc: 5, E: 4000, dCm: 20 }, // A = 5e-6 * 4000 * 0.2 = 4e-3 J = 4 mJ
    { qUc: 4, E: 5000, dCm: 15 }, // A = 4e-6 * 5000 * 0.15 = 3e-3 J = 3 mJ
  ];
  workCases.forEach((c, i) => {
    const dM = c.dCm / 100;
    const A_mJ = Number((c.qUc * 1e-6 * c.E * dM * 1000).toPrecision(12));
    out.push(
      makeSa({
        id: `pf-c3-work-sa-${i + 1}`,
        lessonId: 'c3-b19',
        chapter: 'ch3',
        topicId: 'c3-the-nang-dien',
        topic: 'Thế năng điện',
        difficulty: i === 0 ? 'hieu' : 'van_dung',
        skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
        prompt: `Điện tích $q = +${c.qUc}\\,\\mu\\text{C}$ di chuyển cùng chiều đường sức điện đều $E = ${c.E}\\,\\text{V/m}$ một đoạn $d = ${c.dCm}\\,\\text{cm}$. Tính công của lực điện theo đơn vị $\\text{mJ}$ (milijun).`,
        answer: A_mJ,
        unit: 'mJ',
        decimals: 1,
        hints: [
          'Đổi $q \\to \\text{C}$ ($\\times 10^{-6}$) và $d \\to \\text{m}$ ($\\div 100$).',
          'Dùng $A = qEd$ (ra J), sau đó nhân $1000$ để đổi sang $\\text{mJ}$.',
          `Tính $${c.qUc} \\cdot 10^{-6} \\cdot ${c.E} \\cdot ${fmt(dM, 2)} \\cdot 1000$.`,
        ],
        solution: {
          formulaAndUnits: '$A = qEd$ ($1\\,\\text{mJ} = 10^{-3}\\,\\text{J}$).',
          summaryAndConversion: `**Đổi đơn vị:** $q = ${c.qUc} \\cdot 10^{-6}\\,\\text{C}$; $d = ${fmt(dM, 2)}\\,\\text{m}$.`,
          calculation: `$A = ${c.qUc} \\cdot 10^{-6} \\cdot ${c.E} \\cdot ${fmt(dM, 2)} = ${fmt(A_mJ / 1000, 4)}\\,\\text{J} = ${fmt(A_mJ, 1)}\\,\\text{mJ}$.`,
          finalAnswerAndTrap: `Chốt: **${fmt(A_mJ, 1)}** ($\\text{mJ}$). Bẫy: quên đổi J sang mJ.`,
        },
      }),
    );
  });

  out.push(
    makeMc({
      id: 'pf-c3-work-mc-1',
      lessonId: 'c3-b19',
      chapter: 'ch3',
      topicId: 'c3-the-nang-dien',
      topic: 'Thế năng điện',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Công của lực điện tác dụng lên một điện tích khi di chuyển giữa hai điểm $M, N$ trong điện trường tĩnh **không** phụ thuộc vào:',
      correctIndex: 1,
      correctText: 'hình dạng đường đi từ $M$ đến $N$',
      correctExp: 'Đúng. Lực điện là lực thế nên công chỉ phụ thuộc vị trí đầu $M$ và cuối $N$.',
      distractors: [
        { text: 'độ lớn điện tích $q$', exp: 'Sai. $A$ tỉ lệ với $q$.' },
        { text: 'vị trí điểm đầu $M$', exp: 'Sai.' },
        { text: 'vị trí điểm cuối $N$', exp: 'Sai.' },
      ],
      hints: ['Tương tự trọng lực, lực điện là lực thế.', 'Đường cong hay đường thẳng nối $M$–$N$ đều cho cùng công.', 'Chọn hình dạng đường đi.'],
      solution: { formulaAndUnits: '$A_{MN} = W_M - W_N$.', finalAnswerAndTrap: 'Chốt: **hình dạng đường đi**.' },
    }),
    makeMc({
      id: 'pf-c3-work-mc-2',
      lessonId: 'c3-b19',
      chapter: 'ch3',
      topicId: 'c3-the-nang-dien',
      topic: 'Thế năng điện',
      difficulty: 'hieu',
      skills: ['chon-cong-thuc'],
      prompt: 'Khi một điện tích di chuyển trên đường **vuông góc** với các đường sức điện trường đều thì công của lực điện bằng:',
      correctIndex: 2,
      correctText: '$0$',
      correctExp: 'Đúng. Hình chiếu $d = 0 \\Rightarrow A = qEd = 0$.',
      distractors: [
        { text: '$qEs$', exp: 'Sai. Chỉ đúng khi đi cùng chiều đường sức.' },
        { text: '$-qEs$', exp: 'Sai.' },
        { text: '$\\frac{1}{2}qEs$', exp: 'Sai.' },
      ],
      hints: ['Chiếu đoạn đường vuông góc lên phương đường sức.', 'Hình chiếu $d = 0$.', 'Suy ra $A = 0$.'],
      solution: { formulaAndUnits: '$A = qEs\\cos 90^\\circ = 0$.', finalAnswerAndTrap: 'Chốt: **$0$**.' },
    }),
  );

  // c3-dien-the (4 câu: 2 MC, 2 SA)
  out.push(
    makeSa({
      id: 'pf-c3-v-sa-1',
      lessonId: 'c3-b20',
      chapter: 'ch3',
      topicId: 'c3-dien-the',
      topic: 'Điện thế',
      difficulty: 'hieu',
      skills: ['chon-cong-thuc'],
      prompt: 'Biết điện thế tại $M$ là $V_M = 80\\,\\text{V}$ và tại $N$ là $V_N = 20\\,\\text{V}$. Tính hiệu điện thế $U_{MN}$ (đơn vị $\\text{V}$).',
      answer: 60,
      unit: 'V',
      decimals: 0,
      hints: ['Dùng $U_{MN} = V_M - V_N$.', 'Giữ đúng thứ tự $M$ trước $N$ sau.', 'Tính $80 - 20$.'],
      solution: {
        formulaAndUnits: '$U_{MN} = V_M - V_N$.',
        calculation: '$U_{MN} = 80 - 20 = 60\\,\\text{V}$.',
        finalAnswerAndTrap: 'Chốt: **60** ($\\text{V}$).',
      },
    }),
    makeSa({
      id: 'pf-c3-v-sa-2',
      lessonId: 'c3-b20',
      chapter: 'ch3',
      topicId: 'c3-dien-the',
      topic: 'Điện thế',
      difficulty: 'hieu',
      skills: ['doi-don-vi', 'chon-cong-thuc'],
      prompt: 'Công của lực điện làm dịch chuyển điện tích $q = 2\\,\\mu\\text{C}$ từ $M$ đến $N$ là $A_{MN} = 0{,}2\\,\\text{mJ}$. Tính hiệu điện thế $U_{MN}$ (đơn vị $\\text{V}$).',
      answer: 100,
      unit: 'V',
      decimals: 0,
      hints: ['Đổi $A = 0{,}2 \\cdot 10^{-3}\\,\\text{J}$, $q = 2 \\cdot 10^{-6}\\,\\text{C}$.', 'Dùng $U_{MN} = A_{MN}/q$.', 'Tính $2\\cdot 10^{-4} \\div (2\\cdot 10^{-6})$.'],
      solution: {
        formulaAndUnits: '$U_{MN} = \\frac{A_{MN}}{q}$.',
        summaryAndConversion: '**Đổi đơn vị:** $A = 0{,}2 \\cdot 10^{-3}\\,\\text{J}$; $q = 2 \\cdot 10^{-6}\\,\\text{C}$.',
        calculation: '$U_{MN} = \\frac{0{,}2 \\cdot 10^{-3}}{2 \\cdot 10^{-6}} = 100\\,\\text{V}$.',
        finalAnswerAndTrap: 'Chốt: **100** ($\\text{V}$).',
      },
    }),
    makeMc({
      id: 'pf-c3-v-mc-1',
      lessonId: 'c3-b20',
      chapter: 'ch3',
      topicId: 'c3-dien-the',
      topic: 'Điện thế',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Hiệu điện thế giữa hai điểm $M$ và $N$ liên hệ với điện thế tại $M, N$ bằng biểu thức:',
      correctIndex: 3,
      correctText: '$U_{MN} = V_M - V_N$',
      correctExp: 'Đúng. Lấy điện thế điểm đầu trừ điện thế điểm cuối.',
      distractors: [
        { text: '$U_{MN} = V_N - V_M$', exp: 'Sai. Bị đảo dấu.' },
        { text: '$U_{MN} = V_M + V_N$', exp: 'Sai.' },
        { text: '$U_{MN} = \\frac{V_M}{V_N}$', exp: 'Sai.' },
      ],
      hints: ['Đi từ $M$ đến $N$ là giảm thế năng.', 'Đầu trừ cuối.', 'Chọn $V_M - V_N$.'],
      solution: { formulaAndUnits: '$U_{MN} = V_M - V_N$.', finalAnswerAndTrap: 'Chốt: **$U_{MN} = V_M - V_N$**.' },
    }),
    makeMc({
      id: 'pf-c3-v-mc-2',
      lessonId: 'c3-b20',
      chapter: 'ch3',
      topicId: 'c3-dien-the',
      topic: 'Điện thế',
      difficulty: 'van_dung',
      skills: ['chon-cong-thuc'],
      prompt: 'Nếu biết $U_{MN} = -15\\,\\text{V}$ thì $U_{NM}$ có giá trị bằng:',
      correctIndex: 0,
      correctText: '$+15\\,\\text{V}$',
      correctExp: 'Đúng. Đổi chỗ $M$ và $N$ thì đổi dấu: $U_{NM} = -U_{MN}$.',
      distractors: [
        { text: '$-15\\,\\text{V}$', exp: 'Sai. Chưa đổi dấu.' },
        { text: '$0\\,\\text{V}$', exp: 'Sai.' },
        { text: '$30\\,\\text{V}$', exp: 'Sai.' },
      ],
      hints: ['$U_{NM} = V_N - V_M = -(V_M - V_N)$.', 'Đảo thứ tự chỉ số thì đổi dấu.', 'Chọn $+15\\,\\text{V}$.'],
      solution: { formulaAndUnits: '$U_{NM} = -U_{MN}$.', finalAnswerAndTrap: 'Chốt: **$+15\\,\\text{V}$**.' },
    }),
  );

  // c3-tu-dien (9 câu: 4 MC, 4 SA, 1 TF)
  const capCases = [
    { cUf: 4, U: 25 }, // Q = 100 μC
    { cUf: 20, U: 10 }, // Q = 200 μC
    { cUf: 5, U: 40 }, // Q = 200 μC
  ];
  capCases.forEach((c, i) => {
    const Q_uC = c.cUf * c.U;
    out.push(
      makeSa({
        id: `pf-c3-tu-q-${i + 1}`,
        lessonId: 'c3-b21',
        chapter: 'ch3',
        topicId: 'c3-tu-dien',
        topic: 'Tụ điện',
        difficulty: i === 0 ? 'biet' : 'hieu',
        skills: ['chon-cong-thuc', 'bam-may'],
        prompt: `Tụ điện có điện dung $C = ${c.cUf}\\,\\mu\\text{F}$ được tích điện dưới hiệu điện thế $U = ${c.U}\\,\\text{V}$. Tính điện tích $Q$ trên tụ (đơn vị $\\mu\\text{C}$).`,
        answer: Q_uC,
        unit: 'μC',
        decimals: 0,
        hints: ['Dùng $Q = C \\cdot U$.', 'Vì $C$ theo $\\mu\\text{F}$ và $U$ theo V nên $Q$ ra thẳng $\\mu\\text{C}$.', `Tính $${c.cUf} \\times ${c.U}$.`],
        solution: {
          formulaAndUnits: '$Q = C \\cdot U$ ($\\mu$F · V = $\\mu$C).',
          calculation: `$Q = ${c.cUf} \\cdot ${c.U} = ${Q_uC}\\,\\mu\\text{C}$.`,
          finalAnswerAndTrap: `Chốt: **${Q_uC}** ($\\mu\\text{C}$).`,
        },
      }),
    );
  });
  out.push(
    makeSa({
      id: 'pf-c3-tu-ghep-sa-1',
      lessonId: 'c3-b21',
      chapter: 'ch3',
      topicId: 'c3-tu-dien',
      topic: 'Tụ điện',
      difficulty: 'van_dung',
      skills: ['chon-cong-thuc'],
      prompt: 'Hai tụ $C_1 = 6\\,\\mu\\text{F}$ và $C_2 = 3\\,\\mu\\text{F}$ ghép **nối tiếp**. Tính điện dung tương đương $C_b$ (đơn vị $\\mu\\text{F}$).',
      answer: 2,
      unit: 'μF',
      decimals: 0,
      hints: ['Tụ ghép nối tiếp giống công thức điện trở song song.', 'Dùng $C_b = \\frac{C_1 C_2}{C_1 + C_2}$.', 'Tính $(6 \\times 3) \\div (6 + 3)$.'],
      solution: {
        formulaAndUnits: '$C_{\\text{nt}} = \\frac{C_1 C_2}{C_1 + C_2}$.',
        calculation: '$C_{\\text{nt}} = \\frac{6 \\cdot 3}{6 + 3} = 2\\,\\mu\\text{F}$.',
        finalAnswerAndTrap: 'Chốt: **2** ($\\mu\\text{F}$). Bẫy: cộng thẳng ra $9\\,\\mu\\text{F}$ (đó là ghép song song!).',
      },
    }),
  );

  [
    {
      p: 'Hai tụ $C_1 = 4\\,\\mu\\text{F}$ và $C_2 = 6\\,\\mu\\text{F}$ ghép **song song** có điện dung tương đương là:',
      ok: '$10\\,\\mu\\text{F}$',
      d: ['$2{,}4\\,\\mu\\text{F}$', '$2\\,\\mu\\text{F}$', '$24\\,\\mu\\text{F}$'],
    },
    {
      p: 'Năng lượng điện trường dự trữ trong tụ điện ($C, U$) được tính bởi:',
      ok: '$W = \\frac{1}{2}CU^2$',
      d: ['$W = CU^2$', '$W = \\frac{1}{2}C^2 U$', '$W = \\frac{C}{U}$'],
    },
    {
      p: 'Khi tụ điện ghi $10\\,\\text{nF}$, đổi sang đơn vị Fara ($\\text{F}$) là:',
      ok: '$10^{-8}\\,\\text{F}$',
      d: ['$10^{-5}\\,\\text{F}$', '$10^{-11}\\,\\text{F}$', '$10^{-2}\\,\\text{F}$'],
    },
    {
      p: 'Khi hai tụ điện giống nhau ($C$) ghép **nối tiếp**, điện dung của bộ tụ bằng:',
      ok: '$\\frac{C}{2}$',
      d: ['$2C$', '$C$', '$\\frac{C}{4}$'],
    },
  ].forEach((c, i) => {
    out.push(
      makeMc({
        id: `pf-c3-tu-mc-${i + 2}`,
        lessonId: 'c3-b21',
        chapter: 'ch3',
        topicId: 'c3-tu-dien',
        topic: 'Tụ điện',
        difficulty: i >= 2 ? 'hieu' : 'biet',
        skills: ['chon-cong-thuc', 'doi-don-vi'],
        prompt: c.p,
        correctIndex: ((i + 2) % 4) as 0 | 1 | 2 | 3,
        correctText: c.ok,
        correctExp: `Đúng. ${c.ok}.`,
        distractors: c.d.map((text) => ({ text, exp: 'Sai. Nhớ ghép tụ ngược với ghép điện trở.' })) as [
          { text: string; exp: string },
          { text: string; exp: string },
          { text: string; exp: string },
        ],
        hints: ['Song song tụ: $C = C_1 + C_2$.', 'Nối tiếp tụ: tích chia tổng.', '$1\\,\\text{nF} = 10^{-9}\\,\\text{F}$.'],
        solution: {
          formulaAndUnits: 'Tụ song song cộng thẳng; nối tiếp nghịch đảo; $W = \\frac{1}{2}CU^2$.',
          finalAnswerAndTrap: `Chốt: **${c.ok}**.`,
        },
      }),
    );
  });

  out.push(
    QuestionSchema.parse({
      id: 'pf-c3-tu-tf-1',
      lessonId: 'c3-b21',
      chapter: 'ch3',
      topicId: 'c3-tu-dien',
      topic: 'Tụ điện',
      difficulty: 'hieu',
      type: 'true_false',
      skills: ['doi-don-vi', 'chon-cong-thuc'],
      prompt: 'Một tụ điện có điện dung $C = 20\\,\\mu\\text{F}$ được nạp dưới hiệu điện thế $U = 10\\,\\text{V}$. Xét tính Đúng/Sai:',
      statements: [
        { key: 'a', text: 'Điện dung của tụ bằng $2 \\cdot 10^{-5}\\,\\text{F}$.', answer: true, level: 'biet', explanation: 'Đúng. $20\\,\\mu\\text{F} = 20 \\cdot 10^{-6} = 2 \\cdot 10^{-5}\\,\\text{F}$.' },
        { key: 'b', text: 'Điện tích của tụ là $200\\,\\mu\\text{C}$.', answer: true, level: 'hieu', explanation: 'Đúng. $Q = CU = 20 \\cdot 10 = 200\\,\\mu\\text{C}$.' },
        { key: 'c', text: 'Năng lượng của tụ là $1\\,\\text{J}$.', answer: false, level: 'hieu', explanation: 'Sai. $W = 0{,}5 \\cdot 2 \\cdot 10^{-5} \\cdot 10^2 = 0{,}001\\,\\text{J} = 1\\,\\text{mJ}$.' },
        { key: 'd', text: 'Nếu tăng $U$ lên gấp đôi ($20\\,\\text{V}$), năng lượng của tụ tăng gấp 4 lần ($4\\,\\text{mJ}$).', answer: true, level: 'van_dung', explanation: 'Đúng. $W \\propto U^2 \\Rightarrow 2^2 = 4$ lần.' },
      ],
      correctAnswer: [true, true, false, true],
      hints: ['Đổi $\\mu\\text{F} \\to \\text{F}$ ($\\times 10^{-6}$).', 'Tính $Q = CU$.', 'Dùng $W = \\frac{1}{2}CU^2$ (chú ý mJ vs J).'],
      solution: {
        formulaAndUnits: '$Q = CU$; $W = \\frac{1}{2}CU^2$.',
        calculation: '$Q = 200\\,\\mu\\text{C}$; $W = 1\\,\\text{mJ}$.',
        finalAnswerAndTrap: 'Đáp án: **a) Đ · b) Đ · c) S · d) Đ**.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: false,
    }),
  );

  // ----- CHƯƠNG 4: DÒNG ĐIỆN, MẠCH ĐIỆN (38 câu) -----
  // c4-cuong-do (8 câu: 4 MC, 4 SA)
  const iCases = [
    { q: 6, t: 3 },
    { q: 12, t: 4 },
    { q: 15, t: 5 },
    { q: 30, t: 10 },
  ];
  iCases.forEach((c, i) => {
    const I = roundToDecimals(c.q / c.t, 2);
    out.push(
      makeSa({
        id: `pf-c4-i-sa-${i + 1}`,
        lessonId: 'c4-b22',
        chapter: 'ch4',
        topicId: 'c4-cuong-do',
        topic: 'Cường độ dòng điện',
        difficulty: i < 2 ? 'biet' : 'hieu',
        skills: ['chon-cong-thuc'],
        prompt: `Trong thời gian $\\Delta t = ${c.t}\\,\\text{s}$, có điện lượng $\\Delta q = ${c.q}\\,\\text{C}$ chuyển qua tiết diện thẳng dây dẫn. Tính cường độ dòng điện $I$ (đơn vị $\\text{A}$).`,
        answer: I,
        unit: 'A',
        decimals: 0,
        hints: ['Dùng $I = \\frac{\\Delta q}{\\Delta t}$.', 'Đơn vị đều chuẩn SI (C, s).', `Tính $${c.q} \\div ${c.t}$.`],
        solution: {
          formulaAndUnits: '$I = \\frac{\\Delta q}{\\Delta t}$.',
          calculation: `$I = \\frac{${c.q}}{${c.t}} = ${I}\\,\\text{A}$.`,
          finalAnswerAndTrap: `Chốt: **${I}** ($\\text{A}$).`,
        },
      }),
    );
  });
  [
    { p: 'Chiều quy ước của dòng điện chạy trong mạch là chiều dịch chuyển có hướng của:', ok: 'các điện tích dương', d: ['các electron tự do', 'các nguyên tử trung hòa', 'các neutron'] },
    { p: 'Đổi cường độ dòng điện $I = 250\\,\\text{mA}$ sang đơn vị Ampe ($\\text{A}$) bằng:', ok: '$0{,}25\\,\\text{A}$', d: ['$2{,}5\\,\\text{A}$', '$25\\,\\text{A}$', '$0{,}025\\,\\text{A}$'] },
    { p: 'Liên hệ vi mô giữa cường độ dòng điện $I$ và tốc độ trôi $v$ của hạt tải điện là:', ok: '$I = Snve$', d: ['$I = \\frac{Sn}{ve}$', '$I = S + n + v + e$', '$I = \\frac{ve}{Sn}$'] },
    { p: 'Trong kim loại, hạt tải điện tự do gây ra dòng điện là:', ok: 'các electron tự do', d: ['các ion dương', 'các ion âm', 'các proton'] },
  ].forEach((c, i) => {
    out.push(
      makeMc({
        id: `pf-c4-i-mc-${i + 1}`,
        lessonId: 'c4-b22',
        chapter: 'ch4',
        topicId: 'c4-cuong-do',
        topic: 'Cường độ dòng điện',
        difficulty: i === 2 ? 'hieu' : 'biet',
        skills: i === 1 ? ['doi-don-vi'] : ['ly-thuyet'],
        prompt: c.p,
        correctIndex: (i % 4) as 0 | 1 | 2 | 3,
        correctText: c.ok,
        correctExp: `Đúng. ${c.ok}.`,
        distractors: c.d.map((text) => ({ text, exp: 'Sai. Xem lại Bài 22.' })) as [
          { text: string; exp: string },
          { text: string; exp: string },
          { text: string; exp: string },
        ],
        hints: ['Nhớ $1\\,\\text{A} = 1000\\,\\text{mA}$.', 'Chiều dòng điện quy ước ngược chiều electron tự do.', 'Chọn đáp án đúng nhất.'],
        solution: { formulaAndUnits: '$I = \\Delta q / \\Delta t = Snve$.', finalAnswerAndTrap: `Chốt: **${c.ok}**.` },
      }),
    );
  });

  // c4-dien-tro (10 câu: 5 MC, 5 SA)
  const ohmCases = [
    { U: 18, R: 9 },
    { U: 24, R: 6 },
    { U: 15, R: 3 },
  ];
  ohmCases.forEach((c, i) => {
    const I = c.U / c.R;
    out.push(
      makeSa({
        id: `pf-c4-om-sa-${i + 2}`,
        lessonId: 'c4-b23',
        chapter: 'ch4',
        topicId: 'c4-dien-tro',
        topic: 'Điện trở & Định luật Ôm',
        difficulty: 'biet',
        skills: ['chon-cong-thuc'],
        prompt: `Hiệu điện thế hai đầu điện trở $R = ${c.R}\\,\\Omega$ là $U = ${c.U}\\,\\text{V}$. Tính cường độ dòng điện $I$ chạy qua (đơn vị $\\text{A}$).`,
        answer: I,
        unit: 'A',
        decimals: 0,
        hints: ['Dùng $I = U/R$.', `Tính $${c.U} \\div ${c.R}$.`, 'Đơn vị đều chuẩn SI.'],
        solution: {
          formulaAndUnits: '$I = \\frac{U}{R}$.',
          calculation: `$I = \\frac{${c.U}}{${c.R}} = ${I}\\,\\text{A}$.`,
          finalAnswerAndTrap: `Chốt: **${I}** ($\\text{A}$).`,
        },
      }),
    );
  });
  out.push(
    makeSa({
      id: 'pf-c4-r-ss-1',
      lessonId: 'c4-b23',
      chapter: 'ch4',
      topicId: 'c4-dien-tro',
      topic: 'Điện trở & Định luật Ôm',
      difficulty: 'hieu',
      skills: ['chon-cong-thuc'],
      prompt: 'Hai điện trở $R_1 = 6\\,\\Omega$ và $R_2 = 12\\,\\Omega$ mắc **song song**. Tính điện trở tương đương $R_{\\text{ss}}$ (đơn vị $\\Omega$).',
      answer: 4,
      unit: 'Ω',
      decimals: 0,
      hints: ['Dùng $R_{\\text{ss}} = \\frac{R_1 R_2}{R_1 + R_2}$.', 'Tính $(6 \\times 12) \\div (6 + 12)$.', 'R tương đương luôn nhỏ hơn cả $R_1$ và $R_2$.'],
      solution: {
        formulaAndUnits: '$R_{\\text{ss}} = \\frac{R_1 R_2}{R_1 + R_2}$.',
        calculation: '$R_{\\text{ss}} = \\frac{72}{18} = 4\\,\\Omega$.',
        finalAnswerAndTrap: 'Chốt: **4** ($\\Omega$).',
      },
    }),
    makeSa({
      id: 'pf-c4-r-len-1',
      lessonId: 'c4-b23',
      chapter: 'ch4',
      topicId: 'c4-dien-tro',
      topic: 'Điện trở & Định luật Ôm',
      difficulty: 'van_dung',
      skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
      prompt: 'Dây dẫn dài $l = 10\\,\\text{m}$, tiết diện $S = 0{,}5\\,\\text{mm}^2$, điện trở suất $\\rho = 1{,}7 \\cdot 10^{-8}\\,\\Omega\\cdot\\text{m}$. Tính điện trở $R$ của dây (đơn vị $\\Omega$).',
      answer: 0.34,
      unit: 'Ω',
      decimals: 2,
      hints: ['Đổi $S = 0{,}5\\,\\text{mm}^2 = 0{,}5 \\cdot 10^{-6}\\,\\text{m}^2$.', 'Dùng $R = \\rho\\frac{l}{S}$.', 'Tính $1{,}7\\cdot 10^{-8} \\cdot 10 \\div (5\\cdot 10^{-7})$.'],
      solution: {
        formulaAndUnits: '$R = \\rho\\frac{l}{S}$ ($1\\,\\text{mm}^2 = 10^{-6}\\,\\text{m}^2$).',
        summaryAndConversion: '**Đổi đơn vị:** $S = 0{,}5 \\cdot 10^{-6}\\,\\text{m}^2$.',
        calculation: '$R = 1{,}7 \\cdot 10^{-8} \\cdot \\frac{10}{0{,}5 \\cdot 10^{-6}} = 0{,}34\\,\\Omega$.',
        finalAnswerAndTrap: 'Chốt: **0,34** ($\\Omega$). Bẫy: đổi nhầm $\\text{mm}^2 \\to \\text{m}^2$ thành $10^{-3}$ thay vì $10^{-6}$.',
      },
    }),
  );

  [
    { p: 'Đơn vị đo điện trở trong hệ SI là:', ok: 'Ôm ($\\Omega$)', d: ['Ampe ($\\text{A}$)', 'Vôn ($\\text{V}$)', 'Oát ($\\text{W}$)'] },
    { p: 'Khi nhiệt độ của dây dẫn kim loại **tăng lên**, điện trở của nó sẽ:', ok: 'tăng lên', d: ['giảm xuống', 'luôn bằng không', 'không thay đổi'] },
    { p: 'Hai điện trở $R_1 = 5\\,\\Omega$ và $R_2 = 10\\,\\Omega$ ghép **nối tiếp** có điện trở tương đương là:', ok: '$15\\,\\Omega$', d: ['$5\\,\\Omega$', '$3{,}33\\,\\Omega$', '$50\\,\\Omega$'] },
    { p: 'Khi tăng chiều dài dây dẫn lên 2 lần (cùng vật liệu, cùng tiết diện), điện trở của dây:', ok: 'tăng 2 lần', d: ['giảm 2 lần', 'tăng 4 lần', 'không đổi'] },
    { p: 'Tiết diện $S = 2\\,\\text{mm}^2$ đổi sang đơn vị mét vuông ($\\text{m}^2$) bằng:', ok: '$2 \\cdot 10^{-6}\\,\\text{m}^2$', d: ['$2 \\cdot 10^{-3}\\,\\text{m}^2$', '$2 \\cdot 10^{-2}\\,\\text{m}^2$', '$2 \\cdot 10^{-9}\\,\\text{m}^2$'] },
  ].forEach((c, i) => {
    out.push(
      makeMc({
        id: `pf-c4-r-mc-${i + 1}`,
        lessonId: 'c4-b23',
        chapter: 'ch4',
        topicId: 'c4-dien-tro',
        topic: 'Điện trở & Định luật Ôm',
        difficulty: i === 4 ? 'hieu' : 'biet',
        skills: i === 4 ? ['doi-don-vi'] : ['ly-thuyet'],
        prompt: c.p,
        correctIndex: ((i + 1) % 4) as 0 | 1 | 2 | 3,
        correctText: c.ok,
        correctExp: `Đúng. ${c.ok}.`,
        distractors: c.d.map((text) => ({ text, exp: 'Sai. Xem lại Bài 23.' })) as [
          { text: string; exp: string },
          { text: string; exp: string },
          { text: string; exp: string },
        ],
        hints: ['Nhớ $R = \\rho l/S$ và $1\\,\\text{mm}^2 = 10^{-6}\\,\\text{m}^2$.', 'Kim loại nóng lên cản trở electron mạnh hơn.', 'Chọn đáp án chính xác.'],
        solution: { formulaAndUnits: '$R = \\rho l/S$; $R = R_0[1 + \\alpha(t - t_0)]$.', finalAnswerAndTrap: `Chốt: **${c.ok}**.` },
      }),
    );
  });

  // c4-nguon-dien (11 câu: 4 MC, 5 SA, 1 TF, 1 Essay)
  const srcCases = [
    { emf: 12, r: 2, R: 4 }, // I = 2 A, U = 8 V, H = 66.7%
    { emf: 9, r: 1, R: 8 }, // I = 1 A, U = 8 V, H = 88.9%
    { emf: 18, r: 1, R: 5 }, // I = 3 A, U = 15 V
  ];
  srcCases.forEach((c, i) => {
    const I = roundToDecimals(c.emf / (c.R + c.r), 2);
    const U = roundToDecimals(c.emf - I * c.r, 2);
    out.push(
      makeSa({
        id: `pf-c4-src-sa-${i + 1}`,
        lessonId: 'c4-b24',
        chapter: 'ch4',
        topicId: 'c4-nguon-dien',
        topic: 'Nguồn điện',
        difficulty: i === 0 ? 'hieu' : 'van_dung',
        skills: ['chon-cong-thuc', 'bam-may'],
        figure: {
          kind: 'mach-dien',
          emf: c.emf,
          r: c.r,
          R: c.R,
          topology: 'series',
          caption: `Mạch kín ξ = ${c.emf} V, r = ${c.r} Ω, R = ${c.R} Ω`,
        },
        prompt: `Cho mạch điện kín như hình với $\\xi = ${c.emf}\\,\\text{V}$, $r = ${c.r}\\,\\Omega$, $R = ${c.R}\\,\\Omega$. Tính hiệu điện thế hai cực nguồn $U$ (đơn vị $\\text{V}$).`,
        answer: U,
        unit: 'V',
        decimals: 0,
        hints: ['Tính $I = \\frac{\\xi}{R + r}$ trước.', 'Sau đó dùng $U = \\xi - Ir$ (hoặc $U = IR$).', `Tính $I = ${c.emf} / (${c.R} + ${c.r}) = ${I}\\,\\text{A}$.`],
        solution: {
          formulaAndUnits: '$I = \\frac{\\xi}{R + r}$; $U = \\xi - Ir = IR$.',
          calculation: `$I = \\frac{${c.emf}}{${c.R} + ${c.r}} = ${I}\\,\\text{A} \\Rightarrow U = ${I} \\cdot ${c.R} = ${U}\\,\\text{V}$.`,
          finalAnswerAndTrap: `Chốt: **${U}** ($\\text{V}$). Bẫy: quên cộng điện trở trong $r$.`,
        },
      }),
    );
  });

  out.push(
    makeSa({
      id: 'pf-c4-src-h-1',
      lessonId: 'c4-b24',
      chapter: 'ch4',
      topicId: 'c4-nguon-dien',
      topic: 'Nguồn điện',
      difficulty: 'hieu',
      skills: ['chon-cong-thuc'],
      prompt: 'Một nguồn điện có điện trở trong $r = 2\\,\\Omega$ mắc với điện trở ngoài $R = 8\\,\\Omega$. Tính hiệu suất $H$ của nguồn điện (đơn vị %).',
      answer: 80,
      unit: '%',
      decimals: 0,
      hints: ['Dùng $H = \\frac{R}{R + r} \\cdot 100\\%$.', 'Tính $8 \\div (8 + 2)$.', 'Nhân $100$ để đổi sang %.'],
      solution: {
        formulaAndUnits: '$H = \\frac{U}{\\xi} = \\frac{R}{R + r} \\cdot 100\\%$.',
        calculation: '$H = \\frac{8}{8 + 2} \\cdot 100\\% = 80\\%$.',
        finalAnswerAndTrap: 'Chốt: **80** (%).',
      },
    }),
    makeSa({
      id: 'pf-c4-src-ui-1',
      lessonId: 'c4-b26',
      chapter: 'ch4',
      topicId: 'c4-nguon-dien',
      topic: 'Nguồn điện',
      difficulty: 'van_dung',
      skills: ['doc-do-thi', 'chon-cong-thuc'],
      prompt: 'Khi thực hành đo nguồn điện, tại $I = 0$ đo được $U = 6\\,\\text{V}$, tại $I = 2\\,\\text{A}$ đo được $U = 4\\,\\text{V}$. Tính điện trở trong $r$ của nguồn (đơn vị $\\Omega$).',
      answer: 1,
      unit: 'Ω',
      decimals: 1,
      hints: ['Từ $I = 0$ suy ra $\\xi = 6\\,\\text{V}$.', 'Dùng $U = \\xi - Ir \\Rightarrow r = \\frac{\\xi - U}{I}$.', 'Tính $(6 - 4) \\div 2$.'],
      solution: {
        formulaAndUnits: '$U = \\xi - Ir \\Rightarrow r = \\frac{\\xi - U}{I}$.',
        calculation: '$r = \\frac{6 - 4}{2} = 1\\,\\Omega$.',
        finalAnswerAndTrap: 'Chốt: **1** ($\\Omega$).',
      },
    }),
  );

  [
    { p: 'Suất điện động $\\xi$ của nguồn điện có đơn vị là:', ok: 'Vôn ($\\text{V}$)', d: ['Ampe ($\\text{A}$)', 'Cu-lông ($\\text{C}$)', 'Jun ($\\text{J}$)'] },
    { p: 'Hiện tượng đoản mạch xảy ra khi:', ok: 'nối hai cực nguồn bằng dây dẫn có điện trở rất nhỏ ($R \\approx 0$)', d: ['mở công tắc trong mạch', 'mắc thêm nhiều điện trở nối tiếp', 'dùng vôn kế mắc song song nguồn'] },
    { p: 'Trên đồ thị $U$ theo $I$ của một nguồn điện, giao điểm với trục tung $U$ (tại $I = 0$) chính là:', ok: 'suất điện động $\\xi$', d: ['điện trở trong $r$', 'dòng điện ngắn mạch', 'công suất cực đại'] },
    { p: 'Khi $R = r$, hiệu suất của nguồn điện đạt giá trị:', ok: '$50\\%$', d: ['$100\\%$', '$25\\%$', '$75\\%$'] },
  ].forEach((c, i) => {
    out.push(
      makeMc({
        id: `pf-c4-src-mc-${i + 1}`,
        lessonId: 'c4-b24',
        chapter: 'ch4',
        topicId: 'c4-nguon-dien',
        topic: 'Nguồn điện',
        difficulty: i === 3 ? 'hieu' : 'biet',
        skills: ['ly-thuyet'],
        prompt: c.p,
        correctIndex: ((i + 2) % 4) as 0 | 1 | 2 | 3,
        correctText: c.ok,
        correctExp: `Đúng. ${c.ok}.`,
        distractors: c.d.map((text) => ({ text, exp: 'Sai. Xem lại Bài 24 và Bài 26.' })) as [
          { text: string; exp: string },
          { text: string; exp: string },
          { text: string; exp: string },
        ],
        hints: ['Nhớ $U = \\xi - Ir$.', 'Đoản mạch làm $I$ tăng vọt rất nguy hiểm.', '$H = R/(R+r)$.'],
        solution: { formulaAndUnits: '$U = \\xi - Ir$; $H = \\frac{R}{R+r}$.', finalAnswerAndTrap: `Chốt: **${c.ok}**.` },
      }),
    );
  });

  out.push(
    QuestionSchema.parse({
      id: 'pf-c4-src-tf-1',
      lessonId: 'c4-b24',
      chapter: 'ch4',
      topicId: 'c4-nguon-dien',
      topic: 'Nguồn điện',
      difficulty: 'hieu',
      type: 'true_false',
      skills: ['chon-cong-thuc', 'bam-may'],
      figure: { kind: 'mach-dien', emf: 12, r: 2, R: 6, topology: 'series', caption: 'Nguồn ξ = 12 V, r = 2 Ω nối R = 6 Ω' },
      prompt: 'Cho mạch điện kín gồm nguồn $\\xi = 12\\,\\text{V}$, $r = 2\\,\\Omega$ mắc với $R = 6\\,\\Omega$. Xét tính Đúng/Sai:',
      statements: [
        { key: 'a', text: 'Cường độ dòng điện trong mạch là $1{,}5\\,\\text{A}$.', answer: true, level: 'biet', explanation: 'Đúng. $I = 12 / (6 + 2) = 1{,}5\\,\\text{A}$.' },
        { key: 'b', text: 'Hiệu điện thế mạch ngoài là $12\\,\\text{V}$.', answer: false, level: 'hieu', explanation: 'Sai. $U = \\xi - Ir = 12 - 1{,}5\\cdot 2 = 9\\,\\text{V}$.' },
        { key: 'c', text: 'Hiệu suất của nguồn điện là $75\\%$.', answer: true, level: 'hieu', explanation: 'Đúng. $H = 6 / (6 + 2) = 0{,}75 = 75\\%$.' },
        { key: 'd', text: 'Công suất tỏa nhiệt trên điện trở ngoài $R$ là $13{,}5\\,\\text{W}$.', answer: true, level: 'van_dung', explanation: 'Đúng. $P_R = I^2 R = 1{,}5^2 \\cdot 6 = 13{,}5\\,\\text{W}$.' },
      ],
      correctAnswer: [true, false, true, true],
      hints: ['Dùng $I = \\xi/(R + r)$.', 'Hiệu điện thế mạch ngoài luôn nhỏ hơn $\\xi$.', 'Dùng $P_R = I^2 R$.'],
      solution: {
        formulaAndUnits: '$I = \\frac{\\xi}{R+r}$; $U = \\xi - Ir$; $H = \\frac{R}{R+r}$; $P_R = I^2 R$.',
        calculation: '$I = 1{,}5\\,\\text{A}$; $U = 9\\,\\text{V}$; $H = 75\\%$; $P_R = 13{,}5\\,\\text{W}$.',
        finalAnswerAndTrap: 'Đáp án: **a) Đ · b) S · c) Đ · d) Đ**.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: false,
    }),
    QuestionSchema.parse({
      id: 'pf-c4-src-e1',
      lessonId: 'c4-b24',
      chapter: 'ch4',
      topicId: 'c4-nguon-dien',
      topic: 'Nguồn điện',
      difficulty: 'hieu',
      type: 'essay',
      skills: ['chon-cong-thuc', 'bam-may'],
      figure: { kind: 'mach-dien', emf: 15, r: 1, R: 4, topology: 'series', caption: 'Mạch điện kín ξ = 15 V, r = 1 Ω, R = 4 Ω' },
      prompt: 'Cho nguồn điện $\\xi = 15\\,\\text{V}$, $r = 1\\,\\Omega$ mắc với điện trở ngoài $R = 4\\,\\Omega$.\n1a. Tính cường độ dòng điện $I$ chạy trong mạch.\n1b. Tính hiệu điện thế hai cực nguồn $U$ và hiệu suất $H$ của nguồn.\n1c. Tính công suất tỏa nhiệt trên $R$ và công suất của nguồn điện.',
      correctAnswer: '1a: I=3A | 1b: U=12V, H=80% | 1c: P_R=36W, P_ng=45W',
      rubric: [
        { label: '1a', topicId: 'c4-nguon-dien', level: 'biet', criterion: 'Tính đúng $I = 15/(4+1) = 3\\,\\text{A}$.', points: 0.5 },
        { label: '1b', topicId: 'c4-nguon-dien', level: 'hieu', criterion: 'Tính đúng $U = 12\\,\\text{V}$ và $H = 80\\%$.', points: 0.5 },
        { label: '1c', topicId: 'c4-nguon-dien', level: 'van_dung', criterion: 'Tính đúng $P_R = 36\\,\\text{W}$ và $P_{\\text{ng}} = 45\\,\\text{W}$.', points: 0.5 },
      ],
      hints: ['Dùng $I = \\xi/(R+r)$.', '$U = \\xi - Ir$; $H = R/(R+r)$.', '$P_R = I^2 R$; $P_{\\text{ng}} = \\xi I$.'],
      solution: {
        formulaAndUnits: '$I = \\frac{\\xi}{R+r}$; $U = IR$; $P_R = I^2 R$; $P_{\\text{ng}} = \\xi I$.',
        calculation: '1a) $I = 3\\,\\text{A}$.\n1b) $U = 12\\,\\text{V}$, $H = 80\\%$.\n1c) $P_R = 3^2 \\cdot 4 = 36\\,\\text{W}$, $P_{\\text{ng}} = 15 \\cdot 3 = 45\\,\\text{W}$.',
        finalAnswerAndTrap: 'Bẫy: nhầm $P_{\\text{ng}} = UI$ thay vì $\\xi I$.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: false,
    }),
  );

  // c4-cong-suat (9 câu: 4 MC, 4 SA, 1 TF)
  const pwrCases = [
    { R: 5, I: 2, t: 10 }, // Q = 200 J
    { R: 10, I: 1.5, t: 20 }, // Q = 450 J
    { R: 4, I: 3, t: 5 }, // Q = 180 J
  ];
  pwrCases.forEach((c, i) => {
    const Q = roundToDecimals(c.R * c.I * c.I * c.t, 1);
    out.push(
      makeSa({
        id: `pf-c4-q-sa-${i + 1}`,
        lessonId: 'c4-b25',
        chapter: 'ch4',
        topicId: 'c4-cong-suat',
        topic: 'Năng lượng và công suất điện',
        difficulty: i === 0 ? 'biet' : 'hieu',
        skills: ['chon-cong-thuc', 'bam-may'],
        prompt: `Dòng điện $I = ${fmt(c.I, 1)}\\,\\text{A}$ chạy qua điện trở $R = ${c.R}\\,\\Omega$ trong $t = ${c.t}\\,\\text{s}$. Tính nhiệt lượng $Q$ tỏa ra (đơn vị $\\text{J}$).`,
        answer: Q,
        unit: 'J',
        decimals: 0,
        hints: ['Dùng định luật Jun–Len-xơ $Q = RI^2 t$.', 'Nhớ bình phương $I$!', `Tính $${c.R} \\cdot (${fmt(c.I, 1)})^2 \\cdot ${c.t}$.`],
        solution: {
          formulaAndUnits: '$Q = RI^2 t$ ($\\text{J}$).',
          calculation: `$Q = ${c.R} \\cdot ${fmt(c.I, 1)}^2 \\cdot ${c.t} = ${Q}\\,\\text{J}$.`,
          finalAnswerAndTrap: `Chốt: **${Q}** ($\\text{J}$). Bẫy: quên bình phương $I$.`,
        },
      }),
    );
  });
  out.push(
    makeSa({
      id: 'pf-c4-kwh-sa-1',
      lessonId: 'c4-b25',
      chapter: 'ch4',
      topicId: 'c4-cong-suat',
      topic: 'Năng lượng và công suất điện',
      difficulty: 'hieu',
      skills: ['doi-don-vi', 'chon-cong-thuc'],
      prompt: 'Một bếp điện công suất $P = 1500\\,\\text{W}$ hoạt động liên tục trong $2$ giờ. Tính điện năng tiêu thụ theo đơn vị $\\text{kWh}$ (số điện).',
      answer: 3,
      unit: 'kWh',
      decimals: 1,
      hints: ['Đổi $1500\\,\\text{W} = 1{,}5\\,\\text{kW}$.', 'Dùng $A = P(\\text{kW}) \\cdot t(\\text{h})$.', 'Tính $1{,}5 \\times 2$.'],
      solution: {
        formulaAndUnits: '$A = P \\cdot t$ ($\\text{kW} \\cdot \\text{h} = \\text{kWh}$).',
        summaryAndConversion: '**Đổi đơn vị:** $P = 1500\\,\\text{W} = 1{,}5\\,\\text{kW}$.',
        calculation: '$A = 1{,}5 \\cdot 2 = 3\\,\\text{kWh}$.',
        finalAnswerAndTrap: 'Chốt: **3** ($\\text{kWh}$).',
      },
    }),
  );

  [
    { p: 'Đơn vị đo công suất điện $P$ trong hệ SI là:', ok: 'Oát ($\\text{W}$)', d: ['Jun ($\\text{J}$)', 'kWh', 'Vôn ($\\text{V}$)'] },
    { p: 'Công suất tỏa nhiệt của đoạn mạch có điện trở $R$ khi dòng điện $I$ chạy qua là:', ok: '$P = RI^2$', d: ['$P = RI$', '$P = R^2 I$', '$P = \\frac{R}{I^2}$'] },
    { p: 'Thiết bị đo điện năng tiêu thụ trong hộ gia đình (công tơ điện) tính theo đơn vị:', ok: '$\\text{kWh}$', d: ['$\\text{W}$', '$\\text{V/m}$', '$\\text{A}$'] },
    { p: 'Điện năng tiêu thụ trên đoạn mạch có hiệu điện thế $U$, dòng điện $I$ trong thời gian $t$ là:', ok: '$A = UIt$', d: ['$A = UI$', '$A = \\frac{UI}{t}$', '$A = \\frac{U}{It}$'] },
  ].forEach((c, i) => {
    out.push(
      makeMc({
        id: `pf-c4-p-mc-${i + 1}`,
        lessonId: 'c4-b25',
        chapter: 'ch4',
        topicId: 'c4-cong-suat',
        topic: 'Năng lượng và công suất điện',
        difficulty: 'biet',
        skills: ['ly-thuyet'],
        prompt: c.p,
        correctIndex: (i % 4) as 0 | 1 | 2 | 3,
        correctText: c.ok,
        correctExp: `Đúng. ${c.ok}.`,
        distractors: c.d.map((text) => ({ text, exp: 'Sai. Xem lại Bài 25.' })) as [
          { text: string; exp: string },
          { text: string; exp: string },
          { text: string; exp: string },
        ],
        hints: ['Phân biệt năng lượng $A$ (J, kWh) và công suất $P$ (W).', 'Công suất = năng lượng / thời gian.', 'Chọn đáp án chuẩn.'],
        solution: { formulaAndUnits: '$A = UIt$; $P = UI = RI^2$.', finalAnswerAndTrap: `Chốt: **${c.ok}**.` },
      }),
    );
  });

  out.push(
    QuestionSchema.parse({
      id: 'pf-c4-p-tf-1',
      lessonId: 'c4-b25',
      chapter: 'ch4',
      topicId: 'c4-cong-suat',
      topic: 'Năng lượng và công suất điện',
      difficulty: 'hieu',
      type: 'true_false',
      skills: ['doi-don-vi', 'chon-cong-thuc'],
      prompt: 'Một ấm điện có ghi $220\\,\\text{V} - 1100\\,\\text{W}$ sử dụng đúng hiệu điện thế định mức trong $30$ phút. Xét tính Đúng/Sai:',
      statements: [
        { key: 'a', text: 'Cường độ dòng điện qua ấm khi hoạt động bình thường là $5\\,\\text{A}$.', answer: true, level: 'biet', explanation: 'Đúng. $I = P/U = 1100/220 = 5\\,\\text{A}$.' },
        { key: 'b', text: 'Điện trở của dây đốt ấm là $44\\,\\Omega$.', answer: true, level: 'hieu', explanation: 'Đúng. $R = U/I = 220/5 = 44\\,\\Omega$.' },
        { key: 'c', text: 'Điện năng ấm tiêu thụ trong $30$ phút là $1{,}1\\,\\text{kWh}$.', answer: false, level: 'hieu', explanation: 'Sai. $30$ phút $= 0{,}5\\,\\text{h} \\Rightarrow A = 1{,}1 \\cdot 0{,}5 = 0{,}55\\,\\text{kWh}$.' },
        { key: 'd', text: 'Nhiệt lượng tỏa ra của ấm là $1{,}98 \\cdot 10^6\\,\\text{J}$.', answer: true, level: 'van_dung', explanation: 'Đúng. $Q = 1100 \\cdot 1800 = 1\\,980\\,000\\,\\text{J} = 1{,}98 \\cdot 10^6\\,\\text{J}$.' },
      ],
      correctAnswer: [true, true, false, true],
      hints: ['Dùng $I = P/U$ và $R = U/I$.', 'Đổi $30$ phút $= 0{,}5\\,\\text{h} = 1800\\,\\text{s}$.', 'Dùng $Q = Pt$.'],
      solution: {
        formulaAndUnits: '$I = P/U$; $R = U/I$; $A = Pt$.',
        calculation: '$I = 5\\,\\text{A}$; $R = 44\\,\\Omega$; $A = 0{,}55\\,\\text{kWh} = 1{,}98\\cdot 10^6\\,\\text{J}$.',
        finalAnswerAndTrap: 'Đáp án: **a) Đ · b) Đ · c) S · d) Đ**.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: false,
    }),
  );

  return out;
}

// =====================================================================
// HK2 OFFICIAL EXAM-ONLY QUESTIONS (examPoolOnly: true) — EXACTLY 40 ITEMS
// 20 items for giua-ki-2-2026 (Ch.3) + 20 items for cuoi-ki-2-2026 (Ch.4)
// =====================================================================
function buildHk2ExamOnlyQuestions(): Question[] {
  const out: Question[] = [];

  // ----------------- GIỮA KÌ II 2026–2027 (20 câu · 100% Ch.3) -----------------
  // c3-coulomb: 2 MC biet, 1 SA hieu
  out.push(
    makeMc({
      id: 'exam-giua-ki-2-2026-c3-coul-mc1',
      lessonId: 'c3-b16',
      chapter: 'ch3',
      topicId: 'c3-coulomb',
      topic: 'Lực tương tác giữa hai điện tích',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Hai điện tích điểm **cùng dấu** đặt cách nhau đoạn $r$ trong không khí sẽ:',
      correctIndex: 0,
      correctText: 'đẩy nhau dọc theo đường nối hai điện tích',
      correctExp: 'Đúng. Điện tích cùng dấu đẩy nhau; trái dấu hút nhau.',
      distractors: [
        { text: 'hút nhau dọc theo đường nối hai điện tích', exp: 'Sai. Đó là hai điện tích trái dấu.' },
        { text: 'đẩy nhau theo phương vuông góc đường nối', exp: 'Sai.' },
        { text: 'không tác dụng lực lên nhau', exp: 'Sai.' },
      ],
      hints: ['Nhớ quy tắc: cùng dấu đẩy, trái dấu hút.', 'Phương lực dọc theo đường nối 2 điện tích.', 'Chọn phương án đầu.'],
      solution: { formulaAndUnits: 'Định luật Coulomb: cùng dấu đẩy, trái dấu hút.', finalAnswerAndTrap: 'Chốt: **đẩy nhau**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-giua-ki-2-2026-c3-coul-mc2',
      lessonId: 'c3-b16',
      chapter: 'ch3',
      topicId: 'c3-coulomb',
      topic: 'Lực tương tác giữa hai điện tích',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Biểu thức độ lớn lực tương tác giữa hai điện tích điểm trong chân không là:',
      correctIndex: 1,
      correctText: '$F = k\\frac{|q_1 q_2|}{r^2}$',
      correctExp: 'Đúng. Tỉ lệ thuận với $|q_1 q_2|$ và nghịch với $r^2$.',
      distractors: [
        { text: '$F = k\\frac{|q_1 q_2|}{r}$', exp: 'Sai. Thiếu bình phương $r$.' },
        { text: '$F = k|q_1 q_2|r^2$', exp: 'Sai. Phải chia cho $r^2$.' },
        { text: '$F = \\frac{r^2}{k|q_1 q_2|}$', exp: 'Sai.' },
      ],
      hints: ['Càng xa lực càng giảm mạnh theo $1/r^2$.', 'Hằng số $k = 9\\cdot 10^9$ ở tử số.', 'Chọn biểu thức có mẫu $r^2$.'],
      solution: { formulaAndUnits: '$F = k\\frac{|q_1 q_2|}{r^2}$.', finalAnswerAndTrap: 'Chốt: **$F = k|q_1 q_2|/r^2$**.' },
      examPoolOnly: true,
    }),
    makeSa({
      id: 'exam-giua-ki-2-2026-c3-coul-sa1',
      lessonId: 'c3-b16',
      chapter: 'ch3',
      topicId: 'c3-coulomb',
      topic: 'Lực tương tác giữa hai điện tích',
      difficulty: 'hieu',
      skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
      prompt: 'Hai điện tích điểm $q_1 = +4\\,\\mu\\text{C}$ và $q_2 = -2\\,\\mu\\text{C}$ đặt cách nhau $r = 30\\,\\text{cm}$ trong chân không. Tính độ lớn lực hút giữa chúng (đơn vị $\\text{N}$).',
      answer: 0.8,
      unit: 'N',
      decimals: 1,
      hints: ['Đổi $\\mu\\text{C} \\to \\text{C}$ và $r = 0{,}3\\,\\text{m}$.', 'Lấy trị tuyệt đối $|q_1 q_2|$.', 'Tính $9\\cdot 10^9 \\cdot 8\\cdot 10^{-12} \\div 0{,}09$.'],
      solution: {
        formulaAndUnits: '$F = k\\frac{|q_1 q_2|}{r^2}$.',
        summaryAndConversion: '**Đổi đơn vị:** $q_1 = 4\\cdot 10^{-6}\\,\\text{C}$; $q_2 = -2\\cdot 10^{-6}\\,\\text{C}$; $r = 0{,}3\\,\\text{m}$.',
        calculation: '$F = \\frac{9\\cdot 10^9 \\cdot 8\\cdot 10^{-12}}{0{,}09} = 0{,}8\\,\\text{N}$.',
        finalAnswerAndTrap: 'Chốt: **0,8** ($\\text{N}$). Bẫy: để nguyên dấu âm (đề hỏi độ lớn!).',
      },
      examPoolOnly: true,
    }),

    // c3-dien-truong: 2 MC biet, 1 MC vd, 1 TF hieu
    makeMc({
      id: 'exam-giua-ki-2-2026-c3-e-mc1',
      lessonId: 'c3-b17',
      chapter: 'ch3',
      topicId: 'c3-dien-truong',
      topic: 'Khái niệm điện trường',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Đơn vị đo cường độ điện trường $E$ trong hệ SI là:',
      correctIndex: 2,
      correctText: '$\\text{V/m}$',
      correctExp: 'Đúng. $E$ có đơn vị $\\text{V/m}$ (tương đương $\\text{N/C}$).',
      distractors: [
        { text: '$\\text{V} \\cdot \\text{m}$', exp: 'Sai.' },
        { text: '$\\text{C/m}$', exp: 'Sai.' },
        { text: '$\\text{J/C}$', exp: 'Sai. Đó là Vôn (điện thế).' },
      ],
      hints: ['Từ công thức $E = U/d$.', 'Vôn chia mét.', 'Chọn V/m.'],
      solution: { formulaAndUnits: '$[E] = \\text{V/m} = \\text{N/C}$.', finalAnswerAndTrap: 'Chốt: **V/m**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-giua-ki-2-2026-c3-e-mc2',
      lessonId: 'c3-b17',
      chapter: 'ch3',
      topicId: 'c3-dien-truong',
      topic: 'Khái niệm điện trường',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Quanh một điện tích điểm **âm** ($Q < 0$), các đường sức điện trường có chiều:',
      correctIndex: 1,
      correctText: 'hướng vào gần điện tích $Q$',
      correctExp: 'Đúng. Đường sức đi vào điện tích âm và đi ra khỏi điện tích dương.',
      distractors: [
        { text: 'đi ra xa điện tích $Q$', exp: 'Sai. Đó là điện tích dương.' },
        { text: 'song song từ trái sang phải', exp: 'Sai.' },
        { text: 'ngược chiều nhau thành vòng tròn', exp: 'Sai.' },
      ],
      hints: ['Quy tắc: dương tỏa ra, âm hút vào.', 'Ở đây $Q < 0$.', 'Chọn hướng vào gần.'],
      solution: { formulaAndUnits: 'Quy ước chiều đường sức: ra (+) vào (−).', finalAnswerAndTrap: 'Chốt: **hướng vào gần $Q$**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-giua-ki-2-2026-c3-e-mc3',
      lessonId: 'c3-b17',
      chapter: 'ch3',
      topicId: 'c3-dien-truong',
      topic: 'Khái niệm điện trường',
      difficulty: 'van_dung',
      skills: ['chon-cong-thuc', 'bien-doi'],
      prompt: 'Hai điện trường thành phần tại điểm $M$ **ngược chiều** nhau có độ lớn $E_1 = 60\\,\\text{kV/m}$ và $E_2 = 25\\,\\text{kV/m}$. Cường độ điện trường tổng hợp $E_M$ là:',
      correctIndex: 3,
      correctText: '$35\\,\\text{kV/m}$',
      correctExp: 'Đúng. Ngược chiều nên $E = |E_1 - E_2| = |60 - 25| = 35\\,\\text{kV/m}$.',
      distractors: [
        { text: '$85\\,\\text{kV/m}$', exp: 'Sai. Đã cộng như cùng chiều.' },
        { text: '$65\\,\\text{kV/m}$', exp: 'Sai. Đã dùng Pythagoras như vuông góc.' },
        { text: '$15\\,\\text{kV/m}$', exp: 'Sai phép trừ.' },
      ],
      hints: ['Nguyên lí chồng chất $\\vec{E} = \\vec{E}_1 + \\vec{E}_2$.', 'Hai vectơ ngược chiều thì trừ nhau.', 'Tính $|60 - 25|$.'],
      solution: { formulaAndUnits: '$E = |E_1 - E_2|$.', calculation: '$E = 60 - 25 = 35\\,\\text{kV/m}$.', finalAnswerAndTrap: 'Chốt: **$35\\,\\text{kV/m}$**.' },
      examPoolOnly: true,
    }),
    QuestionSchema.parse({
      id: 'exam-giua-ki-2-2026-c3-e-tf1',
      lessonId: 'c3-b17',
      chapter: 'ch3',
      topicId: 'c3-dien-truong',
      topic: 'Khái niệm điện trường',
      difficulty: 'hieu',
      type: 'true_false',
      skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
      prompt: 'Đặt điện tích $Q = -2\\,\\mu\\text{C}$ trong chân không ($k = 9 \\cdot 10^9\\,\\text{N}\\cdot\\text{m}^2/\\text{C}^2$). Xét tính Đúng/Sai tại điểm $M$ cách $Q$ đoạn $r = 30\\,\\text{cm}$:',
      statements: [
        { key: 'a', text: 'Vectơ điện trường tại $M$ hướng vào gần điện tích $Q$.', answer: true, level: 'biet', explanation: 'Đúng. Vì $Q < 0$.' },
        { key: 'b', text: 'Cường độ điện trường tại $M$ bằng $200\\,\\text{kV/m}$.', answer: true, level: 'hieu', explanation: 'Đúng. $E = 9\\cdot 10^9 \\cdot 2\\cdot 10^{-6} / 0{,}3^2 = 200\\,000\\,\\text{V/m} = 200\\,\\text{kV/m}$.' },
        { key: 'c', text: 'Đặt $q = +3\\,\\mu\\text{C}$ tại $M$ thì lực điện tác dụng lên $q$ có độ lớn $0{,}6\\,\\text{N}$.', answer: true, level: 'hieu', explanation: 'Đúng. $F = 3\\cdot 10^{-6} \\cdot 2\\cdot 10^5 = 0{,}6\\,\\text{N}$.' },
        { key: 'd', text: 'Nếu tăng khoảng cách $r$ lên $60\\,\\text{cm}$ thì $E$ còn $100\\,\\text{kV/m}$.', answer: false, level: 'van_dung', explanation: 'Sai. Tăng $r$ gấp đôi thì $E$ giảm 4 lần, còn **$50\\,\\text{kV/m}$**.' },
      ],
      correctAnswer: [true, true, true, false],
      hints: ['Chú ý $Q$ âm.', 'Đổi $r = 0{,}3\\,\\text{m}$.', 'Nhớ $E \\propto 1/r^2$.'],
      solution: {
        formulaAndUnits: '$E = k|Q|/r^2$; $F = |q|E$.',
        calculation: '$E = 200\\,\\text{kV/m}$; $F = 0{,}6\\,\\text{N}$; tại $60\\,\\text{cm}$: $E = 50\\,\\text{kV/m}$.',
        finalAnswerAndTrap: 'Đáp án: **a) Đ · b) Đ · c) Đ · d) S**.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: true,
    }),

    // c3-dien-truong-deu: 2 MC biet, 1 SA hieu
    makeMc({
      id: 'exam-giua-ki-2-2026-c3-deu-mc1',
      lessonId: 'c3-b18',
      chapter: 'ch3',
      topicId: 'c3-dien-truong-deu',
      topic: 'Điện trường đều',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Trong điện trường đều, lực điện tác dụng lên một **electron** ($q < 0$) luôn hướng:',
      correctIndex: 1,
      correctText: 'ngược chiều vectơ cường độ điện trường $\\vec{E}$',
      correctExp: 'Đúng. Vì $\\vec{F} = q\\vec{E}$ và $q < 0$.',
      distractors: [
        { text: 'cùng chiều vectơ cường độ điện trường $\\vec{E}$', exp: 'Sai. Đó là điện tích dương.' },
        { text: 'vuông góc với đường sức điện', exp: 'Sai.' },
        { text: 'bằng không', exp: 'Sai.' },
      ],
      hints: ['Dùng $\\vec{F} = q\\vec{E}$.', 'Electron mang điện tích âm.', 'Dấu âm làm đảo ngược chiều.'],
      solution: { formulaAndUnits: '$\\vec{F} = q\\vec{E}$ ($q < 0 \\Rightarrow \\vec{F} \\uparrow\\downarrow \\vec{E}$).', finalAnswerAndTrap: 'Chốt: **ngược chiều $\\vec{E}$**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-giua-ki-2-2026-c3-deu-mc2',
      lessonId: 'c3-b18',
      chapter: 'ch3',
      topicId: 'c3-dien-truong-deu',
      topic: 'Điện trường đều',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Giữa hai bản kim loại phẳng cách nhau $d$, hiệu điện thế $U$, cường độ điện trường đều là:',
      correctIndex: 0,
      correctText: '$E = \\frac{U}{d}$',
      correctExp: 'Đúng. Từ $U = Ed$ suy ra $E = U/d$.',
      distractors: [
        { text: '$E = U \\cdot d$', exp: 'Sai.' },
        { text: '$E = \\frac{d}{U}$', exp: 'Sai.' },
        { text: '$E = \\frac{U}{d^2}$', exp: 'Sai.' },
      ],
      hints: ['Nhớ $U = E\\cdot d$.', 'Chia 2 vế cho $d$.', 'Chọn $U/d$.'],
      solution: { formulaAndUnits: '$E = \\frac{U}{d}$.', finalAnswerAndTrap: 'Chốt: **$E = U/d$**.' },
      examPoolOnly: true,
    }),
    makeSa({
      id: 'exam-giua-ki-2-2026-c3-deu-sa1',
      lessonId: 'c3-b18',
      chapter: 'ch3',
      topicId: 'c3-dien-truong-deu',
      topic: 'Điện trường đều',
      difficulty: 'hieu',
      skills: ['doi-don-vi', 'chon-cong-thuc'],
      prompt: 'Hai bản phẳng cách nhau $d = 2\\,\\text{cm}$ tạo ra điện trường đều $E = 4000\\,\\text{V/m}$. Tính hiệu điện thế $U$ giữa hai bản (đơn vị $\\text{V}$).',
      answer: 80,
      unit: 'V',
      decimals: 0,
      hints: ['Đổi $d = 0{,}02\\,\\text{m}$.', 'Dùng $U = E \\cdot d$.', 'Tính $4000 \\times 0{,}02$.'],
      solution: {
        formulaAndUnits: '$U = Ed$.',
        summaryAndConversion: '**Đổi đơn vị:** $d = 2\\,\\text{cm} = 0{,}02\\,\\text{m}$.',
        calculation: '$U = 4000 \\cdot 0{,}02 = 80\\,\\text{V}$.',
        finalAnswerAndTrap: 'Chốt: **80** ($\\text{V}$).',
      },
      examPoolOnly: true,
    }),

    // c3-the-nang-dien: 1 MC biet, 1 SA vd
    makeMc({
      id: 'exam-giua-ki-2-2026-c3-wn-mc1',
      lessonId: 'c3-b19',
      chapter: 'ch3',
      topicId: 'c3-the-nang-dien',
      topic: 'Thế năng điện',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Biểu thức công của lực điện khi điện tích $q$ di chuyển trong điện trường đều $\\vec{E}$ với hình chiếu $d$ lên phương đường sức là:',
      correctIndex: 2,
      correctText: '$A = qEd$',
      correctExp: 'Đúng. Công thức kinh điển $A = qEd$.',
      distractors: [
        { text: '$A = \\frac{qE}{d}$', exp: 'Sai.' },
        { text: '$A = qEd^2$', exp: 'Sai.' },
        { text: '$A = \\frac{1}{2}qEd$', exp: 'Sai.' },
      ],
      hints: ['Lực $F = qE$ nhân độ dịch chuyển $d$.', 'Giữ dấu của $q$ và $d$.', 'Chọn $qEd$.'],
      solution: { formulaAndUnits: '$A = qEd$.', finalAnswerAndTrap: 'Chốt: **$A = qEd$**.' },
      examPoolOnly: true,
    }),
    makeSa({
      id: 'exam-giua-ki-2-2026-c3-wn-sa1',
      lessonId: 'c3-b19',
      chapter: 'ch3',
      topicId: 'c3-the-nang-dien',
      topic: 'Thế năng điện',
      difficulty: 'van_dung',
      skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
      prompt: 'Điện tích $q = -4\\,\\mu\\text{C}$ đi **cùng chiều** đường sức điện đều $E = 2000\\,\\text{V/m}$ một đoạn $d = 25\\,\\text{cm}$. Tính công của lực điện (đơn vị $\\text{mJ}$, chú ý dấu).',
      answer: -2,
      unit: 'mJ',
      decimals: 0,
      hints: ['Giữ nguyên dấu $q = -4 \\cdot 10^{-6}\\,\\text{C}$.', 'Đổi $d = 0{,}25\\,\\text{m}$, tính $A = qEd$ (J).', 'Nhân $1000$ để đổi sang mJ.'],
      solution: {
        formulaAndUnits: '$A = qEd$ (lấy cả dấu $q$ và $d$).',
        summaryAndConversion: '**Đổi đơn vị:** $q = -4 \\cdot 10^{-6}\\,\\text{C}$; $d = +0{,}25\\,\\text{m}$.',
        calculation: '$A = (-4\\cdot 10^{-6}) \\cdot 2000 \\cdot 0{,}25 = -0{,}002\\,\\text{J} = -2\\,\\text{mJ}$.',
        finalAnswerAndTrap: 'Chốt: **-2** ($\\text{mJ}$). Bẫy: quên dấu âm của điện tích $q$.',
      },
      examPoolOnly: true,
    }),

    // c3-dien-the: 1 MC biet
    makeMc({
      id: 'exam-giua-ki-2-2026-c3-v-mc1',
      lessonId: 'c3-b20',
      chapter: 'ch3',
      topicId: 'c3-dien-the',
      topic: 'Điện thế',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Mối liên hệ giữa công của lực điện $A_{MN}$ và hiệu điện thế $U_{MN}$ là:',
      correctIndex: 3,
      correctText: '$U_{MN} = \\frac{A_{MN}}{q}$',
      correctExp: 'Đúng. Hiệu điện thế bằng công lực điện chia cho điện tích dịch chuyển.',
      distractors: [
        { text: '$U_{MN} = A_{MN} \\cdot q$', exp: 'Sai.' },
        { text: '$U_{MN} = \\frac{q}{A_{MN}}$', exp: 'Sai.' },
        { text: '$U_{MN} = A_{MN} - q$', exp: 'Sai.' },
      ],
      hints: ['Từ $A_{MN} = qU_{MN}$.', 'Chia hai vế cho $q$.', 'Chọn $A_{MN}/q$.'],
      solution: { formulaAndUnits: '$U_{MN} = A_{MN}/q$.', finalAnswerAndTrap: 'Chốt: **$U_{MN} = A_{MN}/q$**.' },
      examPoolOnly: true,
    }),

    // c3-tu-dien: 2 MC biet, 1 MC vd, 1 TF hieu, 1 SA vd
    makeMc({
      id: 'exam-giua-ki-2-2026-c3-tu-mc1',
      lessonId: 'c3-b21',
      chapter: 'ch3',
      topicId: 'c3-tu-dien',
      topic: 'Tụ điện',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Đơn vị đo điện dung $C$ của tụ điện trong hệ SI là:',
      correctIndex: 0,
      correctText: 'Fa-ra ($\\text{F}$)',
      correctExp: 'Đúng. Điện dung đo bằng Fa-ra (F), thường gặp $\\mu\\text{F}, \\text{nF}, \\text{pF}$.',
      distractors: [
        { text: 'Cu-lông ($\\text{C}$)', exp: 'Sai. Đơn vị điện tích.' },
        { text: 'Vôn ($\\text{V}$)', exp: 'Sai. Đơn vị hiệu điện thế.' },
        { text: 'Ôm ($\\Omega$)', exp: 'Sai. Đơn vị điện trở.' },
      ],
      hints: ['Chữ viết tắt là F.', 'Thường dùng $\\mu$F, nF, pF.', 'Chọn Fa-ra.'],
      solution: { formulaAndUnits: '$[C] = \\text{F}$.', finalAnswerAndTrap: 'Chốt: **Fa-ra (F)**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-giua-ki-2-2026-c3-tu-mc2',
      lessonId: 'c3-b21',
      chapter: 'ch3',
      topicId: 'c3-tu-dien',
      topic: 'Tụ điện',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Hai tụ điện $C_1, C_2$ ghép **song song**, điện dung tương đương của bộ tụ là:',
      correctIndex: 1,
      correctText: '$C_b = C_1 + C_2$',
      correctExp: 'Đúng. Ghép tụ song song cộng thẳng (ngược với điện trở).',
      distractors: [
        { text: '$C_b = \\frac{C_1 C_2}{C_1 + C_2}$', exp: 'Sai. Đó là ghép tụ nối tiếp.' },
        { text: '$C_b = |C_1 - C_2|$', exp: 'Sai.' },
        { text: '$C_b = C_1 \\cdot C_2$', exp: 'Sai.' },
      ],
      hints: ['Ghép song song làm tăng diện tích bản tụ.', 'Diện tích tăng thì điện dung tăng.', 'Chọn phép cộng.'],
      solution: { formulaAndUnits: '$C_{\\text{ss}} = C_1 + C_2$.', finalAnswerAndTrap: 'Chốt: **$C_1 + C_2$**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-giua-ki-2-2026-c3-tu-mc3',
      lessonId: 'c3-b21',
      chapter: 'ch3',
      topicId: 'c3-tu-dien',
      topic: 'Tụ điện',
      difficulty: 'van_dung',
      skills: ['chon-cong-thuc', 'bien-doi'],
      prompt: 'Ba tụ giống nhau cùng điện dung $C = 6\\,\\mu\\text{F}$ ghép **nối tiếp**. Điện dung bộ tụ bằng:',
      correctIndex: 2,
      correctText: '$2\\,\\mu\\text{F}$',
      correctExp: 'Đúng. $n$ tụ giống nhau ghép nối tiếp: $C_b = C/n = 6/3 = 2\\,\\mu\\text{F}$.',
      distractors: [
        { text: '$18\\,\\mu\\text{F}$', exp: 'Sai. Đó là ghép song song.' },
        { text: '$3\\,\\mu\\text{F}$', exp: 'Sai.' },
        { text: '$6\\,\\mu\\text{F}$', exp: 'Sai.' },
      ],
      hints: ['Dùng $\\frac{1}{C_b} = \\frac{1}{6} + \\frac{1}{6} + \\frac{1}{6}$.', 'Suy ra $C_b = 6/3$.', 'Chọn $2\\,\\mu\\text{F}$.'],
      solution: { formulaAndUnits: '$C_b = C/n$.', calculation: '$C_b = 6/3 = 2\\,\\mu\\text{F}$.', finalAnswerAndTrap: 'Chốt: **$2\\,\\mu\\text{F}$**.' },
      examPoolOnly: true,
    }),
    QuestionSchema.parse({
      id: 'exam-giua-ki-2-2026-c3-tu-tf1',
      lessonId: 'c3-b21',
      chapter: 'ch3',
      topicId: 'c3-tu-dien',
      topic: 'Tụ điện',
      difficulty: 'hieu',
      type: 'true_false',
      skills: ['doi-don-vi', 'chon-cong-thuc'],
      prompt: 'Hai tụ $C_1 = 4\\,\\mu\\text{F}$ và $C_2 = 6\\,\\mu\\text{F}$ mắc **song song** rồi nối vào nguồn $U = 50\\,\\text{V}$. Xét tính Đúng/Sai:',
      statements: [
        { key: 'a', text: 'Điện dung tương đương của bộ tụ là $10\\,\\mu\\text{F}$.', answer: true, level: 'biet', explanation: 'Đúng. $C_{\\text{ss}} = 4 + 6 = 10\\,\\mu\\text{F}$.' },
        { key: 'b', text: 'Hiệu điện thế trên mỗi tụ đều bằng $50\\,\\text{V}$.', answer: true, level: 'hieu', explanation: 'Đúng. Mắc song song thì $U_1 = U_2 = U = 50\\,\\text{V}$.' },
        { key: 'c', text: 'Tổng điện tích của bộ tụ là $200\\,\\mu\\text{C}$.', answer: false, level: 'hieu', explanation: 'Sai. $Q = C_b U = 10 \\cdot 50 = 500\\,\\mu\\text{C}$.' },
        { key: 'd', text: 'Năng lượng điện trường dự trữ trong bộ tụ là $12{,}5\\,\\text{mJ}$.', answer: true, level: 'van_dung', explanation: 'Đúng. $W = 0{,}5 \\cdot 10 \\cdot 10^{-6} \\cdot 50^2 = 0{,}0125\\,\\text{J} = 12{,}5\\,\\text{mJ}$.' },
      ],
      correctAnswer: [true, true, false, true],
      hints: ['Song song: $C_b = C_1 + C_2$.', 'Tính $Q = C_b U$.', 'Tính $W = \\frac{1}{2}C_b U^2$ rồi đổi sang mJ.'],
      solution: {
        formulaAndUnits: '$C_b = C_1 + C_2$; $Q = C_b U$; $W = \\frac{1}{2}C_b U^2$.',
        calculation: '$C_b = 10\\,\\mu\\text{F}$; $Q = 500\\,\\mu\\text{C}$; $W = 12{,}5\\,\\text{mJ}$.',
        finalAnswerAndTrap: 'Đáp án: **a) Đ · b) Đ · c) S · d) Đ**.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: true,
    }),
    makeSa({
      id: 'exam-giua-ki-2-2026-c3-tu-sa1',
      lessonId: 'c3-b21',
      chapter: 'ch3',
      topicId: 'c3-tu-dien',
      topic: 'Tụ điện',
      difficulty: 'van_dung',
      skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
      prompt: 'Tụ điện $C = 50\\,\\mu\\text{F}$ tích điện đến $U = 40\\,\\text{V}$. Tính năng lượng dự trữ trong tụ theo đơn vị $\\text{mJ}$.',
      answer: 40,
      unit: 'mJ',
      decimals: 0,
      hints: ['Đổi $C = 50 \\cdot 10^{-6}\\,\\text{F}$.', 'Dùng $W = \\frac{1}{2}CU^2$ (ra J).', 'Nhân $1000$ sang mJ.'],
      solution: {
        formulaAndUnits: '$W = \\frac{1}{2}CU^2$.',
        summaryAndConversion: '**Đổi đơn vị:** $C = 50 \\cdot 10^{-6}\\,\\text{F}$.',
        calculation: '$W = 0{,}5 \\cdot 50 \\cdot 10^{-6} \\cdot 40^2 = 0{,}04\\,\\text{J} = 40\\,\\text{mJ}$.',
        finalAnswerAndTrap: 'Chốt: **40** ($\\text{mJ}$).',
      },
      examPoolOnly: true,
    }),

    // Essay 1 (cross-topic: 1a c3-dien-truong-deu biet, 1b c3-the-nang-dien hieu, 1c c3-dien-the vd)
    QuestionSchema.parse({
      id: 'exam-giua-ki-2-2026-e1',
      lessonId: 'c3-b18',
      chapter: 'ch3',
      topicId: 'c3-dien-truong-deu',
      topic: 'Điện trường đều (Tổng hợp)',
      difficulty: 'hieu',
      type: 'essay',
      skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
      prompt: 'Hai bản kim loại phẳng song song cách nhau $d = 5\\,\\text{cm}$, đặt dưới hiệu điện thế $U = 200\\,\\text{V}$.\n1a. Tính cường độ điện trường đều $E$ giữa hai bản.\n1b. Tính công của lực điện khi điện tích $q = +2\\,\\mu\\text{C}$ di chuyển từ bản dương $M$ sang bản âm $N$.\n1c. Chọn mốc điện thế tại bản âm ($V_N = 0$), tính điện thế $V_M$ tại bản dương và thế năng của $q$ tại $M$.',
      correctAnswer: '1a: E=4000V/m | 1b: A=0,4mJ | 1c: V_M=200V, W_M=0,4mJ',
      rubric: [
        { label: '1a', topicId: 'c3-dien-truong-deu', level: 'biet', criterion: 'Đổi $d = 0{,}05\\,\\text{m}$ và tính đúng $E = 4000\\,\\text{V/m}$.', points: 0.5 },
        { label: '1b', topicId: 'c3-the-nang-dien', level: 'hieu', criterion: 'Tính đúng $A = qU = 4\\cdot 10^{-4}\\,\\text{J} = 0{,}4\\,\\text{mJ}$.', points: 0.5 },
        { label: '1c', topicId: 'c3-dien-the', level: 'van_dung', criterion: 'Nêu đúng $V_M = 200\\,\\text{V}$ và $W_M = qV_M = 0{,}4\\,\\text{mJ}$.', points: 0.5 },
      ],
      hints: ['Đổi $d = 0{,}05\\,\\text{m}$ rồi tính $E = U/d$.', 'Dùng $A = qEd = qU$.', '$U_{MN} = V_M - V_N$.'],
      solution: {
        formulaAndUnits: '$E = U/d$; $A = qU$; $W_M = qV_M$.',
        summaryAndConversion: '$d = 0{,}05\\,\\text{m}$; $q = 2\\cdot 10^{-6}\\,\\text{C}$.',
        calculation: '1a) $E = 200/0{,}05 = 4000\\,\\text{V/m}$.\n1b) $A = 2\\cdot 10^{-6}\\cdot 200 = 0{,}4\\,\\text{mJ}$.\n1c) $V_M = 200\\,\\text{V}$, $W_M = 0{,}4\\,\\text{mJ}$.',
        finalAnswerAndTrap: 'Bẫy: quên đổi cm sang m và $\\mu$C sang C.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: true,
    }),

    // Essay 2 (c3-tu-dien: 2a biet, 2b hieu, 2c vd)
    QuestionSchema.parse({
      id: 'exam-giua-ki-2-2026-e2',
      lessonId: 'c3-b21',
      chapter: 'ch3',
      topicId: 'c3-tu-dien',
      topic: 'Tụ điện',
      difficulty: 'hieu',
      type: 'essay',
      skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
      prompt: 'Cho hai tụ điện $C_1 = 6\\,\\mu\\text{F}$ và $C_2 = 12\\,\\mu\\text{F}$ ghép **nối tiếp** rồi nối vào nguồn $U = 120\\,\\text{V}$.\n2a. Tính điện dung tương đương $C_b$ của bộ tụ.\n2b. Tính điện tích $Q$ của bộ tụ và điện tích trên từng tụ.\n2c. Tính hiệu điện thế $U_1, U_2$ trên mỗi tụ.',
      correctAnswer: '2a: Cb=4μF | 2b: Q=Q1=Q2=480μC | 2c: U1=80V, U2=40V',
      rubric: [
        { label: '2a', topicId: 'c3-tu-dien', level: 'biet', criterion: 'Tính đúng $C_b = \\frac{6\\cdot 12}{6+12} = 4\\,\\mu\\text{F}$.', points: 0.5 },
        { label: '2b', topicId: 'c3-tu-dien', level: 'hieu', criterion: 'Tính đúng $Q = Q_1 = Q_2 = 480\\,\\mu\\text{C}$.', points: 0.5 },
        { label: '2c', topicId: 'c3-tu-dien', level: 'van_dung', criterion: 'Tính đúng $U_1 = 80\\,\\text{V}$ và $U_2 = 40\\,\\text{V}$.', points: 0.5 },
      ],
      hints: ['Nối tiếp tụ: tích chia tổng.', 'Nối tiếp thì $Q_1 = Q_2 = Q = C_b U$.', '$U_1 = Q/C_1$, $U_2 = Q/C_2$ (kiểm tra $U_1 + U_2 = 120\\,\\text{V}$).'],
      solution: {
        formulaAndUnits: '$C_b = \\frac{C_1 C_2}{C_1 + C_2}$; $Q = C_b U$; $U_i = Q/C_i$.',
        calculation: '2a) $C_b = 4\\,\\mu\\text{F}$.\n2b) $Q = Q_1 = Q_2 = 4 \\cdot 120 = 480\\,\\mu\\text{C}$.\n2c) $U_1 = 480/6 = 80\\,\\text{V}$; $U_2 = 480/12 = 40\\,\\text{V}$.',
        finalAnswerAndTrap: 'Bẫy: ghép nối tiếp tụ mà lại lấy $C_1 + C_2$.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: true,
    }),
  );

  // ----------------- CUỐI KÌ II 2026–2027 (20 câu · 100% Ch.4) -----------------
  // c4-cuong-do: 2 MC biet, 1 SA hieu
  out.push(
    makeMc({
      id: 'exam-cuoi-ki-2-2026-c4-i-mc1',
      lessonId: 'c4-b22',
      chapter: 'ch4',
      topicId: 'c4-cuong-do',
      topic: 'Cường độ dòng điện',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Đơn vị đo cường độ dòng điện trong hệ SI là:',
      correctIndex: 0,
      correctText: 'Ampe ($\\text{A}$)',
      correctExp: 'Đúng. Cường độ dòng điện đo bằng Ampe (A).',
      distractors: [
        { text: 'Cu-lông ($\\text{C}$)', exp: 'Sai. Đơn vị điện lượng.' },
        { text: 'Vôn ($\\text{V}$)', exp: 'Sai. Đơn vị hiệu điện thế.' },
        { text: 'Ôm ($\\Omega$)', exp: 'Sai. Đơn vị điện trở.' },
      ],
      hints: ['Dùng ampe kế để đo.', 'Viết tắt là A.', 'Chọn Ampe.'],
      solution: { formulaAndUnits: '$[I] = \\text{A}$.', finalAnswerAndTrap: 'Chốt: **Ampe (A)**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-cuoi-ki-2-2026-c4-i-mc2',
      lessonId: 'c4-b22',
      chapter: 'ch4',
      topicId: 'c4-cuong-do',
      topic: 'Cường độ dòng điện',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Công thức định nghĩa cường độ dòng điện không đổi là:',
      correctIndex: 1,
      correctText: '$I = \\frac{\\Delta q}{\\Delta t}$',
      correctExp: 'Đúng. Điện lượng dịch chuyển trong một đơn vị thời gian.',
      distractors: [
        { text: '$I = \\Delta q \\cdot \\Delta t$', exp: 'Sai.' },
        { text: '$I = \\frac{\\Delta t}{\\Delta q}$', exp: 'Sai.' },
        { text: '$I = \\Delta q + \\Delta t$', exp: 'Sai.' },
      ],
      hints: ['1 Ampe = 1 Cu-lông / 1 giây.', 'Điện lượng trên tử.', 'Chọn $\\Delta q / \\Delta t$.'],
      solution: { formulaAndUnits: '$I = \\Delta q / \\Delta t$.', finalAnswerAndTrap: 'Chốt: **$I = \\Delta q / \\Delta t$**.' },
      examPoolOnly: true,
    }),
    makeSa({
      id: 'exam-cuoi-ki-2-2026-c4-i-sa1',
      lessonId: 'c4-b22',
      chapter: 'ch4',
      topicId: 'c4-cuong-do',
      topic: 'Cường độ dòng điện',
      difficulty: 'hieu',
      skills: ['doi-don-vi', 'chon-cong-thuc'],
      prompt: 'Dòng điện không đổi $I = 500\\,\\text{mA}$ chạy qua dây dẫn trong thời gian $t = 2$ phút. Tính điện lượng $\\Delta q$ chạy qua tiết diện dây (đơn vị $\\text{C}$).',
      answer: 60,
      unit: 'C',
      decimals: 0,
      hints: ['Đổi $500\\,\\text{mA} = 0{,}5\\,\\text{A}$ và $2$ phút $= 120\\,\\text{s}$.', 'Dùng $\\Delta q = I \\cdot t$.', 'Tính $0{,}5 \\times 120$.'],
      solution: {
        formulaAndUnits: '$\\Delta q = I \\cdot t$.',
        summaryAndConversion: '**Đổi đơn vị:** $I = 0{,}5\\,\\text{A}$; $t = 120\\,\\text{s}$.',
        calculation: '$\\Delta q = 0{,}5 \\cdot 120 = 60\\,\\text{C}$.',
        finalAnswerAndTrap: 'Chốt: **60** ($\\text{C}$). Bẫy: quên đổi mA hoặc phút.',
      },
      examPoolOnly: true,
    }),

    // c4-dien-tro: 3 MC biet, 1 MC vd, 1 SA hieu
    makeMc({
      id: 'exam-cuoi-ki-2-2026-c4-r-mc1',
      lessonId: 'c4-b23',
      chapter: 'ch4',
      topicId: 'c4-dien-tro',
      topic: 'Điện trở & Định luật Ôm',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Định luật Ôm cho đoạn mạch chỉ có điện trở $R$ là:',
      correctIndex: 2,
      correctText: '$I = \\frac{U}{R}$',
      correctExp: 'Đúng. $I$ tỉ lệ thuận với $U$ và nghịch với $R$.',
      distractors: [
        { text: '$I = U \\cdot R$', exp: 'Sai.' },
        { text: '$I = \\frac{R}{U}$', exp: 'Sai.' },
        { text: '$I = U - R$', exp: 'Sai.' },
      ],
      hints: ['Hiệu điện thế càng lớn dòng càng mạnh.', 'Điện trở càng lớn dòng càng yếu.', 'Chọn $U/R$.'],
      solution: { formulaAndUnits: '$I = U/R$.', finalAnswerAndTrap: 'Chốt: **$I = U/R$**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-cuoi-ki-2-2026-c4-r-mc2',
      lessonId: 'c4-b23',
      chapter: 'ch4',
      topicId: 'c4-dien-tro',
      topic: 'Điện trở & Định luật Ôm',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Điện trở của một dây dẫn hình trụ đồng chất được tính theo công thức:',
      correctIndex: 0,
      correctText: '$R = \\rho\\frac{l}{S}$',
      correctExp: 'Đúng. Dây càng dài $R$ càng lớn, tiết diện càng to $R$ càng nhỏ.',
      distractors: [
        { text: '$R = \\rho\\frac{S}{l}$', exp: 'Sai.' },
        { text: '$R = \\frac{l}{\\rho S}$', exp: 'Sai.' },
        { text: '$R = \\rho l S$', exp: 'Sai.' },
      ],
      hints: ['Chiều dài $l$ ở tử, tiết diện $S$ ở mẫu.', 'Điện trở suất $\\rho$ ở tử.', 'Chọn $\\rho l/S$.'],
      solution: { formulaAndUnits: '$R = \\rho l/S$.', finalAnswerAndTrap: 'Chốt: **$R = \\rho l/S$**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-cuoi-ki-2-2026-c4-r-mc3',
      lessonId: 'c4-b23',
      chapter: 'ch4',
      topicId: 'c4-dien-tro',
      topic: 'Điện trở & Định luật Ôm',
      difficulty: 'biet',
      skills: ['ly-thuyet'],
      prompt: 'Đặc tuyến V–A của một điện trở thuần tuân theo định luật Ôm có dạng là:',
      correctIndex: 3,
      correctText: 'đường thẳng đi qua gốc tọa độ',
      correctExp: 'Đúng. Vì $I$ tỉ lệ thuận bậc nhất với $U$.',
      distractors: [
        { text: 'đường parabol', exp: 'Sai.' },
        { text: 'đường tròn', exp: 'Sai.' },
        { text: 'đường thẳng không đi qua gốc', exp: 'Sai.' },
      ],
      hints: ['$I = (1/R) \\cdot U$ giống hàm $y = ax$.', 'Đồ thị $y = ax$ là đường gì?', 'Đường thẳng đi qua gốc O.'],
      solution: { formulaAndUnits: '$I = \\frac{1}{R}U$.', finalAnswerAndTrap: 'Chốt: **đường thẳng đi qua gốc tọa độ**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-cuoi-ki-2-2026-c4-r-mc4',
      lessonId: 'c4-b23',
      chapter: 'ch4',
      topicId: 'c4-dien-tro',
      topic: 'Điện trở & Định luật Ôm',
      difficulty: 'van_dung',
      skills: ['chon-cong-thuc', 'bien-doi'],
      prompt: 'Nếu kéo dãn một đoạn dây dẫn kim loại đồng chất để chiều dài **tăng gấp 2 lần** (thể tích không đổi, tiết diện giảm 2 lần), điện trở của dây sẽ:',
      correctIndex: 1,
      correctText: 'tăng 4 lần',
      correctExp: 'Đúng. $l$ tăng 2 lần và $S$ giảm 2 lần nên $R = \\rho l/S$ tăng $2 \\times 2 = 4$ lần.',
      distractors: [
        { text: 'tăng 2 lần', exp: 'Sai. Quên rằng tiết diện $S$ cũng bị giảm đi 2 lần!' },
        { text: 'giảm 2 lần', exp: 'Sai.' },
        { text: 'không đổi', exp: 'Sai.' },
      ],
      hints: ['Dây bị kéo dài ra thì cũng mảnh lại.', '$l\' = 2l$ và $S\' = S/2$.', 'Thay vào $R\' = \\rho l\'/S\'$.'],
      solution: { formulaAndUnits: '$R\' = \\rho\\frac{2l}{S/2} = 4R$.', finalAnswerAndTrap: 'Chốt: **tăng 4 lần**. Bẫy kinh điển: quên tiết diện giảm.' },
      examPoolOnly: true,
    }),
    makeSa({
      id: 'exam-cuoi-ki-2-2026-c4-r-sa1',
      lessonId: 'c4-b23',
      chapter: 'ch4',
      topicId: 'c4-dien-tro',
      topic: 'Điện trở & Định luật Ôm',
      difficulty: 'hieu',
      skills: ['chon-cong-thuc'],
      prompt: 'Hai điện trở $R_1 = 10\\,\\Omega$ và $R_2 = 15\\,\\Omega$ mắc **song song**. Tính điện trở tương đương của đoạn mạch (đơn vị $\\Omega$).',
      answer: 6,
      unit: 'Ω',
      decimals: 0,
      hints: ['Dùng $R_{\\text{ss}} = \\frac{R_1 R_2}{R_1 + R_2}$.', 'Tính $(10 \\times 15) \\div (10 + 15)$.', 'Tính $150 \\div 25$.'],
      solution: {
        formulaAndUnits: '$R_{\\text{ss}} = \\frac{R_1 R_2}{R_1 + R_2}$.',
        calculation: '$R_{\\text{ss}} = \\frac{150}{25} = 6\\,\\Omega$.',
        finalAnswerAndTrap: 'Chốt: **6** ($\\Omega$).',
      },
      examPoolOnly: true,
    }),

    // c4-nguon-dien: 3 MC biet, 1 MC vd, 1 TF hieu (mach-dien SVG), 1 SA vd
    makeMc({
      id: 'exam-cuoi-ki-2-2026-c4-src-mc1',
      lessonId: 'c4-b24',
      chapter: 'ch4',
      topicId: 'c4-nguon-dien',
      topic: 'Nguồn điện',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Biểu thức định luật Ôm cho toàn mạch gồm nguồn ($\\xi, r$) và điện trở ngoài $R$ là:',
      correctIndex: 0,
      correctText: '$I = \\frac{\\xi}{R + r}$',
      correctExp: 'Đúng. Mẫu số là tổng điện trở toàn mạch $R + r$.',
      distractors: [
        { text: '$I = \\frac{\\xi}{R}$', exp: 'Sai. Bỏ quên điện trở trong $r$.' },
        { text: '$I = \\frac{\\xi}{R - r}$', exp: 'Sai.' },
        { text: '$I = \\xi(R + r)$', exp: 'Sai.' },
      ],
      hints: ['Toàn mạch có cả $R$ và $r$.', 'Hai điện trở này nối tiếp nhau.', 'Chọn $R + r$ dưới mẫu.'],
      solution: { formulaAndUnits: '$I = \\frac{\\xi}{R + r}$.', finalAnswerAndTrap: 'Chốt: **$I = \\xi/(R + r)$**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-cuoi-ki-2-2026-c4-src-mc2',
      lessonId: 'c4-b24',
      chapter: 'ch4',
      topicId: 'c4-nguon-dien',
      topic: 'Nguồn điện',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Hiệu điện thế hai cực nguồn đang phát điện cho mạch ngoài là:',
      correctIndex: 1,
      correctText: '$U = \\xi - Ir$',
      correctExp: 'Đúng. Sụt áp trong nguồn là $Ir$.',
      distractors: [
        { text: '$U = \\xi + Ir$', exp: 'Sai. Chỉ khi nạp pin.' },
        { text: '$U = Ir$', exp: 'Sai.' },
        { text: '$U = \\frac{\\xi}{Ir}$', exp: 'Sai.' },
      ],
      hints: ['Khi phát dòng, $U$ nhỏ hơn $\\xi$.', 'Trừ đi lượng sụt áp $Ir$.', 'Chọn $\\xi - Ir$.'],
      solution: { formulaAndUnits: '$U = \\xi - Ir$.', finalAnswerAndTrap: 'Chốt: **$U = \\xi - Ir$**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-cuoi-ki-2-2026-c4-src-mc3',
      lessonId: 'c4-b24',
      chapter: 'ch4',
      topicId: 'c4-nguon-dien',
      topic: 'Nguồn điện',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Công suất của nguồn điện có suất điện động $\\xi$ khi phát dòng điện $I$ là:',
      correctIndex: 2,
      correctText: '$P_{\\text{ng}} = \\xi I$',
      correctExp: 'Đúng. Công suất nguồn luôn gắn với suất điện động $\\xi$.',
      distractors: [
        { text: '$P_{\\text{ng}} = UI$', exp: 'Sai. Đó là công suất mạch ngoài.' },
        { text: '$P_{\\text{ng}} = I^2 r$', exp: 'Sai. Đó là công suất hao phí trong nguồn.' },
        { text: '$P_{\\text{ng}} = \\frac{\\xi}{I}$', exp: 'Sai.' },
      ],
      hints: ['Nguồn điện đặc trưng bởi $\\xi$.', 'Tích suất điện động và dòng điện.', 'Chọn $\\xi I$.'],
      solution: { formulaAndUnits: '$P_{\\text{ng}} = \\xi I$.', finalAnswerAndTrap: 'Chốt: **$P_{\\text{ng}} = \\xi I$**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-cuoi-ki-2-2026-c4-src-mc4',
      lessonId: 'c4-b26',
      chapter: 'ch4',
      topicId: 'c4-nguon-dien',
      topic: 'Nguồn điện',
      difficulty: 'van_dung',
      skills: ['doc-do-thi', 'chon-cong-thuc'],
      prompt: 'Đồ thị $U-I$ của một nguồn điện đi qua hai điểm $(I = 0\\,\\text{A}; U = 9\\,\\text{V})$ và $(I = 3\\,\\text{A}; U = 3\\,\\text{V})$. Cặp giá trị $(\\xi; r)$ của nguồn là:',
      correctIndex: 3,
      correctText: '$\\xi = 9\\,\\text{V};\\; r = 2\\,\\Omega$',
      correctExp: 'Đúng. Tại $I = 0 \\Rightarrow \\xi = 9\\,\\text{V}$; $r = (9 - 3)/3 = 2\\,\\Omega$.',
      distractors: [
        { text: '$\\xi = 9\\,\\text{V};\\; r = 3\\,\\Omega$', exp: 'Sai phép chia.' },
        { text: '$\\xi = 3\\,\\text{V};\\; r = 2\\,\\Omega$', exp: 'Sai $\\xi$.' },
        { text: '$\\xi = 9\\,\\text{V};\\; r = 1\\,\\Omega$', exp: 'Sai $r$.' },
      ],
      hints: ['Đọc $\\xi$ tại $I = 0$.', 'Dùng $r = \\frac{\\xi - U}{I}$.', 'Tính $(9 - 3) \\div 3$.'],
      solution: { formulaAndUnits: '$U = \\xi - Ir$.', calculation: '$\\xi = 9\\,\\text{V}$; $r = (9-3)/3 = 2\\,\\Omega$.', finalAnswerAndTrap: 'Chốt: **$9\\,\\text{V}; 2\\,\\Omega$**.' },
      examPoolOnly: true,
    }),
    QuestionSchema.parse({
      id: 'exam-cuoi-ki-2-2026-c4-src-tf1',
      lessonId: 'c4-b24',
      chapter: 'ch4',
      topicId: 'c4-nguon-dien',
      topic: 'Nguồn điện',
      difficulty: 'hieu',
      type: 'true_false',
      skills: ['chon-cong-thuc', 'bam-may'],
      figure: { kind: 'mach-dien', emf: 12, r: 1, R: 3, topology: 'series', caption: 'Mạch điện ξ = 12 V, r = 1 Ω, R = 3 Ω' },
      prompt: 'Cho mạch điện kín như hình với $\\xi = 12\\,\\text{V}$, $r = 1\\,\\Omega$, $R = 3\\,\\Omega$. Xét tính Đúng/Sai:',
      statements: [
        { key: 'a', text: 'Cường độ dòng điện trong mạch là $3\\,\\text{A}$.', answer: true, level: 'biet', explanation: 'Đúng. $I = 12/(3+1) = 3\\,\\text{A}$.' },
        { key: 'b', text: 'Hiệu điện thế hai đầu $R$ là $9\\,\\text{V}$.', answer: true, level: 'hieu', explanation: 'Đúng. $U = IR = 3\\cdot 3 = 9\\,\\text{V}$.' },
        { key: 'c', text: 'Hiệu suất của nguồn điện bằng $50\\%$.', answer: false, level: 'hieu', explanation: 'Sai. $H = R/(R+r) = 3/4 = 75\\%$.' },
        { key: 'd', text: 'Công suất tỏa nhiệt hao phí trong nguồn là $9\\,\\text{W}$.', answer: true, level: 'van_dung', explanation: 'Đúng. $P_r = I^2 r = 3^2 \\cdot 1 = 9\\,\\text{W}$.' },
      ],
      correctAnswer: [true, true, false, true],
      hints: ['Dùng $I = \\xi/(R+r)$.', '$H = R/(R+r)$.', '$P_r = I^2 r$.'],
      solution: {
        formulaAndUnits: '$I = \\frac{\\xi}{R+r}$; $U = IR$; $H = \\frac{R}{R+r}$; $P_r = I^2 r$.',
        calculation: '$I = 3\\,\\text{A}$; $U = 9\\,\\text{V}$; $H = 75\\%$; $P_r = 9\\,\\text{W}$.',
        finalAnswerAndTrap: 'Đáp án: **a) Đ · b) Đ · c) S · d) Đ**.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: true,
    }),
    makeSa({
      id: 'exam-cuoi-ki-2-2026-c4-src-sa1',
      lessonId: 'c4-b24',
      chapter: 'ch4',
      topicId: 'c4-nguon-dien',
      topic: 'Nguồn điện',
      difficulty: 'van_dung',
      skills: ['chon-cong-thuc', 'bam-may'],
      prompt: 'Một nguồn $\\xi = 18\\,\\text{V}$, $r = 1\\,\\Omega$ mắc với điện trở ngoài $R = 5\\,\\Omega$. Tính hiệu suất $H$ của nguồn khi thay $R$ bằng $R\' = 4\\,\\Omega$ (đơn vị %).',
      answer: 80,
      unit: '%',
      decimals: 0,
      hints: ['Dùng $H = \\frac{R\'}{R\' + r} \\cdot 100\\%$.', 'Chú ý dùng giá trị mới $R\' = 4\\,\\Omega$.', 'Tính $4 \\div (4 + 1) \\times 100$.'],
      solution: {
        formulaAndUnits: '$H = \\frac{R\'}{R\' + r} \\cdot 100\\%$.',
        calculation: '$H = \\frac{4}{4 + 1} \\cdot 100\\% = 80\\%$.',
        finalAnswerAndTrap: 'Chốt: **80** (%). Bẫy: đọc sót đề và thay nhầm $R = 5\\,\\Omega$.',
      },
      examPoolOnly: true,
    }),

    // c4-cong-suat: 2 MC biet, 1 TF hieu, 1 SA vd
    makeMc({
      id: 'exam-cuoi-ki-2-2026-c4-p-mc1',
      lessonId: 'c4-b25',
      chapter: 'ch4',
      topicId: 'c4-cong-suat',
      topic: 'Năng lượng và công suất điện',
      difficulty: 'biet',
      skills: ['chon-cong-thuc'],
      prompt: 'Công thức tính nhiệt lượng tỏa ra trên điện trở $R$ (định luật Jun–Len-xơ) là:',
      correctIndex: 0,
      correctText: '$Q = RI^2 t$',
      correctExp: 'Đúng. $Q$ tỉ lệ với bình phương cường độ dòng điện $I^2$.',
      distractors: [
        { text: '$Q = RIt$', exp: 'Sai. Thiếu bình phương $I$.' },
        { text: '$Q = R^2 I t$', exp: 'Sai.' },
        { text: '$Q = \\frac{RI^2}{t}$', exp: 'Sai.' },
      ],
      hints: ['Có bình phương ở chữ $I$.', 'Nhân thời gian $t$.', 'Chọn $RI^2 t$.'],
      solution: { formulaAndUnits: '$Q = RI^2 t$.', finalAnswerAndTrap: 'Chốt: **$Q = RI^2 t$**.' },
      examPoolOnly: true,
    }),
    makeMc({
      id: 'exam-cuoi-ki-2-2026-c4-p-mc2',
      lessonId: 'c4-b25',
      chapter: 'ch4',
      topicId: 'c4-cong-suat',
      topic: 'Năng lượng và công suất điện',
      difficulty: 'biet',
      skills: ['doi-don-vi'],
      prompt: 'Điện năng $2\\,\\text{kWh}$ tương ứng với bao nhiêu Jun ($\\text{J}$)?',
      correctIndex: 1,
      correctText: '$7{,}2 \\cdot 10^6\\,\\text{J}$',
      correctExp: 'Đúng. $1\\,\\text{kWh} = 3{,}6 \\cdot 10^6\\,\\text{J} \\Rightarrow 2\\,\\text{kWh} = 7{,}2 \\cdot 10^6\\,\\text{J}$.',
      distractors: [
        { text: '$3{,}6 \\cdot 10^6\\,\\text{J}$', exp: 'Sai. Đó là $1\\,\\text{kWh}$.' },
        { text: '$7200\\,\\text{J}$', exp: 'Sai. Thiếu $1000$ của chữ kilo.' },
        { text: '$2000\\,\\text{J}$', exp: 'Sai.' },
      ],
      hints: ['$1\\,\\text{kWh} = 3{,}6 \\cdot 10^6\\,\\text{J}$.', 'Nhân đôi lên.', 'Chọn $7{,}2 \\cdot 10^6$ J.'],
      solution: { formulaAndUnits: '$2 \\cdot 3{,}6 \\cdot 10^6 = 7{,}2 \\cdot 10^6\\,\\text{J}$.', finalAnswerAndTrap: 'Chốt: **$7{,}2 \\cdot 10^6\\,\\text{J}$**.' },
      examPoolOnly: true,
    }),
    QuestionSchema.parse({
      id: 'exam-cuoi-ki-2-2026-c4-p-tf1',
      lessonId: 'c4-b25',
      chapter: 'ch4',
      topicId: 'c4-cong-suat',
      topic: 'Năng lượng và công suất điện',
      difficulty: 'hieu',
      type: 'true_false',
      skills: ['doi-don-vi', 'chon-cong-thuc'],
      prompt: 'Một bàn là điện ghi $220\\,\\text{V} - 880\\,\\text{W}$ sử dụng đúng định mức trong $15$ phút. Xét tính Đúng/Sai:',
      statements: [
        { key: 'a', text: 'Dòng điện qua bàn là khi hoạt động bình thường là $4\\,\\text{A}$.', answer: true, level: 'biet', explanation: 'Đúng. $I = 880/220 = 4\\,\\text{A}$.' },
        { key: 'b', text: 'Điện trở của bàn là bằng $55\\,\\Omega$.', answer: true, level: 'hieu', explanation: 'Đúng. $R = 220/4 = 55\\,\\Omega$.' },
        { key: 'c', text: 'Thời gian sử dụng tương đương $900\\,\\text{s}$.', answer: true, level: 'hieu', explanation: 'Đúng. $15 \\cdot 60 = 900\\,\\text{s}$.' },
        { key: 'd', text: 'Điện năng tiêu thụ của bàn là là $0{,}88\\,\\text{kWh}$.', answer: false, level: 'van_dung', explanation: 'Sai. $15$ phút $= 0{,}25\\,\\text{h} \\Rightarrow A = 0{,}88 \\cdot 0{,}25 = 0{,}22\\,\\text{kWh}$.' },
      ],
      correctAnswer: [true, true, true, false],
      hints: ['Dùng $I = P/U$ và $R = U/I$.', '$15$ phút $= 900\\,\\text{s} = 0{,}25\\,\\text{h}$.', 'Dùng $A = P(\\text{kW}) \\cdot t(\\text{h})$.'],
      solution: {
        formulaAndUnits: '$I = P/U$; $R = U/I$; $A = Pt$.',
        calculation: '$I = 4\\,\\text{A}$; $R = 55\\,\\Omega$; $A = 0{,}22\\,\\text{kWh}$.',
        finalAnswerAndTrap: 'Đáp án: **a) Đ · b) Đ · c) Đ · d) S**.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: true,
    }),
    makeSa({
      id: 'exam-cuoi-ki-2-2026-c4-p-sa1',
      lessonId: 'c4-b25',
      chapter: 'ch4',
      topicId: 'c4-cong-suat',
      topic: 'Năng lượng và công suất điện',
      difficulty: 'van_dung',
      skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
      prompt: 'Một máy sấy tóc công suất $1200\\,\\text{W}$ chạy trong $10$ phút. Tính tiền điện phải trả nếu giá điện là $2500$ đồng/$\\text{kWh}$ (đơn vị đồng).',
      answer: 500,
      unit: 'đồng',
      decimals: 0,
      hints: ['Đổi $1200\\,\\text{W} = 1{,}2\\,\\text{kW}$ và $10$ phút $= \\frac{1}{6}\\,\\text{h}$.', 'Tính $A = 1{,}2 \\cdot \\frac{1}{6} = 0{,}2\\,\\text{kWh}$.', 'Nhân $0{,}2 \\times 2500$.'],
      solution: {
        formulaAndUnits: '$A = P(\\text{kW}) \\cdot t(\\text{h})$; Tiền $= A \\cdot$ đơn giá.',
        summaryAndConversion: '**Đổi đơn vị:** $P = 1{,}2\\,\\text{kW}$; $t = \\frac{1}{6}\\,\\text{h}$.',
        calculation: '$A = 0{,}2\\,\\text{kWh} \\Rightarrow$ Tiền $= 0{,}2 \\cdot 2500 = 500$ đồng.',
        finalAnswerAndTrap: 'Chốt: **500** (đồng).',
      },
      examPoolOnly: true,
    }),

    // Essay 1 (c4-nguon-dien: 1a biet, 1b hieu, 1c vd, with mach-dien SVG)
    QuestionSchema.parse({
      id: 'exam-cuoi-ki-2-2026-e1',
      lessonId: 'c4-b24',
      chapter: 'ch4',
      topicId: 'c4-nguon-dien',
      topic: 'Nguồn điện',
      difficulty: 'hieu',
      type: 'essay',
      skills: ['chon-cong-thuc', 'bam-may'],
      figure: { kind: 'mach-dien', emf: 12, r: 2, R: 8, topology: 'parallel', caption: 'Hai điện trở giống nhau R₁ = R₂ = 8 Ω mắc song song' },
      prompt: 'Cho mạch điện kín gồm nguồn $\\xi = 12\\,\\text{V}$, $r = 2\\,\\Omega$ mắc với hai điện trở giống nhau $R_1 = R_2 = 8\\,\\Omega$ ghép **song song** như hình.\n1a. Tính điện trở tương đương $R_{\\text{ngoài}}$ của mạch ngoài.\n1b. Tính cường độ dòng điện mạch chính $I$ và hiệu điện thế hai cực nguồn $U$.\n1c. Tính hiệu suất $H$ của nguồn và cường độ dòng điện qua mỗi điện trở.',
      correctAnswer: '1a: R=4Ω | 1b: I=2A, U=8V | 1c: H=66,7%, I1=I2=1A',
      rubric: [
        { label: '1a', topicId: 'c4-nguon-dien', level: 'biet', criterion: 'Tính đúng $R_{\\text{ngoài}} = \\frac{8\\cdot 8}{8+8} = 4\\,\\Omega$.', points: 0.5 },
        { label: '1b', topicId: 'c4-nguon-dien', level: 'hieu', criterion: 'Tính đúng $I = 12/(4+2) = 2\\,\\text{A}$ và $U = 8\\,\\text{V}$.', points: 0.5 },
        { label: '1c', topicId: 'c4-nguon-dien', level: 'van_dung', criterion: 'Tính đúng $H = 4/6 \\approx 66{,}7\\%$ và $I_1 = I_2 = 1\\,\\text{A}$.', points: 0.5 },
      ],
      hints: ['Song song 2 điện trở giống nhau: $R_{\\text{ss}} = R/2$.', 'Dùng $I = \\xi/(R_{\\text{ngoài}} + r)$ và $U = \\xi - Ir$.', '$I_1 = I_2 = U/R_1$.'],
      solution: {
        formulaAndUnits: '$R_{\\text{ss}} = R_1/2$; $I = \\xi/(R_{\\text{ss}} + r)$; $U = \\xi - Ir$; $H = R_{\\text{ss}}/(R_{\\text{ss}} + r)$.',
        calculation: '1a) $R_{\\text{ngoài}} = 4\\,\\Omega$.\n1b) $I = 2\\,\\text{A}$; $U = 8\\,\\text{V}$.\n1c) $H = 66{,}7\\%$; $I_1 = I_2 = 8/8 = 1\\,\\text{A}$.',
        finalAnswerAndTrap: 'Bẫy: cộng $8 + 8 = 16\\,\\Omega$ dù mạch mắc song song.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: true,
    }),

    // Essay 2 (c4-cong-suat: 2a biet, 2b hieu, 2c vd)
    QuestionSchema.parse({
      id: 'exam-cuoi-ki-2-2026-e2',
      lessonId: 'c4-b25',
      chapter: 'ch4',
      topicId: 'c4-cong-suat',
      topic: 'Năng lượng và công suất điện',
      difficulty: 'hieu',
      type: 'essay',
      skills: ['doi-don-vi', 'chon-cong-thuc', 'bam-may'],
      prompt: 'Một bóng đèn có ghi $220\\,\\text{V} - 110\\,\\text{W}$ thắp sáng đúng định mức trong $4$ giờ mỗi ngày.\n2a. Tính cường độ dòng điện định mức và điện trở của đèn.\n2b. Tính điện năng bóng đèn tiêu thụ trong $1$ ngày (đơn vị $\\text{kWh}$).\n2c. Tính nhiệt lượng tỏa ra trong $1$ ngày (đơn vị $\\text{MJ}$) và tiền điện trong $30$ ngày (giá $2000$ đồng/$\\text{kWh}$).',
      correctAnswer: '2a: I=0,5A, R=440Ω | 2b: A=0,44kWh | 2c: Q=1,584MJ, Tien=26400đ',
      rubric: [
        { label: '2a', topicId: 'c4-cong-suat', level: 'biet', criterion: 'Tính đúng $I = 0{,}5\\,\\text{A}$ và $R = 440\\,\\Omega$.', points: 0.5 },
        { label: '2b', topicId: 'c4-cong-suat', level: 'hieu', criterion: 'Tính đúng $A = 0{,}11 \\cdot 4 = 0{,}44\\,\\text{kWh}$.', points: 0.5 },
        { label: '2c', topicId: 'c4-cong-suat', level: 'van_dung', criterion: 'Tính đúng $Q = 1{,}584\\,\\text{MJ}$ và tiền $= 26\\,400$ đồng.', points: 0.5 },
      ],
      hints: ['Dùng $I = P/U$ và $R = U/I$.', 'Đổi $110\\,\\text{W} = 0{,}11\\,\\text{kW}$.', '$1\\,\\text{kWh} = 3{,}6\\,\\text{MJ}$; nhân $30$ ngày rồi nhân giá.'],
      solution: {
        formulaAndUnits: '$I = P/U$; $R = U/I$; $A = Pt$; $1\\,\\text{kWh} = 3{,}6\\,\\text{MJ}$.',
        calculation: '2a) $I = 0{,}5\\,\\text{A}$; $R = 440\\,\\Omega$.\n2b) $A = 0{,}44\\,\\text{kWh}$.\n2c) $Q = 0{,}44 \\cdot 3{,}6 = 1{,}584\\,\\text{MJ}$; tiền $= 0{,}44 \\cdot 30 \\cdot 2000 = 26\\,400$ đồng.',
        finalAnswerAndTrap: 'Bẫy: quên đổi W sang kW trước khi nhân giờ.',
      },
      reviewed: false,
      version: 1,
      source: 'parametric',
      examPoolOnly: true,
    }),
  );

  return out;
}

export const GENERATED_HK2_PRACTICE_QUESTIONS: Question[] = buildHk2PracticeQuestions();
export const GENERATED_HK2_EXAM_ONLY_QUESTIONS: Question[] = buildHk2ExamOnlyQuestions();
