import type { EnglishMcqQuestion, EnglishRewriteQuestion } from './questions';

export type GeneratedPracticeItem =
  | { kind: 'mcq'; data: EnglishMcqQuestion }
  | { kind: 'written'; data: EnglishRewriteQuestion };

let genSeq = 0;
function makeId(partId: string): string {
  genSeq += 1;
  return `en-gen-${partId}-${Date.now().toString(36)}-${genSeq}`;
}

function rand<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: readonly T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function packMcqOpts(correct: string, wrongs: readonly string[]): {
  opts: [string, string, string, string];
  ans: number;
} {
  const uniqueWrong = Array.from(
    new Set(wrongs.filter((w) => w.trim().toLowerCase() !== correct.trim().toLowerCase())),
  );
  const pool = shuffle([
    { text: correct, isAns: true },
    ...uniqueWrong.slice(0, 3).map((text) => ({ text, isAns: false })),
  ]);
  return {
    opts: pool.map((x) => x.text) as [string, string, string, string],
    ans: pool.findIndex((x) => x.isAns),
  };
}

// ==================== P1: NGỮ ÂM & TRỌNG ÂM (TRUE WORD COMPOSER) ====================
const ED_ID = ['want[ed]', 'need[ed]', 'decid[ed]', 'visit[ed]', 'invent[ed]', 'protect[ed]', 'pollut[ed]', 'start[ed]', 'expect[ed]', 'accept[ed]'];
const ED_T = ['watch[ed]', 'wash[ed]', 'laugh[ed]', 'stopp[ed]', 'work[ed]', 'look[ed]', 'jump[ed]', 'help[ed]', 'danc[ed]', 'finish[ed]'];
const ED_D = ['play[ed]', 'liv[ed]', 'clean[ed]', 'open[ed]', 'call[ed]', 'smil[ed]', 'stay[ed]', 'mov[ed]', 'join[ed]', 'learn[ed]'];

const S_IZ = ['watch[es]', 'wash[es]', 'chang[es]', 'finish[es]', 'class[es]', 'box[es]', 'bus[es]', 'plac[es]'];
const S_S = ['book[s]', 'stop[s]', 'map[s]', 'laugh[s]', 'cut[s]', 'help[s]', 'work[s]', 'want[s]', 'month[s]', 'plant[s]'];
const S_Z = ['play[s]', 'run[s]', 'tree[s]', 'bag[s]', 'clean[s]', 'call[s]', 'day[s]', 'song[s]', 'live[s]', 'love[s]'];

const STRESS_1 = ['climate', 'global', 'urban', 'habit', 'fossil', 'nature', 'culture', 'water', 'planet', 'plastic', 'project', 'paper', 'river', 'problem'];
const STRESS_2 = ['reduce', 'protect', 'promote', 'preserve', 'pollute', 'destroy', 'prevent', 'become', 'collect', 'absorb', 'allow', 'enjoy', 'agree', 'provide'];

function genP1(): EnglishMcqQuestion {
  const mode = rand(['ed', 's', 'stress'] as const);
  if (mode === 'ed') {
    const groups = [
      { name: '/ɪd/ (sau t, d)', words: ED_ID },
      { name: '/t/ (sau p, k, f, s, ʃ, tʃ)', words: ED_T },
      { name: '/d/ (các âm còn lại)', words: ED_D },
    ];
    const [odd, same] = shuffle(groups);
    const oddWord = rand(odd.words);
    const sameWords = shuffle(same.words).slice(0, 3);
    const { opts, ans } = packMcqOpts(oddWord, sameWords);
    return {
      id: makeId('p1'),
      partId: 'p1',
      unitId: 'u4',
      category: 'P1 · Ngữ âm (Tự sinh)',
      q: 'Chọn từ có phần gạch chân phát âm KHÁC với 3 từ còn lại:',
      opts,
      ans,
      hint: 'Áp dụng quy tắc đuôi -ed: /ɪd/ sau t, d · /t/ sau p, k, f, s, ʃ, tʃ · /d/ còn lại.',
      solution: {
        cue: 'Đuôi -ed trong ngoặc vuông [ed].',
        rule: `3 từ kia đọc ${same.name}; riêng ${oddWord.replace(/[[\]]/g, '')} đọc ${odd.name}.`,
        detail: `${sameWords.map((w) => w.replace(/[[\]]/g, '')).join(', ')} cùng âm ${same.name}.`,
        trap: 'Luôn kiểm tra âm cuối (không phải chỉ chữ cái cuối, ví dụ laugh có âm cuối /f/).',
      },
    };
  }

  if (mode === 's') {
    const groups = [
      { name: '/ɪz/ (sau s, ss, sh, ch, x, ce, ge)', words: S_IZ },
      { name: '/s/ (sau p, t, k, f, θ)', words: S_S },
      { name: '/z/ (các âm còn lại)', words: S_Z },
    ];
    const [odd, same] = shuffle(groups);
    const oddWord = rand(odd.words);
    const sameWords = shuffle(same.words).slice(0, 3);
    const { opts, ans } = packMcqOpts(oddWord, sameWords);
    return {
      id: makeId('p1'),
      partId: 'p1',
      unitId: 'u4',
      category: 'P1 · Ngữ âm (Tự sinh)',
      q: 'Chọn từ có phần gạch chân phát âm KHÁC với 3 từ còn lại:',
      opts,
      ans,
      hint: 'Đuôi -s/-es: /ɪz/ (s, sh, ch, x, ce, ge) · /s/ (Thời Phong Kiến Phương Tây) · /z/ còn lại.',
      solution: {
        cue: 'Đuôi -s/-es trong ngoặc vuông.',
        rule: `3 từ kia đọc ${same.name}; riêng ${oddWord.replace(/[[\]]/g, '')} đọc ${odd.name}.`,
        detail: `${sameWords.map((w) => w.replace(/[[\]]/g, '')).join(', ')} cùng đọc ${same.name}.`,
        trap: 'Đừng quên "ce/ge" (places, changes) luôn đọc /ɪz/.',
      },
    };
  }

  const oddIs1 = Math.random() < 0.5;
  const oddWord = rand(oddIs1 ? STRESS_1 : STRESS_2);
  const sameWords = shuffle(oddIs1 ? STRESS_2 : STRESS_1).slice(0, 3);
  const { opts, ans } = packMcqOpts(oddWord, sameWords);
  return {
    id: makeId('p1'),
    partId: 'p1',
    unitId: 'u4',
    category: 'P1 · Trọng âm (Tự sinh)',
    q: 'Chọn từ có vị trí trọng âm chính KHÁC với 3 từ còn lại:',
    opts,
    ans,
    hint: 'Từ 2 âm tiết: Danh/Tính từ đa số nhấn âm 1; Động từ đa số nhấn âm 2.',
    solution: {
      cue: 'Phân biệt từ loại 2 âm tiết.',
      rule: `"${oddWord}" nhấn âm ${oddIs1 ? 1 : 2}; 3 từ còn lại nhấn âm ${oddIs1 ? 2 : 1}.`,
      detail: `Các từ ${sameWords.join(', ')} đều nhấn âm ${oddIs1 ? 2 : 1}.`,
      trap: 'Chú ý động từ ngoại lệ nhấn âm 1: suffer, limit, damage, visit, listen.',
    },
  };
}

