export interface GrammarFormulaLine {
  label: string;
  rule: string;
}

export interface GrammarTopic {
  id: number;
  unitIds: string[];
  short: string;
  title: string;
  formulas: GrammarFormulaLine[];
  tip: string;
  trap: string;
  examples: string[];
}

export const GRAMMAR_TOPICS: GrammarTopic[] = [
  {
    id: 1,
    unitIds: ['u1'],
    short: '1. Past Simple vs Present Perfect (U1)',
    title: '1. Quá khứ đơn vs Hiện tại hoàn thành (Unit 1)',
    formulas: [
      { label: 'Past Simple', rule: 'S + V2/ed (mốc đã kết thúc: yesterday, last week, in 2020, ago).' },
      { label: 'Present Perfect', rule: 'S + have/has + V3/ed (trải nghiệm, kết quả còn đến hiện tại: since, for, ever, never, already, yet).' },
    ],
    tip: 'Thấy yesterday / last / ago / in + năm quá khứ → chọn V2/ed. Thấy since / for / ever / yet → chọn have/has + V3.',
    trap: 'Không dùng Present Perfect khi câu có mốc thời gian cụ thể đã kết thúc (sai: "I have seen him yesterday" → đúng: "I saw him yesterday").',
    examples: ['I ran three kilometres yesterday.', 'I have run every day since June.'],
  },
  {
    id: 2,
    unitIds: ['u2'],
    short: '2. Modal Verbs (U2)',
    title: '2. Động từ khuyết thiếu: must, have to, should (Unit 2)',
    formulas: [
      { label: 'must + V', rule: 'Bắt buộc xuất phát từ ý người nói / quy định nghiêm.' },
      { label: 'have to + V', rule: 'Bắt buộc do nội quy, hoàn cảnh khách quan.' },
      { label: 'should + V', rule: 'Đưa ra lời khuyên (nên làm).' },
      { label: "mustn't vs don't have to", rule: "mustn't + V: CẤM | don't have to + V: KHÔNG CẦN." },
    ],
    tip: "Phân biệt nhanh: mustn't = CẤM làm (vi phạm bị phạt); don't have to = KHÔNG CẦN thiết (làm hay không cũng được).",
    trap: "Rất hay nhầm mustn't và don't have to trong câu ngày nghỉ (It's Sunday, so I don't have to get up early).",
    examples: ["Students mustn't use phones during the test.", "It's Sunday, so I don't have to get up early."],
  },
  {
    id: 3,
    unitIds: ['u3'],
    short: '3. Stative & Linking Verbs (U3)',
    title: '3. Stative Verbs & Linking Verbs + Adj (Unit 3 & Đề cương)',
    formulas: [
      { label: 'Linking Verbs', rule: 'S + (be, seem, look, sound, smell, taste, feel, stay, remain, become, get, grow) + Adj.' },
      { label: 'Stative Verbs', rule: 'think (ý kiến → không V-ing) vs am thinking (đang cân nhắc → có V-ing).' },
    ],
    tip: 'Thấy động từ giác quan/trạng thái (smell, sound, look, feel, stay, become) → chọn ngay TÍNH TỪ (không đuôi -ly)!',
    trap: 'KHÔNG dùng trạng từ -ly sau Linking Verb (đúng: "The plan sounds good", sai: "sounds well").',
    examples: ['The soup smells delicious.', 'I am thinking of buying a flat.'],
  },
  {
    id: 4,
    unitIds: ['u4'],
    short: '4. Gerunds V-ing (U4)',
    title: '4. Gerunds — Danh động từ V-ing (Unit 4)',
    formulas: [
      { label: '1. Chủ ngữ', rule: 'V-ing + ... + V (chia số ít).' },
      { label: '2. Bổ ngữ', rule: 'S + be + V-ing.' },
      { label: '3. Sau động từ', rule: 'enjoy, avoid, mind, suggest, finish, practise, keep, admit, deny, forget + V-ing.' },
      { label: '4. Sau giới từ', rule: 'in, on, at, of, for, succeed in, keen on, interested in, look forward to + V-ing.' },
    ],
    tip: 'Đầu câu làm chủ ngữ → V-ing + is/helps (số ít). Sau giới từ (kể cả look forward to) → 100% chọn V-ing.',
    trap: 'Đừng quên chia động từ số ít khi V-ing làm chủ ngữ (Learning about global warming is useful).',
    examples: ['Exercising regularly helps improve your health.', 'I look forward to joining the camp.'],
  },
  {
    id: 5,
    unitIds: ['u5', 'u7'],
    short: '5. Participle Clauses (U5 & U7)',
    title: '5. Mệnh đề phân từ — Present, Past & Perfect Participle (Unit 5 & 7)',
    formulas: [
      { label: 'Chủ động', rule: 'V-ing..., S + V...' },
      { label: 'Bị động', rule: 'V3/ed..., S + V...' },
      { label: 'Xảy ra TRƯỚC', rule: 'Having + V3/ed..., S + V...' },
      { label: 'Phủ định', rule: 'Not + V-ing / Not + V3/ed...' },
    ],
    tip: 'Nhìn chủ ngữ sau dấu phẩy (,): Chủ ngữ TỰ LÀM → V-ing / Having V3; Chủ ngữ BỊ LÀM → V3/ed.',
    trap: 'Bỏ trợ động từ (Was waiting → Waiting); KHÔNG dùng V2 (Knew → Knowing); phủ định đưa Not lên đầu (Not having...).',
    examples: [
      'Wanting to reduce emissions, the students cycled to school.',
      'Built in 1070, the Temple of Literature is the first university in Vietnam.',
      'Having finished the report, Minh submitted it.',
    ],
  },
  {
    id: 6,
    unitIds: ['u6'],
    short: '6. To-Infinitive Clauses (U6)',
    title: '6. Mệnh đề To-Infinitive (Unit 6)',
    formulas: [
      { label: '1. Mục đích', rule: 'S + V + to V / in order to V (để làm gì).' },
      { label: '2. Số thứ tự / So sánh nhất', rule: 'the first / second / last / only / best + N + to V.' },
      { label: '3. Chủ ngữ giả', rule: 'It is + Adj + (for O) + to V.' },
    ],
    tip: 'Thấy the first / the last / the only / the best trước chỗ trống → chọn ngay to V!',
    trap: "Không dùng V-ing hay V nguyên mẫu sau 'the first/only' (She was the first student to finish).",
    examples: [
      'We went to the heritage site to learn about local history.',
      'She was the first student to finish the heritage project.',
    ],
  },
  {
    id: 7,
    unitIds: ['u5'],
    short: '7. Conditionals & Đảo ngữ',
    title: '7. Câu điều kiện 1, 2, 3, Unless & Đảo ngữ (Đề cương)',
    formulas: [
      { label: 'Loại 1', rule: 'If + S + V(s/es), S + will + V → Đảo ngữ: Should + S + V(bare)...' },
      { label: 'Loại 2', rule: 'If + S + V2/ed (were), S + would + V → Đảo ngữ: Were + S + ...' },
      { label: 'Loại 3', rule: 'If + S + had + V3, S + would have + V3 → Đảo ngữ: Had + S + V3...' },
      { label: 'Unless', rule: 'Unless = If ... not (mệnh đề sau Unless luôn ở dạng khẳng định).' },
    ],
    tip: 'Nhìn vế sau: will → Loại 1 (Should); would + V → Loại 2 (Were); would have V3 → Loại 3 (Had).',
    trap: "Sau Unless KHÔNG dùng don't/doesn't (đúng: Unless you save electricity, sai: Unless you don't save).",
    examples: [
      'Unless you save electricity, your monthly bill will be very high.',
      'Were I you, I would join the environmental club.',
      'Had I studied harder, I would have passed the exam.',
    ],
  },
  {
    id: 8,
    unitIds: ['u4', 'u6'],
    short: '8. Relative & So/Such',
    title: '8. Mệnh đề quan hệ, So/Such...that & That/Whether (Đề cương)',
    formulas: [
      { label: 'Đại từ quan hệ', rule: 'who (người), whom (người tân ngữ), which (vật), whose + N (sở hữu), where (nơi chốn).' },
      { label: 'So / Such', rule: 'so + adj/adv + that | such + (a/an) + adj + N + that.' },
      { label: 'Danh ngữ', rule: 'believe + that | asked me + whether.' },
    ],
    tip: '1. Có dấu phẩy (,) → LOẠI that. 2. Ngay sau chỗ trống là Danh từ → whose. 3. Chỉ adj/adv → so; có (a/an)+adj+N → such.',
    trap: 'Danh từ số nhiều sau such KHÔNG có a/an (Viet Nam has such beautiful landscapes that...).',
    examples: [
      'Ha Long Bay, which is a UNESCO World Heritage Site, attracts millions of tourists.',
      'It was such an important event that many leaders attended it.',
    ],
  },
  {
    id: 9,
    unitIds: ['u8'],
    short: '9. Cleft Sentences (U8)',
    title: '9. Câu chẻ — Cleft Sentences (Unit 8)',
    formulas: [
      { label: 'Cấu trúc', rule: 'It is / was + [Thành phần nhấn mạnh] + that / who + ...' },
      { label: 'Chọn từ', rule: 'is (hiện tại), was (quá khứ); who (người), that (người, vật, thời gian, nơi chốn).' },
    ],
    tip: 'Thấy đầu câu It is / It was + ... + ___ → 99% chọn that hoặc who (nếu nhấn mạnh người).',
    trap: 'Đừng quên hòa hợp thì: câu gốc quá khứ (taught, started) → dùng It was.',
    examples: ['It was my father who taught me to ride a bike.', 'It is practice that builds confidence.'],
  },
  {
    id: 10,
    unitIds: ['u9'],
    short: '10. Linking Words (U9)',
    title: '10. Từ nối — Linking Words (Unit 9)',
    formulas: [
      { label: '+ Mệnh đề (S + V)', rule: 'because, although, though, so.' },
      { label: '+ Danh từ / V-ing', rule: 'because of, despite, in spite of.' },
      { label: 'Nối 2 câu', rule: 'however (tuy nhiên), moreover / in addition (hơn nữa), therefore (do đó).' },
    ],
    tip: 'Nhìn sau chỗ trống: thấy S + V → because / although; thấy cụm Danh từ / V-ing → because of / despite.',
    trap: "Không dùng 'Although ... but ...' cùng lúc trong một câu.",
    examples: ['He stayed home because of the storm.', 'Although she was nervous, she spoke well.'],
  },
  {
    id: 11,
    unitIds: ['u10'],
    short: '11. Compound Nouns & Tag Qs (U10)',
    title: '11. Danh từ ghép & Câu hỏi đuôi (Unit 10)',
    formulas: [
      { label: 'Danh từ ghép', rule: 'N + N (rainforest, wildlife), Adj + N (greenhouse), V-ing + N (hunting ban).' },
      { label: 'Câu hỏi đuôi', rule: 'Vế trước khẳng định → đuôi phủ định (và ngược lại).' },
    ],
    tip: "Vế trước có not / isn't / don't → đuôi KHẲNG ĐỊNH; không có not → đuôi PHỦ ĐỊNH.",
    trap: "Chú ý chủ ngữ số nhiều (Mangroves protect..., don't they?) và đại từ (This species isn't..., is it?).",
    examples: ["Mangroves protect the coast, don't they?", "This species isn't common, is it?"],
  },
];

