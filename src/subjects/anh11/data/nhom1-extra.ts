import type { EnglishMcqQuestion } from './questions';

export interface QuickMapRow {
  part: string;
  signal: string;
  target: string;
}

export const NHOM1_QUICK_MAP: QuickMapRow[] = [
  { part: 'Phát âm / Trọng âm', signal: 'Gạch chân đuôi -s/-es, -ed, c/ch hoặc hỏi Primary stress', target: 'Ngữ âm & Trọng âm' },
  { part: 'Cụm động từ (Phrasal Verbs)', signal: '4 đáp án dạng: động từ + giới từ (put off, take part in, look after...)', target: '22 Phrasal Verbs' },
  { part: 'Động từ nối (Linking Verbs)', signal: 'Trước ô trống có look, sound, smell, taste, feel, stay, get, become', target: 'Ngữ pháp 3' },
  { part: 'Mệnh đề Danh từ', signal: 'Trước ô trống là believe/think/know hoặc asked me; đáp án có that, whether', target: 'Tự sinh · Mệnh đề Danh từ' },
  { part: 'Mệnh đề Quan hệ', signal: 'Trước ô trống là danh từ (người/vật/nơi chốn) hoặc dấu phẩy; đáp án who/which/whose/where', target: 'Ngữ pháp 8 · Mệnh đề Quan hệ' },
  { part: 'Mệnh đề Kết quả', signal: 'Trong câu có chữ THAT phía sau; đáp án so, such, such a, too, very', target: 'Ngữ pháp 8 · So / Such' },
  { part: 'Giao tiếp (Hội thoại)', signal: '2 người A–B nói chuyện (khen ngợi hoặc cảnh báo nguy hiểm)', target: 'Phản xạ giao tiếp' },
  { part: 'Danh động từ (V-ing)', signal: 'Đầu câu làm chủ ngữ; sau giới từ / avoid / mind; viết lại It is + adj + to V', target: 'Ngữ pháp 4' },
  { part: 'Mệnh đề Phân từ', signal: 'Ô trống đầu câu có dấu phẩy (,); rút gọn Because/As/While/After', target: 'Ngữ pháp 5' },
  { part: 'To-infinitive & Điều kiện', signal: 'Thấy the first/only/best; hoặc If, Unless, Should/Were/Had đầu câu', target: 'Ngữ pháp 6 & 7' },
  { part: 'Bài viết luận (180–200 từ)', signal: 'Topic 4 (ASEAN) hoặc Topic 5 (Global Warming), 2 mặt hoặc Agree/Disagree', target: '11 Bài mẫu Essay' },
];

export interface PvExample {
  en: string;
  vi: string;
  blankEn: string;
  keyword: string;
}