// ==================== P2: LINKING VERBS (TRUE SLOT COMPOSER) ====================
const LV_SCENARIOS = [
  { subj: 'The soup', verb: 'smells', adj: 'delicious', adv: 'deliciously', n: 'deliciousness', extra: 'delight', tail: 'after adding fresh herbs.' },
  { subj: 'Your idea', verb: 'sounds', adj: 'reasonable', adv: 'reasonably', n: 'reason', extra: 'reasoned', tail: 'to everyone in the group.' },
  { subj: 'The student', verb: 'looked', adj: 'confident', adv: 'confidently', n: 'confidence', extra: 'confide', tail: 'during the presentation.' },
  { subj: 'This cake', verb: 'tastes', adj: 'sweet', adv: 'sweetly', n: 'sweetness', extra: 'sweets', tail: 'because it has fresh honey.' },
  { subj: 'My mother', verb: 'feels', adj: 'proud', adv: 'proudly', n: 'pride', extra: 'proudness', tail: 'of my exam results.' },
  { subj: 'The room', verb: 'stays', adj: 'quiet', adv: 'quietly', n: 'quietness', extra: 'quieting', tail: 'during the afternoon test.' },
  { subj: 'The weather', verb: 'became', adj: 'cold', adv: 'coldly', n: 'coldness', extra: 'colderly', tail: 'after the heavy storm.' },
  { subj: 'The plan', verb: 'seems', adj: 'practical', adv: 'practically', n: 'practice', extra: 'practise', tail: 'for our local club.' },
  { subj: 'The teacher', verb: 'remained', adj: 'calm', adv: 'calmly', n: 'calmness', extra: 'calmingly', tail: 'when explaining the issue.' },
  { subj: 'The air', verb: 'feels', adj: 'fresh', adv: 'freshly', n: 'freshness', extra: 'freshen', tail: 'early in the morning.' },
  { subj: 'The children', verb: 'looked', adj: 'excited', adv: 'excitedly', n: 'excitement', extra: 'excite', tail: 'about the summer camp.' },
  { subj: 'The project', verb: 'appears', adj: 'successful', adv: 'successfully', n: 'success', extra: 'succeed', tail: 'after two months of work.' },
];

function genP2(): EnglishMcqQuestion {
  const s = rand(LV_SCENARIOS);
  const { opts, ans } = packMcqOpts(s.adj, [s.adv, s.n, s.extra]);
  return {
    id: makeId('p2'),
    partId: 'p2',
    unitId: 'u3',
    category: 'P2 · Linking Verbs (Tự sinh)',
    q: `${s.subj} ${s.verb} _______ ${s.tail}`,
    opts,
    posHints: opts.map((o) =>
      o === s.adj ? 'Adj' : o === s.adv ? 'Adv' : o === s.n ? 'N' : 'Other',
    ) as [string, string, string, string],
    ans,
    hint: `Trước ô trống là động từ nối "${s.verb}" → chọn Tính từ (Adj), gạch đuôi -ly và danh từ.`,
    solution: {
      cue: `Linking verb "${s.verb}".`,
      rule: 'S + Linking Verb (look, sound, smell, taste, feel, stay, remain, become, seem) + ADJ.',
      detail: `Chọn tính từ "${s.adj}" để mô tả tính chất của "${s.subj}".`,
      trap: `Không chọn trạng từ "${s.adv}" sau động từ nối.`,
    },
  };
}

// ==================== P3: NGỮ PHÁP & GIAO TIẾP (TRUE SLOT COMPOSER) ====================
const PREP_GERUND_VERBS = [
  { base: 'join', ing: 'joining', ed: 'joined', obj: 'the ASEAN youth club' },
  { base: 'plant', ing: 'planting', ed: 'planted', obj: 'more trees around the school' },
  { base: 'reduce', ing: 'reducing', ed: 'reduced', obj: 'single-use plastic bags' },
  { base: 'learn', ing: 'learning', ed: 'learned', obj: 'English with native speakers' },
  { base: 'save', ing: 'saving', ed: 'saved', obj: 'electricity every day' },
  { base: 'clean', ing: 'cleaning', ed: 'cleaned', obj: 'the local beach this weekend' },
  { base: 'protect', ing: 'protecting', ed: 'protected', obj: 'endangered wildlife' },
];
const NAMES = ['Lan', 'Minh', 'Nam', 'Hoa', 'An', 'Huy', 'Mai'];
const PREP_PHRASES = ['is keen on', 'is interested in', 'looks forward to', 'is proud of', 'is excited about'];