export interface VowelRuleGroup {
  label: string;
  parts: { sound: string; words: string[] }[];
}

export const PHONETICS_VOWELS: VowelRuleGroup[] = [
  {
    label: 'Chữ "a"',
    parts: [
      { sound: '/æ/', words: ['cat', 'map'] },
      { sound: '/eɪ/', words: ['make', 'heritage'] },
      { sound: '/ɑː/', words: ['start', 'garden'] },
    ],
  },
  {
    label: 'Chữ "e / ea"',
    parts: [
      { sound: '/iː/', words: ['clean', 'repeat'] },
      { sound: '/e/', words: ['health', 'heritage', 'festival'] },
    ],
  },
  {
    label: 'Chữ "o"',
    parts: [
      { sound: '/ɒ/', words: ['hot'] },
      { sound: '/əʊ/', words: ['global', 'local'] },
      { sound: '/ʌ/', words: ['come', 'money'] },
    ],
  },
  {
    label: 'Chữ "u"',
    parts: [
      { sound: '/ʌ/', words: ['culture', 'club'] },
      { sound: '/juː/', words: ['volunteer', 'community'] },
      { sound: '/ʊ/', words: ['put'] },
    ],
  },
];

export const PHONETICS_ENDINGS = [
  { title: 'Đuôi -s / -es', rule: '/ɪz/ sau s, ss, sh, ch, x, z, ge, ce · /s/ sau p, t, k, f, θ (Thời Phong Kiến Phương Tây) · /z/ các âm còn lại.' },
  { title: 'Đuôi -ed', rule: '/ɪd/ sau t, d · /t/ sau p, k, f, s, ʃ, tʃ, θ (Khi Sang Sông Phải Chờ Thu Phí) · /d/ các âm còn lại.' },
  { title: 'Chữ "c" & "ch"', rule: '"c" đọc /s/ trước e, i, y (center, city); đọc /k/ còn lại (carbon, culture). "ch" đọc /tʃ/ (change); gốc Hy Lạp đọc /k/ (school, chemistry).' },
];