export const NHOM1_PV_EXAMPLES: Record<number, PvExample> = {
  1: { en: 'I came across an old friend at the market.', vi: 'Tôi tình cờ gặp bạn cũ ở chợ.', blankEn: 'I _______ an old friend at the market.', keyword: 'old friend at the market (tình cờ gặp)' },
  2: { en: 'She came up with a good solution.', vi: 'Cô ấy nghĩ ra một giải pháp hay.', blankEn: 'She _______ a good solution.', keyword: 'good solution (nghĩ ra giải pháp)' },
  3: { en: 'We had to put off the meeting because of rain.', vi: 'Phải hoãn cuộc họp vì mưa.', blankEn: 'We had to _______ the meeting because of rain.', keyword: 'meeting + rain (trì hoãn)' },
  4: { en: 'Firefighters quickly put out the fire.', vi: 'Lính cứu hỏa nhanh chóng dập tắt đám cháy.', blankEn: 'Firefighters quickly _______ the fire.', keyword: 'fire (dập tắt)' },
  5: { en: "I can't put up with this loud noise.", vi: 'Tôi không thể chịu đựng tiếng ồn này.', blankEn: "I can't _______ this loud noise.", keyword: 'loud noise (chịu đựng)' },
  6: { en: 'Students take part in ASEAN activities.', vi: 'Học sinh tham gia các hoạt động ASEAN.', blankEn: 'Students _______ ASEAN activities.', keyword: 'ASEAN activities (tham gia)' },
  7: { en: 'The plane took off at 7 AM.', vi: 'Máy bay cất cánh lúc 7h.', blankEn: 'The plane _______ at 7 AM.', keyword: 'plane (cất cánh)' },
  8: { en: 'Nam takes after his father.', vi: 'Nam giống bố của cậu ấy.', blankEn: 'Nam _______ his father.', keyword: 'his father (giống ai)' },
  9: { en: "Don't make up an excuse!", vi: 'Đừng bịa lý do!', blankEn: "Don't _______ an excuse!", keyword: 'excuse (bịa chuyện)' },
  10: { en: 'He worked hard to make up for lost time.', vi: 'Anh ấy làm chăm chỉ để bù đắp thời gian mất.', blankEn: 'He worked hard to _______ lost time.', keyword: 'lost time (bù đắp)' },
  11: { en: 'She got over her illness quickly.', vi: 'Cô ấy nhanh chóng vượt qua cơn bệnh.', blankEn: 'She _______ her illness quickly.', keyword: 'her illness (vượt qua)' },
  12: { en: 'I get along with all my classmates.', vi: 'Tôi hòa thuận với tất cả bạn cùng lớp.', blankEn: 'I _______ all my classmates.', keyword: 'classmates (hòa thuận với)' },
  13: { en: 'We should get rid of plastic bags.', vi: 'Chúng ta nên loại bỏ túi nilon.', blankEn: 'We should _______ plastic bags.', keyword: 'plastic bags (loại bỏ)' },
  14: { en: 'I will pay back the money tomorrow.', vi: 'Ngày mai tôi sẽ trả lại tiền.', blankEn: 'I will _______ the money tomorrow.', keyword: 'the money (trả lại tiền)' },
  15: { en: 'Your hard work will pay off.', vi: 'Sự chăm chỉ của bạn sẽ có kết quả tốt.', blankEn: 'Your hard work will _______.', keyword: 'hard work (thành công, được đền đáp)' },
  16: { en: 'You can ask for help if you need it.', vi: 'Bạn có thể xin giúp đỡ nếu cần.', blankEn: 'You can _______ help if you need it.', keyword: 'help (xin, yêu cầu)' },
  17: { en: "He didn't turn up at the party.", vi: 'Anh ấy không xuất hiện ở bữa tiệc.', blankEn: "He didn't _______ at the party.", keyword: 'at the party (xuất hiện)' },
  18: { en: 'She turned down the job offer.', vi: 'Cô ấy từ chối lời mời làm việc.', blankEn: 'She _______ the job offer.', keyword: 'job offer (từ chối)' },
  19: { en: 'Water turns into ice when it freezes.', vi: 'Nước biến thành băng khi đóng đá.', blankEn: 'Water _______ ice when it freezes.', keyword: 'ice when it freezes (biến thành)' },
  20: { en: 'My sister looks after the baby.', vi: 'Chị tôi chăm sóc em bé.', blankEn: 'My sister _______ the baby.', keyword: 'the baby (chăm sóc)' },
  21: { en: 'Look up this new word in the dictionary.', vi: 'Tra từ mới này trong từ điển.', blankEn: '_______ this new word in the dictionary.', keyword: 'dictionary (tra cứu)' },
  22: { en: 'I look forward to seeing you soon.', vi: 'Tôi mong chờ sớm gặp bạn.', blankEn: 'I _______ seeing you soon.', keyword: '+ V-ing (mong chờ)' },
};