function genP3(): EnglishMcqQuestion {
  const mode = rand(['prep', 'comm-comp', 'comm-warn'] as const);
  if (mode === 'prep') {
    const name = rand(NAMES);
    const pp = rand(PREP_PHRASES);
    const v = rand(PREP_GERUND_VERBS);
    const { opts, ans } = packMcqOpts(v.ing, [v.base, `to ${v.base}`, v.ed]);
    return {
      id: makeId('p3'),
      partId: 'p3',
      unitId: 'u4',
      category: 'P3 · Gerunds & Giới từ (Tự sinh)',
      q: `${name} ${pp} _______ ${v.obj}.`,
      opts,
      ans,
      hint: `Sau cụm giới từ "${pp}" luôn phải dùng V-ing.`,
      solution: {
        cue: `Giới từ cuối cụm "${pp}".`,
        rule: 'Giới từ (in, on, of, about, look forward to) + V-ing.',
        detail: `Chọn danh động từ "${v.ing}".`,
        trap: 'Bẫy hay gặp: sau "look forward to" vẫn phải + V-ing, không dùng to V.',
      },
    };
  }
  if (mode === 'comm-comp') {
    const a = rand(NAMES);
    const b = rand(NAMES.filter((n) => n !== a));
    const item = rand(['presentation', 'essay', 'poster', 'project', 'speech']);
    const { opts, ans } = packMcqOpts("Thanks! It's very kind of you to say so.", [
      "I'm sorry, I don't know.",
      'Yes, you must do it.',
      'No problem, watch out!',
    ]);
    return {
      id: makeId('p3'),
      partId: 'p3',
      unitId: 'u4',
      category: 'P3 · Giao tiếp (Tự sinh)',
      q: `${a}: "What a great ${item} you gave today!" — ${b}: "_______"`,
      vi: `${a}: "Bài ${item} hôm nay hay quá!"`,
      opts,
      ans,
      hint: 'Đáp lại lời khen ngợi một cách lịch sự và tự nhiên.',
      solution: {
        cue: 'Lời khen "What a great...!"',
        rule: 'Đáp lời khen: "Thanks!" / "It\'s kind of you to say so."',
        detail: 'Chọn câu cảm ơn lịch sự phù hợp ngữ cảnh.',
        trap: 'Không dùng câu xin lỗi hay cảnh báo để đáp lại lời khen.',
      },
    };
  }
  const a = rand(NAMES);
  const b = rand(NAMES.filter((n) => n !== a));
  const hazard = rand([
    { en: 'The floor is very wet.', vi: 'Sàn nhà ướt lắm đấy.' },
    { en: 'The pan is extremely hot.', vi: 'Cái chảo nóng lắm đấy.' },
    { en: 'A car is coming fast.', vi: 'Có xe đang lao tới nhanh đấy.' },
    { en: 'There is broken glass there.', vi: 'Ở đó có mảnh kính vỡ đấy.' },
  ]);
  const { opts, ans } = packMcqOpts("Thanks for warning me. I'll be careful.", [
    'Congratulations! Well done.',
    "It's nice to meet you.",
    'Yes, I agree with the policy.',
  ]);
  return {
    id: makeId('p3'),
    partId: 'p3',
    unitId: 'u4',
    category: 'P3 · Giao tiếp (Tự sinh)',
    q: `${a}: "Watch out! ${hazard.en}" — ${b}: "_______"`,
    vi: `${a}: "Cẩn thận nhé! ${hazard.vi}"`,
    opts,
    ans,
    hint: 'Đáp lại lời cảnh báo nguy hiểm.',
    solution: {
      cue: 'Lời cảnh báo "Watch out!"',
      rule: 'Đáp cảnh báo: "Thanks for warning me." / "I\'ll be careful."',
      detail: 'Cảm ơn vì đã nhắc nhở và nói sẽ cẩn thận.',
      trap: 'Loại các câu chúc mừng / làm quen.',
    },
  };
}

// ==================== P4: VIẾT LẠI CÂU TRẮC NGHIỆM (TRUE COMPOSER) ====================
const P4_IT_IS = [
  { adj: 'useful', v: 'learn English', ing: 'Learning English' },
  { adj: 'important', v: 'save electricity', ing: 'Saving electricity' },
  { adj: 'necessary', v: 'protect the forests', ing: 'Protecting the forests' },
  { adj: 'easy', v: 'cycle to school', ing: 'Cycling to school' },
  { adj: 'beneficial', v: 'join volunteer clubs', ing: 'Joining volunteer clubs' },
];
const P4_UNLESS = [
  { cond: 'save water', res: 'we will face shortages' },
  { cond: 'reduce emissions', res: 'the Earth will get hotter' },
  { cond: 'study hard', res: 'you will fail the test' },
  { cond: 'plant trees', res: 'the air will be polluted' },
];

