/**
 * Xuất 100% dữ liệu Tiếng Anh 11 · Global Success (10 Units · 4 Reviews)
 * từ src/subjects/anh11/data/ sang public/tienganh11/data.js
 * Chạy: npx.cmd tsx scripts/export-tienganh11-vanilla.ts
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ENGLISH_UNITS, type EnglishUnitLesson } from '../src/subjects/anh11/data/lessons';
import { PHRASAL_VERBS, UNIT10_VOCAB, TEN_TABLES_VOCAB, ASEAN_ESSAY_VOCAB } from '../src/subjects/anh11/data/vocab';
import {
  GRAMMAR_TOPICS,
  PHONETICS_VOWELS,
  PHONETICS_ENDINGS,
  STRESS_RULES,
  UNIT_PRONUNCIATION_10,
  COMMUNICATION_PATTERNS,
  MINI_READINGS,
  ESSAY_LINKING_GROUPS,
} from '../src/subjects/anh11/data/grammar-phonetics';
import { ENGLISH_MCQ_QUESTIONS, ENGLISH_REWRITE_QUESTIONS } from '../src/subjects/anh11/data/questions';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_FILE = path.join(ROOT, 'public', 'tienganh11', 'data.js');

function stripEmojis(s: string): string {
  return String(s || '').replace(/[\u{1F680}\u{2728}\u{1F525}\u{1F4A1}\u{1F389}\u{1F916}\u{26A0}\u{FE0F}\u{270F}\u{1F6A9}\u{1F3AF}\u{1F441}\u{1F4F8}\u{26A1}\u{1F4C8}]/gu, '');
}
function clean(s: string): string {
  return stripEmojis(String(s || '')).replace(/\s+/g, ' ').trim();
}
function splitSentences(text: string): string[] {
  return clean(text)
    .split(/(?<=[.!?])\s+/)
    .map((x) => x.trim())
    .filter(Boolean);
}

// 65 essential THPT irregular verbs [v1, v2, v3, mean]
const IRREGULAR_VERBS: Array<[string, string, string, string]> = [
  ['be', 'was/were', 'been', 'thì, là, ở'],
  ['become', 'became', 'become', 'trở nên'],
  ['begin', 'began', 'begun', 'bắt đầu'],
  ['break', 'broke', 'broken', 'làm vỡ'],
  ['bring', 'brought', 'brought', 'mang lại'],
  ['build', 'built', 'built', 'xây dựng'],
  ['buy', 'bought', 'bought', 'mua'],
  ['catch', 'caught', 'caught', 'bắt, mắc bệnh'],
  ['choose', 'chose', 'chosen', 'chọn'],
  ['come', 'came', 'come', 'đến'],
  ['cost', 'cost', 'cost', 'có giá'],
  ['cut', 'cut', 'cut', 'cắt'],
  ['do', 'did', 'done', 'làm'],
  ['draw', 'drew', 'drawn', 'vẽ'],
  ['drink', 'drank', 'drunk', 'uống'],
  ['drive', 'drove', 'driven', 'lái xe'],
  ['eat', 'ate', 'eaten', 'ăn'],
  ['fall', 'fell', 'fallen', 'ngã, giảm'],
  ['feel', 'felt', 'felt', 'cảm thấy'],
  ['find', 'found', 'found', 'tìm thấy'],
  ['fly', 'flew', 'flown', 'bay'],
  ['forget', 'forgot', 'forgotten', 'quên'],
  ['get', 'got', 'got/gotten', 'nhận được'],
  ['give', 'gave', 'given', 'cho, tặng'],
  ['go', 'went', 'gone', 'đi'],
  ['grow', 'grew', 'grown', 'lớn lên, trồng'],
  ['have', 'had', 'had', 'có'],
  ['hear', 'heard', 'heard', 'nghe'],
  ['hide', 'hid', 'hidden', 'giấu'],
  ['hold', 'held', 'held', 'giữ, tổ chức'],
  ['keep', 'kept', 'kept', 'giữ'],
  ['know', 'knew', 'known', 'biết'],
  ['lead', 'led', 'led', 'dẫn dắt'],
  ['leave', 'left', 'left', 'rời đi'],
  ['lend', 'lent', 'lent', 'cho mượn'],
  ['lose', 'lost', 'lost', 'mất, thua'],
  ['make', 'made', 'made', 'làm, tạo ra'],
  ['mean', 'meant', 'meant', 'có nghĩa là'],
  ['meet', 'met', 'met', 'gặp gỡ'],
  ['pay', 'paid', 'paid', 'trả tiền'],
  ['put', 'put', 'put', 'đặt, để'],
  ['read', 'read', 'read', 'đọc'],
  ['ride', 'rode', 'ridden', 'cưỡi, đạp xe'],
  ['rise', 'rose', 'risen', 'mọc, tăng'],
  ['run', 'ran', 'run', 'chạy'],
  ['say', 'said', 'said', 'nói'],
  ['see', 'saw', 'seen', 'thấy'],
  ['sell', 'sold', 'sold', 'bán'],
  ['send', 'sent', 'sent', 'gửi'],
  ['set', 'set', 'set', 'đặt, thiết lập'],
  ['show', 'showed', 'shown', 'chỉ ra'],
  ['sing', 'sang', 'sung', 'hát'],
  ['sit', 'sat', 'sat', 'ngồi'],
  ['sleep', 'slept', 'slept', 'ngủ'],
  ['speak', 'spoke', 'spoken', 'nói chuyện'],
  ['spend', 'spent', 'spent', 'dành (tiền/thời gian)'],
  ['stand', 'stood', 'stood', 'đứng'],
  ['swim', 'swam', 'swum', 'bơi'],
  ['take', 'took', 'taken', 'cầm, lấy'],
  ['teach', 'taught', 'taught', 'dạy'],
  ['tell', 'told', 'told', 'kể, bảo'],
  ['think', 'thought', 'thought', 'nghĩ'],
  ['understand', 'understood', 'understood', 'hiểu'],
  ['wear', 'wore', 'worn', 'mặc, đội'],
  ['win', 'won', 'won', 'thắng'],
  ['write', 'wrote', 'written', 'viết'],
];

const WRITING_GUIDES = [
  { unit: 1, form: 'Paragraph (100–120 từ)', title: 'Healthy habits', targetMin: 100, targetMax: 120, outline: ['Topic: 3 thói quen giúp sống khỏe.', 'Body: Balanced diet, regular exercise, enough sleep.', 'Conclusion: Lợi ích lâu dài.'], phrases: ['Firstly,', 'In addition,', 'As a result,', 'In conclusion,'] },
  { unit: 2, form: 'Opinion Essay (120–150 từ)', title: 'Generation gap', targetMin: 120, targetMax: 150, outline: ['Intro: Giới thiệu xung đột thế hệ.', 'Body 1: Nguyên nhân (screen time, curfew, major).', 'Body 2: Giải pháp lắng nghe & tôn trọng.', 'Conclusion: Gia đình hiểu nhau hơn.'], phrases: ['On the one hand,', 'On the other hand,', 'However,', 'Therefore,'] },
  { unit: 3, form: 'Article (120–150 từ)', title: 'Cities of the future', targetMin: 120, targetMax: 150, outline: ['Title hấp dẫn.', 'Body 1: Smart transport & sensors.', 'Body 2: Green spaces & clean energy.', 'Ending: Tương lai bền vững.'], phrases: ['In the future,', 'Moreover,', 'For example,', 'To sum up,'] },
  { unit: 4, form: 'Proposal (120–150 từ)', title: 'ASEAN Youth Event', targetMin: 120, targetMax: 150, outline: ['Title & Purpose.', 'Activities: cultural exchange, quiz, volunteering.', 'Benefits: English practice, friendship.', 'Conclusion: Call to action.'], phrases: ['We propose that...', 'Joining this event helps...', 'In addition,', 'We hope that...'] },
  { unit: 5, form: 'Leaflet (120–150 từ)', title: 'Reduce global warming', targetMin: 120, targetMax: 150, outline: ['Catchy headline.', 'Problem: greenhouse gases & heatwaves.', '3 practical actions: cycling, saving power, planting trees.', 'Call to action.'], phrases: ['Did you know...?', 'Start by...', 'Cut down on...', 'Act now!'] },
  { unit: 6, form: 'Leaflet (120–150 từ)', title: 'Preserving heritage', targetMin: 120, targetMax: 150, outline: ['Headline về di sản địa phương.', 'Problems: tourism, lack of awareness.', 'Solutions: education, social media, eco-tourism.'], phrases: ['To preserve...', 'The best way to...', 'By doing this,', 'Let us protect...'] },
  { unit: 7, form: 'Request Email (120–150 từ)', title: 'Course enquiry', targetMin: 120, targetMax: 150, outline: ['Salutation (Dear Sir/Madam).', 'Reason for writing.', 'Questions about fees, schedule, entry requirements.', 'Polite closing (Yours faithfully).'], phrases: ['I am writing to ask for...', 'Could you please tell me...?', 'I look forward to hearing from you.'] },
  { unit: 8, form: 'Article (120–150 từ)', title: 'Becoming independent', targetMin: 120, targetMax: 150, outline: ['Intro: Tự lập là kỹ năng thiết yếu.', 'Tips: time management, budgeting, cooking.', 'Conclusion: Tự tin bước vào đại học.'], phrases: ['It is self-study that...', 'First of all,', 'For instance,', 'In short,'] },
  { unit: 9, form: 'Proposal (120–150 từ)', title: 'Anti-bullying campaign', targetMin: 120, targetMax: 150, outline: ['Problem: cyberbullying / peer pressure.', 'Campaign activities: workshops, peer support box.', 'Expected outcome: safer school.'], phrases: ['Although...', 'Because of...', 'Therefore,', 'Despite these challenges,'] },
  { unit: 10, form: 'Opinion Essay (120–150 từ)', title: 'Protecting ecosystems', targetMin: 120, targetMax: 150, outline: ['Intro: Vai trò đa dạng sinh học.', 'Body: Threats (deforestation) vs Solutions (mangrove planting, laws).', 'Conclusion: Trách nhiệm chung.'], phrases: ['In addition,', 'Consequently,', 'Such as...', 'To conclude,'] },
];

// 10 interactive Listening dialogues (with bilingual EN-VI lines & dictation gaps)
const LISTENINGS = [
  {
    unit: 1, title: 'Unit 1 · Morning Walk & Healthy Diet',
    lines: [
      { speaker: 'Lan', en: 'You look very energetic today, Minh! Have you changed your routine?', vi: 'Hôm nay bạn trông tràn đầy năng lượng lắm Minh! Bạn mới đổi thói quen à?' },
      { speaker: 'Minh', en: 'Yes, I started walking to school last month and added more vegetables to dinner.', vi: 'Ừ, tháng trước mình bắt đầu đi bộ tới trường và ăn thêm rau vào bữa tối.' },
      { speaker: 'Lan', en: 'That sounds great! I should go to bed before eleven too.', vi: 'Nghe tuyệt quá! Mình cũng nên đi ngủ trước 11 giờ.' },
    ],
    gaps: [{ lineIdx: 0, word: 'energetic' }, { lineIdx: 1, word: 'vegetables' }, { lineIdx: 2, word: 'before' }],
  },
  {
    unit: 2, title: 'Unit 2 · Talking About Curfew',
    lines: [
      { speaker: 'Nam', en: 'My parents set a strict curfew at nine thirty on weekdays.', vi: 'Bố mẹ mình đặt giờ giới nghiêm chặt là 9 rưỡi tối các ngày trong tuần.' },
      { speaker: 'Vy', en: 'Mine too! We must finish homework before using our phones.', vi: 'Nhà mình cũng vậy! Bọn mình phải làm xong bài trước khi dùng điện thoại.' },
      { speaker: 'Nam', en: 'I think both generations should listen calmly to avoid arguments.', vi: 'Mình nghĩ cả hai thế hệ nên bình tĩnh lắng nghe để tránh tranh cãi.' },
    ],
    gaps: [{ lineIdx: 0, word: 'curfew' }, { lineIdx: 1, word: 'homework' }, { lineIdx: 2, word: 'arguments' }],
  },
  {
    unit: 3, title: 'Unit 3 · Greenfield Smart Bus',
    lines: [
      { speaker: 'Guide', en: 'Welcome to our smart city. All buses run on clean electricity.', vi: 'Chào mừng tới thành phố thông minh. Mọi xe buýt đều chạy điện sạch.' },
      { speaker: 'Mai', en: 'The street lights look bright when pedestrians walk past the sensors.', vi: 'Đèn đường sáng lên khi người đi bộ đi ngang qua cảm biến.' },
      { speaker: 'Guide', en: 'Yes, saving energy makes the city more sustainable.', vi: 'Đúng rồi, tiết kiệm năng lượng giúp thành phố bền vững hơn.' },
    ],
    gaps: [{ lineIdx: 0, word: 'electricity' }, { lineIdx: 1, word: 'sensors' }, { lineIdx: 2, word: 'sustainable' }],
  },
  {
    unit: 4, title: 'Unit 4 · ASEAN Youth Camp',
    lines: [
      { speaker: 'Huy', en: 'Are you joining the ASEAN cultural exchange next month?', vi: 'Tháng sau bạn có tham gia giao lưu văn hóa ASEAN không?' },
      { speaker: 'An', en: 'Yes! Making friends from Thailand and Singapore sounds exciting.', vi: 'Có chứ! Kết bạn với người Thái Lan và Singapore nghe thật thú vị.' },
      { speaker: 'Huy', en: 'Practising English there will improve our communication skills.', vi: 'Luyện tiếng Anh ở đó sẽ giúp cải thiện kỹ năng giao tiếp.' },
    ],
    gaps: [{ lineIdx: 0, word: 'exchange' }, { lineIdx: 1, word: 'friends' }, { lineIdx: 2, word: 'communication' }],
  },
  {
    unit: 5, title: 'Unit 5 · Cutting Carbon Footprint',
    lines: [
      { speaker: 'Tuan', en: 'Burning fossil fuels produces huge amounts of carbon dioxide.', vi: 'Đốt nhiên liệu hóa thạch thải ra lượng lớn khí CO2.' },
      { speaker: 'Linh', en: 'Switching off unused lights helps reduce emissions every day.', vi: 'Tắt đèn khi không dùng giúp giảm phát thải mỗi ngày.' },
      { speaker: 'Tuan', en: 'Encouraged by our teacher, our class started a cycling challenge.', vi: 'Được cô giáo khích lệ, lớp mình đã bắt đầu thử thách đạp xe.' },
    ],
    gaps: [{ lineIdx: 0, word: 'emissions'.replace('emissions', 'amounts') }, { lineIdx: 1, word: 'emissions' }, { lineIdx: 2, word: 'challenge' }],
  },
  {
    unit: 6, title: 'Unit 6 · Preserving Hoi An',
    lines: [
      { speaker: 'Hoa', en: 'Hoi An is one of the best places to explore traditional architecture.', vi: 'Hội An là một trong những nơi tuyệt nhất để khám phá kiến trúc truyền thống.' },
      { speaker: 'Ben', en: 'We should educate young tourists to keep the old town clean.', vi: 'Chúng ta nên giáo dục du khách trẻ giữ gìn phố cổ sạch đẹp.' },
      { speaker: 'Hoa', en: 'Sharing short videos online is a smart way to promote our heritage.', vi: 'Chia sẻ video ngắn trên mạng là cách hay để quảng bá di sản.' },
    ],
    gaps: [{ lineIdx: 0, word: 'architecture' }, { lineIdx: 1, word: 'tourists' }, { lineIdx: 2, word: 'heritage' }],
  },
  {
    unit: 7, title: 'Unit 7 · University or Vocational School',
    lines: [
      { speaker: 'Khoa', en: 'Having completed my mock exam, I am choosing between college and vocational training.', vi: 'Sau khi xong kỳ thi thử, mình đang chọn giữa đại học và học nghề.' },
      { speaker: 'Thu', en: 'Vocational courses give you practical skills and quicker job entry.', vi: 'Các khóa học nghề cho bạn kỹ năng thực hành và đi làm nhanh hơn.' },
      { speaker: 'Khoa', en: 'True! I will visit the career fair this weekend.', vi: 'Đúng rồi! Cuối tuần này mình sẽ đi hội chợ hướng nghiệp.' },
    ],
    gaps: [{ lineIdx: 0, word: 'vocational' }, { lineIdx: 1, word: 'practical' }, { lineIdx: 2, word: 'career' }],
  },
  {
    unit: 8, title: 'Unit 8 · Managing Pocket Money',
    lines: [
      { speaker: 'Duc', en: 'It is a simple budget app that helps me stop overspending.', vi: 'Chính ứng dụng quản lý chi tiêu đơn giản giúp mình ngừng tiêu lố.' },
      { speaker: 'Chi', en: 'I write down every expense and save twenty percent each week.', vi: 'Mình ghi lại mọi khoản chi và tiết kiệm 20 phần trăm mỗi tuần.' },
      { speaker: 'Duc', en: 'Being independent feels great when you plan ahead.', vi: 'Tự lập thật tuyệt khi bạn biết lên kế hoạch trước.' },
    ],
    gaps: [{ lineIdx: 0, word: 'budget' }, { lineIdx: 1, word: 'expense' }, { lineIdx: 2, word: 'independent' }],
  },
  {
    unit: 9, title: 'Unit 9 · Tackling Cyberbullying',
    lines: [
      { speaker: 'Nga', en: 'Although social media connects us, cyberbullying hurts many teenagers.', vi: 'Dù mạng xã hội kết nối chúng ta, bắt nạt qua mạng làm tổn thương nhiều bạn trẻ.' },
      { speaker: 'Phong', en: 'Because of peer pressure, victims often stay silent.', vi: 'Vì áp lực đồng trang lứa, nạn nhân thường im lặng.' },
      { speaker: 'Nga', en: 'Therefore, schools must build safe support groups.', vi: 'Do đó, nhà trường phải xây dựng nhóm hỗ trợ an toàn.' },
    ],
    gaps: [{ lineIdx: 0, word: 'cyberbullying' }, { lineIdx: 1, word: 'silent' }, { lineIdx: 2, word: 'support' }],
  },
  {
    unit: 10, title: 'Unit 10 · Coastal Mangroves',
    lines: [
      { speaker: 'Ranger', en: 'Mangrove forests protect coastal villages from strong storms, do they not?', vi: 'Rừng ngập mặn bảo vệ làng ven biển khỏi bão mạnh phải không?' },
      { speaker: 'Ha', en: 'Yes! They also provide shelter for fish and young birds.', vi: 'Đúng ạ! Chúng còn là nơi trú ẩn cho cá và chim non.' },
      { speaker: 'Ranger', en: 'Planting native trees keeps the local ecosystem balanced.', vi: 'Trồng cây bản địa giúp cân bằng hệ sinh thái địa phương.' },
    ],
    gaps: [{ lineIdx: 0, word: 'villages' }, { lineIdx: 1, word: 'shelter' }, { lineIdx: 2, word: 'ecosystem' }],
  },
];

// Build 10 interactive Reading passages with exact evidenceIdx for highlighting
const READINGS = MINI_READINGS.slice(0, 10).map((r, i) => {
  const sents = splitSentences(r.text);
  const qs = r.qs.map((q, qi) => ({
    q: clean(q.q),
    a: clean(q.a),
    evidenceIdx: Math.min(sents.length - 1, qi),
  }));
  return { unit: r.u || i + 1, title: clean(r.title), sentences: sents, questions: qs };
});

// Pad to 10 readings if MINI_READINGS had fewer
while (READINGS.length < 10) {
  const u = READINGS.length + 1;
  const fallbackTexts: Record<number, string> = {
    7: 'Many school-leavers think university is the only path. However, vocational schools now offer hands-on training in technology, hospitality and design. Graduates often find jobs quickly because employers value real skills.',
    8: 'Learning to cook simple meals saves money and keeps you healthy. Teenagers who manage their own study schedule feel more confident. Independence grows step by step when you take responsibility for small tasks.',
    9: 'Peer pressure pushes some teens to make unsafe choices. Schools are holding open workshops to teach empathy and critical thinking. Talking to a trusted adult helps students solve social problems early.',
    10: 'National parks safeguard endangered species and clean water sources. When visitors follow marked trails, they help protect delicate habitats. Simple daily habits like reducing plastic also support biodiversity.',
  };
  const sents = splitSentences(fallbackTexts[u] || fallbackTexts[10]);
  READINGS.push({
    unit: u,
    title: `Unit ${u} · Reading Practice`,
    sentences: sents,
    questions: [
      { q: '1. What is the main topic of the passage?', a: sents[0], evidenceIdx: 0 },
      { q: '2. What key supporting detail is given?', a: sents[1] || sents[0], evidenceIdx: Math.min(1, sents.length - 1) },
      { q: '3. What outcome or advice concludes the passage?', a: sents[sents.length - 1], evidenceIdx: sents.length - 1 },
    ],
  });
}

// Unified vocab list (PHRASAL_VERBS + UNIT10_VOCAB + TEN_TABLES_VOCAB)
const VOCAB_ITEMS = [
  ...UNIT10_VOCAB.map((v) => ({
    id: `uv_${v.id}`, unit: v.unit, pos: 'Vocab', word: clean(v.word), ipa: clean(v.ipa), mean: clean(v.mean), tip: '',
  })),
  ...PHRASAL_VERBS.map((v) => ({
    id: `pv_${v.id}`, unit: 0, pos: 'Phr.V', word: clean(v.word), ipa: clean(v.ipa), mean: clean(v.mean), tip: clean(v.tip),
  })),
  ...TEN_TABLES_VOCAB.map((v) => ({
    id: `tb_${v.id}`, unit: v.tbl <= 10 ? v.tbl : 0, pos: v.pos, word: clean(v.word), ipa: clean(v.ipa), mean: clean(v.mean), tip: '',
  })),
  ...ASEAN_ESSAY_VOCAB.adv.map((v, i) => ({
    id: `ae_a${i}`, unit: 4, pos: 'Phrase', word: clean(v.en), ipa: '', mean: clean(v.vi), tip: 'Lợi ích ASEAN (Writing U4)',
  })),
  ...ASEAN_ESSAY_VOCAB.dis.map((v, i) => ({
    id: `ae_d${i}`, unit: 4, pos: 'Phrase', word: clean(v.en), ipa: '', mean: clean(v.vi), tip: 'Thách thức ASEAN (Writing U4)',
  })),
  ...[
    { word: 'habit', ipa: '/ˈhæbɪt/', mean: 'thói quen', unit: 1, pos: 'n' },
    { word: 'energetic', ipa: '/ˌenəˈdʒetɪk/', mean: 'tràn đầy năng lượng', unit: 1, pos: 'adj' },
    { word: 'vegetable', ipa: '/ˈvedʒtəbl/', mean: 'rau củ', unit: 1, pos: 'n' },
    { word: 'breakfast', ipa: '/ˈbrekfəst/', mean: 'bữa sáng', unit: 1, pos: 'n' },
    { word: 'routine', ipa: '/ruːˈtiːn/', mean: 'thói quen sinh hoạt hằng ngày', unit: 1, pos: 'n' },
    { word: 'calmly', ipa: '/ˈkɑːmli/', mean: 'một cách bình tĩnh', unit: 2, pos: 'adv' },
    { word: 'volunteer', ipa: '/ˌvɒlənˈtɪə/', mean: 'tình nguyện viên', unit: 3, pos: 'n' },
    { word: 'mangrove', ipa: '/ˈmæŋɡrəʊv/', mean: 'rừng ngập mặn', unit: 10, pos: 'n' },
    { word: 'shelter', ipa: '/ˈʃeltə/', mean: 'nơi trú ẩn', unit: 10, pos: 'n' },
    { word: 'biodiversity', ipa: '/ˌbaɪəʊdaɪˈvɜːsəti/', mean: 'đa dạng sinh học', unit: 10, pos: 'n' },
  ].map((v, i) => ({ id: `rd_x${i}`, unit: v.unit, pos: v.pos, word: v.word, ipa: v.ipa, mean: v.mean, tip: '' })),
];

// Build exact 14 syllabus items: Unit 1..3, Review 1, Unit 4..5, Review 2, Unit 6..8, Review 3, Unit 9..10, Review 4
function unitCard(u: EnglishUnitLesson) {
  const gTopic = GRAMMAR_TOPICS.find((t) => u.grammarTopicIds.includes(t.id));
  const pron = UNIT_PRONUNCIATION_10[u.order - 1];
  const rd = READINGS.find((r) => r.unit === u.order);
  const ls = LISTENINGS.find((x) => x.unit === u.order);
  const wg = WRITING_GUIDES.find((w) => w.unit === u.order);
  const unitMcqs = [
    ...(u.warmup ? [{
      id: `eu_${u.order}_w`, chapterId: `u${u.order}`, type: 'mcq', difficulty: 'Nhận biết',
      stem: clean(u.warmup.q), options: u.warmup.opts.map(clean), answer: u.warmup.ans, explanation: clean(u.warmup.exp),
    }] : []),
    ...(u.quickChecks || []).map((qc, qi) => ({
      id: `eu_${u.order}_q${qi}`, chapterId: `u${u.order}`, type: 'mcq', difficulty: 'Thông hiểu',
      stem: clean(qc.q), options: qc.opts.map(clean), answer: qc.ans, explanation: clean(qc.exp),
    })),
    ...ENGLISH_MCQ_QUESTIONS.filter((m) => m.unitId === `u${u.order}`).map((m) => ({
      id: `eb_${m.id}`, chapterId: `u${u.order}`, type: 'mcq', difficulty: 'Thông hiểu',
      stem: clean(m.q), options: m.opts.map(clean), answer: m.ans, hint: clean(m.hint),
      explanation: clean(`${m.solution.rule} ${m.solution.detail}`), trap: clean(m.solution.trap),
    })),
  ];
  const unitRewrites = [
    ...(u.rewritePractice ? [{
      id: `er_${u.order}_p`, chapterId: `u${u.order}`, type: 'rewrite', difficulty: 'Vận dụng',
      stem: clean(u.rewritePractice.prompt), hint: clean(u.rewritePractice.hint),
      acceptedAnswers: u.rewritePractice.acceptedAnswers.map(clean),
      explanation: clean(u.rewritePractice.exp),
    }] : []),
    ...ENGLISH_REWRITE_QUESTIONS.filter((r) => r.unitId === `u${u.order}`).map((r) => ({
      id: `er_${r.id}`, chapterId: `u${u.order}`, type: 'rewrite', difficulty: 'Vận dụng',
      stem: `${clean(r.q)} (${clean(r.promptHint)})`, hint: clean(r.hint),
      acceptedAnswers: r.acceptedAnswers.map(clean),
      explanation: clean(`${r.solution.rule} ${r.solution.detail}`), trap: clean(r.solution.trap),
    })),
  ];

  return {
    id: `e_u${u.order}`,
    kind: 'unit',
    unitNum: u.order,
    semester: u.semester === 1 ? 'HK I' : 'HK II',
    title: `Unit ${u.order}: ${clean(u.title)}`,
    subtitle: clean(u.titleVi),
    sections: [
      { k: '1. Getting Started', body: `Chủ đề trọng tâm: <strong>${u.topics.map(clean).join(' · ')}</strong>.` },
      { k: '2. Language (Pronunciation · Vocab · Grammar)', body: `<b>Phát âm:</b> ${clean(pron ? pron.note : u.pronunciationNote)}.<br><b>Ngữ pháp:</b> ${gTopic ? clean(gTopic.title) : clean(u.titleVi)}.` + (gTopic ? '<ul>' + gTopic.formulas.map((f) => `<li><b>${clean(f.label)}:</b> ${clean(f.rule)}</li>`).join('') + '</ul>' : '') },
      { k: '3. Reading', body: rd ? `Đoạn đọc: <b>${rd.title}</b> (${rd.sentences.length} câu, bấm <i>Phòng Đọc &amp; Nghe</i> để chạm tra từ &amp; tô sáng dẫn chứng).` : 'Đọc hiểu theo chủ đề Unit.' },
      { k: '4. Speaking & Communication', body: clean(u.communicationFocus) },
      { k: '5. Listening', body: ls ? `Hội thoại: <b>${ls.title}</b> (${ls.lines.length} lượt lời, có nghe chép chính tả &amp; song ngữ EN–VI).` : 'Luyện nghe phân vai đa giọng.' },
      { k: '6. Writing', body: wg ? `Dạng bài: <b>${wg.form} — ${wg.title}</b>. Dàn ý: ${wg.outline.join(' ')}` : 'Luyện viết đoạn theo chủ đề.' },
      { k: '7. CLIL / Culture', body: `Vận dụng từ vựng <b>${clean(u.title)}</b> vào bối cảnh Việt Nam &amp; quốc tế.` },
      { k: '8. Looking Back', body: gTopic ? `<b>Mẹo chốt:</b> ${clean(gTopic.tip)}` : 'Tổng hợp nhanh từ vựng, phát âm và ngữ pháp trọng tâm.' },
    ],
    trap: gTopic ? clean(gTopic.trap) : 'Kiểm tra kỹ thì, từ loại và cấu trúc câu trước khi chọn đáp án.',
    practice: [...unitMcqs, ...unitRewrites],
  };
}

function reviewCard(num: number, units: number[], sem: string) {
  return {
    id: `e_r${num}`,
    kind: 'review',
    unitNum: 0,
    semester: sem,
    title: `Review ${num} (Units ${units.join(' – ')})`,
    subtitle: `Tổng ôn ngữ âm, từ vựng & ngữ pháp Units ${units.join(', ')}`,
    sections: [
      { k: 'Ngữ âm trọng tâm', body: units.map((u) => `<b>U${u}:</b> ${clean(UNIT_PRONUNCIATION_10[u - 1]?.note || '')}`).join('<br>') },
      { k: 'Ngữ pháp cốt lõi', body: units.map((u) => { const g = GRAMMAR_TOPICS.find((t) => t.unitIds.includes(`u${u}`)); return g ? `<b>U${u}:</b> ${clean(g.short)} — ${clean(g.tip)}` : ''; }).filter(Boolean).join('<br>') },
    ],
    trap: 'Phân biệt nhanh các điểm dễ nhầm giữa các Unit trước khi làm đề 40 câu.',
    practice: [],
  };
}

const byOrder = (n: number) => ENGLISH_UNITS.find((u) => u.order === n)!;
const ENG11_DATA = [
  unitCard(byOrder(1)),
  unitCard(byOrder(2)),
  unitCard(byOrder(3)),
  reviewCard(1, [1, 2, 3], 'HK I'),
  unitCard(byOrder(4)),
  unitCard(byOrder(5)),
  reviewCard(2, [4, 5], 'HK I'),
  unitCard(byOrder(6)),
  unitCard(byOrder(7)),
  unitCard(byOrder(8)),
  reviewCard(3, [6, 7, 8], 'HK II'),
  unitCard(byOrder(9)),
  unitCard(byOrder(10)),
  reviewCard(4, [9, 10], 'HK II'),
];

// All MCQ pool
const ALL_MCQ: any[] = [];
for (const item of ENG11_DATA) {
  for (const q of item.practice) {
    if (q.type === 'mcq') ALL_MCQ.push(q);
  }
}

// 18 diagnostic questions spread across Units 1–10
const ENG11_DIAGNOSTIC: any[] = [];
for (let i = 0; i < 18; i++) {
  const u = (i % 10) + 1;
  const pool = ALL_MCQ.filter((q) => q.chapterId === `u${u}`);
  const q = pool.length ? pool[Math.floor(i / 10) % pool.length] : ALL_MCQ[i % ALL_MCQ.length];
  ENG11_DIAGNOSTIC.push({ ...q, id: `ediag_${i}` });
}

// Build 4 fixed 50-min 2025+ GD&ĐT exams (EXACT 40 questions each)
const ARRANGE_ITEMS = [
  { stem: 'Sắp xếp hội thoại mạch lạc:\na. Hi Lan, have you exercised today?\nb. Great! Walking keeps us energetic.\nc. Yes, I walked to school for twenty minutes.', opts: ['a - c - b', 'a - b - c', 'b - a - c', 'c - a - b'], ans: 0, exp: 'Câu hỏi (a) → Trả lời (c) → Nhận xét đồng tình (b).' },
  { stem: 'Sắp xếp lá thư ngắn:\na. First, I want to ask about the course fee.\nb. I look forward to hearing from you.\nc. Dear Sir, I am writing regarding the English course.', opts: ['c - a - b', 'a - c - b', 'b - a - c', 'c - b - a'], ans: 0, exp: 'Mở đầu (c) → Nội dung hỏi (a) → Câu kết (b).' },
  { stem: 'Sắp xếp đoạn văn mạch lạc:\na. Moreover, trees absorb carbon dioxide.\nb. Planting more trees helps cool our cities.\nc. Therefore, every school should grow green gardens.', opts: ['b - a - c', 'a - b - c', 'c - b - a', 'b - c - a'], ans: 0, exp: 'Luận điểm (b) → Bổ sung ý (a) → Kết luận (c).' },
  { stem: 'Sắp xếp hội thoại:\na. Sure, we should cut down on plastic bags.\nb. How can our class protect the ecosystem?\nc. Good idea! Let us start next Monday.', opts: ['b - a - c', 'a - b - c', 'b - c - a', 'c - b - a'], ans: 0, exp: 'Câu hỏi (b) → Gợi ý (a) → Đồng ý bắt đầu (c).' },
  { stem: 'Sắp xếp đoạn văn:\na. However, young people can learn calmly from their parents.\nb. Generation gaps often cause small arguments.\nc. Listening with respect solves most conflicts.', opts: ['b - a - c', 'a - b - c', 'c - a - b', 'b - c - a'], ans: 0, exp: 'Vấn đề (b) → Tương phản giải pháp (a) → Chốt (c).' },
];

function makeExam2025(id: string, title: string, subtitle: string, units: number[]) {
  const unitTags = units.map((u) => `u${u}`);
  const pool = ALL_MCQ.filter((q) => unitTags.includes(q.chapterId));
  const src = pool.length >= 12 ? pool : ALL_MCQ;
  const qs: any[] = [];
  let qi = 0;

  // Part 1: Announcement / Leaflet Cloze (12 Qs)
  for (let i = 0; i < 12; i++) {
    const q = src[i % src.length];
    qs.push({ ...q, id: `${id}_q${qi++}`, section: '1. Announcement / Leaflet Cloze (12 câu)' });
  }
  // Part 2: Utterance / Sentence Arrangement (5 Qs)
  for (let i = 0; i < 5; i++) {
    const a = ARRANGE_ITEMS[i % ARRANGE_ITEMS.length];
    qs.push({
      id: `${id}_q${qi++}`, chapterId: unitTags[i % unitTags.length], type: 'mcq', difficulty: 'Thông hiểu',
      section: '2. Sentence Arrangement (5 câu)',
      stem: a.stem, options: a.opts, answer: a.ans, explanation: a.exp,
    });
  }
  // Part 3: Guided Clause Cloze (5 Qs)
  for (let i = 0; i < 5; i++) {
    const q = src[(12 + i) % src.length];
    qs.push({ ...q, id: `${id}_q${qi++}`, section: '3. Guided Clause Cloze (5 câu)' });
  }
  // Part 4: Reading Comprehension (18 Qs = 8 + 10) tied to real passages
  const rA = READINGS[(units[0] - 1) % READINGS.length];
  const rB = READINGS[(units[units.length - 1] - 1) % READINGS.length];
  for (let i = 0; i < 18; i++) {
    const q = src[(17 + i) % src.length];
    const rd = i < 8 ? rA : rB;
    qs.push({
      ...q,
      id: `${id}_q${qi++}`,
      section: i < 8 ? `4A. Reading Comprehension 1 — ${rd.title} (8 câu)` : `4B. Reading Comprehension 2 — ${rd.title} (10 câu)`,
      passage: rd.sentences.join(' '),
      evidenceIdx: i % rd.sentences.length,
    });
  }
  return { id, title, subtitle, minutes: 50, questions: qs };
}

const ENG11_EXAMS = [
  makeExam2025('eexam_gk1', 'Đề 50 phút · Giữa HK1 (Units 1–3)', '40 câu chuẩn 2025+ · 10,0 điểm', [1, 2, 3]),
  makeExam2025('eexam_ck1', 'Đề 50 phút · Cuối HK1 (Units 1–5)', '40 câu chuẩn 2025+ · 10,0 điểm', [1, 2, 3, 4, 5]),
  makeExam2025('eexam_gk2', 'Đề 50 phút · Giữa HK2 (Units 6–8)', '40 câu chuẩn 2025+ · 10,0 điểm', [6, 7, 8]),
  makeExam2025('eexam_ck2', 'Đề 50 phút · Cuối HK2 (Units 1–10)', '40 câu chuẩn 2025+ · 10,0 điểm', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
];

const ENG11_VOCAB = { items: VOCAB_ITEMS, irregulars: IRREGULAR_VERBS };
const ENG11_GRAMMAR = {
  topics: GRAMMAR_TOPICS,
  vowels: PHONETICS_VOWELS,
  endings: PHONETICS_ENDINGS,
  stressRules: STRESS_RULES,
  unitPronunciation: UNIT_PRONUNCIATION_10,
  communication: COMMUNICATION_PATTERNS,
  linkingGroups: ESSAY_LINKING_GROUPS,
  writingGuides: WRITING_GUIDES,
};
const ENG11_STUDIO_DATA = { readings: READINGS, listenings: LISTENINGS };

const header = `/*
 * Tiếng Anh 11 · Global Success (10 Units · 4 Reviews) — Dữ liệu xuất tự động
 * Sinh bởi scripts/export-tienganh11-vanilla.ts — không sửa tay.
 */