export const STRESS_RULES = [
  {
    label: '2 âm tiết — Danh & Tính từ',
    rule: 'Đa số nhấn âm 1',
    words: ['habit', 'urban', 'global', 'climate'],
    exceptions: ['hotel', 'machine', 'police'],
  },
  {
    label: '2 âm tiết — Động từ',
    rule: 'Đa số nhấn âm 2',
    words: ['reduce', 'protect', 'promote', 'preserve'],
    exceptions: ['suffer', 'limit', 'damage'],
  },
  {
    label: '3 âm tiết — Đuôi -tion, -sion, -ic, -ial, -ity',
    rule: 'Nhấn ngay trước nó (âm 2)',
    words: ['pollution', 'emission', 'solution', 'tradition', 'community'],
    exceptions: [],
  },
  {
    label: '3 âm tiết — Đuôi -ate, -ize, -y',
    rule: 'Thường nhấn âm 1',
    words: ['celebrate', 'organize', 'energy', 'history'],
    exceptions: [],
  },
  {
    label: 'Đuôi -eer',
    rule: 'Nhấn chính nó (âm 3)',
    words: ['volunteer', 'engineer'],
    exceptions: [],
  },
];

export const UNIT_PRONUNCIATION_10 = [
  { unit: 'U1', note: 'Dạng mạnh/yếu trợ động từ (Do /də/ vs /duː/)' },
  { unit: 'U2', note: "Dạng rút gọn (I'm, don't, shouldn't)" },
  { unit: 'U3', note: 'Nối phụ âm cuối + nguyên âm (live‿in)' },
  { unit: 'U4', note: 'Lược nguyên âm yếu (hist(o)ry, fam(i)ly)' },
  { unit: 'U5', note: 'Trọng âm câu & nhịp điệu' },
  { unit: 'U6', note: 'Ngữ điệu câu kể, mệnh lệnh, liệt kê' },
  { unit: 'U7', note: 'Câu hỏi Yes/No (lên), Wh- (xuống)' },
  { unit: 'U8', note: 'Ngữ điệu lời mời, gợi ý, yêu cầu' },
  { unit: 'U9', note: 'Câu hỏi lựa chọn (lên đầu, xuống cuối)' },
  { unit: 'U10', note: 'Câu hỏi đuôi (xuống: xác nhận, lên: hỏi thật)' },
];

