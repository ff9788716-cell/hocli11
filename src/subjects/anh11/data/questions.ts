export interface EnglishSolution4Steps {
  cue: string;
  rule: string;
  detail: string;
  trap: string;
}

export interface EnglishMcqQuestion {
  id: string;
  partId: string;
  unitId: string;
  category: string;
  q: string;
  vi?: string;
  opts: [string, string, string, string];
  posHints?: [string, string, string, string];
  ans: number;
  hint: string;
  solution: EnglishSolution4Steps;
}

export interface EnglishRewriteQuestion {
  id: string;
  partId: string;
  unitId: string;
  category: string;
  q: string;
  promptHint: string;
  acceptedAnswers: string[];
  hint: string;
  solution: EnglishSolution4Steps;
}

function mkSol(cue: string, rule: string, detail: string, trap: string): EnglishSolution4Steps {
  return { cue, rule, detail, trap };
}

export const ENGLISH_MCQ_QUESTIONS: EnglishMcqQuestion[] = [
  // === P1: Ngữ âm & Trọng âm (13 câu đề cương) ===
  {
    id: 'p1_1', partId: 'p1', unitId: 'u6', category: 'Ngữ âm & Trọng âm',
    q: "Which word has a different underlined vowel sound? (Chữ 'e')",
    opts: ['h[e]ritage', 'pr[e]serve', '[e]nergy', 'f[e]stival'], ans: 1,
    hint: "Đọc to từng từ và chú ý âm /e/ ngắn hay /ɪ/, /ɜː/ ở chữ 'e'.",
    solution: mkSol('Xét chữ e được đánh dấu.', "pre'serve có âm 'e' đầu yếu /ɪ/ (âm nhấn là /ɜː/); các từ còn lại đọc rõ /e/.", 'heritage /ˈherɪtɪdʒ/, energy /ˈenədʒi/, festival /ˈfestɪvl/.', 'Đừng nhìn mặt chữ giống nhau mà đoán âm giống nhau.'),
  },
  {
    id: 'p1_2', partId: 'p1', unitId: 'u5', category: 'Ngữ âm & Trọng âm',
    q: "Which word has a different underlined consonant sound? (Chữ 'c')",
    opts: ['[c]arbon', '[c]limate', '[c]ulture', '[c]enter'], ans: 3,
    hint: "Nhớ quy tắc chữ 'c' trước e, i, y.",
    solution: mkSol("Chữ 'c' đứng trước nguyên âm 'e' ở từ center.", "'c' đọc /s/ trước e, i, y; đọc /k/ trước các chữ còn lại.", 'carbon, climate, culture đọc /k/; center đọc /s/.', 'Ghi nhớ mẹo: ce, ci, cy → /s/.'),
  },
  {
    id: 'p1_3', partId: 'p1', unitId: 'u5', category: 'Ngữ âm & Trọng âm',
    q: 'Primary stress:', opts: ['promote', 'protect', 'climate', 'reduce'], ans: 2,
    hint: 'Phân biệt từ loại: danh từ hay động từ 2 âm tiết.',
    solution: mkSol('4 từ đều có 2 âm tiết.', 'Danh từ 2 âm tiết thường nhấn âm 1; động từ nhấn âm 2.', "'climate (N) âm 1; pro'mote, pro'tect, re'duce (V) âm 2.", 'Luôn kiểm tra từ loại trước khi đánh dấu trọng âm.'),
  },
  {
    id: 'p1_4', partId: 'p1', unitId: 'u5', category: 'Ngữ âm & Trọng âm',
    q: 'Primary stress:', opts: ['heritage', 'pollution', 'natural', 'festival'], ans: 1,
    hint: 'Chú ý đuôi -tion.',
    solution: mkSol('Từ pollution có đuôi -tion.', 'Từ tận cùng -tion nhấn ngay âm tiết trước nó.', "po'llution âm 2; 'heritage, 'natural, 'festival âm 1.", 'Đuôi -tion/-sion luôn kéo trọng âm về sát trước nó.'),
  },
  {
    id: 'p1_5', partId: 'p1', unitId: 'u3', category: 'Ngữ âm & Trọng âm',
    q: 'Primary stress:', opts: ['urban', 'global', 'carbon', 'promote'], ans: 3,
    hint: 'Tìm động từ duy nhất trong 4 từ.',
    solution: mkSol('3 từ là tính/danh từ, 1 từ là động từ.', 'Động từ 2 âm tiết thường nhấn âm 2.', "pro'mote âm 2; 'urban, 'global, 'carbon âm 1.", 'Nhận diện đúng từ loại là chọn ngay.'),
  },
  {
    id: 'p1_6', partId: 'p1', unitId: 'u6', category: 'Ngữ âm & Trọng âm',
    q: 'Primary stress:', opts: ['suffer', 'extend', 'limit', 'damage'], ans: 1,
    hint: 'Nhớ 3 động từ ngoại lệ nhấn âm 1.',
    solution: mkSol('Cả 4 đều là động từ 2 âm tiết.', "'suffer, 'limit, 'damage là ngoại lệ nhấn âm 1.", "ex'tend nhấn âm 2 đúng quy tắc động từ.", 'Rất hay bẫy ngoại lệ suffer/limit/damage/visit.'),
  },
  {
    id: 'p1_7', partId: 'p1', unitId: 'u5', category: 'Ngữ âm & Trọng âm',
    q: 'Primary stress:', opts: ['emission', 'pollution', 'energy', 'solution'], ans: 2,
    hint: 'Tìm từ không có đuôi -tion/-sion.',
    solution: mkSol('3 từ có đuôi -tion/-sion, 1 từ đuôi -y.', 'Đuôi -y (3 âm tiết) thường nhấn âm 1.', "'energy âm 1; e'mission, po'llution, so'lution âm 2.", 'Nhìn hậu tố trước khi đọc.'),
  },
  {
    id: 'p1_8', partId: 'p1', unitId: 'u4', category: 'Ngữ âm & Trọng âm',
    q: 'Primary stress:', opts: ['celebrate', 'organize', 'medical', 'volunteer'], ans: 3,
    hint: 'Nhớ quy tắc đuôi -eer.',
    solution: mkSol('volunteer có hậu tố -eer.', 'Từ tận cùng -eer nhận trọng âm ngay chính nó.', "volun'teer âm 3; 'celebrate, 'organize, 'medical âm 1.", 'Các đuôi -eer, -ee, -ese thường nhấn chính mình.'),
  },
  {
    id: 'p1_9', partId: 'p1', unitId: 'u1', category: 'Ngữ âm & Trọng âm',
    q: 'Primary stress:', opts: ['balance', 'habit', 'adapt', 'climate'], ans: 2,
    hint: 'Tìm động từ 2 âm tiết.',
    solution: mkSol('adapt là động từ, 3 từ còn lại là danh từ.', 'Động từ nhấn âm 2, danh từ nhấn âm 1.', "a'dapt âm 2; 'balance, 'habit, 'climate âm 1.", 'Chú ý tiền tố a- thường không nhận trọng âm.'),
  },
  {
    id: 'p1_10', partId: 'p1', unitId: 'u5', category: 'Ngữ âm & Trọng âm',
    q: 'Primary stress:', opts: ['reduce', 'protect', 'promote', 'fossil'], ans: 3,
    hint: 'Tìm danh/tính từ duy nhất.',
    solution: mkSol('3 động từ, 1 danh/tính từ.', "'fossil nhấn âm 1; động từ còn lại nhấn âm 2.", "re'duce, pro'tect, pro'mote âm 2.", 'Nhớ bộ reduce/protect/promote đều âm 2.'),
  },
  {
    id: 'p1_11', partId: 'p1', unitId: 'u6', category: 'Ngữ âm & Trọng âm',
    q: 'Primary stress:', opts: ['solution', 'tradition', 'festival', 'community'], ans: 2,
    hint: 'Đuôi -tion/-ity kéo trọng âm về âm 2.',
    solution: mkSol('3 từ có đuôi -tion / -ity.', 'Đuôi -tion và -ity nhấn âm ngay trước nó.', "'festival âm 1; so'lution, tra'dition, com'munity âm 2.", 'Đừng đếm ngược nhầm ở community (4 âm tiết).'),
  },
  {
    id: 'p1_12', partId: 'p1', unitId: 'u7', category: 'Ngữ âm & Trọng âm',
    q: 'Primary stress:', opts: ['heritage', 'engineer', 'natural', 'history'], ans: 1,
    hint: 'Hậu tố -eer luôn nhấn chính nó.',
    solution: mkSol('engineer có đuôi -eer.', 'Đuôi -eer nhấn âm cuối (âm 3).', "engi'neer âm 3; 'heritage, 'natural, 'history âm 1.", 'Cặp hay thi: volunteer, engineer.'),
  },
  {
    id: 'p1_13', partId: 'p1', unitId: 'u6', category: 'Ngữ âm & Trọng âm',
    q: 'Primary stress:', opts: ['agree', 'preserve', 'local', 'develop'], ans: 2,
    hint: 'Tìm tính từ 2 âm tiết.',
    solution: mkSol('local là tính từ 2 âm tiết.', "Tính từ 2 âm tiết nhấn âm 1: 'local.", "a'gree, pre'serve, de'velop nhấn âm 2.", 'develop có 3 âm tiết, nhấn âm 2.'),
  },

  // === P2: Linking Verbs (10 câu đề cương) ===
  {
    id: 'p2_1', partId: 'p2', unitId: 'u3', category: 'Linking Verbs',
    q: 'The soup smells ________. Did you add some fresh herbs?',
    opts: ['deliciously', 'delicious', 'well', 'wonderfully'], posHints: ['Adv', 'Adj', 'Adv', 'Adv'], ans: 1,
    hint: 'Sau "smells" (động từ nối) chọn Tính từ.',
    solution: mkSol('Động từ nối "smells".', 'Linking Verb + Adj (không đuôi -ly).', 'delicious là tính từ duy nhất; nghĩa: món súp có mùi thơm ngon.', 'Tránh chọn trạng từ deliciously/wonderfully.'),
  },
  {
    id: 'p2_2', partId: 'p2', unitId: 'u3', category: 'Linking Verbs',
    q: 'The student looked ________ after he heard the exam results.',
    opts: ['sadly', 'sadness', 'sad', 'more sadly'], posHints: ['Adv', 'N', 'Adj', 'Adv'], ans: 2,
    hint: '"looked" ở đây nghĩa là "trông có vẻ".',
    solution: mkSol('Động từ nối "looked".', 'look (trông có vẻ) + Adj.', 'sad là tính từ: trông buồn.', 'Chỉ dùng sadly khi "look at sb" là hành động nhìn.'),
  },
  {
    id: 'p2_3', partId: 'p2', unitId: 'u3', category: 'Linking Verbs',
    q: "Your plan sounds ________. Let's start it soon.",
    opts: ['interesting', 'interestingly', 'interest', 'interestedly'], posHints: ['Adj', 'Adv', 'N/V', 'Adv'], ans: 0,
    hint: '"sounds" = nghe có vẻ + Adj.',
    solution: mkSol('Động từ nối "sounds".', 'sound + Adj (mô tả sự vật dùng -ing).', 'interesting là tính từ đúng: kế hoạch nghe thú vị.', 'Không dùng interestingly sau sounds.'),
  },
  {
    id: 'p2_4', partId: 'p2', unitId: 'u3', category: 'Linking Verbs',
    q: 'He stayed ________ despite the difficult situation.',
    opts: ['calmly', 'calmness', 'calm', 'calming'], posHints: ['Adv', 'N', 'Adj (bình tĩnh)', 'Adj (làm dịu)'], ans: 2,
    hint: 'stay + Adj = giữ trạng thái gì.',
    solution: mkSol('Động từ nối "stayed".', 'stay + Adj.', 'calm nghĩa là bình tĩnh (phù hợp người).', 'Phân biệt calm (bình tĩnh) và calming (có tác dụng làm dịu).'),
  },
  {
    id: 'p2_5', partId: 'p2', unitId: 'u3', category: 'Linking Verbs',
    q: 'The weather is getting ________ as winter approaches.',
    opts: ['coldly', 'cold', 'coldness', 'more coldly'], posHints: ['Adv', 'Adj', 'N', 'Adv'], ans: 1,
    hint: 'get = trở nên + Adj.',
    solution: mkSol('Cụm "is getting" = đang trở nên.', 'get/become + Adj.', 'cold là tính từ: trời trở lạnh.', 'Không dùng trạng từ sau get (trở nên).'),
  },
  {
    id: 'p2_6', partId: 'p2', unitId: 'u3', category: 'Linking Verbs',
    q: 'She became ________ after publishing her first book.',
    opts: ['famously', 'fame', 'famous', 'more famously'], posHints: ['Adv', 'N', 'Adj', 'Adv'], ans: 2,
    hint: 'become + Adj.',
    solution: mkSol('Động từ nối "became".', 'become + Adj / N.', 'famous là tính từ: trở nên nổi tiếng.', 'Tránh nhầm với danh từ fame.'),
  },
  {
    id: 'p2_7', partId: 'p2', unitId: 'u3', category: 'Linking Verbs',
    q: 'These flowers smell ________ in the morning air.',
    opts: ['sweet', 'sweetly', 'sweetness', 'more sweetly'], posHints: ['Adj', 'Adv', 'N', 'Adv'], ans: 0,
    hint: 'smell + Adj.',
    solution: mkSol('Động từ nối "smell".', 'smell + Adj.', 'sweet = thơm ngọt ngào.', 'Không dùng sweetly.'),
  },
  {
    id: 'p2_8', partId: 'p2', unitId: 'u3', category: 'Linking Verbs',
    q: 'The music sounds ________. Can you turn it down?',
    opts: ['loudly', 'loudness', 'aloud', 'loud'], posHints: ['Adv', 'N', 'Adv', 'Adj'], ans: 3,
    hint: 'sounds + Adj.',
    solution: mkSol('Động từ nối "sounds".', 'sound + Adj.', 'loud là tính từ: âm nhạc nghe to quá.', 'Phân biệt loud (Adj) vs loudly/aloud (Adv).'),
  },
  {
    id: 'p2_9', partId: 'p2', unitId: 'u1', category: 'Linking Verbs',
    q: 'I feel ________ after working out for two hours.',
    opts: ['tiredly', 'tiredness', 'tired', 'tiringly'], posHints: ['Adv', 'N', 'Adj', 'Adv'], ans: 2,
    hint: 'feel + Adj.',
    solution: mkSol('Động từ nối "feel".', 'feel + Adj (mô tả cảm xúc người dùng -ed).', 'tired = cảm thấy mệt mỏi.', 'Không dùng tiredness (N) hay tiredly (Adv).'),
  },
  {
    id: 'p2_10', partId: 'p2', unitId: 'u3', category: 'Linking Verbs',
    q: 'The milk tasted ________ because it was left out in the sun.',
    opts: ['sour', 'sourly', 'sourness', 'more sourly'], posHints: ['Adj', 'Adv', 'N', 'Adv'], ans: 0,
    hint: 'tasted + Adj.',
    solution: mkSol('Động từ nối "tasted".', 'taste (có vị) + Adj.', 'sour = có vị chua.', 'Không dùng sourly.'),
  },

  // === P3: Ngữ pháp & Giao tiếp (10 câu đề cương) ===
  {
    id: 'p3_1', partId: 'p3', unitId: 'u4', category: 'Ngữ pháp & Giao tiếp',
    q: '________ energy from fossil fuels causes serious air pollution.',
    opts: ['Use', 'Used', 'Using', 'To using'], ans: 2,
    hint: 'Chỗ trống đứng đầu câu làm chủ ngữ.',
    solution: mkSol('Động từ chính "causes" chia số ít.', 'Danh động từ (V-ing) làm chủ ngữ đầu câu.', 'Using energy... = Việc sử dụng năng lượng...', 'Không có dạng "To using".'),
  },
  {
    id: 'p3_2', partId: 'p3', unitId: 'u4', category: 'Ngữ pháp & Giao tiếp',
    q: 'Many young people avoid ________ plastic bags to protect the environment.',
    opts: ['use', 'to use', 'used', 'using'], ans: 3,
    hint: 'Nhớ cấu trúc đi sau "avoid".',
    solution: mkSol('Động từ đứng trước là "avoid".', 'avoid + V-ing.', 'avoid using = tránh sử dụng.', 'Đừng nhầm avoid với want/decide (+ to V).'),
  },
  {
    id: 'p3_3', partId: 'p3', unitId: 'u5', category: 'Ngữ pháp & Giao tiếp',
    q: '________ in 1070, the Temple of Literature is the first university in Vietnam.',
    opts: ['Build', 'Building', 'Built', 'To build'], ans: 2,
    hint: 'Văn Miếu tự xây hay được xây?',
    solution: mkSol('Chủ ngữ sau dấu phẩy: "the Temple of Literature".', 'Phân từ quá khứ (V3/ed) mang nghĩa bị động.', 'Built in 1070 = Được xây dựng vào năm 1070.', 'Không dùng Building (chủ động).'),
  },
  {
    id: 'p3_4', partId: 'p3', unitId: 'u5', category: 'Ngữ pháp & Giao tiếp',
    q: '________ the instructions carefully, the students completed the experiment safely.',
    opts: ['Followed', 'Following', 'To follow', 'Follow'], ans: 1,
    hint: 'Học sinh tự làm theo hướng dẫn (chủ động).',
    solution: mkSol('Chủ ngữ "the students" thực hiện hành động.', 'Phân từ hiện tại (V-ing) mang nghĩa chủ động.', 'Following the instructions = Làm theo hướng dẫn...', 'Đừng chọn Followed (bị động).'),
  },
  {
    id: 'p3_5', partId: 'p3', unitId: 'u6', category: 'Ngữ pháp & Giao tiếp',
    q: 'Lan is the only student in our class ________ the first prize in the English contest.',
    opts: ['winning', 'won', 'to win', 'win'], ans: 2,
    hint: 'Chú ý cụm "the only student".',
    solution: mkSol('Cụm "the only student".', 'the first/last/only + N + to V.', 'to win là rút gọn mệnh đề quan hệ chuẩn.', 'Rất hay nhầm sang winning.'),
  },
  {
    id: 'p3_6', partId: 'p3', unitId: 'u5', category: 'Ngữ pháp & Giao tiếp',
    q: 'If we ________ more trees, the air in our city will be cleaner.',
    opts: ['plant', 'planted', 'had planted', 'will plant'], ans: 0,
    hint: 'Nhìn vế sau: "will be cleaner".',
    solution: mkSol('Vế chính có "will + V" → ĐK loại 1.', 'If + S + V(hiện tại đơn), S + will + V.', 'plant đúng cho chủ ngữ "we".', 'Tuyệt đối không dùng "will" trong mệnh đề If.'),
  },
  {
    id: 'p3_7', partId: 'p3', unitId: 'u5', category: 'Ngữ pháp & Giao tiếp',
    q: '________ I studied harder, I would have passed the final exam last year.',
    opts: ['Were', 'Should', 'If', 'Had'], ans: 3,
    hint: 'Vế sau có "would have passed" (ĐK loại 3).',
    solution: mkSol('Vế chính "would have passed" + "last year".', 'Đảo ngữ ĐK loại 3: Had + S + V3/ed.', 'Had I studied harder = If I had studied harder.', 'Nếu chọn If sẽ thiếu "had".'),
  },
  {
    id: 'p3_8', partId: 'p3', unitId: 'u4', category: 'Ngữ pháp & Giao tiếp',
    q: 'Nam: "What a great presentation you gave today!" – Hoa: "________"',
    vi: 'Nam: "Hôm nay bạn thuyết trình tuyệt vời quá!"',
    opts: ["I'm sorry to hear that.", "It's kind of you to say so.", 'Watch out!', "No, I don't think so."], ans: 1,
    hint: 'Cách đáp lời khen ngợi lịch sự.',
    solution: mkSol('Câu khen: "What a great presentation..."', 'Đáp lời khen bằng lời cảm ơn khiêm tốn/lịch sự.', "It's kind of you to say so = Bạn thật tốt khi nói vậy.", 'Không đáp "sorry" hay "watch out".'),
  },
  {
    id: 'p3_9', partId: 'p3', unitId: 'u5', category: 'Ngữ pháp & Giao tiếp',
    q: 'Minh: "Watch out! The floor is very wet." – Mai: "________"',
    vi: 'Minh: "Coi chừng! Sàn nhà rất ướt."',
    opts: ['Thanks for warning me.', 'Congratulations!', "You're welcome.", "That's a good idea."], ans: 0,
    hint: 'Minh đang cảnh báo nguy hiểm.',
    solution: mkSol('Câu cảnh báo "Watch out!".', 'Đáp lại bằng lời cảm ơn đã nhắc nhở.', 'Thanks for warning me = Cảm ơn vì đã cảnh báo mình.', 'Không chọn Congratulations.'),
  },
  {
    id: 'p3_10', partId: 'p3', unitId: 'u4', category: 'Ngữ pháp & Giao tiếp',
    q: 'Phong: "You played so well in the match!" – Huy: "________"',
    vi: 'Phong: "Bạn chơi hay quá!"',
    opts: ['Never mind.', 'Thanks for your compliment.', 'Watch out!', "I don't agree."], ans: 1,
    hint: 'Nhận lời khen thì cảm ơn.',
    solution: mkSol('Phong khen Huy chơi hay.', 'Đáp lại: Thanks for your compliment.', 'compliment = lời khen ngợi.', 'Không chọn "Never mind" (không sao đâu).'),
  },

  // === P4: Viết lại câu TN (10 câu đề cương) ===
  {
    id: 'p4_1', partId: 'p4', unitId: 'u4', category: 'Viết lại câu (TN)',
    q: 'It is very useful for students to learn about global warming.',
    opts: [
      'Learning about global warming is very useful for students.',
      'Learn about global warming is very useful for students.',
      'To learning about global warming is very useful for students.',
      'Learning about global warming are very useful for students.',
    ], ans: 0,
    hint: 'V-ing làm chủ ngữ luôn đi với động từ số ít.',
    solution: mkSol('Chủ ngữ giả "It is + adj + to V".', 'Chuyển thành V-ing + is (số ít).', 'Đáp án A đúng cả dạng V-ing lẫn động từ "is".', 'Câu D sai vì dùng "are".'),
  },
  {
    id: 'p4_2', partId: 'p4', unitId: 'u4', category: 'Viết lại câu (TN)',
    q: 'The youth club managed to raise enough money for the charity campaign.',
    opts: [
      'The youth club succeeded in raise enough money for the charity campaign.',
      'The youth club succeeded in raising enough money for the charity campaign.',
      'The youth club avoided raising enough money for the charity campaign.',
      'The youth club succeeded to raise enough money for the charity campaign.',
    ], ans: 1,
    hint: 'manage to V = succeed in ...',
    solution: mkSol('managed to raise.', 'manage to V = succeed in + V-ing.', 'B đúng ngữ pháp và giữ nguyên nghĩa.', 'A sai sau giới từ in; C đổi ngược nghĩa; D sai giới từ.'),
  },
  {
    id: 'p4_3', partId: 'p4', unitId: 'u5', category: 'Viết lại câu (TN)',
    q: 'Because the students wanted to reduce carbon emissions, they cycled to school.',
    opts: [
      'Wanted to reduce carbon emissions, the students cycled to school.',
      'To wanting to reduce carbon emissions, the students cycled to school.',
      'Wanting to reduce carbon emissions, the students cycled to school.',
      'Having wanted reducing carbon emissions, the students cycled to school.',
    ], ans: 2,
    hint: 'Cùng chủ ngữ, nghĩa chủ động → V-ing.',
    solution: mkSol('wanted (chủ động) cùng chủ ngữ "the students".', 'Rút gọn chủ động: V-ing..., S + V.', 'Wanting to reduce..., the students cycled...', 'Không dùng Wanted (bị động).'),
  },
  {
    id: 'p4_4', partId: 'p4', unitId: 'u5', category: 'Viết lại câu (TN)',
    q: 'These trees were planted along the streets, so they made the city greener.',
    opts: [
      'Planting along the streets, these trees made the city greener.',
      'Planted along the streets, these trees made the city greener.',
      'To plant along the streets, these trees made the city greener.',
      'Not planted along the streets, these trees made the city greener.',
    ], ans: 1,
    hint: 'were planted là bị động.',
    solution: mkSol('Cụm bị động "were planted".', 'Rút gọn bị động: V3/ed..., S + V.', 'Planted along the streets, these trees...', 'Không dùng Planting (chủ động).'),
  },
  {
    id: 'p4_5', partId: 'p4', unitId: 'u7', category: 'Viết lại câu (TN)',
    q: 'After Minh had finished the report, he submitted it to the teacher.',
    opts: [
      'Having finished the report, Minh submitted it to the teacher.',
      'Finished the report, Minh submitted it to the teacher.',
      'To finish the report, Minh submitted it to the teacher.',
      'Having finish the report, Minh submitted it to the teacher.',
    ], ans: 0,
    hint: 'Hành động xảy ra trước dùng Having + V3/ed.',
    solution: mkSol('had finished xảy ra trước submitted.', 'Perfect Participle: Having + V3/ed.', 'A đúng; D sai thiếu -ed ở finish.', 'Chú ý luôn chia V3/ed sau Having.'),
  },
  {
    id: 'p4_6', partId: 'p4', unitId: 'u5', category: 'Viết lại câu (TN)',
    q: "As Lan didn't have a bike, she took the bus to the climate conference.",
    opts: [
      'Not had a bike, Lan took the bus to the climate conference.',
      'Not having a bike, Lan took the bus to the climate conference.',
      "Didn't having a bike, Lan took the bus to the climate conference.",
      'Not to have a bike, Lan took the bus to the climate conference.',
    ], ans: 1,
    hint: 'Phủ định của V-ing là Not + V-ing.',
    solution: mkSol("Mệnh đề phủ định \"didn't have\".", 'Rút gọn phủ định: Not + V-ing.', 'Not having a bike, Lan took the bus...', "Không giữ didn't trong mệnh đề phân từ."),
  },
  {
    id: 'p4_7', partId: 'p4', unitId: 'u6', category: 'Viết lại câu (TN)',
    q: 'She was the first student who finished the heritage project.',
    opts: [
      'She was the first student finishing the heritage project.',
      'She was the first student finished the heritage project.',
      'She was the first student to finish the heritage project.',
      'She was the first student finish the heritage project.',
    ], ans: 2,
    hint: 'Sau "the first student" dùng dạng gì?',
    solution: mkSol('Có số thứ tự "the first".', 'the first/last/only + N + to V.', 'to finish là đáp án chuẩn xác.', 'Không dùng V-ing sau the first/only.'),
  },
  {
    id: 'p4_8', partId: 'p4', unitId: 'u6', category: 'Viết lại câu (TN)',
    q: 'We went to the heritage site because we wanted to learn about local history.',
    opts: [
      'We went to the heritage site learning about local history.',
      'We went to the heritage site to learn about local history.',
      'We went to the heritage site in order learn about local history.',
      'We went to the heritage site so that to learn about local history.',
    ], ans: 1,
    hint: 'Mục đích = to V / in order to V.',
    solution: mkSol('because we wanted to learn (mục đích).', 'Rút gọn chỉ mục đích bằng to V.', 'to learn ngắn gọn và đúng chuẩn.', 'C thiếu "to" (in order to); D thừa "so that".'),
  },
  {
    id: 'p4_9', partId: 'p4', unitId: 'u5', category: 'Viết lại câu (TN)',
    q: "If you don't save electricity, your monthly bill will be very high.",
    opts: [
      'Unless you save electricity, your monthly bill will be very high.',
      "Unless you don't save electricity, your monthly bill will be very high.",
      'Unless you saved electricity, your monthly bill will be very high.',
      'Unless you save electricity, your monthly bill would be very high.',
    ], ans: 0,
    hint: "Unless = If ... not.",
    solution: mkSol("If you don't save...", 'Sau Unless chia động từ khẳng định.', 'A giữ đúng thì loại 1 (will be).', "B sai lặp phủ định; D sai lùi thì would."),
  },
  {
    id: 'p4_10', partId: 'p4', unitId: 'u5', category: 'Viết lại câu (TN)',
    q: 'If I were you, I would join the environmental club.',
    opts: [
      'Should I be you, I would join the environmental club.',
      'Had I been you, I would join the environmental club.',
      'Were I you, I would join the environmental club.',
      'Were I you, I will join the environmental club.',
    ], ans: 2,
    hint: 'Đảo ngữ câu điều kiện loại 2.',
    solution: mkSol('If I were you, ... would join.', 'Đảo ngữ ĐK loại 2: Were + S + ..., S + would + V.', 'Were I you, I would join...', 'D sai vì đổi would thành will.'),
  },

  // === P5: MĐQH & So/Such (10 câu đề cương) ===
  {
    id: 'p5_1', partId: 'p5', unitId: 'u4', category: 'MĐQH & So/Such',
    q: 'I believe ________ joining ASEAN brings many benefits to Viet Nam.',
    opts: ['what', 'that', 'which', 'who'], ans: 1,
    hint: 'Sau động từ "believe" nối mệnh đề danh ngữ.',
    solution: mkSol('Động từ believe + mệnh đề đầy đủ.', 'believe + that + S + V.', 'that là liên từ chuẩn xác.', 'Không dùng which/what trước mệnh đề đầy đủ ý.'),
  },
  {
    id: 'p5_2', partId: 'p5', unitId: 'u4', category: 'MĐQH & So/Such',
    q: 'She asked me ________ I wanted to join the cultural exchange programme.',
    opts: ['whether', 'that', 'what', 'which'], ans: 0,
    hint: 'Câu hỏi tường thuật Yes/No.',
    solution: mkSol('Động từ "asked me".', 'ask + O + if / whether (có... không).', 'whether đúng nghĩa tường thuật Yes/No.', 'Không dùng that sau asked.'),
  },
  {
    id: 'p5_3', partId: 'p5', unitId: 'u6', category: 'MĐQH & So/Such',
    q: 'Ha Long Bay, ________ is a UNESCO World Heritage Site, attracts millions of tourists.',
    opts: ['that', 'who', 'which', 'whose'], ans: 2,
    hint: 'Có dấu phẩy (,) → loại ngay "that".',
    solution: mkSol('Vịnh Hạ Long (sự vật) + dấu phẩy.', 'MĐQH không xác định chỉ vật dùng which.', 'which làm chủ ngữ cho mệnh đề phụ.', 'KHÔNG bao giờ dùng "that" sau dấu phẩy.'),
  },
  {
    id: 'p5_4', partId: 'p5', unitId: 'u4', category: 'MĐQH & So/Such',
    q: 'The student ________ won the scholarship to Singapore is my classmate.',
    opts: ['which', 'who', 'whom', 'whose'], ans: 1,
    hint: 'Chỉ người và đứng ngay trước động từ "won".',
    solution: mkSol('"The student" (người) + V ("won").', 'Đại từ quan hệ chỉ người làm chủ ngữ → who.', 'who thay thế cho the student.', 'Không dùng whom (chỉ làm tân ngữ).'),
  },
  {
    id: 'p5_5', partId: 'p5', unitId: 'u6', category: 'MĐQH & So/Such',
    q: 'That is the village ________ many traditional handicrafts are made.',
    opts: ['which', 'when', 'where', 'who'], ans: 2,
    hint: 'Chỉ nơi chốn + mệnh đề đầy đủ (S + V).',
    solution: mkSol('"the village" (nơi chốn) + mệnh đề đủ.', 'where = in which.', 'where đúng cho trạng từ quan hệ nơi chốn.', 'Nếu chọn which phải có giới từ "in".'),
  },
  {
    id: 'p5_6', partId: 'p5', unitId: 'u6', category: 'MĐQH & So/Such',
    q: 'I met a tourist ________ camera was broken during the trip.',
    opts: ['who', 'which', 'whose', 'that'], ans: 2,
    hint: 'Sau chỗ trống là danh từ "camera" (của ai?).',
    solution: mkSol('Danh từ sở hữu "camera" đứng ngay sau.', 'whose + N (chỉ sở hữu).', 'whose camera = chiếc máy ảnh của du khách đó.', 'Chỉ chọn who khi sau nó là động từ.'),
  },
  {
    id: 'p5_7', partId: 'p5', unitId: 'u4', category: 'MĐQH & So/Such',
    q: 'The competition in the region is ________ strong that small businesses find it hard to survive.',
    opts: ['so', 'such', 'too', 'very'], ans: 0,
    hint: 'Sau chỗ trống chỉ có tính từ "strong".',
    solution: mkSol('Chỉ có tính từ "strong" + "that".', 'so + adj/adv + that.', 'so strong that... = mạnh đến nỗi mà...', 'Phân biệt với such + (a/an) + adj + N + that.'),
  },
  {
    id: 'p5_8', partId: 'p5', unitId: 'u4', category: 'MĐQH & So/Such',
    q: 'It was ________ an important event that leaders from ten countries attended it.',
    opts: ['so', 'such', 'very', 'enough'], ans: 1,
    hint: 'Có cả cụm "an important event".',
    solution: mkSol('Cụm danh từ "an important event" + "that".', 'such + a/an + adj + N + that.', 'such an important event that...', 'Không dùng so trước "an + adj + N".'),
  },
  {
    id: 'p5_9', partId: 'p5', unitId: 'u4', category: 'MĐQH & So/Such',
    q: 'He speaks English ________ fluently that everyone thinks he studied abroad.',
    opts: ['such', 'so', 'such a', 'too'], ans: 1,
    hint: 'Chỉ có trạng từ "fluently".',
    solution: mkSol('Trạng từ "fluently" + "that".', 'so + adv + that.', 'so fluently that...', 'Không dùng such với trạng từ đứng một mình.'),
  },
  {
    id: 'p5_10', partId: 'p5', unitId: 'u6', category: 'MĐQH & So/Such',
    q: 'Viet Nam has ________ beautiful landscapes that foreign visitors love returning here.',
    opts: ['so', 'such', 'such a', 'too'], ans: 1,
    hint: 'Cụm danh từ số nhiều "beautiful landscapes".',
    solution: mkSol('Danh từ số nhiều "landscapes" có tính từ đi kèm.', 'such + adj + N số nhiều + that (KHÔNG có a/an).', 'such beautiful landscapes that...', 'Cẩn thận bẫy "such a" với danh từ số nhiều.'),
  },

  // === P_HK1_CORE: Mở rộng trọn bộ HK1 · Unit 1–2 (10 câu mới) ===
  {
    id: 'hk1_1', partId: 'p_hk1', unitId: 'u1', category: 'HK I · Unit 1–2',
    q: 'Since 2022, my family ________ healthier meals at home.',
    opts: ['cooked', 'cooks', 'has cooked', 'is cooking'], ans: 2,
    hint: 'Dấu hiệu "Since 2022".',
    solution: mkSol('Cụm "Since 2022".', 'Hiện tại hoàn thành: have/has + V3/ed.', 'has cooked phù hợp chủ ngữ số ít "my family".', 'Đừng nhầm dùng quá khứ đơn khi có Since.'),
  },
  {
    id: 'hk1_2', partId: 'p_hk1', unitId: 'u1', category: 'HK I · Unit 1–2',
    q: 'My grandfather ________ smoking ten years ago.',
    opts: ['has given up', 'gave up', 'gives up', 'will give up'], ans: 1,
    hint: 'Dấu hiệu "ten years ago".',
    solution: mkSol('"ten years ago" = mốc thời gian quá khứ đã chấm dứt.', 'Quá khứ đơn: V2/ed.', 'gave up là quá khứ của give up.', 'Không dùng HTHT đi với ago.'),
  },
  {
    id: 'hk1_3', partId: 'p_hk1', unitId: 'u1', category: 'HK I · Unit 1–2',
    q: 'Doctors say a good night’s sleep helps increase life ________.',
    opts: ['expectancy', 'conflict', 'curfew', 'emission'], ans: 0,
    hint: 'Từ vựng Unit 1: tuổi thọ trung bình.',
    solution: mkSol('Cụm cố định "life ___".', 'life expectancy = tuổi thọ trung bình.', 'Đáp án A đúng nghĩa sức khỏe Unit 1.', 'Nhớ collocation "life expectancy".'),
  },
  {
    id: 'hk1_4', partId: 'p_hk1', unitId: 'u1', category: 'HK I · Unit 1–2',
    q: 'Have you ________ tried yoga to reduce stress?',
    opts: ['ever', 'yesterday', 'ago', 'last'], ans: 0,
    hint: 'Từ chỉ trải nghiệm trong câu hỏi HTHT.',
    solution: mkSol('Cấu trúc câu hỏi "Have you ___ V3?".', 'ever = đã từng (dùng trong câu hỏi trải nghiệm).', 'Have you ever tried yoga?', 'yesterday/ago/last chỉ dùng cho QKĐ.'),
  },
  {
    id: 'hk1_5', partId: 'p_hk1', unitId: 'u1', category: 'HK I · Unit 1–2',
    q: 'Wash your hands regularly to avoid spreading ________.',
    opts: ['nutrients', 'germs', 'muscles', 'strength'], ans: 1,
    hint: 'Thứ gây bệnh cần rửa tay để tránh lây lan.',
    solution: mkSol('Động từ "avoid spreading" (tránh lây lan).', 'germs = mầm bệnh / vi khuẩn.', 'Rửa tay giúp tránh lây lan mầm bệnh.', 'nutrients là chất dinh dưỡng (tốt).'),
  },
  {
    id: 'hk1_6', partId: 'p_hk1', unitId: 'u2', category: 'HK I · Unit 1–2',
    q: 'You ________ touch that broken electrical wire. It is very dangerous!',
    opts: ["don't have to", 'should', "mustn't", 'have to'], ans: 2,
    hint: 'Rất nguy hiểm → CẤM chạm vào.',
    solution: mkSol('Câu cảnh báo "very dangerous".', "mustn't = cấm đoán tuyệt đối.", "mustn't touch = không được phép chạm vào.", "Dùng don't have to sẽ sai nghĩa thành 'không cần'."),
  },
  {
    id: 'hk1_7', partId: 'p_hk1', unitId: 'u2', category: 'HK I · Unit 1–2',
    q: 'Students ________ wear uniforms on Mondays according to school rules.',
    opts: ['have to', 'should', "mustn't", "don't have to"], ans: 0,
    hint: 'Nội quy khách quan của nhà trường.',
    solution: mkSol('Cụm "according to school rules".', 'have to dùng cho nghĩa vụ/nội quy từ bên ngoài.', 'Students have to wear uniforms.', 'Phân biệt have to (nội quy) và should (lời khuyên).'),
  },
  {
    id: 'hk1_8', partId: 'p_hk1', unitId: 'u2', category: 'HK I · Unit 1–2',
    q: "There is no school tomorrow, so we ________ wake up at 6 a.m.",
    opts: ["mustn't", 'must', "don't have to", 'should'], ans: 2,
    hint: 'Ngày nghỉ → không cần thiết.',
    solution: mkSol('"no school tomorrow".', "don't have to = không cần phải làm.", 'Dậy sớm hay không đều được.', "Rất hay bẫy sang mustn't."),
  },
  {
    id: 'hk1_9', partId: 'p_hk1', unitId: 'u2', category: 'HK I · Unit 1–2',
    q: 'Teenagers should limit their daily ________ to protect their eyes.',
    opts: ['screen time', 'nuclear family', 'conflict', 'treatment'], ans: 0,
    hint: 'Từ vựng Unit 2 liên quan tới điện thoại/máy tính.',
    solution: mkSol('"protect their eyes".', 'screen time = thời gian dùng màn hình.', 'Hạn chế screen time để bảo vệ mắt.', 'Học cụm này cho bài đọc & viết U2.'),
  },
  {
    id: 'hk1_10', partId: 'p_hk1', unitId: 'u2', category: 'HK I · Unit 1–2',
    q: 'Parents should be more ________ to understand their children’s hobbies.',
    opts: ['open-minded', 'sustainable', 'ancient', 'endangered'], ans: 0,
    hint: 'Tính từ mô tả thái độ cởi mở, sẵn sàng lắng nghe.',
    solution: mkSol('Ngữ cảnh giảm khoảng cách thế hệ.', 'open-minded = cởi mở.', 'Bố mẹ nên cởi mở hơn để hiểu sở thích con.', 'Các từ khác thuộc chủ đề môi trường/di sản.'),
  },

  // === P_HK2_U6_8: HK2 · Units 6–8 (13 câu mới) ===
  {
    id: 'hk2_1', partId: 'p_hk2a', unitId: 'u6', category: 'HK II · Unit 6–8',
    q: 'Trang An is the only site in Southeast Asia ________ as a mixed heritage site.',
    opts: ['recognise', 'recognising', 'to be recognised', 'recognised to'], ans: 2,
    hint: 'Sau "the only site" + nghĩa bị động (được công nhận).',
    solution: mkSol('Cụm "the only site".', 'the only + N + to be + V3/ed (bị động).', 'to be recognised = được công nhận.', 'Đừng quên bị động "be + V3/ed".'),
  },
  {
    id: 'hk2_2', partId: 'p_hk2a', unitId: 'u6', category: 'HK II · Unit 6–8',
    q: 'We organized a charity concert ________ money for restoring the old temple.',
    opts: ['raise', 'raising', 'to raise', 'raised'], ans: 2,
    hint: 'Chỉ mục đích của buổi hòa nhạc.',
    solution: mkSol('Hành động nhằm mục đích gì?', 'To-infinitive (to V) chỉ mục đích.', 'to raise money = để gây quỹ.', 'Không dùng raising trong cấu trúc mục đích.'),
  },
  {
    id: 'hk2_3', partId: 'p_hk2a', unitId: 'u6', category: 'HK II · Unit 6–8',
    q: 'Old buildings should be carefully ________ to keep their original beauty.',
    opts: ['restored', 'released', 'damaged', 'limited'], ans: 0,
    hint: 'Từ vựng Unit 6: trùng tu, phục dựng.',
    solution: mkSol('Cụm "keep their original beauty".', 'restore = phục dựng, trùng tu di tích.', 'Bị động: be carefully restored.', 'damage là làm hư hại (trái nghĩa).'),
  },
  {
    id: 'hk2_4', partId: 'p_hk2a', unitId: 'u6', category: 'HK II · Unit 6–8',
    q: 'The artisans in this craft ________ have passed down their skills for generations.',
    opts: ['village', 'diet', 'sensor', 'deadline'], ans: 0,
    hint: 'craft ___ = làng nghề truyền thống.',
    solution: mkSol('Từ khóa "artisans" (nghệ nhân).', 'craft village = làng nghề thủ công.', 'Cụm từ cố định Unit 6.', 'Ôn kỹ cặp traditional craft village.'),
  },
  {
    id: 'hk2_5', partId: 'p_hk2a', unitId: 'u7', category: 'HK II · Unit 6–8',
    q: '________ the vocational course, Huy found a good job at a garage.',
    opts: ['Complete', 'Completed', 'Having completed', 'To complete'], ans: 2,
    hint: 'Học xong TRƯỚC rồi mới tìm được việc.',
    solution: mkSol('Hai hành động nối tiếp rõ rệt.', 'Perfect participle: Having + V3/ed.', 'Having completed = Sau khi đã hoàn thành.', 'Không dùng Completed (bị động).'),
  },
  {
    id: 'hk2_6', partId: 'p_hk2a', unitId: 'u7', category: 'HK II · Unit 6–8',
    q: 'Nam regretted ________ his father’s advice about choosing a major.',
    opts: ['not having taken', 'having not taken', 'not take', 'to not taking'], ans: 0,
    hint: 'Vị trí của "not" trong danh động từ hoàn thành phủ định.',
    solution: mkSol('Động từ "regretted" + phủ định.', 'Phủ định luôn đặt Not ngay trước Having + V3/ed.', 'not having taken = đã không nghe theo.', 'Không viết "having not taken" trong câu chuẩn.'),
  },
  {
    id: 'hk2_7', partId: 'p_hk2a', unitId: 'u7', category: 'HK II · Unit 6–8',
    q: 'Higher education usually leads to a ________ degree after four years.',
    opts: ["bachelor's", 'vocational', 'entrance', 'financial'], ans: 0,
    hint: 'Bằng cử nhân đại học.',
    solution: mkSol('Cụm "after four years" ở đại học.', "bachelor's degree = bằng cử nhân.", 'Học đại học nhận bachelor’s degree.', 'Nhớ dấu sở hữu cách trong bachelor’s degree.'),
  },
  {
    id: 'hk2_8', partId: 'p_hk2a', unitId: 'u7', category: 'HK II · Unit 6–8',
    q: 'A paid training position with an experienced worker is an ________.',
    opts: ['apprenticeship', 'argument', 'emission', 'infection'], ans: 0,
    hint: 'Từ vựng Unit 7: học việc / thực tập nghề.',
    solution: mkSol('Định nghĩa "training with an experienced worker".', 'apprenticeship = thời gian học việc.', 'Đáp án A chuẩn từ vựng Unit 7.', 'Nhớ phân biệt với scholarship (học bổng).'),
  },
  {
    id: 'hk2_9', partId: 'p_hk2a', unitId: 'u7', category: 'HK II · Unit 6–8',
    q: 'She denied ________ any information about the exam questions.',
    opts: ['share', 'having shared', 'to share', 'shared'], ans: 1,
    hint: 'deny + V-ing / having V3/ed.',
    solution: mkSol('Động từ "denied" (phủ nhận việc đã làm).', 'deny + having + V3/ed.', 'having shared nhấn mạnh việc xảy ra trước.', 'Không dùng to V sau deny.'),
  },
  {
    id: 'hk2_10', partId: 'p_hk2a', unitId: 'u8', category: 'HK II · Unit 6–8',
    q: 'It was by making a weekly plan ________ Tam stopped forgetting homework.',
    opts: ['who', 'that', 'which', 'whom'], ans: 1,
    hint: 'Câu chẻ nhấn mạnh trạng ngữ chỉ cách thức.',
    solution: mkSol('Cụm nhấn mạnh "by making a weekly plan".', 'Câu chẻ nhấn mạnh trạng ngữ chỉ dùng "that".', 'It was ... that ...', 'Không dùng who/which cho cụm giới từ.'),
  },
  {
    id: 'hk2_11', partId: 'p_hk2a', unitId: 'u8', category: 'HK II · Unit 6–8',
    q: 'Learning to cook and manage money helps teenagers become more ________.',
    opts: ['independent', 'fossil', 'polluted', 'endangered'], ans: 0,
    hint: 'Chủ đề chính của Unit 8.',
    solution: mkSol('Kỹ năng sống (nấu ăn, quản lý tiền).', 'independent = tự lập.', 'Đáp án A đúng nghĩa Unit 8.', 'Danh từ tương ứng là independence.'),
  },
  {
    id: 'hk2_12', partId: 'p_hk2a', unitId: 'u8', category: 'HK II · Unit 6–8',
    q: 'Good ________ skills help you choose the best option under pressure.',
    opts: ['decision-making', 'deforestation', 'curfew', 'handshake'], ans: 0,
    hint: 'choose the best option = ra quyết định.',
    solution: mkSol('Cụm "choose the best option".', 'decision-making skills = kỹ năng ra quyết định.', 'Đáp án A đúng ngữ cảnh.', 'Chú ý dấu gạch nối trong decision-making.'),
  },
  {
    id: 'hk2_13', partId: 'p_hk2a', unitId: 'u8', category: 'HK II · Unit 6–8',
    q: 'It ________ my grandmother who taught me simple cooking recipes.',
    opts: ['is', 'was', 'has', 'were'], ans: 1,
    hint: 'Nhìn động từ quá khứ "taught".',
    solution: mkSol('Động từ chính "taught" ở thì quá khứ đơn.', 'Câu chẻ quá khứ: It was + [người] + who + V2/ed.', 'It was my grandmother who taught...', 'Rất hay nhầm dùng It is thay vì It was.'),
  },

  // === P_HK2_U9_10: HK2 · Units 9–10 (12 câu mới) ===
  {
    id: 'hk2_14', partId: 'p_hk2b', unitId: 'u9', category: 'HK II · Unit 9–10',
    q: '_______ the bad weather, the anti-bullying awareness event went on as planned.',
    opts: ['Although', 'Despite', 'Because', 'However'], ans: 1,
    hint: '"the bad weather" là cụm danh từ (không có V chia thì).',
    solution: mkSol('Cụm danh từ "the bad weather", nghĩa đối lập.', 'Despite / In spite of + N / V-ing.', 'Despite the bad weather...', 'Không dùng Although trước cụm danh từ.'),
  },
  {
    id: 'hk2_15', partId: 'p_hk2b', unitId: 'u9', category: 'HK II · Unit 9–10',
    q: 'He missed the morning class ________ he woke up late.',
    opts: ['because of', 'despite', 'because', 'therefore'], ans: 2,
    hint: 'Sau chỗ trống là mệnh đề "he woke up late".',
    solution: mkSol('Mệnh đề S + V ("he woke up late") chỉ nguyên nhân.', 'because + S + V.', 'because = bởi vì.', 'Không dùng because of trước mệnh đề.'),
  },
  {
    id: 'hk2_16', partId: 'p_hk2b', unitId: 'u9', category: 'HK II · Unit 9–10',
    q: 'The project is low-cost. ________, it is easy for students to join.',
    opts: ['Moreover', 'Although', 'Because of', 'Despite'], ans: 0,
    hint: 'Đứng đầu câu thứ 2, trước dấu phẩy, mang nghĩa bổ sung.',
    solution: mkSol('Hai câu tách biệt, bổ sung thêm ưu điểm.', 'Moreover / In addition, + S + V.', 'Moreover = Hơn nữa.', 'Không dùng Although khi chỉ có 1 vế sau dấu chấm.'),
  },
  {
    id: 'hk2_17', partId: 'p_hk2b', unitId: 'u9', category: 'HK II · Unit 9–10',
    q: 'Many teens buy trendy clothes just because of ________ pressure.',
    opts: ['peer', 'solar', 'fossil', 'ancient'], ans: 0,
    hint: 'Cụm từ vựng Unit 9: áp lực đồng trang lứa.',
    solution: mkSol('Cụm "___ pressure".', 'peer pressure = áp lực từ bạn bè đồng trang lứa.', 'Đáp án A đúng Unit 9.', 'Ghi nhớ collocation peer pressure.'),
  },
  {
    id: 'hk2_18', partId: 'p_hk2b', unitId: 'u9', category: 'HK II · Unit 9–10',
    q: 'The school set up a helpline to ________ victims of bullying.',
    opts: ['support', 'damage', 'pollute', 'release'], ans: 0,
    hint: 'Hành động tích cực giúp đỡ nạn nhân.',
    solution: mkSol('Tân ngữ "victims of bullying".', 'support = hỗ trợ, giúp đỡ.', 'Đáp án A đúng ngữ cảnh.', 'Động từ khác đều mang nghĩa tiêu cực.'),
  },
  {
    id: 'hk2_19', partId: 'p_hk2b', unitId: 'u9', category: 'HK II · Unit 9–10',
    q: 'Rapid growth in cities can cause ________ and traffic congestion.',
    opts: ['overpopulation', 'scholarship', 'folk song', 'self-study'], ans: 0,
    hint: 'Quá tải dân số.',
    solution: mkSol('"Rapid growth in cities".', 'overpopulation = tình trạng quá tải dân số.', 'Đáp án A đúng chủ đề Social Issues.', 'Lưu ý tiền tố over- = quá mức.'),
  },
  {
    id: 'hk2_20', partId: 'p_hk2b', unitId: 'u10', category: 'HK II · Unit 9–10',
    q: 'National parks help protect endangered ________ from hunting.',
    opts: ['species', 'budgets', 'curfews', 'chores'], ans: 0,
    hint: 'Các loài sinh vật bị đe dọa.',
    solution: mkSol('Cụm "endangered ___".', 'endangered species = loài có nguy cơ tuyệt chủng.', 'species có dạng số ít và số nhiều giống hệt nhau.', 'Đừng bỏ chữ -s ở cuối "species".'),
  },
  {
    id: 'hk2_21', partId: 'p_hk2b', unitId: 'u10', category: 'HK II · Unit 9–10',
    q: 'If one animal disappears, the whole food ________ can be affected.',
    opts: ['chain', 'issue', 'degree', 'rule'], ans: 0,
    hint: 'Chuỗi thức ăn trong tự nhiên.',
    solution: mkSol('Cụm "food ___".', 'food chain = chuỗi thức ăn.', 'Đáp án A chuẩn Unit 10.', 'Liên kết với bài đọc mangrove forest.'),
  },
  {
    id: 'hk2_22', partId: 'p_hk2b', unitId: 'u10', category: 'HK II · Unit 9–10',
    q: 'Plastic waste harms marine life, ________?',
    opts: ['does it', "doesn't it", "isn't it", 'is it'], ans: 1,
    hint: 'Vế trước khẳng định hiện tại đơn với "harms".',
    solution: mkSol('"Plastic waste" (không đếm được → it) + "harms" (khẳng định).', 'Đuôi phủ định trợ động từ hiện tại đơn: doesn’t it?', 'Đáp án B đúng cả chủ ngữ lẫn trợ động từ.', 'Không dùng isn’t khi vế trước dùng động từ thường.'),
  },
  {
    id: 'hk2_23', partId: 'p_hk2b', unitId: 'u10', category: 'HK II · Unit 9–10',
    q: 'We can’t ignore wildlife conservation, ________?',
    opts: ['can we', "can't we", 'do we', "don't we"], ans: 0,
    hint: 'Vế trước phủ định "can’t".',
    solution: mkSol('Trợ động từ khuyết thiếu phủ định "can’t".', 'Đuôi khẳng định giữ nguyên modal: can we?', 'Đáp án A đúng.', 'Luôn lặp lại modal verb (can/will/should).'),
  },
  {
    id: 'hk2_24', partId: 'p_hk2b', unitId: 'u10', category: 'HK II · Unit 9–10',
    q: 'Which compound noun refers to a tropical forest with heavy rainfall?',
    opts: ['rainforest', 'greenhouse', 'footstep', 'deadline'], ans: 0,
    hint: 'rain + forest.',
    solution: mkSol('Định nghĩa: rừng nhiệt đới mưa nhiều.', 'rainforest = rừng mưa nhiệt đới.', 'greenhouse là nhà kính; deadline là hạn chót.', 'Compound noun Unit 10.'),
  },
  {
    id: 'hk2_25', partId: 'p_hk2b', unitId: 'u10', category: 'HK II · Unit 9–10',
    q: 'Healthy ________ forests reduce the power of waves along the coast.',
    opts: ['mangrove', 'urban', 'fossil', 'ancient'], ans: 0,
    hint: 'Rừng ngập mặn ven biển.',
    solution: mkSol('Từ khóa "along the coast", "waves".', 'mangrove forest = rừng ngập mặn.', 'Rễ rừng ngập mặn chắn sóng bảo vệ bờ biển.', 'Nhớ cụm mangrove forest.'),
  },
];