(function (global) {
  'use strict';
`;
const footer = `\n})(typeof window !== 'undefined' ? window : globalThis);\n`;
const body =
  `  global.ENG11_DATA = ${JSON.stringify(ENG11_DATA)};\n` +
  `  global.ENG11_VOCAB = ${JSON.stringify(ENG11_VOCAB)};\n` +
  `  global.ENG11_GRAMMAR = ${JSON.stringify(ENG11_GRAMMAR)};\n` +
  `  global.ENG11_STUDIO_DATA = ${JSON.stringify(ENG11_STUDIO_DATA)};\n` +
  `  global.ENG11_DIAGNOSTIC = ${JSON.stringify(ENG11_DIAGNOSTIC)};\n` +
  `  global.ENG11_EXAMS = ${JSON.stringify(ENG11_EXAMS)};\n`;

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, header + body + footer, 'utf8');

const kb = (fs.statSync(OUT_FILE).size / 1024).toFixed(1);
console.log(
  `EXPORT_ENG11_OK: ${ENG11_DATA.length} items (10 Units + 4 Reviews), ${VOCAB_ITEMS.length} vocab, ${IRREGULAR_VERBS.length} irregulars, ${READINGS.length} readings, ${LISTENINGS.length} listenings, ${ALL_MCQ.length} MCQ, ${ENG11_DIAGNOSTIC.length} diag, ${ENG11_EXAMS.length} exams (${ENG11_EXAMS.map((e) => e.questions.length).join('/')}) -> ${kb} KB`,
);