export const COMMUNICATION_PATTERNS = [
  {
    situation: 'Khen ngợi',
    ask: 'What a lovely...! / How beautiful...! / You did a great job!',
    reply: "Thank you. / It's kind of you to say so. / Thanks for your compliment.",
    note: 'Khen ngợi & Cảm ơn lịch sự',
  },
  {
    situation: 'Cảnh báo',
    ask: 'Watch out! / Look out! / Be careful! / Mind your step!',
    reply: "Thanks for warning me. / I'll be careful. / Don't worry, I'll be fine.",
    note: 'Cảnh báo & Đáp lại',
  },
  {
    situation: 'Lời khuyên',
    ask: "You should... / It's a good idea to... / Why don't you...?",
    reply: "That's a great idea. / Thanks for your advice.",
    note: 'Đưa & nhận lời khuyên (U1, U7)',
  },
  {
    situation: 'Đồng ý / Phản đối',
    ask: 'In my opinion... / I see your point, but...',
    reply: "That's true. / I'm afraid I disagree.",
    note: 'Nêu ý kiến lịch sự (U2)',
  },
  {
    situation: 'Mời & Từ chối',
    ask: 'Would you like to...? / Shall we...?',
    reply: "I'd love to! / That sounds great. / I'd love to, but...",
    note: 'Lời mời & Phản hồi (U4, U8)',
  },
  {
    situation: 'Cảm thông',
    ask: "I'm sorry to hear that. / I'm here if you need help.",
    reply: 'Thank you for your support. That means a lot.',
    note: 'Bày tỏ cảm thông (U9)',
  },
];