function genP4(): EnglishMcqQuestion {
  const mode = rand(['itis', 'unless', 'manage'] as const);
  if (mode === 'itis') {
    const it = rand(P4_IT_IS);
    const correct = `${it.ing} is ${it.adj}.`;
    const { opts, ans } = packMcqOpts(correct, [
      `To ${it.v} are ${it.adj}.`,
      `${it.ing} are ${it.adj}.`,
      `It is ${it.adj} ${it.ing.toLowerCase()}.`,
    ]);
    return {
      id: makeId('p4'),
      partId: 'p4',
      unitId: 'u4',
      category: 'P4 · Viết lại câu TN (Tự sinh)',
      q: `Chọn câu đồng nghĩa: "It is ${it.adj} to ${it.v}."`,
      opts,
      ans,
      hint: 'Đưa V-ing lên đầu làm chủ ngữ + chia động từ số ít "is".',
      solution: {
        cue: 'It is + adj + to V.',
        rule: 'V-ing + is + adj (danh động từ làm chủ ngữ luôn chia số ít).',
        detail: `Đáp án chuẩn: "${correct}"`,
        trap: 'Không chia động từ số nhiều "are" sau V-ing làm chủ ngữ.',
      },
    };
  }
  if (mode === 'unless') {
    const u = rand(P4_UNLESS);
    const correct = `Unless you ${u.cond}, ${u.res}.`;
    const { opts, ans } = packMcqOpts(correct, [
      `Unless you don't ${u.cond}, ${u.res}.`,
      `If you ${u.cond}, ${u.res}.`,
      `Unless you will ${u.cond}, ${u.res}.`,
    ]);
    return {
      id: makeId('p4'),
      partId: 'p4',
      unitId: 'u5',
      category: 'P4 · Viết lại câu TN (Tự sinh)',
      q: `Chọn câu đồng nghĩa: "If you don't ${u.cond}, ${u.res}."`,
      opts,
      ans,
      hint: 'Thay "If ... don\'t" bằng "Unless" + mệnh đề khẳng định.',
      solution: {
        cue: "If + S + don't + V.",
        rule: 'Unless = If ... not (sau Unless không dùng phủ định "don\'t").',
        detail: `Bỏ "don't" khi chuyển sang Unless → "${correct}"`,
        trap: 'Cấm viết "Unless you don\'t..." (bị phủ định kép).',
      },
    };
  }
  const name = rand(NAMES);
  const task = rand([
    { v: 'raise enough money', ing: 'raising enough money' },
    { v: 'finish the report on time', ing: 'finishing the report on time' },
    { v: 'win the scholarship', ing: 'winning the scholarship' },
    { v: 'solve the problem', ing: 'solving the problem' },
  ]);
  const correct = `${name} succeeded in ${task.ing}.`;
  const { opts, ans } = packMcqOpts(correct, [
    `${name} succeeded to ${task.v}.`,
    `${name} succeeded in to ${task.v}.`,
    `${name} succeed in ${task.ing}.`,
  ]);
  return {
    id: makeId('p4'),
    partId: 'p4',
    unitId: 'u4',
    category: 'P4 · Viết lại câu TN (Tự sinh)',
    q: `Chọn câu đồng nghĩa: "${name} managed to ${task.v}."`,
    opts,
    ans,
    hint: 'Đổi "manage to V" sang "succeed in + V-ing" (giữ nguyên thì quá khứ).',
    solution: {
      cue: 'managed to V.',
      rule: 'manage to V = succeed in + V-ing.',
      detail: `Chia quá khứ "succeeded in ${task.ing}".`,
      trap: 'Không quên giới từ "in" và đổi động từ sang V-ing.',
    },
  };
}

// ==================== P5: MỆNH ĐỀ QUAN HỆ, DANH TỪ & SO/SUCH (TRUE COMPOSER) ====================
const SO_SUCH_SETS = [
  { adj: 'hot', noun: 'day', art: 'a', pl: 'days', res: 'we stayed indoors all afternoon', plRes: 'we stayed indoors all week' },
  { adj: 'difficult', noun: 'test', art: 'a', pl: 'tests', res: 'nobody finished it early', plRes: 'nobody finished them early' },
  { adj: 'interesting', noun: 'programme', art: 'an', pl: 'programmes', res: 'all students wanted to join', plRes: 'all students wanted to join them' },
  { adj: 'strong', noun: 'storm', art: 'a', pl: 'storms', res: 'many trees fell down', plRes: 'many trees fell down' },
  { adj: 'crowded', noun: 'city', art: 'a', pl: 'cities', res: 'traffic jams happen every day', plRes: 'traffic jams happen every day' },
  { adj: 'important', noun: 'event', art: 'an', pl: 'events', res: 'ten leaders attended it', plRes: 'ten leaders attended them' },
];