export const NHOM1_MCQS: EnglishMcqQuestion[] = [
  {
    id: 'n1-q1',
    partId: 'noun_clause',
    unitId: 'u4',
    category: 'Mệnh đề Danh từ (Nhóm 1)',
    q: 'I believe _______ joining ASEAN brings many benefits to Viet Nam.',
    opts: ['what', 'that', 'which', 'who'],
    ans: 1,
    hint: 'Trước ô trống là động từ "believe" (tin rằng) + phía sau là mệnh đề đủ S + V.',
    solution: {
      cue: 'Động từ believe + mệnh đề khẳng định đủ nghĩa.',
      rule: 'S + believe / think / know / hope + THAT + S + V.',
      detail: 'Sau believe cần liên từ "that" (rằng) để dẫn mệnh đề danh từ.',
      trap: 'Không chọn "which/who" vì trước ô trống là động từ, không phải danh từ.',
    },
  },
  {
    id: 'n1-q2',
    partId: 'noun_clause',
    unitId: 'u4',
    category: 'Mệnh đề Danh từ (Nhóm 1)',
    q: 'She asked me _______ I wanted to join the cultural exchange programme.',
    opts: ['whether', 'that', 'which', 'what'],
    ans: 0,
    hint: 'Trước ô trống là câu hỏi gián tiếp "asked me" (hỏi liệu rằng).',
    solution: {
      cue: 'Cụm "asked me" dẫn câu hỏi Yes/No gián tiếp.',
      rule: 'S + asked me / wondered + WHETHER / IF + S + V.',
      detail: 'Câu tường thuật câu hỏi Yes/No luôn dùng whether hoặc if.',
      trap: 'Không dùng "that" sau động từ asked/wondered.',
    },
  },
  {
    id: 'n1-q3',
    partId: 'relative_clause',
    unitId: 'u4',
    category: 'Mệnh đề Quan hệ (Nhóm 1)',
    q: 'Ha Long Bay, _______ is a UNESCO World Heritage Site, attracts millions of tourists.',
    opts: ['that', 'who', 'which', 'where'],
    ans: 2,
    hint: 'Có dấu phẩy (,) trước ô trống → loại ngay "that". Sau ô trống là động từ "is".',
    solution: {
      cue: 'Địa danh (vật) + dấu phẩy (,) + động từ "is".',
      rule: 'Mệnh đề quan hệ không xác định (có dấu phẩy) bắt buộc dùng WHICH cho vật.',
      detail: 'Vịnh Hạ Long là vật/địa danh làm chủ ngữ của "is" → chọn which.',
      trap: 'Cấm dùng "that" sau dấu phẩy; không dùng "where" vì thiếu chủ ngữ sau ô trống.',
    },
  },
  {
    id: 'n1-q4',
    partId: 'relative_clause',
    unitId: 'u4',
    category: 'Mệnh đề Quan hệ (Nhóm 1)',
    q: 'The student _______ won the scholarship to Singapore is my classmate.',
    opts: ['which', 'who', 'whose', 'whom'],
    ans: 1,
    hint: 'Trước ô trống là người ("student"), sau ô trống là động từ ("won").',
    solution: {
      cue: 'Danh từ chỉ người + ô trống + động từ.',
      rule: 'NGƯỜI + WHO + V.',
      detail: '"The student" là người làm chủ ngữ của động từ "won" → chọn who.',
      trap: 'Không chọn "whom" vì sau ô trống là động từ, không phải S + V.',
    },
  },
  {
    id: 'n1-q7',
    partId: 'relative_clause',
    unitId: 'u4',
    category: 'Mệnh đề Quan hệ (Nhóm 1)',
    q: 'That is the village _______ many traditional handicrafts are made.',
    opts: ['which', 'who', 'where', 'whose'],
    ans: 2,
    hint: 'Trước ô trống là nơi chốn ("village"), phía sau là câu đủ nghĩa (S + V bị động).',
    solution: {
      cue: 'Nơi chốn + S + V (đủ nghĩa).',
      rule: 'NƠI CHỐN + WHERE + S + V.',
      detail: '"many traditional handicrafts are made" đã đủ thành phần → chọn where.',
      trap: 'Chỉ chọn "which" khi sau ô trống thiếu S hoặc O (hoặc có giới từ "in which").',
    },
  },
  {
    id: 'n1-q8',
    partId: 'relative_clause',
    unitId: 'u4',
    category: 'Mệnh đề Quan hệ (Nhóm 1)',
    q: 'I met a tourist _______ camera was broken during the trip.',
    opts: ['who', 'whom', 'whose', 'which'],
    ans: 2,
    hint: 'Ngay sau ô trống là danh từ trần "camera" chỉ sở hữu (máy ảnh của du khách).',
    solution: {
      cue: 'Danh từ + ô trống + danh từ trần (camera).',
      rule: 'N + WHOSE + N + V (biểu thị sở hữu "của ai").',
      detail: '"the tourist\'s camera" → thay bằng whose camera.',
      trap: 'Đừng nhầm chọn "who" chỉ vì phía trước là người.',
    },
  },
  {
    id: 'n1-q9',
    partId: 'result_clause',
    unitId: 'u4',
    category: 'Mệnh đề Kết quả (Nhóm 1)',
    q: 'The competition in the region is _______ strong that small businesses find it hard to survive.',
    opts: ['so', 'such', 'too', 'very'],
    ans: 0,
    hint: 'Phía sau có chữ "that" → loại "too", "very". Giữa ô trống và "that" chỉ có 1 tính từ.',
    solution: {
      cue: 'Có "that" + 1 tính từ đơn lẻ "strong".',
      rule: 'SO + adj / adv + THAT + mệnh đề.',
      detail: 'Không có danh từ sau "strong" → chọn so.',
      trap: 'Thấy "that" là gạch ngay too, very, enough.',
    },
  },
  {
    id: 'n1-q10',
    partId: 'result_clause',
    unitId: 'u4',
    category: 'Mệnh đề Kết quả (Nhóm 1)',
    q: 'It was _______ an important event that leaders from ten countries attended it.',
    opts: ['so', 'such', 'such a', 'very'],
    ans: 1,
    hint: 'Sau ô trống đã có sẵn "an important event" (mạo từ an + tính từ + danh từ).',
    solution: {
      cue: 'Có "that" + cụm danh từ đã có mạo từ "an".',
      rule: 'SUCH + (a/an) + adj + N + THAT.',
      detail: 'Đã có sẵn "an" phía sau → chỉ chọn "such" (không chọn "such a").',
      trap: 'Tránh lỗi lặp 2 mạo từ "such a an".',
    },
  },
  {
    id: 'n1-q11',
    partId: 'result_clause',
    unitId: 'u4',
    category: 'Mệnh đề Kết quả (Nhóm 1)',
    q: 'He speaks English _______ fluently that everyone thinks he studied abroad.',
    opts: ['such', 'so', 'too', 'such a'],
    ans: 1,
    hint: 'Giữa ô trống và "that" chỉ có 1 trạng từ "fluently".',
    solution: {
      cue: 'Có "that" + trạng từ đơn lẻ "fluently".',
      rule: 'SO + adj / adv + THAT.',
      detail: '"fluently" là trạng từ, không có danh từ theo sau → chọn so.',
      trap: 'Đừng nhầm chỉ dùng "so" với tính từ — trạng từ cũng dùng "so".',
    },
  },
  {
    id: 'n1-q12',
    partId: 'result_clause',
    unitId: 'u4',
    category: 'Mệnh đề Kết quả (Nhóm 1)',
    q: 'Viet Nam has _______ beautiful landscapes that foreign visitors love returning here.',
    opts: ['so', 'such', 'such a', 'too'],
    ans: 1,
    hint: 'Danh từ "landscapes" ở dạng SỐ NHIỀU (đuôi -s) + có "that".',
    solution: {
      cue: 'Cụm danh từ số nhiều "beautiful landscapes" + that.',
      rule: 'SUCH + adj + N(số nhiều / không đếm được) + THAT.',
      detail: 'Danh từ số nhiều không đi với "a/an" → chọn such.',
      trap: 'Gạch ngay "such a" khi thấy danh từ có đuôi -s.',
    },
  },
];