export interface MiniReadingItem {
  u: number;
  title: string;
  text: string;
  qs: { q: string; a: string }[];
}

export const MINI_READINGS: MiniReadingItem[] = [
  {
    u: 1,
    title: 'Unit 1: Minh đổi thói quen sống khỏe',
    text: 'Minh used to sleep five hours a night and skip breakfast. Last March he made three small changes: he went to bed before eleven, walked to school and added vegetables to every dinner. Since then he has felt more energetic and has rarely caught a cold. His advice is simple: change one habit at a time, because small steps are easier to keep.',
    qs: [
      { q: '1. What did Minh change in March?', a: 'He went to bed before eleven, walked to school, and added vegetables to every dinner.' },
      { q: '2. How has he felt since then?', a: 'He has felt more energetic and has rarely caught a cold.' },
      { q: '3. Why does he suggest changing one habit at a time?', a: 'Because small steps are easier to keep.' },
    ],
  },
  {
    u: 2,
    title: 'Unit 2: Lan & bố về ngành học tương lai',
    text: "Lan wants to study graphic design, but her father thinks engineering is a safer choice. At first they argued every evening. Then Lan's mother suggested that each of them should listen for ten minutes without interrupting. Lan showed her drawings and job information; her father explained his worry about money. They have not agreed on everything, but they now talk calmly.",
    qs: [
      { q: '1. What do they disagree about?', a: "Lan's future major (graphic design vs engineering)." },
      { q: '2. What did the mother suggest?', a: 'Each of them should listen for ten minutes without interrupting.' },
      { q: '3. What has changed?', a: 'They now talk calmly.' },
    ],
  },
  {
    u: 3,
    title: 'Unit 3: Thành phố thông minh Greenfield',
    text: 'In the town of Greenfield, a fictional model for this lesson, street lights become brighter only when sensors detect people. Buses run on electricity, and an app tells residents when the next one will arrive. Rainwater from rooftops is collected to water public gardens. The town is not perfect: some older people find the apps difficult, so volunteers run a help desk every weekend.',
    qs: [
      { q: '1. When do the street lights get brighter?', a: 'Only when sensors detect people.' },
      { q: '2. How is rainwater used?', a: 'It is collected to water public gardens.' },
      { q: '3. What problem do some older residents have?', a: 'They find using the apps difficult.' },
    ],
  },
  {
    u: 4,
    title: 'Unit 4: ASEAN (1967) & Việt Nam (1995)',
    text: 'ASEAN was founded in Bangkok on 8 August 1967 by Indonesia, Malaysia, the Philippines, Singapore and Thailand. Viet Nam joined the association on 28 July 1995. Today young people in the region can meet through volunteering, cultural events and study exchanges. Joining such activities helps them practise English and understand their neighbours.',
    qs: [
      { q: '1. Where was ASEAN founded?', a: 'In Bangkok (on 8 August 1967).' },
      { q: '2. When did Viet Nam join ASEAN?', a: 'On 28 July 1995.' },
      { q: '3. Name one benefit for young people.', a: 'Practising English / understanding their neighbours.' },
    ],
  },
  {
    u: 5,
    title: 'Unit 5: Hiệu ứng nhà kính & Nóng lên toàn cầu',
    text: "Greenhouse gases keep some of the sun's heat close to the Earth, which makes life possible. However, burning coal, oil and gas adds more carbon dioxide to the air. Cutting down forests makes the problem worse because fewer trees can absorb it. As a result, average temperatures rise, and floods and droughts can become more severe.",
    qs: [
      { q: '1. Why are greenhouse gases useful?', a: 'They keep the Earth warm enough so life is possible.' },
      { q: '2. Name two human causes mentioned.', a: 'Burning fossil fuels (coal, oil, gas) and deforestation (cutting down forests).' },
      { q: '3. What can become more severe?', a: 'Floods and droughts.' },
    ],
  },
  {
    u: 6,
    title: 'Unit 6: Làng dệt vải truyền thống Lim Ha',
    text: 'In a fictional village called Lim Ha, only three women still knew how to weave the traditional blue cloth. To keep the skill alive, the youth union invited them to teach on Saturdays. Students filmed each step, wrote simple instructions in two languages and sold small bags at the weekend market. The money is used to buy thread for new learners.',
    qs: [
      { q: '1. What was at risk in Lim Ha?', a: 'The traditional weaving skill (weaving traditional blue cloth).' },
      { q: '2. What did students record?', a: 'They filmed each step of weaving.' },
      { q: '3. How is the money from selling bags used?', a: 'It is used to buy thread for new learners.' },
    ],
  },
  {
    u: 7,
    title: 'Unit 7: Huy học nghề vs Mai học đại học',
    text: 'After Grade 12, Huy chose a two-year course in electrical maintenance, while his friend Mai applied to university to study economics. Huy spends most of his week in workshops and expects to start earning earlier. Mai studies more theory and will need four years. Neither path is better for everyone; the right choice depends on interests, ability and family budget.',
    qs: [
      { q: '1. What does Huy study?', a: 'Electrical maintenance (a two-year vocational course).' },
      { q: '2. How long will Mai study?', a: 'Four years.' },
      { q: '3. What does the right choice depend on?', a: 'Interests, ability, and family budget.' },
    ],
  },
  {
    u: 8,
    title: 'Unit 8: Khoa tập nấu ăn để tự lập',
    text: "When Khoa's parents started working late, he decided to cook dinner twice a week. His first meal was far too salty. He asked his grandmother for simple recipes, wrote a shopping list and set a budget. After a month, cooking no longer worried him, and he also managed his homework better because he had to plan ahead.",
    qs: [
      { q: '1. Why did Khoa start cooking?', a: 'Because his parents started working late.' },
      { q: '2. Who helped him with recipes?', a: 'His grandmother.' },
      { q: '3. What other skill improved?', a: 'Planning ahead and managing his homework better.' },
    ],
  },
  {
    u: 9,
    title: 'Unit 9: Chuyện của An & nhóm chat lớp',
    text: 'An, a student in an invented story, began receiving unkind messages in a class group chat. Although some classmates did not like them, they said nothing. Finally, one of them saved the messages, told the homeroom teacher and sat with An at lunch. The school then talked with the students involved. Small actions can make someone feel less alone.',
    qs: [
      { q: '1. Where did the unkind messages appear?', a: 'In a class group chat.' },
      { q: '2. What did one classmate do? (name two things)', a: 'Saved the messages, told the homeroom teacher, and sat with An at lunch.' },
      { q: '3. What is the main message of the story?', a: 'Small actions can make someone feel less alone.' },
    ],
  },
  {
    u: 10,
    title: 'Unit 10: Rừng ngập mặn (Mangrove forests)',
    text: 'Mangrove forests grow where rivers meet the sea. Their thick roots hold the mud and reduce the force of waves, so they help protect coastal villages. Young fish and crabs find food and shelter among the roots, while birds nest in the branches. When mangroves are cleared, both wildlife and local people may suffer.',
    qs: [
      { q: '1. Where do mangroves grow?', a: 'Where rivers meet the sea.' },
      { q: '2. How do the roots protect coastal villages?', a: 'They hold the mud and reduce the force of waves.' },
      { q: '3. Who suffers when mangroves are cleared?', a: 'Both wildlife and local people.' },
    ],
  },
];