export const ENGLISH_REWRITE_QUESTIONS: EnglishRewriteQuestion[] = [
  // === P6: Tự luận Gerunds (10 câu đề cương) ===
  {
    id: 'w1_1', partId: 'p6', unitId: 'u4', category: 'Tự luận Gerunds',
    q: 'It is very convenient for young people to search for volunteer opportunities online.',
    promptHint: 'Searching...',
    acceptedAnswers: ['Searching for volunteer opportunities online is very convenient for young people'],
    hint: 'Đưa cụm V-ing lên làm chủ ngữ + động từ số ít "is".',
    solution: mkSol('It is + adj + for sb + to V.', 'V-ing + is + adj + for sb.', 'Searching for volunteer opportunities online is very convenient for young people.', 'Nhớ giữ nguyên "is" (số ít) dù có từ "opportunities".'),
  },
  {
    id: 'w1_2', partId: 'p6', unitId: 'u4', category: 'Tự luận Gerunds',
    q: 'My brother usually plays badminton with his friends after school.',
    promptHint: "My brother's favourite pastime is...",
    acceptedAnswers: ["My brother's favourite pastime is playing badminton with his friends after school"],
    hint: 'Sau "is" dùng danh động từ V-ing (playing...).',
    solution: mkSol('Chủ ngữ gợi ý: favourite pastime is...', 'be + V-ing (bổ ngữ chỉ sở thích).', "My brother's favourite pastime is playing badminton with his friends after school.", 'Nhớ bỏ "usually" vì đã có favourite pastime.'),
  },
  {
    id: 'w1_3', partId: 'p6', unitId: 'u4', category: 'Tự luận Gerunds',
    q: 'Could you help me prepare the presentation slides for the cultural exchange?',
    promptHint: 'Do you mind...',
    acceptedAnswers: ['Do you mind helping me prepare the presentation slides for the cultural exchange'],
    hint: 'Do you mind + V-ing...',
    solution: mkSol('Lời nhờ lịch sự "Could you help...".', 'Do you mind + V-ing?', 'Do you mind helping me prepare the presentation slides for the cultural exchange?', 'Tuyệt đối không dùng "to help" sau mind.'),
  },
  {
    id: 'w1_4', partId: 'p6', unitId: 'u4', category: 'Tự luận Gerunds',
    q: 'The youth club managed to raise enough money for the charity campaign.',
    promptHint: 'The youth club succeeded in...',
    acceptedAnswers: ['The youth club succeeded in raising enough money for the charity campaign'],
    hint: 'managed to V = succeeded in + V-ing.',
    solution: mkSol('"managed to raise".', 'succeed in + V-ing.', 'The youth club succeeded in raising enough money for the charity campaign.', 'Đừng quên đổi raise → raising sau giới từ "in".'),
  },
  {
    id: 'w1_5', partId: 'p6', unitId: 'u4', category: 'Tự luận Gerunds',
    q: 'David still remembers the volunteer trip he joined in Laos last summer.',
    promptHint: 'David will never forget...',
    acceptedAnswers: ['David will never forget joining the volunteer trip in Laos last summer'],
    hint: 'forget + V-ing (quên việc đã từng xảy ra).',
    solution: mkSol('"remembers ... joined last summer".', 'never forget + V-ing = nhớ mãi việc đã làm.', 'David will never forget joining the volunteer trip in Laos last summer.', 'Khác với forget to V (quên phải làm).'),
  },
  {
    id: 'w1_6', partId: 'p6', unitId: 'u4', category: 'Tự luận Gerunds',
    q: 'It is extremely useful for students to practise speaking English with native speakers.',
    promptHint: 'Practising...',
    acceptedAnswers: ['Practising speaking English with native speakers is extremely useful for students'],
    hint: 'Đưa "Practising speaking..." lên làm chủ ngữ + "is".',
    solution: mkSol('It is extremely useful ... to practise.', 'V-ing làm chủ ngữ + động từ số ít.', 'Practising speaking English with native speakers is extremely useful for students.', 'Chú ý chính tả "Practising" (Anh-Anh) giữ đúng như đề.'),
  },
  {
    id: 'w1_7', partId: 'p6', unitId: 'u4', category: 'Tự luận Gerunds',
    q: 'Lan likes to read books about ASEAN cultures in her free time.',
    promptHint: 'Lan is keen on...',
    acceptedAnswers: ['Lan is keen on reading books about ASEAN cultures in her free time'],
    hint: 'be keen on + V-ing.',
    solution: mkSol('"likes to read".', 'be keen on + V-ing = thích.', 'Lan is keen on reading books about ASEAN cultures in her free time.', 'Nhớ đổi read → reading sau "on".'),
  },
  {
    id: 'w1_8', partId: 'p6', unitId: 'u4', category: 'Tự luận Gerunds',
    q: 'To recycle plastic waste helps protect the environment.',
    promptHint: 'Recycling...',
    acceptedAnswers: ['Recycling plastic waste helps protect the environment'],
    hint: 'Thay "To recycle" bằng "Recycling".',
    solution: mkSol('"To recycle" làm chủ ngữ.', 'Đổi To-infinitive sang Gerund.', 'Recycling plastic waste helps protect the environment.', 'Giữ nguyên động từ số ít "helps".'),
  },
  {
    id: 'w1_9', partId: 'p6', unitId: 'u4', category: 'Tự luận Gerunds',
    q: 'My sister loves to learn about traditional folk music.',
    promptHint: 'My sister is interested in...',
    acceptedAnswers: ['My sister is interested in learning about traditional folk music'],
    hint: 'be interested in + V-ing.',
    solution: mkSol('"loves to learn".', 'be interested in + V-ing.', 'My sister is interested in learning about traditional folk music.', 'Sau giới từ in luôn là V-ing.'),
  },
  {
    id: 'w1_10', partId: 'p6', unitId: 'u4', category: 'Tự luận Gerunds',
    q: "We shouldn't waste electricity at home.",
    promptHint: 'We should avoid...',
    acceptedAnswers: ['We should avoid wasting electricity at home'],
    hint: 'avoid + V-ing.',
    solution: mkSol('"shouldn\'t waste".', 'avoid + V-ing = tránh làm gì.', 'We should avoid wasting electricity at home.', 'Không giữ "not" vì avoid đã mang nghĩa phủ định.'),
  },

  // === P7: Tự luận Phân từ / To-V / ĐK (10 câu đề cương) ===
  {
    id: 'w2_1', partId: 'p7', unitId: 'u5', category: 'Tự luận Phân từ/ĐK',
    q: 'Because Lan wanted to save energy, she turned off the lights.',
    promptHint: 'Wanting...',
    acceptedAnswers: ['Wanting to save energy, Lan turned off the lights'],
    hint: 'Bỏ Because + chủ ngữ lặp, đổi wanted → Wanting.',
    solution: mkSol('Cùng chủ ngữ Lan, nghĩa chủ động.', 'V-ing..., S + V.', 'Wanting to save energy, Lan turned off the lights.', 'Nhớ đưa tên riêng "Lan" xuống mệnh đề chính thay cho "she".'),
  },
  {
    id: 'w2_2', partId: 'p7', unitId: 'u5', category: 'Tự luận Phân từ/ĐK',
    q: 'As the students knew about the dangers of plastic waste, they stopped using plastic bags.',
    promptHint: 'Knowing...',
    acceptedAnswers: ['Knowing about the dangers of plastic waste, the students stopped using plastic bags'],
    hint: 'knew → Knowing, đưa "the students" xuống mệnh đề chính.',
    solution: mkSol('Chủ động: "the students knew".', 'Present participle: V-ing.', 'Knowing about the dangers of plastic waste, the students stopped using plastic bags.', 'Nhớ dấu phẩy ngăn cách 2 vế.'),
  },
  {
    id: 'w2_3', partId: 'p7', unitId: 'u5', category: 'Tự luận Phân từ/ĐK',
    q: 'While I was waiting for the bus, I read an article about global warming.',
    promptHint: 'Waiting...',
    acceptedAnswers: ['Waiting for the bus, I read an article about global warming'],
    hint: 'Bỏ While + I + was.',
    solution: mkSol('"While I was waiting".', 'Rút gọn còn V-ing.', 'Waiting for the bus, I read an article about global warming.', 'Không giữ trợ động từ "was".'),
  },
  {
    id: 'w2_4', partId: 'p7', unitId: 'u5', category: 'Tự luận Phân từ/ĐK',
    q: "Greenhouse gases trap too much of the sun's heat, so they warm the earth.",
    promptHint: 'Trapping...',
    acceptedAnswers: ["Trapping too much of the sun's heat, greenhouse gases warm the earth"],
    hint: 'trap → Trapping, bỏ "so they", đưa "greenhouse gases" ra vế 2.',
    solution: mkSol('Hai vế cùng chủ ngữ "greenhouse gases".', 'V-ing..., S + V.', "Trapping too much of the sun's heat, greenhouse gases warm the earth.", 'Không giữ liên từ "so".'),
  },
  {
    id: 'w2_5', partId: 'p7', unitId: 'u5', category: 'Tự luận Phân từ/ĐK',
    q: 'Because the citadel was built in the 14th century, it attracts many historians.',
    promptHint: 'Built...',
    acceptedAnswers: ['Built in the 14th century, the citadel attracts many historians'],
    hint: 'Giữ V3/ed "Built", thay "it" bằng "the citadel".',
    solution: mkSol('Bị động "was built".', 'Past participle: V3/ed..., S + V.', 'Built in the 14th century, the citadel attracts many historians.', 'Nhớ đưa danh từ rõ nghĩa "the citadel" sang vế chính.'),
  },
  {
    id: 'w2_6', partId: 'p7', unitId: 'u5', category: 'Tự luận Phân từ/ĐK',
    q: "As Minh didn't have a bike, he took the bus to the climate conference.",
    promptHint: 'Not having...',
    acceptedAnswers: ['Not having a bike, Minh took the bus to the climate conference'],
    hint: 'Phủ định: Not + V-ing, thay "he" bằng "Minh".',
    solution: mkSol("Phủ định \"didn't have\".", 'Not + V-ing..., S + V.', 'Not having a bike, Minh took the bus to the climate conference.', 'Bỏ hoàn toàn trợ động từ "didn’t".'),
  },
  {
    id: 'w2_7', partId: 'p7', unitId: 'u7', category: 'Tự luận Phân từ/ĐK',
    q: 'After Nam had finished his homework, he joined the online youth forum.',
    promptHint: 'Having finished...',
    acceptedAnswers: ['Having finished his homework, Nam joined the online youth forum'],
    hint: 'Having + V3/ed, thay "he" bằng "Nam".',
    solution: mkSol('had finished xảy ra trước joined.', 'Having + V3/ed..., S + V.', 'Having finished his homework, Nam joined the online youth forum.', 'Giữ dạng V3/ed "finished".'),
  },
  {
    id: 'w2_8', partId: 'p7', unitId: 'u6', category: 'Tự luận Phân từ/ĐK',
    q: 'She was the first student who finished the heritage project.',
    promptHint: 'She was the first student...',
    acceptedAnswers: ['She was the first student to finish the heritage project'],
    hint: 'Dùng To-infinitive sau "the first student".',
    solution: mkSol('"the first student who finished".', 'the first + N + to V.', 'She was the first student to finish the heritage project.', 'Không đổi thành finishing.'),
  },
  {
    id: 'w2_9', partId: 'p7', unitId: 'u5', category: 'Tự luận Phân từ/ĐK',
    q: "If you don't save electricity, your monthly bill will be very high.",
    promptHint: 'Unless...',
    acceptedAnswers: ['Unless you save electricity, your monthly bill will be very high'],
    hint: "Unless = If ... not (bỏ don't).",
    solution: mkSol("If you don't save...", 'Unless + mệnh đề khẳng định.', 'Unless you save electricity, your monthly bill will be very high.', "Không viết 'Unless you don't'."),
  },
  {
    id: 'w2_10', partId: 'p7', unitId: 'u5', category: 'Tự luận Phân từ/ĐK',
    q: 'If I were you, I would join the environmental club.',
    promptHint: 'Were I...',
    acceptedAnswers: ['Were I you, I would join the environmental club'],
    hint: 'Đảo ngữ điều kiện loại 2: Were I you,...',
    solution: mkSol('If I were you.', 'Were + S + ..., S + would + V.', 'Were I you, I would join the environmental club.', 'Giữ nguyên "would join" ở vế sau.'),
  },

  // === P8: Tự luận mở rộng trọn năm HK1 (U1–U2) & HK2 (U6–U10) (12 câu mới) ===
  {
    id: 'w3_1', partId: 'p8', unitId: 'u1', category: 'Tự luận HK I & HK II',
    q: 'I last visited my grandparents three months ago.',
    promptHint: 'I have not...',
    acceptedAnswers: [
      'I have not visited my grandparents for three months',
      "I haven't visited my grandparents for three months",
    ],
    hint: 'Chuyển QKĐ (last V2 ... ago) → HTHT phủ định (have not V3 ... for).',
    solution: mkSol('last visited ... ago.', 'have not + V3/ed + for + khoảng thời gian.', 'I have not visited my grandparents for three months.', 'Nhớ đổi "ago" → "for".'),
  },
  {
    id: 'w3_2', partId: 'p8', unitId: 'u1', category: 'Tự luận HK I & HK II',
    q: 'She started learning English in 2019.',
    promptHint: 'She has...',
    acceptedAnswers: [
      'She has learned English since 2019',
      'She has learnt English since 2019',
      'She has been learning English since 2019',
    ],
    hint: 'started V-ing in + năm → has + V3 + since + năm.',
    solution: mkSol('started ... in 2019.', 'has + V3/ed + since + mốc thời gian.', 'She has learned English since 2019.', 'Chấp nhận cả learned / learnt.'),
  },
  {
    id: 'w3_3', partId: 'p8', unitId: 'u2', category: 'Tự luận HK I & HK II',
    q: 'It is not necessary for you to bring a laptop.',
    promptHint: "You don't...",
    acceptedAnswers: [
      "You don't have to bring a laptop",
      'You do not have to bring a laptop',
    ],
    hint: "not necessary → don't have to + V.",
    solution: mkSol('not necessary.', "don't / do not have to + V.", "You don't have to bring a laptop.", "Không dùng mustn't."),
  },
  {
    id: 'w3_4', partId: 'p8', unitId: 'u2', category: 'Tự luận HK I & HK II',
    q: 'It is a good idea for students to sleep eight hours a night.',
    promptHint: 'Students should...',
    acceptedAnswers: ['Students should sleep eight hours a night'],
    hint: 'a good idea → should + V.',
    solution: mkSol('It is a good idea.', 'should + V nguyên mẫu.', 'Students should sleep eight hours a night.', 'Sau should không có "to".'),
  },
  {
    id: 'w3_5', partId: 'p8', unitId: 'u6', category: 'Tự luận HK I & HK II',
    q: 'Mai was the last person who left the heritage museum.',
    promptHint: 'Mai was the last person...',
    acceptedAnswers: ['Mai was the last person to leave the heritage museum'],
    hint: 'the last person + to V.',
    solution: mkSol('the last person who left.', 'the last + N + to V.', 'Mai was the last person to leave the heritage museum.', 'Đưa "left" về nguyên mẫu "leave".'),
  },
  {
    id: 'w3_6', partId: 'p8', unitId: 'u7', category: 'Tự luận HK I & HK II',
    q: 'After Tuan had saved enough money, he bought a laptop for studying.',
    promptHint: 'Having saved...',
    acceptedAnswers: ['Having saved enough money, Tuan bought a laptop for studying'],
    hint: 'Having + V3/ed, Tuan bought...',
    solution: mkSol('had saved xảy ra trước bought.', 'Having + V3/ed..., S + V.', 'Having saved enough money, Tuan bought a laptop for studying.', 'Đưa "Tuan" sang mệnh đề chính.'),
  },
  {
    id: 'w3_7', partId: 'p8', unitId: 'u7', category: 'Tự luận HK I & HK II',
    q: 'She was sorry that she had not applied for the scholarship.',
    promptHint: 'She regretted not...',
    acceptedAnswers: ['She regretted not having applied for the scholarship'],
    hint: 'regretted not having + V3/ed.',
    solution: mkSol('sorry that she had not applied.', 'regret not having + V3/ed.', 'She regretted not having applied for the scholarship.', 'Đặt not trước having.'),
  },
  {
    id: 'w3_8', partId: 'p8', unitId: 'u8', category: 'Tự luận HK I & HK II',
    q: 'My older sister taught me to manage my budget.',
    promptHint: 'It was my older sister...',
    acceptedAnswers: [
      'It was my older sister who taught me to manage my budget',
      'It was my older sister that taught me to manage my budget',
    ],
    hint: 'Câu chẻ quá khứ nhấn mạnh người: It was ... who/that ...',
    solution: mkSol('taught (quá khứ đơn).', 'It was + [người] + who/that + phần còn lại.', 'It was my older sister who taught me to manage my budget.', 'Không dùng It is vì câu gốc là quá khứ.'),
  },
  {
    id: 'w3_9', partId: 'p8', unitId: 'u8', category: 'Tự luận HK I & HK II',
    q: 'Hard work brings long-term success.',
    promptHint: 'It is hard work...',
    acceptedAnswers: ['It is hard work that brings long-term success'],
    hint: 'Câu chẻ hiện tại nhấn mạnh vật: It is ... that ...',
    solution: mkSol('brings (hiện tại đơn).', 'It is + [vật/khái niệm] + that + phần còn lại.', 'It is hard work that brings long-term success.', 'Không dùng who cho "hard work".'),
  },
  {
    id: 'w3_10', partId: 'p8', unitId: 'u9', category: 'Tự luận HK I & HK II',
    q: 'Although the weather was cold, we joined the cleanup.',
    promptHint: 'Despite...',
    acceptedAnswers: ['Despite the cold weather, we joined the cleanup'],
    hint: 'Chuyển mệnh đề sang cụm danh từ: Despite the cold weather...',
    solution: mkSol('Although + S + was + Adj.', 'Despite + cụm danh từ.', 'Despite the cold weather, we joined the cleanup.', 'Không dùng "Despite of".'),
  },
  {
    id: 'w3_11', partId: 'p8', unitId: 'u9', category: 'Tự luận HK I & HK II',
    q: 'Because the traffic was heavy, we arrived late.',
    promptHint: 'Because of...',
    acceptedAnswers: ['Because of the heavy traffic, we arrived late'],
    hint: 'Because of + cụm danh từ (the heavy traffic).',
    solution: mkSol('Because the traffic was heavy.', 'Because of + cụm danh từ.', 'Because of the heavy traffic, we arrived late.', 'Đảo tính từ "heavy" lên trước danh từ "traffic".'),
  },
  {
    id: 'w3_12', partId: 'p8', unitId: 'u10', category: 'Tự luận HK I & HK II',
    q: 'We need to protect wildlife.',
    promptHint: 'Wildlife needs...',
    acceptedAnswers: ['Wildlife needs to be protected'],
    hint: 'Chuyển sang bị động sau "needs": needs to be + V3/ed.',
    solution: mkSol('Tân ngữ "wildlife" đưa lên làm chủ ngữ.', 'need to be + V3/ed (hoặc need + V-ing).', 'Wildlife needs to be protected.', 'Nhớ chia "needs" số ít với danh từ không đếm được wildlife.'),
  },
];