export interface ModelEssay11 {
  id: string;
  topic: 'Topic 4: ASEAN' | 'Topic 5: Global Warming';
  frame: 'KHUNG 1' | 'KHUNG 2';
  title: string;
  prompt: string;
  body: string;
  summaryVi: string;
}

export const MODEL_ESSAYS_11: ModelEssay11[] = [
  {
    id: 'e-t4-0',
    topic: 'Topic 4: ASEAN',
    frame: 'KHUNG 1',
    title: 'Bài mẫu gốc: Lợi ích & bất lợi khi Việt Nam là thành viên ASEAN',
    prompt: 'Write an essay (180–200 words) about the advantages and disadvantages of Viet Nam being a member of ASEAN.',
    body: `Nowadays, being a member of ASEAN is very important for Viet Nam. While it brings many advantages, it also creates some disadvantages and challenges.

On the one hand, joining ASEAN has several clear benefits. Firstly, it helps grow the economy and create more jobs for local people. Vietnamese companies can sell more products to other countries in the region. Secondly, it gives people more chances to learn about other cultures and study abroad. For example, Vietnamese students can join exchange programmes in Thailand or Singapore to improve their skills and make new friends.

On the other hand, there are some drawbacks that Viet Nam has to face. First, there is strong competition between companies from different countries. As a result, small Vietnamese businesses may find it hard to survive and earn money. Second, the language barrier and cultural differences can sometimes cause difficulties in working together. Therefore, people need to spend more time learning English and new skills.

In conclusion, being an ASEAN member has both good sides and challenges. We should improve our English and skills to take full advantage of this great opportunity for the future.`,
    summaryVi: 'Lợi ích (phát triển kinh tế & tạo việc làm; học hỏi văn hóa & du học) – Bất lợi (cạnh tranh gay gắt khó cho doanh nghiệp nhỏ; rào cản ngôn ngữ & khác biệt văn hóa).',
  },
  {
    id: 'e-t4-1',
    topic: 'Topic 4: ASEAN',
    frame: 'KHUNG 1',
    title: 'Bài 1: Du học hoặc làm việc tại một nước ASEAN khác',
    prompt: 'Write an essay (180–200 words) about the advantages and disadvantages of studying or working in another ASEAN country.',
    body: `Nowadays, studying or working in another ASEAN country is very popular for young people in Viet Nam. This essay will discuss both the main advantages and disadvantages of this trend.

On the one hand, living in another ASEAN country brings many benefits. Firstly, it gives students and workers great chances to join cultural exchange activities. This helps them have eye-opening experiences and learn about different traditions. Secondly, it helps young people improve their English and leadership skills. For example, Vietnamese students in Singapore or Thailand can meet international friends and become more qualified for future jobs.

On the other hand, there are also some drawbacks. First, there is often a big language barrier and many cultural differences in daily life. As a result, many people may feel lonely or find it hard to communicate at first. Second, living abroad can be expensive for students and young workers. Therefore, they have to work very hard to pay for their daily needs.

In conclusion, studying or working in another ASEAN country clearly has both good sides and challenges. We should carefully prepare our English and essential life skills before deciding to go abroad.`,
    summaryVi: 'Lợi ích (giao lưu văn hóa mở mang tầm mắt; cải thiện tiếng Anh & kỹ năng lãnh đạo) – Bất lợi (rào cản ngôn ngữ/văn hóa gây cô đơn; chi phí sinh hoạt đắt đỏ).',
  },
  {
    id: 'e-t4-2',
    topic: 'Topic 4: ASEAN',
    frame: 'KHUNG 1',
    title: 'Bài 2: Tham gia chương trình tình nguyện thanh niên ASEAN',
    prompt: 'Write an essay (180–200 words) about the advantages and disadvantages of taking part in ASEAN youth volunteer programmes.',
    body: `Nowadays, taking part in ASEAN youth volunteer programmes is very important for students in Viet Nam. This essay will discuss both the main benefits and challenges of these activities.

On the one hand, joining these programmes brings many clear benefits. Firstly, it helps young people contribute to the community and support people in need. This helps promote peace and friendship among countries in the region. Secondly, it is an eye-opening experience that teaches students useful skills. For example, volunteers can improve their teamwork and leadership skills when they organize local events with friends from other ASEAN nations.

On the other hand, there are also some drawbacks. First, volunteer activities take a lot of time and energy every week. As a result, some students may find it hard to balance their schoolwork and volunteer duties. Second, working with people from different cultural backgrounds can sometimes cause misunderstandings. Therefore, young volunteers need to be very patient and respectful towards others.

In conclusion, taking part in ASEAN youth volunteer programmes has both good sides and challenges. We should manage our time well so we can join these meaningful activities.`,
    summaryVi: 'Lợi ích (đóng góp cộng đồng & thúc đẩy hòa bình; rèn kỹ năng làm việc nhóm/lãnh đạo) – Bất lợi (tốn thời gian khó cân bằng việc học; dễ hiểu lầm do khác biệt văn hóa).',
  },
  {
    id: 'e-t4-3',
    topic: 'Topic 4: ASEAN',
    frame: 'KHUNG 2',
    title: 'Bài 3: Gia nhập ASEAN mang lại nhiều lợi ích hơn thách thức',
    prompt: 'It is often argued that being a member of ASEAN brings more benefits than challenges to Viet Nam. Do you agree or disagree?',
    body: `It is often argued that being a member of ASEAN brings more benefits than challenges to Viet Nam. From my perspective, I completely agree with this view for two main reasons.

Firstly, joining ASEAN strongly helps Viet Nam grow its economy and create more jobs for local people. In other words, Vietnamese companies can easily sell their products to neighboring countries in the region. For example, agricultural products like rice and coffee from Viet Nam are now very popular in many ASEAN markets, which brings a lot of money to our country.

Secondly, being part of the ASEAN community promotes peace and cultural exchange. Young Vietnamese people have more chances to take part in regional events, study abroad, and learn from other cultures. As a result, they can develop leadership skills and become more qualified for the global job market.

In conclusion, for the reasons mentioned above, I firmly believe that joining ASEAN brings far more advantages than drawbacks to Viet Nam. We should continue to improve our skills and English to make the best use of this opportunity.`,
    summaryVi: 'Đồng ý vì 2 lý do: (1) Phát triển kinh tế & tạo việc làm (xuất khẩu gạo, cà phê); (2) Thúc đẩy hòa bình & giao lưu văn hóa cho giới trẻ.',
  },
  {
    id: 'e-t4-4',
    topic: 'Topic 4: ASEAN',
    frame: 'KHUNG 2',
    title: 'Bài 4: Tiếng Anh là kỹ năng quan trọng nhất trong cộng đồng ASEAN',
    prompt: 'Some people believe that English is the most important skill for Vietnamese students to succeed in the ASEAN community. Do you agree or disagree?',
    body: `It is often argued that English is the most important skill for Vietnamese students to succeed in the ASEAN community. From my perspective, I completely agree with this view for two main reasons.

Firstly, English is the official working language of ASEAN, so it helps break down the language barrier between different nations. In other words, students who speak English well can easily communicate and make friends with people from other countries. For example, when Vietnamese youth take part in ASEAN cultural exchange programmes, they use English to share ideas and promote Vietnamese culture.

Secondly, being good at English opens up many great study and job opportunities in the region. Companies in ASEAN always look for qualified workers who can communicate clearly with international partners. Therefore, students with strong English skills can easily win scholarships or get high-paying jobs in countries like Singapore or Thailand.

In conclusion, for the reasons mentioned above, I firmly believe that English is the key to success in the ASEAN community. We should practice speaking and reading English every day to prepare for our future.`,
    summaryVi: 'Đồng ý vì 2 lý do: (1) Tiếng Anh là ngôn ngữ làm việc chính giúp phá vỡ rào cản ngôn ngữ; (2) Mở rộng cơ hội học bổng và việc làm lương cao.',
  },
  {
    id: 'e-t4-5',
    topic: 'Topic 4: ASEAN',
    frame: 'KHUNG 2',
    title: 'Bài 5: Giới trẻ nên tích cực tham gia hoạt động cộng đồng ASEAN',
    prompt: 'Young people should actively participate in ASEAN community activities. Do you agree or disagree?',
    body: `It is often argued that young people should actively participate in ASEAN community activities. From my perspective, I completely agree with this view for two main reasons.

Firstly, joining these regional activities helps students develop essential soft skills for their future careers. This helps them become much more confident, independent, and better at solving daily problems. For example, when young people take part in ASEAN youth forums or volunteer camps, they can practice their leadership skills and learn how to work well in international teams.

Secondly, participating in regional activities gives students eye-opening experiences about different cultures and traditions across Southeast Asia. They can meet peers from neighboring countries and learn to respect cultural differences. As a result, they can contribute to building a stronger, more united, and peaceful ASEAN community for everyone.

In conclusion, for the reasons mentioned above, I firmly believe that young people should join ASEAN community activities as much as possible. We should encourage schools to organize more regional exchange events for students.`,
    summaryVi: 'Đồng ý vì 2 lý do: (1) Phát triển kỹ năng mềm (tự tin, lãnh đạo, làm việc nhóm); (2) Mở mang tầm mắt về văn hóa và xây dựng cộng đồng ASEAN đoàn kết.',
  },
  {
    id: 'e-t5-6',
    topic: 'Topic 5: Global Warming',
    frame: 'KHUNG 1',
    title: 'Bài 6: Sử dụng năng lượng tái tạo',
    prompt: 'Write an essay (180–200 words) about the advantages and disadvantages of using renewable energy.',
    body: `Nowadays, using renewable energy such as solar and wind power is very important for our country. This essay will discuss both the main advantages and disadvantages of this energy source.

On the one hand, renewable energy brings many clear benefits for the environment. Firstly, it does not produce harmful greenhouse gases when making electricity. This helps reduce our carbon footprint and slow down global warming. Secondly, renewable energy sources are natural and will never run out. For example, Viet Nam has plenty of sunlight and wind, so we can use them for a long time without worrying about energy shortages.

On the other hand, there are also some drawbacks. First, building solar panels and wind turbines is very expensive at the beginning. As a result, many poor countries and small businesses find it hard to afford them. Second, renewable energy depends heavily on the weather. Therefore, we cannot produce enough electricity on cloudy days or when there is no wind.

In conclusion, using renewable energy clearly has both good sides and challenges. We should invest more in green technology to protect our planet.`,
    summaryVi: 'Lợi ích (không thải khí nhà kính; nguồn tự nhiên không cạn kiệt) – Bất lợi (chi phí lắp đặt ban đầu đắt đỏ; phụ thuộc vào thời tiết).',
  },
  {
    id: 'e-t5-7',
    topic: 'Topic 5: Global Warming',
    frame: 'KHUNG 1',
    title: 'Bài 7: Cắt giảm nhiên liệu hóa thạch',
    prompt: 'Write an essay (180–200 words) about the advantages and disadvantages of cutting down on fossil fuels.',
    body: `Nowadays, cutting down on fossil fuels like coal, oil, and gas is very important for the whole world. This essay will discuss its main benefits and challenges.

On the one hand, reducing fossil fuels brings many great benefits. Firstly, it significantly lowers greenhouse gas emissions in the atmosphere. This helps fight climate change and prevents the sea level from rising too fast. Secondly, it makes the air in big cities much cleaner and safer for everyone. For example, when fewer people burn coal and petrol, children and older people have fewer breathing problems.

On the other hand, there are also some drawbacks. First, many factories and vehicles still rely on fossil fuels to operate every day. As a result, stopping their use too quickly can hurt the economy and cause job losses. Second, changing to clean energy requires a lot of money and new infrastructure. Therefore, developing countries may face financial difficulties during this change.

In conclusion, cutting down on fossil fuels has both good sides and challenges. We should reduce them step by step while developing renewable energy.`,
    summaryVi: 'Lợi ích (giảm khí thải & nước biển dâng; không khí sạch hơn) – Bất lợi (ảnh hưởng kinh tế/mất việc vì nhà máy còn phụ thuộc; tốn tiền đổi mới hạ tầng).',
  },
  {
    id: 'e-t5-8',
    topic: 'Topic 5: Global Warming',
    frame: 'KHUNG 2',
    title: 'Bài 8: Học sinh có thể góp phần giảm sự nóng lên toàn cầu',
    prompt: 'Some people think that students can play an important role in reducing global warming. Do you agree or disagree?',
    body: `It is often argued that students can play an important role in reducing global warming. From my perspective, I completely agree with this view for two main reasons.

Firstly, students can reduce their own carbon footprint through simple daily habits at home and at school. In other words, small green actions by millions of students can make a huge difference for our planet. For example, they can turn off lights when leaving a room, cycle to school instead of using motorbikes, and avoid single-use plastic bags.

Secondly, young people are great at spreading awareness about climate change to their families and local communities. They can join green clubs, plant more trees, and share useful information about protecting the environment on social media. As a result, more people will understand the dangers of greenhouse gas emissions and start living greener lives.

In conclusion, for the reasons mentioned above, I firmly believe that students can do a lot to fight global warming. We should start taking green actions today to save our future.`,
    summaryVi: 'Đồng ý vì 2 lý do: (1) Giảm dấu chân carbon qua thói quen nhỏ hằng ngày (tắt đèn, đi xe đạp, bỏ túi nilon); (2) Lan tỏa nhận thức cho gia đình và cộng đồng.',
  },
  {
    id: 'e-t5-9',
    topic: 'Topic 5: Global Warming',
    frame: 'KHUNG 2',
    title: 'Bài 9: Dùng phương tiện công cộng thay xe cá nhân để giảm khí thải',
    prompt: 'Using public transport instead of private vehicles is the best way to reduce greenhouse gas emissions. Do you agree or disagree?',
    body: `It is often argued that using public transport instead of private vehicles is the best way to reduce greenhouse gas emissions. From my perspective, I completely agree with this view for two main reasons.

Firstly, public transport like buses and trains can carry a large number of passengers at the same time. In other words, it helps cut down on the number of cars and motorbikes burning fossil fuels on the road. For example, one full bus can replace dozens of private cars, which greatly lowers air pollution and slows down global warming.

Secondly, encouraging people to use public transport reduces traffic jams in big cities. When vehicles do not get stuck in traffic for hours, they waste much less petrol and release fewer harmful gases. Therefore, city air becomes cleaner, and people can also save money on fuel every month.

In conclusion, for the reasons mentioned above, I firmly believe that choosing public transport is an effective way to fight climate change. We should use buses or trains more often to protect the environment.`,
    summaryVi: 'Đồng ý vì 2 lý do: (1) Chở được nhiều người giúp giảm lượng xe đốt nhiên liệu hóa thạch; (2) Giảm kẹt xe nên ít tốn xăng và ít xả khí độc hơn.',
  },
  {
    id: 'e-t5-10',
    topic: 'Topic 5: Global Warming',
    frame: 'KHUNG 2',
    title: 'Bài 10: Chính phủ nên cấm chặt phá rừng nghiêm ngặt',
    prompt: 'Governments should strictly ban deforestation to fight climate change. Do you agree or disagree?',
    body: `It is often argued that governments should strictly ban deforestation to fight climate change. From my perspective, I completely agree with this view for two main reasons.

Firstly, forests play a vital role in absorbing carbon dioxide and producing fresh oxygen for the Earth. In other words, trees act like natural air cleaners that keep our planet cool and healthy. For example, when huge areas of forests are cut down for farming or wood, a massive amount of greenhouse gas is released into the air, making global warming much worse.

Secondly, stopping deforestation helps protect wildlife and prevent dangerous natural disasters. Trees hold the soil together and absorb heavy rainwater during big storms. As a result, banning illegal logging reduces serious floods and landslides, which keeps local communities safe from extreme weather caused by climate change.

In conclusion, for the reasons mentioned above, I firmly believe that governments must stop deforestation immediately. We should also plant more trees to restore our forests and protect the Earth.`,
    summaryVi: 'Đồng ý vì 2 lý do: (1) Rừng hấp thụ CO2 và làm mát Trái Đất; (2) Ngăn thiên tai (lũ lụt, sạt lở đất) và bảo vệ động vật hoang dã.',
  },
];
