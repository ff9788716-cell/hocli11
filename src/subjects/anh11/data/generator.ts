import { NHOM1_MCQS, NHOM1_PV_EXAMPLES } from './nhom1-extra';
import { ENGLISH_MCQ_QUESTIONS, type EnglishMcqQuestion } from './questions';
import { SCHOOL_EXAM_PACKS } from './school-exams';
import { PHRASAL_VERBS, UNIT10_VOCAB } from './vocab';

export type EnglishGenCategory =
  | 'all'
  | 'phonetics'
  | 'phrasal'
  | 'noun_clause'
  | 'relative_clause'
  | 'result_clause'
  | 'grammar_u456'
  | 'vocab';

export const ENGLISH_GEN_CATEGORIES: Array<{ id: EnglishGenCategory; label: string }> = [
  { id: 'all', label: 'Đủ các phần (tách riêng)' },
  { id: 'phrasal', label: 'Phrasal Verbs (22)' },
  { id: 'noun_clause', label: 'Mệnh đề Danh từ' },
  { id: 'relative_clause', label: 'Mệnh đề Quan hệ' },
  { id: 'result_clause', label: 'So / Such...that' },
  { id: 'phonetics', label: 'Phát âm & Trọng âm' },
  { id: 'grammar_u456', label: 'Ngữ pháp U4–6' },
  { id: 'vocab', label: 'Từ vựng 10 Units' },
];

export interface EnglishExamSection {
  id: string;
  title: string;
  subtitle: string;
  questions: EnglishMcqQuestion[];
}