function genP5(): EnglishMcqQuestion {
  const mode = rand(['so', 'such', 'such-pl', 'rel-who', 'rel-which', 'rel-whose', 'noun-that'] as const);
  if (mode === 'so') {
    const s = rand(SO_SUCH_SETS);
    const { opts, ans } = packMcqOpts('so', ['such', 'such a', 'too']);
    return {
      id: makeId('p5'),
      partId: 'p5',
      unitId: 'u4',
      category: 'P5 · So / Such...that (Tự sinh)',
      q: `The ${s.noun} was _______ ${s.adj} that ${s.res}.`,
      opts,
      ans,
      hint: `Phía sau có "that" và chỉ có 1 tính từ "${s.adj}".`,
      solution: {
        cue: `Có "that" + tính từ đơn "${s.adj}".`,
        rule: 'SO + adj/adv + THAT.',
        detail: 'Không có danh từ theo sau → chọn so.',
        trap: 'Thấy "that" loại ngay "too / very".',
      },
    };
  }
  if (mode === 'such') {
    const s = rand(SO_SUCH_SETS);
    const { opts, ans } = packMcqOpts('such', ['so', `such ${s.art}`, 'very']);
    return {
      id: makeId('p5'),
      partId: 'p5',
      unitId: 'u4',
      category: 'P5 · So / Such...that (Tự sinh)',
      q: `It was _______ ${s.art} ${s.adj} ${s.noun} that ${s.res}.`,
      opts,
      ans,
      hint: `Sau ô trống đã có sẵn mạo từ "${s.art}" + cụm danh từ.`,
      solution: {
        cue: `Cụm "${s.art} ${s.adj} ${s.noun}" + that.`,
        rule: 'SUCH + (a/an) + adj + N + THAT.',
        detail: `Đã có sẵn "${s.art}" nên chỉ điền "such".`,
        trap: `Tránh lặp mạo từ "such ${s.art} ${s.art}".`,
      },
    };
  }
  if (mode === 'such-pl') {
    const s = rand(SO_SUCH_SETS);
    const { opts, ans } = packMcqOpts('such', ['so', 'such a', 'too']);
    return {
      id: makeId('p5'),
      partId: 'p5',
      unitId: 'u4',
      category: 'P5 · So / Such...that (Tự sinh)',
      q: `There were _______ ${s.adj} ${s.pl} that ${s.plRes}.`,
      opts,
      ans,
      hint: `Danh từ "${s.pl}" là SỐ NHIỀU + có "that".`,
      solution: {
        cue: `Danh từ số nhiều "${s.pl}" + that.`,
        rule: 'SUCH + adj + N(số nhiều) + THAT.',
        detail: 'Không dùng "a/an" trước danh từ số nhiều → chọn such.',
        trap: 'Gạch ngay "such a" khi thấy đuôi -s.',
      },
    };
  }
  if (mode === 'rel-who') {
    const role = rand(['student', 'teacher', 'volunteer', 'doctor', 'engineer']);
    const act = rand(['won the scholarship', 'organized the event', 'helped the community', 'spoke at the forum']);
    const { opts, ans } = packMcqOpts('who', ['which', 'whom', 'whose']);
    return {
      id: makeId('p5'),
      partId: 'p5',
      unitId: 'u4',
      category: 'P5 · Mệnh đề Quan hệ (Tự sinh)',
      q: `The ${role} _______ ${act} is my neighbour.`,
      opts,
      ans,
      hint: `Trước là người ("${role}"), sau là động từ.`,
      solution: {
        cue: 'Người + ô trống + động từ.',
        rule: 'NGƯỜI + WHO + V.',
        detail: 'Làm chủ ngữ cho động từ phía sau → chọn who.',
        trap: 'Không chọn "whom" vì thiếu chủ ngữ sau ô trống.',
      },
    };
  }
  if (mode === 'rel-which') {
    const place = rand(['Da Nang', 'Ha Long Bay', 'Hoi An', 'Singapore', 'Bangkok']);
    const { opts, ans } = packMcqOpts('which', ['that', 'who', 'where']);
    return {
      id: makeId('p5'),
      partId: 'p5',
      unitId: 'u4',
      category: 'P5 · Mệnh đề Quan hệ (Tự sinh)',
      q: `${place}, _______ is famous for tourism, attracts millions of visitors.`,
      opts,
      ans,
      hint: 'Có dấu phẩy (,) → cấm dùng "that". Sau ô trống là động từ "is".',
      solution: {
        cue: 'Địa danh + dấu phẩy (,) + động từ "is".',
        rule: 'Dùng WHICH sau dấu phẩy thay cho vật/địa danh làm chủ ngữ.',
        detail: 'Không có chủ ngữ sau ô trống nên không dùng "where".',
        trap: 'Cấm dùng "that" sau dấu phẩy.',
      },
    };
  }
  if (mode === 'rel-whose') {
    const person = rand(['girl', 'tourist', 'student', 'worker']);
    const noun = rand(['camera', 'project', 'essay', 'passport']);
    const { opts, ans } = packMcqOpts('whose', ['who', 'whom', 'which']);
    return {
      id: makeId('p5'),
      partId: 'p5',
      unitId: 'u4',
      category: 'P5 · Mệnh đề Quan hệ (Tự sinh)',
      q: `I met a ${person} _______ ${noun} was lost during the trip.`,
      opts,
      ans,
      hint: `Ngay sau ô trống là danh từ trần "${noun}" (sở hữu).`,
      solution: {
        cue: `Danh từ + ô trống + "${noun}".`,
        rule: 'N + WHOSE + N + V (biểu thị sở hữu).',
        detail: `"${noun}" thuộc về "${person}" → chọn whose.`,
        trap: 'Đừng chọn "who" chỉ vì phía trước là người.',
      },
    };
  }
  const verb = rand(['believe', 'think', 'know', 'hope']);
  const subj = rand(NAMES);
  const { opts, ans } = packMcqOpts('that', ['what', 'which', 'who']);
  return {
    id: makeId('p5'),
    partId: 'p5',
    unitId: 'u4',
    category: 'P5 · Mệnh đề Danh từ (Tự sinh)',
    q: `${subj} ${verb}s _______ learning English opens many doors in ASEAN.`,
    opts,
    ans,
    hint: `Trước ô trống là động từ "${verb}" + sau đủ S + V.`,
    solution: {
      cue: `Động từ "${verb}" + mệnh đề đủ nghĩa.`,
      rule: 'S + believe / think / know / hope + THAT + S + V.',
      detail: 'Dùng "that" để nối mệnh đề danh từ khẳng định.',
      trap: 'Không dùng which/who sau động từ.',
    },
  };
}

// ==================== P_HK1: UNITS 1–2 (TENSES & MODALS) ====================
const TENSE_VERBS = [
  { v1: 'visit', v2: 'visited', pp: 'has visited', ing: 'visiting', obj: 'the museum' },
  { v1: 'finish', v2: 'finished', pp: 'has finished', ing: 'finishing', obj: 'the health report' },
  { v1: 'run', v2: 'ran', pp: 'has run', ing: 'running', obj: 'five kilometres' },
  { v1: 'join', v2: 'joined', pp: 'has joined', ing: 'joining', obj: 'the fitness club' },
  { v1: 'improve', v2: 'improved', pp: 'has improved', ing: 'improving', obj: 'daily exercise habits' },
];