export const ENGLISH_PRACTICE_PARTS = [
  { id: 'all', label: 'Tất cả (120)', type: 'mixed' as const },
  { id: 'p1', label: 'P1. Ngữ âm (13)', type: 'mcq' as const },
  { id: 'p2', label: 'P2. Linking Verbs (10)', type: 'mcq' as const },
  { id: 'p3', label: 'P3. Ngữ pháp & GT (10)', type: 'mcq' as const },
  { id: 'p4', label: 'P4. Viết lại câu TN (10)', type: 'mcq' as const },
  { id: 'p5', label: 'P5. MĐQH & So/Such (10)', type: 'mcq' as const },
  { id: 'p_hk1', label: 'HK I · U1–U2 (10)', type: 'mcq' as const },
  { id: 'p_hk2a', label: 'HK II · U6–U8 (13)', type: 'mcq' as const },
  { id: 'p_hk2b', label: 'HK II · U9–U10 (12)', type: 'mcq' as const },
  { id: 'p6', label: 'Tự luận Gerunds (10)', type: 'written' as const },
  { id: 'p7', label: 'Tự luận Phân từ/ĐK (10)', type: 'written' as const },
  { id: 'p8', label: 'Tự luận HK I–II (12)', type: 'written' as const },
];

export const TOTAL_ENGLISH_QUESTIONS_COUNT =
  ENGLISH_MCQ_QUESTIONS.length + ENGLISH_REWRITE_QUESTIONS.length;