function shuffle<T>(arr: readonly T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

let seq = 0;
function nextGenId(prefix: string): string {
  seq += 1;
  return `en-gen-${prefix}-${Date.now().toString(36)}-${seq}`;
}

function makeVocabMcq(unitFilter?: number): EnglishMcqQuestion {
  const pool = unitFilter
    ? UNIT10_VOCAB.filter((v) => v.unit === unitFilter)
    : UNIT10_VOCAB;
  const src = pool.length > 0 ? pool : UNIT10_VOCAB;
  const item = src[Math.floor(Math.random() * src.length)];
  const askMeaning = Math.random() < 0.5;
  const distractors: string[] = [];
  for (const w of shuffle(UNIT10_VOCAB)) {
    if (w.id === item.id) continue;
    const val = askMeaning ? w.mean : w.word;
    const target = askMeaning ? item.mean : item.word;
    if (val.trim().toLowerCase() === target.trim().toLowerCase()) continue;
    if (!distractors.includes(val)) distractors.push(val);
    if (distractors.length === 3) break;
  }
  const correct = askMeaning ? item.mean : item.word;
  const shuffled = shuffle([
    { text: correct, isAns: true },
    ...distractors.map((text) => ({ text, isAns: false })),
  ]);

  return {
    id: nextGenId('u10'),
    partId: 'vocab',
    unitId: `u${item.unit}`,
    category: `Từ vựng Unit ${item.unit}`,
    q: askMeaning
      ? `Nghĩa tiếng Việt đúng của từ/cụm "${item.word}" (${item.ipa}) là gì?`
      : `Từ/cụm tiếng Anh nào có nghĩa là "${item.mean}"?`,
    opts: shuffled.map((x) => x.text) as [string, string, string, string],
    ans: shuffled.findIndex((x) => x.isAns),
    hint: `Thuộc Unit ${item.unit} Global Success · phiên âm ${item.ipa}.`,
    solution: {
      cue: `Từ vựng Unit ${item.unit} Global Success`,
      rule: `"${item.word}" ${item.ipa} = ${item.mean}.`,
      detail: askMeaning
        ? `Từ "${item.word}" mang nghĩa "${item.mean}".`
        : `Nghĩa "${item.mean}" ứng với "${item.word}".`,
      trap: 'Đọc kỹ phiên âm và chủ đề Unit để tránh chọn nhầm từ gần nghĩa.',
    },
  };
}

function makePhrasalVerbMcq(): EnglishMcqQuestion {
  const item = PHRASAL_VERBS[Math.floor(Math.random() * PHRASAL_VERBS.length)];
  const example = NHOM1_PV_EXAMPLES[item.id];
  const useContext = Boolean(example) && Math.random() < 0.65;
  const askMeaning = !useContext && Math.random() < 0.5;

  const distractors: string[] = [];
  for (const p of shuffle(PHRASAL_VERBS)) {
    if (p.id === item.id) continue;
    const val = askMeaning ? p.mean : p.word;
    const target = askMeaning ? item.mean : item.word;
    if (val.trim().toLowerCase() === target.trim().toLowerCase()) continue;
    if (!distractors.includes(val)) distractors.push(val);
    if (distractors.length === 3) break;
  }

  const correct = askMeaning ? item.mean : item.word;
  const shuffled = shuffle([
    { text: correct, isAns: true },
    ...distractors.map((text) => ({ text, isAns: false })),
  ]);

  return {
    id: nextGenId('pv'),
    partId: 'phrasal',
    unitId: 'u4',
    category: 'Phrasal Verbs (Nhóm 1)',
    q: useContext
      ? `Chọn cụm động từ phù hợp: ${example.blankEn}`
      : askMeaning
        ? `Cụm động từ "${item.word}" có nghĩa là gì?`
        : `Cụm động từ nào dưới đây mang nghĩa "${item.mean}"?`,
    opts: shuffled.map((x) => x.text) as [string, string, string, string],
    ans: shuffled.findIndex((x) => x.isAns),
    hint: useContext
      ? `Từ khóa gợi ý: ${example.keyword}.`
      : `Gốc động từ "${item.root}" — chú ý giới từ đi kèm.`,
    solution: {
      cue: useContext ? `Từ khóa: ${example.keyword}` : `Gốc động từ: ${item.root}`,
      rule: `"${item.word}" (${item.ipa}) = ${item.mean}.`,
      detail: example ? `${example.en} (${example.vi})` : item.tip,
      trap: item.tip,
    },
  };
}

function makePhoneticsPool(): EnglishMcqQuestion[] {
  const fromBank = ENGLISH_MCQ_QUESTIONS.filter(
    (q) =>
      q.partId === 'phonetics' ||
      /phát âm|trọng âm|pronunciation|stress/i.test(q.category),
  );
  const fromSchool: EnglishMcqQuestion[] = [];
  for (const pack of SCHOOL_EXAM_PACKS) {
    pack.pronunciation.forEach((p, idx) => {
      fromSchool.push({
        id: `sch-pr-${pack.id}-${idx}`,
        partId: 'phonetics',
        unitId: 'u4',
        category: 'Phát âm (Đề trường)',
        q: 'Chọn từ có phần gạch chân phát âm khác với 3 từ còn lại:',
        opts: [...p.opts] as [string, string, string, string],
        ans: p.ans,
        hint: 'Xét quy tắc đuôi -s/-es, -ed hoặc chữ c/ch trước nguyên âm e, i, y.',
        solution: {
          cue: 'Phần gạch chân trong ngoặc vuông [ ]',
          rule: p.exp,
          detail: p.exp,
          trap: 'Đừng đoán bằng cảm giác, hãy kiểm tra âm cuối đứng ngay trước đuôi -ed / -s.',
        },
      });
    });
    pack.stress.forEach((s, idx) => {
      fromSchool.push({
        id: `sch-st-${pack.id}-${idx}`,
        partId: 'phonetics',
        unitId: 'u4',
        category: 'Trọng âm (Đề trường)',
        q: 'Chọn từ có vị trí trọng âm chính khác với 3 từ còn lại:',
        opts: [...s.opts] as [string, string, string, string],
        ans: s.ans,
        hint: 'Đếm số âm tiết: 2 âm tiết (N/Adj âm 1, V âm 2); đuôi -tion/-ic/-ity nhấn ngay trước nó.',
        solution: {
          cue: 'Quy tắc trọng âm 2 & 3 âm tiết',
          rule: s.exp,
          detail: s.exp,
          trap: 'Chú ý các động từ ngoại lệ nhấn âm 1: suffer, limit, damage, visit, listen.',
        },
      });
    });
  }
  return [...fromBank, ...fromSchool];
}

function makeGrammarU456Pool(): EnglishMcqQuestion[] {
  return ENGLISH_MCQ_QUESTIONS.filter(
    (q) =>
      q.partId !== 'phonetics' &&
      !/phát âm|trọng âm|pronunciation|stress/i.test(q.category),
  );
}

const NOUN_CLAUSE_POOL: EnglishMcqQuestion[] = [
  ...NHOM1_MCQS.filter((q) => q.partId === 'noun_clause'),
  {
    id: 'nc-extra-1',
    partId: 'noun_clause',
    unitId: 'u4',
    category: 'Mệnh đề Danh từ',
    q: 'I think _______ learning English is very useful for ASEAN students.',
    opts: ['what', 'that', 'which', 'who'],
    ans: 1,
    hint: 'Sau "think" + câu đủ nghĩa → chọn liên từ nghĩa "rằng".',
    solution: {
      cue: 'Động từ think + S + V đủ nghĩa.',
      rule: 'S + think/believe/know + THAT + S + V.',
      detail: 'Dùng "that" để nối mệnh đề danh từ khẳng định.',
      trap: 'Không dùng "what" khi mệnh đề phía sau đã đủ chủ ngữ và tân ngữ.',
    },
  },
  {
    id: 'nc-extra-2',
    partId: 'noun_clause',
    unitId: 'u4',
    category: 'Mệnh đề Danh từ',
    q: 'My teacher asked me _______ I liked the new lesson.',
    opts: ['whether', 'that', 'which', 'who'],
    ans: 0,
    hint: 'Câu gián tiếp Yes/No sau "asked me" → chọn từ nghĩa "liệu rằng".',
    solution: {
      cue: 'Động từ asked me.',
      rule: 'S + asked me / wondered + WHETHER / IF + S + V.',
      detail: 'Câu hỏi Yes/No chuyển sang gián tiếp dùng whether.',
      trap: 'Không dùng "that" trong câu hỏi gián tiếp.',
    },
  },
  {
    id: 'nc-extra-3',
    partId: 'noun_clause',
    unitId: 'u4',
    category: 'Mệnh đề Danh từ',
    q: "I don't know _______ he is doing right now.",
    opts: ['that', 'whether', 'what', 'which'],
    ans: 2,
    hint: 'Dịch nghĩa "cái gì / điều gì" (sau "doing" bị thiếu tân ngữ).',
    solution: {
      cue: 'Thiếu tân ngữ sau "doing".',
      rule: "S + don't know / tell me + WHAT + S + V.",
      detail: '"what" thay thế cho "cái gì" làm tân ngữ của động từ "doing".',
      trap: 'Dùng "that" khi đủ nghĩa; dùng "what" khi thiếu tân ngữ/chủ ngữ.',
    },
  },
];

const RELATIVE_CLAUSE_POOL: EnglishMcqQuestion[] = [
  ...NHOM1_MCQS.filter((q) => q.partId === 'relative_clause'),
  {
    id: 'rc-extra-1',
    partId: 'relative_clause',
    unitId: 'u4',
    category: 'Mệnh đề Quan hệ',
    q: 'Da Nang, _______ is a famous city, has beautiful beaches.',
    opts: ['that', 'which', 'who', 'where'],
    ans: 1,
    hint: 'Có dấu phẩy (,) → gạch ngay "that". Sau ô trống là động từ "is".',
    solution: {
      cue: 'Địa danh + dấu phẩy (,) + động từ.',
      rule: 'Dùng WHICH sau dấu phẩy thay cho vật/địa danh làm chủ ngữ.',
      detail: '"is a famous city" thiếu chủ ngữ nên chọn which (không phải where).',
      trap: 'Tuyệt đối cấm dùng "that" sau dấu phẩy.',
    },
  },
  {
    id: 'rc-extra-2',
    partId: 'relative_clause',
    unitId: 'u4',
    category: 'Mệnh đề Quan hệ',
    q: 'This is the house _______ I was born.',
    opts: ['which', 'where', 'who', 'whose'],
    ans: 1,
    hint: 'Trước là nơi chốn ("the house") + sau là "I was born" đủ nghĩa.',
    solution: {
      cue: 'Nơi chốn + S + V đủ nghĩa.',
      rule: 'NƠI CHỐN + WHERE + S + V (= in which).',
      detail: 'Không có giới từ "in" nên dùng "where".',
      trap: 'Nếu cuối câu có "in" thì mới chọn "which".',
    },
  },
  {
    id: 'rc-extra-3',
    partId: 'relative_clause',
    unitId: 'u4',
    category: 'Mệnh đề Quan hệ',
    q: 'I know a girl _______ mother is a doctor.',
    opts: ['who', 'whom', 'whose', 'which'],
    ans: 2,
    hint: 'Ngay sau ô trống là danh từ trần "mother" (mẹ CỦA cô gái).',
    solution: {
      cue: 'N + ô trống + N trần (mother).',
      rule: 'WHOSE + danh từ (biểu thị sở hữu).',
      detail: 'Chính là "her mother" → thay bằng whose mother.',
      trap: 'Nhìn từ ngay sau ô trống trước khi vội chọn who.',
    },
  },
];

const RESULT_CLAUSE_POOL: EnglishMcqQuestion[] = [
  ...NHOM1_MCQS.filter((q) => q.partId === 'result_clause'),
  {
    id: 'rs-extra-1',
    partId: 'result_clause',
    unitId: 'u4',
    category: 'Mệnh đề Kết quả (So / Such)',
    q: 'The test was _______ difficult that nobody could finish it.',
    opts: ['so', 'such', 'too', 'very'],
    ans: 0,
    hint: 'Có "that" → loại too, very. Sau ô trống chỉ có 1 tính từ "difficult".',
    solution: {
      cue: 'Có "that" + 1 tính từ đơn.',
      rule: 'SO + adj / adv + THAT.',
      detail: 'Không có danh từ theo sau → chọn so.',
      trap: 'Thấy "that" loại ngay too / very / enough.',
    },
  },
  {
    id: 'rs-extra-2',
    partId: 'result_clause',
    unitId: 'u4',
    category: 'Mệnh đề Kết quả (So / Such)',
    q: 'It was _______ a difficult test that nobody could finish it.',
    opts: ['so', 'such', 'such a', 'very'],
    ans: 1,
    hint: 'Có "that" + sau ô trống đã có sẵn chữ "a difficult test".',
    solution: {
      cue: 'Cụm danh từ có sẵn mạo từ "a".',
      rule: 'SUCH + (a/an) + adj + N + THAT.',
      detail: 'Chọn "such" để không lặp 2 chữ "a".',
      trap: 'Đừng chọn "such a" khi sau ô trống đã có "a/an".',
    },
  },
  {
    id: 'rs-extra-3',
    partId: 'result_clause',
    unitId: 'u4',
    category: 'Mệnh đề Kết quả (So / Such)',
    q: 'Ha Long Bay has _______ amazing caves that tourists love it.',
    opts: ['so', 'such', 'such a', 'too'],
    ans: 1,
    hint: '"caves" là danh từ số nhiều (đuôi -s) + có "that".',
    solution: {
      cue: 'Danh từ số nhiều "caves" + that.',
      rule: 'SUCH + adj + N(số nhiều) + THAT.',
      detail: 'Không dùng "a" trước danh từ số nhiều → chọn such.',
      trap: 'Luôn kiểm tra đuôi -s của danh từ.',
    },
  },
];

export function generateEnglishByCategory(
  category: Exclude<EnglishGenCategory, 'all'>,
  count = 8,
  unitFilter?: number,
): EnglishMcqQuestion[] {
  if (category === 'phrasal') {
    const picked: EnglishMcqQuestion[] = [];
    const seen = new Set<string>();
    let guard = 0;
    while (picked.length < count && guard < count * 5) {
      guard += 1;
      const q = makePhrasalVerbMcq();
      if (seen.has(q.q)) continue;
      seen.add(q.q);
      picked.push(q);
    }
    return picked;
  }
  if (category === 'vocab') {
    const picked: EnglishMcqQuestion[] = [];
    const seen = new Set<string>();
    let guard = 0;
    while (picked.length < count && guard < count * 5) {
      guard += 1;
      const q = makeVocabMcq(unitFilter);
      if (seen.has(q.q)) continue;
      seen.add(q.q);
      picked.push(q);
    }
    return picked;
  }
  if (category === 'noun_clause') return shuffle(NOUN_CLAUSE_POOL).slice(0, count);
  if (category === 'relative_clause') return shuffle(RELATIVE_CLAUSE_POOL).slice(0, count);
  if (category === 'result_clause') return shuffle(RESULT_CLAUSE_POOL).slice(0, count);
  if (category === 'phonetics') return shuffle(makePhoneticsPool()).slice(0, count);
  return shuffle(makeGrammarU456Pool()).slice(0, count);
}

/**
 * Generates a structured English exam separated by section (NOT mixed randomly).
 */
export function generateEnglishStructuredExam(size: 20 | 40 | 50 = 20): EnglishExamSection[] {
  const counts =
    size === 20
      ? { phon: 4, pv: 4, clauses: 6, gram: 4, vocab: 2 }
      : size === 40
        ? { phon: 6, pv: 8, clauses: 10, gram: 10, vocab: 6 }
        : { phon: 8, pv: 10, clauses: 12, gram: 12, vocab: 8 };

  return [
    {
      id: 'sec-phonetics',
      title: 'Phần I · Phát âm & Trọng âm',
      subtitle: 'Quy tắc đuôi -s/-es, -ed, chữ c/ch và trọng âm 2–3 âm tiết',
      questions: generateEnglishByCategory('phonetics', counts.phon),
    },
    {
      id: 'sec-pv-vocab',
      title: 'Phần II · Phrasal Verbs & Từ vựng 10 Units',
      subtitle: '22 cụm động từ Nhóm 1 theo ngữ cảnh + từ vựng Global Success',
      questions: [
        ...generateEnglishByCategory('phrasal', counts.pv),
        ...generateEnglishByCategory('vocab', counts.vocab),
      ],
    },
    {
      id: 'sec-clauses',
      title: 'Phần III · Mệnh đề Nhóm 1 (Danh từ / Quan hệ / Kết quả)',
      subtitle: 'that / whether / what · who / which / whose / where · so / such...that',
      questions: shuffle([
        ...generateEnglishByCategory('noun_clause', Math.ceil(counts.clauses / 3)),
        ...generateEnglishByCategory('relative_clause', Math.ceil(counts.clauses / 3)),
        ...generateEnglishByCategory('result_clause', Math.floor(counts.clauses / 3)),
      ]).slice(0, counts.clauses),
    },
    {
      id: 'sec-grammar',
      title: 'Phần IV · Ngữ pháp & Giao tiếp (Units 4–6)',
      subtitle: 'Linking Verbs, Gerunds, Participles, To-V, Conditionals & Giao tiếp',
      questions: generateEnglishByCategory('grammar_u456', counts.gram),
    },
  ];
}

export function generateEnglishAutoMcqs(count = 10): EnglishMcqQuestion[] {
  const sections = generateEnglishStructuredExam(count <= 20 ? 20 : count <= 40 ? 40 : 50);
  const flat = sections.flatMap((s) => s.questions);
  return flat.slice(0, count);
}