function genPHk1(): EnglishMcqQuestion {
  const mode = rand(['past', 'pp', 'modal-dont'] as const);
  const subj = rand(NAMES);
  const v = rand(TENSE_VERBS);
  if (mode === 'past') {
    const time = rand(['yesterday', 'last week', 'two days ago', 'in 2022']);
    const { opts, ans } = packMcqOpts(v.v2, [v.pp, v.v1, `is ${v.ing}`]);
    return {
      id: makeId('p_hk1'),
      partId: 'p_hk1',
      unitId: 'u1',
      category: 'HK I · Thì (Tự sinh)',
      q: `${subj} _______ ${v.obj} ${time}.`,
      opts,
      ans,
      hint: `Có mốc quá khứ cụ thể "${time}" → dùng Quá khứ đơn (V2/ed).`,
      solution: {
        cue: `Mốc thời gian "${time}".`,
        rule: 'Past Simple: S + V2/ed (yesterday, last, ago, in + năm cũ).',
        detail: `Chọn "${v.v2}".`,
        trap: 'Không dùng Present Perfect với mốc quá khứ đã kết thúc.',
      },
    };
  }
  if (mode === 'pp') {
    const time = rand(['since Monday', 'for three months', 'already', 'three times so far']);
    const { opts, ans } = packMcqOpts(v.pp, [v.v2, v.v1, `will ${v.v1}`]);
    return {
      id: makeId('p_hk1'),
      partId: 'p_hk1',
      unitId: 'u1',
      category: 'HK I · Thì (Tự sinh)',
      q: `${subj} _______ ${v.obj} ${time}.`,
      opts,
      ans,
      hint: `Có dấu hiệu "${time}" → dùng Hiện tại hoàn thành (have/has + V3).`,
      solution: {
        cue: `Dấu hiệu "${time}".`,
        rule: 'Present Perfect: S + have/has + V3/ed (since, for, already, so far).',
        detail: `Chủ ngữ số ít "${subj}" → chọn "${v.pp}".`,
        trap: 'Đừng nhầm với Quá khứ đơn khi hành động còn liên hệ tới hiện tại.',
      },
    };
  }
  const day = rand(['Sunday', 'a national holiday', 'the school break']);
  const { opts, ans } = packMcqOpts("don't have to", ["mustn't", 'must', 'had better not']);
  return {
    id: makeId('p_hk1'),
    partId: 'p_hk1',
    unitId: 'u2',
    category: 'HK I · Modals (Tự sinh)',
    q: `It is ${day} tomorrow, so students _______ wake up early for school.`,
    opts,
    ans,
    hint: 'Ngày nghỉ → KHÔNG CẦN thiết phải dậy sớm (khác với CẤM).',
    solution: {
      cue: `Ngữ cảnh ngày nghỉ (${day}).`,
      rule: "don't have to = không cần thiết | mustn't = cấm.",
      detail: 'Chọn "don\'t have to" vì được nghỉ học.',
      trap: 'Rất hay nhầm mustn\'t (cấm) với don\'t have to (không cần).',
    },
  };
}

// ==================== P_HK2A: UNITS 6–8 (TO-INFINITIVE & CLEFT) ====================
function genPHk2a(): EnglishMcqQuestion {
  const mode = rand(['to-v', 'cleft'] as const);
  const name = rand(NAMES);
  if (mode === 'to-v') {
    const ord = rand(['the first', 'the only', 'the last', 'the best']);
    const task = rand([
      { v: 'to finish', base: 'finish', ing: 'finishing', ed: 'finished', obj: 'the heritage project' },
      { v: 'to enter', base: 'enter', ing: 'entering', ed: 'entered', obj: 'the historic site' },
      { v: 'to win', base: 'win', ing: 'winning', ed: 'won', obj: 'the vocational award' },
    ]);
    const { opts, ans } = packMcqOpts(task.v, [task.base, task.ing, task.ed]);
    return {
      id: makeId('p_hk2a'),
      partId: 'p_hk2a',
      unitId: 'u6',
      category: 'HK II · To-Infinitive (Tự sinh)',
      q: `${name} was ${ord} student _______ ${task.obj}.`,
      opts,
      ans,
      hint: `Sau "${ord} + danh từ" luôn dùng to + V.`,
      solution: {
        cue: `Cụm "${ord} student".`,
        rule: 'the first / last / only / best + N + to V.',
        detail: `Chọn "${task.v}".`,
        trap: 'Không dùng V-ing hay V nguyên mẫu sau số thứ tự.',
      },
    };
  }
  const focus = rand([name, 'my father', 'our teacher', 'the class monitor']);
  const { opts, ans } = packMcqOpts('that', ['which', 'where', 'whose']);
  return {
    id: makeId('p_hk2a'),
    partId: 'p_hk2a',
    unitId: 'u8',
    category: 'HK II · Câu chẻ (Tự sinh)',
    q: `It was ${focus} _______ taught me how to cook independently.`,
    opts,
    ans,
    hint: 'Cấu trúc câu chẻ (Cleft sentence): It is/was + [trọng tâm] + THAT + ...',
    solution: {
      cue: `Cấu trúc "It was ${focus} _______ ..."`,
      rule: 'It + is/was + thành phần nhấn mạnh + THAT (hoặc who) + mệnh đề.',
      detail: 'Dùng "that" để hoàn chỉnh câu chẻ nhấn mạnh chủ ngữ.',
      trap: 'Câu chẻ luôn mở đầu bằng "It is / It was".',
    },
  };
}