export const ESSAY_LINKING_GROUPS = [
  {
    title: '① Liệt kê ý',
    lines: [
      'Firstly, / First of all, / To begin with,',
      'Secondly, / Moreover, / In addition,',
      'Finally, / Lastly,',
    ],
  },
  {
    title: '② Tương phản 2 mặt',
    lines: [
      'On the one hand, (Một mặt...)',
      'On the other hand, (Mặt khác...)',
      'However, / While... (Tuy nhiên / Mặc dù)',
    ],
  },
  {
    title: '③ Kết quả',
    lines: [
      'As a result, (Kết quả là...)',
      'Therefore, (Do đó...)',
      'Consequently, (Hệ quả là...)',
    ],
  },
  {
    title: '④ Ví dụ',
    lines: [
      'For example, (Ví dụ...)',
      'For instance, (Chẳng hạn...)',
      'Such as... (Như là...)',
    ],
  },
  {
    title: '⑤ Kết bài',
    lines: [
      'In conclusion, (Tóm lại...)',
      'To sum up, (Tóm lược lại...)',
      'In short, (Nói ngắn gọn...)',
    ],
  },
];

export interface EssayParagraphToken {
  text: string;
  isLinking?: boolean;
}

export interface SampleEssayParagraph {
  heading: string;
  tokens: EssayParagraphToken[];
  vi: string;
}

export const SAMPLE_ASEAN_ESSAY: SampleEssayParagraph[] = [
  {
    heading: 'Đoạn 1 — Mở bài',
    tokens: [
      { text: 'Nowadays, being a member of ASEAN is very important for Viet Nam. ' },
      { text: 'While', isLinking: true },
      { text: ' it brings many advantages, it also creates some disadvantages and challenges.' },
    ],
    vi: 'Ngày nay, việc trở thành thành viên của ASEAN rất quan trọng đối với Việt Nam. Mặc dù nó mang lại nhiều lợi ích, nhưng nó cũng tạo ra một số bất lợi và thách thức.',
  },
  {
    heading: 'Đoạn 2 — Thân bài 1 (Lợi ích)',
    tokens: [
      { text: 'On the one hand,', isLinking: true },
      { text: ' joining ASEAN has several clear benefits. ' },
      { text: 'Firstly,', isLinking: true },
      { text: ' it helps grow the economy and create more jobs for local people. Vietnamese companies can sell more products to other countries in the region. ' },
      { text: 'Secondly,', isLinking: true },
      { text: ' it gives people more chances to learn about other cultures and study abroad. ' },
      { text: 'For example,', isLinking: true },
      { text: ' Vietnamese students can join exchange programmes in Thailand or Singapore to improve their skills and make new friends.' },
    ],
    vi: 'Một mặt, gia nhập ASEAN mang lại nhiều lợi ích rõ rệt. Thứ nhất, nó giúp phát triển kinh tế và tạo thêm việc làm cho người dân địa phương. Các công ty Việt Nam có thể bán nhiều sản phẩm hơn sang các nước khác trong khu vực. Thứ hai, nó mang lại cho mọi người nhiều cơ hội học hỏi các nền văn hóa khác và đi du học. Ví dụ, học sinh Việt Nam có thể tham gia các chương trình trao đổi ở Thái Lan hoặc Singapore để cải thiện kỹ năng và kết thêm bạn mới.',
  },
  {
    heading: 'Đoạn 3 — Thân bài 2 (Bất lợi)',
    tokens: [
      { text: 'On the other hand,', isLinking: true },
      { text: ' there are some drawbacks that Viet Nam has to face. ' },
      { text: 'First,', isLinking: true },
      { text: ' there is strong competition between companies from different countries. ' },
      { text: 'As a result,', isLinking: true },
      { text: ' small Vietnamese businesses may find it hard to survive and earn money. ' },
      { text: 'Second,', isLinking: true },
      { text: ' the language barrier and cultural differences can sometimes cause difficulties in working together. ' },
      { text: 'Therefore,', isLinking: true },
      { text: ' people need to spend more time learning English and new skills.' },
    ],
    vi: 'Mặt khác, cũng có một số hạn chế mà Việt Nam phải đối mặt. Đầu tiên, có sự cạnh tranh gay gắt giữa các công ty từ các quốc gia khác nhau. Kết quả là, các doanh nghiệp nhỏ của Việt Nam có thể thấy khó tồn tại và kiếm tiền. Thứ hai, rào cản ngôn ngữ và sự khác biệt văn hóa đôi khi có thể gây khó khăn khi làm việc cùng nhau. Do đó, mọi người cần dành nhiều thời gian hơn để học tiếng Anh và các kỹ năng mới.',
  },
  {
    heading: 'Đoạn 4 — Kết bài',
    tokens: [
      { text: 'In conclusion,', isLinking: true },
      { text: ' being an ASEAN member has both good sides and challenges. We should improve our English and skills to take full advantage of this great opportunity for the future.' },
    ],
    vi: 'Tóm lại, trở thành thành viên ASEAN có cả mặt tốt và thách thức. Chúng ta nên cải thiện tiếng Anh và các kỹ năng của mình để tận dụng tối đa cơ hội tuyệt vời này cho tương lai.',
  },
];