// ==================== P_HK2B: UNITS 9–10 (LINKING WORDS & TAG QUESTIONS) ====================
function genPHk2b(): EnglishMcqQuestion {
  const mode = rand(['link', 'tag'] as const);
  if (mode === 'link') {
    const pair = rand([
      { a: 'the heavy rain', b: 'we continued planting trees', ans: 'Despite', wrongs: ['Although', 'Because', 'Therefore'] },
      { a: 'she studied very hard', b: 'she passed the exam easily', ans: 'Because', wrongs: ['Because of', 'Despite', 'However'] },
      { a: 'it was very cold', b: 'the volunteers cleaned the beach', ans: 'Although', wrongs: ['Despite', 'In spite of', 'Because of'] },
      { a: 'the severe pollution', b: 'many species are in danger', ans: 'Because of', wrongs: ['Because', 'Although', 'However'] },
    ]);
    const { opts, ans } = packMcqOpts(pair.ans, pair.wrongs);
    return {
      id: makeId('p_hk2b'),
      partId: 'p_hk2b',
      unitId: 'u9',
      category: 'HK II · Từ nối (Tự sinh)',
      q: `_______ ${pair.a}, ${pair.b}.`,
      opts,
      ans,
      hint: 'Kiểm tra phía sau là CỤM DANH TỪ hay MỆNH ĐỀ (S + V) và nghĩa nguyên nhân hay tương phản.',
      solution: {
        cue: `Cấu trúc "${pair.a}".`,
        rule: 'Despite / Because of + N/V-ing | Although / Because + S + V.',
        detail: `Chọn "${pair.ans}" cho phù hợp cả ngữ pháp và nghĩa.`,
        trap: 'Đừng nhầm Although (+ mệnh đề) với Despite (+ danh từ).',
      },
    };
  }
  const t = rand([
    { s: 'Nam is planting a tree', tag: "isn't he", wrongs: ['is he', "doesn't he", "wasn't he"] },
    { s: 'The students can protect nature', tag: "can't they", wrongs: ['can they', "don't they", "won't they"] },
    { s: "Lan doesn't like plastic bags", tag: 'does she', wrongs: ["doesn't she", 'is she', 'did she'] },
    { s: 'They visited the ecosystem yesterday', tag: "didn't they", wrongs: ['did they', "don't they", "weren't they"] },
  ]);
  const { opts, ans } = packMcqOpts(t.tag, t.wrongs);
  return {
    id: makeId('p_hk2b'),
    partId: 'p_hk2b',
    unitId: 'u10',
    category: 'HK II · Câu hỏi đuôi (Tự sinh)',
    q: `${t.s}, _______?`,
    opts,
    ans,
    hint: 'Vế trước khẳng định → đuôi phủ định (và ngược lại), giữ đúng trợ động từ.',
    solution: {
      cue: `Mệnh đề chính: "${t.s}".`,
      rule: 'Tag Question: đảo ngược khẳng định/phủ định + đúng trợ động từ + đại từ.',
      detail: `Đuôi đúng là "${t.tag}".`,
      trap: 'Chú ý đổi tên riêng (Nam/Lan) sang đại từ (he/she).',
    },
  };
}

// ==================== P6, P7, P8: TRUE WRITTEN REWRITE COMPOSERS ====================
function genP6(): EnglishRewriteQuestion {
  const it = rand(P4_IT_IS);
  const mode = rand(['itis', 'mind', 'avoid'] as const);
  if (mode === 'itis') {
    const ans = `${it.ing} is ${it.adj}.`;
    return {
      id: makeId('p6'),
      partId: 'p6',
      unitId: 'u4',
      category: 'P6 · Tự luận Gerunds (Tự sinh)',
      q: `It is ${it.adj} to ${it.v}.`,
      promptHint: `${it.ing} ...`,
      acceptedAnswers: [ans, ans.slice(0, -1)],
      hint: `Đưa danh động từ "${it.ing}" lên đầu câu rồi dùng "is ${it.adj}".`,
      solution: {
        cue: 'It is + adj + to V.',
        rule: 'V-ing + is + adj.',
        detail: `Đáp án chuẩn: ${ans}`,
        trap: 'Luôn chia "is" (số ít) sau V-ing làm chủ ngữ.',
      },
    };
  }
  if (mode === 'mind') {
    const act = rand([
      { v: 'prepare the slides', ing: 'preparing the slides' },
      { v: 'clean the classroom', ing: 'cleaning the classroom' },
      { v: 'open the window', ing: 'opening the window' },
      { v: 'check my essay', ing: 'checking my essay' },
    ]);
    const ans = `Do you mind ${act.ing}?`;
    return {
      id: makeId('p6'),
      partId: 'p6',
      unitId: 'u4',
      category: 'P6 · Tự luận Gerunds (Tự sinh)',
      q: `Could you please ${act.v}?`,
      promptHint: 'Do you mind ...?',
      acceptedAnswers: [ans, ans.slice(0, -1)],
      hint: 'Cấu trúc: Do you mind + V-ing...?',
      solution: {
        cue: 'Could you please + V...?',
        rule: 'Do you mind + V-ing...?',
        detail: `Đáp án: ${ans}`,
        trap: 'Không dùng "to V" sau "Do you mind".',
      },
    };
  }
  const bad = rand([
    { v: 'waste electricity', ing: 'wasting electricity' },
    { v: 'use plastic bags', ing: 'using plastic bags' },
    { v: 'burn rubbish', ing: 'burning rubbish' },
  ]);
  const ans = `We should avoid ${bad.ing}.`;
  return {
    id: makeId('p6'),
    partId: 'p6',
    unitId: 'u4',
    category: 'P6 · Tự luận Gerunds (Tự sinh)',
    q: `We shouldn't ${bad.v}.`,
    promptHint: 'We should avoid ...',
    acceptedAnswers: [ans, ans.slice(0, -1)],
    hint: 'Sau "avoid" luôn dùng V-ing.',
    solution: {
      cue: "shouldn't + V.",
      rule: 'should avoid + V-ing.',
      detail: `Đáp án: ${ans}`,
      trap: 'Bỏ "not" khi đã dùng "avoid".',
    },
  };
}