export const ESSAY_BUILDER_DEFAULTS = {
  adv: [
    { id: 'topic', label: 'Chủ đề chính', val: 'being a member of ASEAN' },
    { id: 'a1', label: 'Lợi ích 1', val: 'helps grow the economy and create more good jobs for local people' },
    { id: 'a1e', label: 'Giải thích lợi ích 1', val: 'Vietnamese companies can sell more quality products to neighbouring countries in the region' },
    { id: 'a2', label: 'Lợi ích 2', val: 'gives young people more chances to learn about other cultures and study abroad' },
    { id: 'a2ex', label: 'Ví dụ lợi ích 2', val: 'Vietnamese students can join exchange programmes in Thailand or Singapore to improve their skills and make friends' },
    { id: 'd1', label: 'Bất lợi 1', val: 'there is strong competition between companies from different member countries' },
    { id: 'd1r', label: 'Kết quả bất lợi 1', val: 'small Vietnamese businesses may find it hard to survive and earn enough money' },
    { id: 'd2', label: 'Bất lợi 2', val: 'the language barrier and cultural differences can cause difficulties in working together' },
    { id: 'd2r', label: 'Kết quả bất lợi 2', val: 'people need to spend more time learning English and essential soft skills' },
    { id: 'adv', label: 'Lời khuyên kết bài', val: 'improve our English and skills to take full advantage of this great opportunity for the future' },
  ],
  agree: [
    { id: 'topic', label: 'Nhận định đề bài', val: 'joining ASEAN brings great opportunities for Vietnamese youth' },
    { id: 'stance', label: 'Quan điểm (agree / disagree)', val: 'agree' },
    { id: 'r1', label: 'Lý do 1', val: 'students can study abroad and join regional cultural exchange programmes across Southeast Asia to widen their horizons' },
    { id: 'r1e', label: 'Giải thích lý do 1', val: 'improve their English, build self-confidence, and develop valuable teamwork and leadership skills in real environments' },
    { id: 'r1ex', label: 'Ví dụ lý do 1', val: 'many Vietnamese students win scholarships to study in Singapore or Malaysia every single year and return with great experience' },
    { id: 'r2', label: 'Lý do 2', val: 'strong regional cooperation creates many high-paying jobs for talented young graduates in different fields' },
    { id: 'r2e', label: 'Giải thích lý do 2', val: 'international companies open more offices in Viet Nam and actively look for young workers with good skills' },
    { id: 'r2ex', label: 'Ví dụ lý do 2', val: 'graduates who speak English fluently can work in technology, tourism, or regional trade companies with good salaries' },
    { id: 'r2r', label: 'Kết quả lý do 2', val: 'young people have a brighter future and can support their families comfortably' },
    { id: 'adv', label: 'Lời khuyên kết bài', val: 'study hard, stay open-minded, and learn foreign languages to prepare for regional integration' },
  ],
};

export const ESSAY_CHECKLIST = [
  'Trả lời đúng trọng tâm đề bài',
  'Có câu chủ đề (Topic sentence) và câu kết',
  'Đúng thì và hòa hợp chủ ngữ – động từ',
  'Dùng ít nhất 1 cấu trúc ngữ pháp của Unit & từ nối',
  'Đã soát chính tả, dấu câu và đủ số từ',
];

export const ESSAY_RUBRIC = [
  { criterion: 'Nội dung (đủ ý, ví dụ)', p2: '0,75đ', p10: '3,5đ' },
  { criterion: 'Tổ chức, liên kết từ nối', p2: '0,50đ', p10: '2,5đ' },
  { criterion: 'Từ vựng & Ngữ pháp', p2: '0,50đ', p10: '2,5đ' },
  { criterion: 'Chính tả, dấu câu, độ dài', p2: '0,25đ', p10: '1,5đ' },
];