function genP7(): EnglishRewriteQuestion {
  const mode = rand(['unless', 'part-act'] as const);
  if (mode === 'unless') {
    const u = rand(P4_UNLESS);
    const ans = `Unless you ${u.cond}, ${u.res}.`;
    return {
      id: makeId('p7'),
      partId: 'p7',
      unitId: 'u5',
      category: 'P7 · Tự luận Phân từ / ĐK (Tự sinh)',
      q: `If you don't ${u.cond}, ${u.res}.`,
      promptHint: 'Unless ...',
      acceptedAnswers: [ans, ans.slice(0, -1)],
      hint: 'Thay "If you don\'t" bằng "Unless you" (bỏ phủ định).',
      solution: {
        cue: "If + S + don't + V.",
        rule: 'Unless = If ... not.',
        detail: `Đáp án: ${ans}`,
        trap: 'Không giữ lại "don\'t" sau Unless.',
      },
    };
  }
  const s = rand(NAMES);
  const p = rand([
    { reason: 'wanted to save energy', verb: 'Wanting to save energy', act: 'turned off all lights' },
    { reason: 'wanted to help nature', verb: 'Wanting to help nature', act: 'cycled to school' },
    { reason: 'wanted to learn English', verb: 'Wanting to learn English', act: 'joined the ASEAN club' },
  ]);
  const ans = `${p.verb}, ${s} ${p.act}.`;
  return {
    id: makeId('p7'),
    partId: 'p7',
    unitId: 'u5',
    category: 'P7 · Tự luận Phân từ (Tự sinh)',
    q: `Because ${s} ${p.reason}, ${s} ${p.act}.`,
    promptHint: 'Wanting ...',
    acceptedAnswers: [ans, ans.slice(0, -1)],
    hint: 'Bỏ "Because + S" rồi đổi động từ chủ động sang V-ing.',
    solution: {
      cue: 'Hai vế cùng chủ ngữ, vế đầu chủ động.',
      rule: 'Because S + V → V-ing..., S + V.',
      detail: `Đáp án: ${ans}`,
      trap: 'Nhớ giữ dấu phẩy giữa 2 mệnh đề.',
    },
  };
}

function genP8(): EnglishRewriteQuestion {
  const name = rand(NAMES);
  const act = rand([
    { base: 'the poster', who: `${name} designed the poster`, ans: `It was ${name} that designed the poster.` },
    { base: 'the report', who: `${name} wrote the report`, ans: `It was ${name} that wrote the report.` },
    { base: 'the tree', who: `${name} planted the tree`, ans: `It was ${name} that planted the tree.` },
  ]);
  const alt = act.ans.replace(' that ', ' who ');
  return {
    id: makeId('p8'),
    partId: 'p8',
    unitId: 'u8',
    category: 'P8 · Tự luận Câu chẻ (Tự sinh)',
    q: `Write a cleft sentence emphasizing "${name}": ${act.who}.`,
    promptHint: `It was ${name} ...`,
    acceptedAnswers: [act.ans, act.ans.slice(0, -1), alt, alt.slice(0, -1)],
    hint: `Áp dụng công thức câu chẻ quá khứ: It was + ${name} + that/who + ...`,
    solution: {
      cue: `Nhấn mạnh chủ ngữ "${name}" (thì quá khứ).`,
      rule: 'It was + [người] + that / who + V...',
      detail: `Đáp án: ${act.ans}`,
      trap: 'Chú ý dùng "It was" (quá khứ), không dùng "It is".',
    },
  };
}

export function canGenerateForPart(partId: string): boolean {
  return ['p1', 'p2', 'p3', 'p4', 'p5', 'p_hk1', 'p_hk2a', 'p_hk2b', 'p6', 'p7', 'p8'].includes(partId);
}

/**
 * Generates genuinely NEW composed questions (NOT shuffled old bank items)
 * strictly for the selected practice part tab.
 */
export function generateNewItemsForPart(partId: string, count = 5): GeneratedPracticeItem[] {
  const items: GeneratedPracticeItem[] = [];
  const seen = new Set<string>();
  let guard = 0;

  while (items.length < count && guard < count * 8) {
    guard += 1;
    let item: GeneratedPracticeItem;
    switch (partId) {
      case 'p1':
        item = { kind: 'mcq', data: genP1() };
        break;
      case 'p2':
        item = { kind: 'mcq', data: genP2() };
        break;
      case 'p3':
        item = { kind: 'mcq', data: genP3() };
        break;
      case 'p4':
        item = { kind: 'mcq', data: genP4() };
        break;
      case 'p5':
        item = { kind: 'mcq', data: genP5() };
        break;
      case 'p_hk1':
        item = { kind: 'mcq', data: genPHk1() };
        break;
      case 'p_hk2a':
        item = { kind: 'mcq', data: genPHk2a() };
        break;
      case 'p_hk2b':
        item = { kind: 'mcq', data: genPHk2b() };
        break;
      case 'p6':
        item = { kind: 'written', data: genP6() };
        break;
      case 'p7':
        item = { kind: 'written', data: genP7() };
        break;
      case 'p8':
        item = { kind: 'written', data: genP8() };
        break;
      default: {
        const mcqs = [genP1, genP2, genP3, genP4, genP5, genPHk1, genPHk2a, genPHk2b];
        item = { kind: 'mcq', data: mcqs[guard % mcqs.length]() };
      }
    }
    const key = `${item.data.q}|${item.kind === 'mcq' ? item.data.opts.join('|') : item.data.promptHint}`;
    if (seen.has(key)) continue;
    seen.add(key);
    items.push(item);
  }
  return items;
}
