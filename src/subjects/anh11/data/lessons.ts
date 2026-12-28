export interface QuickCheckMcq {
  id: string;
  q: string;
  opts: [string, string, string, string];
  ans: number;
  exp: string;
}

export interface FoundationCard {
  title: string;
  formula: string;
  tip: string;
  trap: string;
  examples: string[];
}

export interface FoundationLesson {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  warmup: {
    q: string;
    opts: [string, string, string, string];
    ans: number;
    exp: string;
  };
  cards: FoundationCard[];
  checks: QuickCheckMcq[];
}

export interface EnglishUnitLesson {
  id: string;
  order: number;
  semester: 1 | 2;
  title: string;
  titleVi: string;
  topics: string[];
  grammarTopicIds: number[];
  pronunciationNote: string;
  communicationFocus: string;
  estimatedMinutes: number;
  warmup: QuickCheckMcq;
  quickChecks: QuickCheckMcq[];
  rewritePractice: {
    id: string;
    prompt: string;
    hint: string;
    acceptedAnswers: string[];
    exp: string;
  };
}

export const ENGLISH_FOUNDATION_LESSONS: FoundationLesson[] = [
  {
    id: 'e0-1',
    order: 1,
    title: 'Nhận diện Từ loại (N / V / Adj / Adv)',
    subtitle: 'Đuôi từ, vị trí trong câu và mẹo chọn đúng trong 3 giây',
    estimatedMinutes: 12,
    warmup: {
      q: 'The soup smells _______. Did you add fresh herbs?',
      opts: ['deliciously', 'delicious', 'delight', 'deliciousness'],
      ans: 1,
      exp: 'Sau động từ nối "smells" luôn dùng Tính từ (Adj) → delicious.',
    },
    cards: [
      {
        title: '1. Đuôi nhận diện nhanh 4 từ loại chính',
        formula: 'N: -tion, -sion, -ment, -ness, -ity, -er/-or | Adj: -ful, -less, -ous, -al, -ive, -able | Adv: Adj + -ly | V: -ize, -ate, -ify, -en',
        tip: 'Gặp câu từ loại, nhìn đuôi từ trước khi dịch nghĩa — chọn nhanh hơn 3 lần.',
        trap: 'Một số từ đuôi -ly lại là Tính từ: friendly, lovely, daily, monthly, lonely.',
        examples: ['pollution (N), polluted (Adj), pollute (V)', 'quick (Adj) → quickly (Adv)'],
      },
      {
        title: '2. Vị trí vàng trong câu',
        formula: 'a/an/the + (Adv) + Adj + N | S + V + O | S + be/look/smell/sound/feel + Adj',
        tip: 'Trước danh từ (N) là tính từ (Adj); bổ nghĩa cho động từ thường là trạng từ (Adv).',
        trap: 'Không đặt trạng từ -ly sau động từ nối (looks, sounds, tastes, smells, feels, becomes, stays).',
        examples: ['She is a careful driver.', 'She drives carefully.', 'The plan sounds good.'],
      },
      {
        title: '3. Mẹo xử lý chỗ trống có mạo từ / giới từ',
        formula: 'Giới từ (in, on, at, of, for, with, about) + N / V-ing',
        tip: 'Thấy giới từ trước chỗ trống → loại ngay động từ nguyên mẫu (to V / V1).',
        trap: 'Lưu ý "look forward to + V-ing" vì "to" ở đây là giới từ.',
        examples: ['Thank you for helping me.', 'She is interested in painting.'],
      },
    ],
    checks: [
      {
        id: 'e0-1-c1',
        q: 'Air _______ is a serious problem in big cities.',
        opts: ['pollute', 'polluted', 'pollution', 'polluting'],
        ans: 2,
        exp: 'Sau tính từ "Air" làm chủ ngữ cần Danh từ (N) → pollution.',
      },
      {
        id: 'e0-1-c2',
        q: 'He spoke _______ during the presentation.',
        opts: ['confident', 'confidently', 'confidence', 'confide'],
        ans: 1,
        exp: 'Bổ nghĩa cho động từ thường "spoke" cần Trạng từ (Adv) → confidently.',
      },
      {
        id: 'e0-1-c3',
        q: 'Students are keen on _______ community projects.',
        opts: ['join', 'to join', 'joining', 'joined'],
        ans: 2,
        exp: 'Sau cụm tính từ + giới từ "keen on" phải dùng V-ing → joining.',
      },
    ],
  },
  {
    id: 'e0-2',
    order: 2,
    title: '6 Thì cốt lõi & Động từ bất quy tắc',
    subtitle: 'Dấu hiệu nhận biết và công thức nhanh nhất cho lớp 11',
    estimatedMinutes: 15,
    warmup: {
      q: 'I _______ this film twice since last month.',
      opts: ['watch', 'watched', 'have watched', 'am watching'],
      ans: 2,
      exp: 'Có dấu hiệu "since last month" → Hiện tại hoàn thành: have watched.',
    },
    cards: [
      {
        title: '1. Nhóm Hiện tại (Đơn · Tiếp diễn · Hoàn thành)',
        formula: 'HTĐ: V(s/es) [always, every day] | HTTD: am/is/are + V-ing [now, at the moment] | HTHT: have/has + V3/ed [since, for, already, yet, ever]',
        tip: 'Thấy "since + mốc thời gian" hoặc "for + khoảng thời gian" → chọn ngay have/has + V3/ed.',
        trap: 'Động từ chỉ trạng thái (know, understand, believe, like) thường không chia tiếp diễn.',
        examples: ['She walks to school every day.', 'They are planting trees now.', 'We have lived here since 2020.'],
      },
      {
        title: '2. Nhóm Quá khứ & Tương lai hay thi',
        formula: 'QKĐ: V2/ed [yesterday, last, ago, in 2021] | QKTD: was/were + V-ing [at 8 pm yesterday, when/while] | TLĐ: will + V [tomorrow, next]',
        tip: 'Có mốc thời gian cụ thể đã qua (yesterday, in 2022) → bắt buộc chọn V2/ed, KHÔNG chọn HTHT.',
        trap: 'Cặp "while/when": hành động đang diễn ra (was/were + V-ing), hành động cắt ngang (V2/ed).',
        examples: ['He visited Hue last summer.', 'While I was reading, the phone rang.'],
      },
      {
        title: '3. Nhóm động từ bất quy tắc hay gặp nhất',
        formula: 'go-went-gone | see-saw-seen | build-built-built | choose-chose-chosen | write-wrote-written | teach-taught-taught | begin-began-begun',
        tip: 'Học theo nhóm V2=V3 trước (build/built, teach/taught, keep/kept, feel/felt, find/found).',
        trap: 'Chú ý "choose → chose → chosen" và "write → wrote → written" rất hay dùng trong phân từ hoàn thành (Having + V3).',
        examples: ['Having written the report, she sent it.', 'Built in 1070, the temple is famous.'],
      },
    ],
    checks: [
      {
        id: 'e0-2-c1',
        q: 'Lan _______ to Da Nang two years ago.',
        opts: ['has gone', 'went', 'goes', 'will go'],
        ans: 1,
        exp: 'Có "two years ago" (mốc đã kết thúc) → Quá khứ đơn: went.',
      },
      {
        id: 'e0-2-c2',
        q: 'We _______ English for five years.',
        opts: ['learn', 'learned', 'have learned', 'are learning'],
        ans: 2,
        exp: 'Có "for five years" (kéo dài tới hiện tại) → Hiện tại hoàn thành: have learned.',
      },
      {
        id: 'e0-2-c3',
        q: 'While Nam _______ dinner, his friend arrived.',
        opts: ['cooked', 'was cooking', 'has cooked', 'cooks'],
        ans: 1,
        exp: 'Hành động đang diễn ra trong quá khứ (sau While) → was cooking.',
      },
    ],
  },
  {
    id: 'e0-3',
    order: 3,
    title: 'Hòa hợp S–V & Câu Chủ động / Bị động',
    subtitle: 'Tránh mất điểm oan vì thiếu -s hoặc nhầm V-ing với V3/ed',
    estimatedMinutes: 12,
    warmup: {
      q: 'Reading books every night _______ us relax.',
      opts: ['help', 'helps', 'are helping', 'have helped'],
      ans: 1,
      exp: 'Chủ ngữ là danh động từ V-ing ("Reading books") luôn chia số ít → helps.',
    },
    cards: [
      {
        title: '1. Chủ ngữ số ít hay số nhiều?',
        formula: 'Số ít (+ is/was/has/V-s): V-ing, everyone, someone, each, every | Số nhiều (+ are/were/have/V): S1 and S2, many, both',
        tip: 'Bỏ qua cụm giới từ xen giữa (the students [in my class] ARE...). Nhìn danh từ chính trước giới từ!',
        trap: 'Đừng thấy "books" ngay trước chỗ trống mà chia số nhiều — chủ ngữ thật là "Reading" (số ít).',
        examples: ['Learning English is fun.', 'The box of apples is heavy.'],
      },
      {
        title: '2. Phân biệt Chủ động vs Bị động',
        formula: 'Chủ động: S tự làm (V-ing / V) | Bị động: S bị/được làm (be + V3/ed)',
        tip: 'Hỏi nhanh: chủ ngữ "làm" hay "bị làm"? (Ngôi nhà không tự xây → được xây → built / was built).',
        trap: 'Quy tắc này dùng thẳng vào rút gọn mệnh đề phân từ Unit 5 (Building vs Built).',
        examples: ['People protect forests.', 'Forests are protected by people.'],
      },
      {
        title: '3. Phủ định & Câu hỏi đúng trợ động từ',
        formula: 'Hiện tại: don’t / doesn’t + V | Quá khứ: didn’t + V | ĐK / Hoàn thành: haven’t / hasn’t + V3',
        tip: 'Sau don’t / doesn’t / didn’t / mustn’t / should luôn trả động từ về nguyên mẫu (V bare).',
        trap: 'Không bao giờ viết "didn’t went" hay "doesn’t goes".',
        examples: ["He didn't go out yesterday.", "She doesn't eat fast food."],
      },
    ],
    checks: [
      {
        id: 'e0-3-c1',
        q: 'The teacher, along with her students, _______ at the gate now.',
        opts: ['is', 'are', 'were', 'be'],
        ans: 0,
        exp: 'Chủ ngữ chính là "The teacher" (số ít); bỏ cụm "along with..." → is.',
      },
      {
        id: 'e0-3-c2',
        q: 'Many trees _______ along this street last month.',
        opts: ['planted', 'were planted', 'are planting', 'have planted'],
        ans: 1,
        exp: '"Many trees" bị động (được trồng) + "last month" → were planted.',
      },
      {
        id: 'e0-3-c3',
        q: "Minh didn't _______ the bus this morning.",
        opts: ['caught', 'catches', 'catching', 'catch'],
        ans: 3,
        exp: "Sau trợ động từ didn't luôn dùng V nguyên mẫu → catch.",
      },
    ],
  },
  {
    id: 'e0-4',
    order: 4,
    title: 'Mẹo Phát âm (-s/-es, -ed) & Trọng âm',
    subtitle: 'Câu dễ ăn điểm nhất trong đề kiểm tra giữa và cuối kì',
    estimatedMinutes: 10,
    warmup: {
      q: 'Choose the word whose underlined "-ed" is pronounced differently:',
      opts: ['visit[ed]', 'want[ed]', 'work[ed]', 'need[ed]'],
      ans: 2,
      exp: 'visited, wanted, needed đọc /ɪd/ (sau t, d); worked đọc /t/ (sau k).',
    },
    cards: [
      {
        title: '1. Ba cách đọc đuôi -ed',
        formula: '/ɪd/: sau t, d | /t/: sau p, k, f, s, ʃ, tʃ (Sáng Sớm Chạy Khắp Phố Phường) | /d/: các âm còn lại',
        tip: 'Tìm chữ tận cùng trước -ed (chú ý phát âm, không chỉ mặt chữ: washed → /ʃ/ → /t/).',
        trap: 'Một số tính từ luôn đọc /ɪd/: naked, aged, learned, beloved.',
        examples: ['needed, wanted (/ɪd/)', 'worked, watched, laughed (/t/)', 'played, cleaned (/d/)'],
      },
      {
        title: '2. Ba cách đọc đuôi -s / -es',
        formula: '/ɪz/: sau s, ss, sh, ch, x, z, ge, ce | /s/: sau p, t, k, f, θ (Thời Phong Kiến Phương Tây) | /z/: còn lại',
        tip: 'Loại trừ /ɪz/ trước, sau đó kiểm tra âm vô thanh /s/, còn lại mặc định là /z/.',
        trap: 'Đừng nhầm âm chữ "gh" trong "laughs" (/f/ → /s/) hay "c" trong "dances" (/s/ → /ɪz/).',
        examples: ['watches, boxes (/ɪz/)', 'books, stops, laughs (/s/)', 'dogs, plays (/z/)'],
      },
      {
        title: '3. Mẹo vàng Trọng âm 2 & 3 âm tiết',
        formula: '2 âm tiết: N/Adj → âm 1 · V → âm 2 | Hậu tố -tion, -sion, -ic, -ity, -ial → nhấn NGAY TRƯỚC nó',
        tip: 'Hậu tố -eer, -ee, -ese thường nhấn chính nó (volunteer, engineer, Vietnamese).',
        trap: 'Ngoại lệ 2 âm tiết hay ra thi: "suffer, limit, damage, visit" là V nhưng nhấn âm 1.',
        examples: ["'climate (N), re'duce (V)", "po'llution, com'munity, volun'teer"],
      },
    ],
    checks: [
      {
        id: 'e0-4-c1',
        q: 'Which word has "-ed" pronounced as /ɪd/?',
        opts: ['stopp[ed]', 'play[ed]', 'decid[ed]', 'look[ed]'],
        ans: 2,
        exp: 'Tận cùng âm /d/ → decided đọc /ɪd/.',
      },
      {
        id: 'e0-4-c2',
        q: 'Which word has "-s/-es" pronounced differently?',
        opts: ['book[s]', 'map[s]', 'cat[s]', 'bag[s]'],
        ans: 3,
        exp: 'books, maps, cats đọc /s/; bags đọc /z/.',
      },
      {
        id: 'e0-4-c3',
        q: 'Primary stress falls on the FIRST syllable in:',
        opts: ['pollution', 'tradition', 'energy', 'volunteer'],
        ans: 2,
        exp: "Đuôi -y ('energy) nhấn âm 1; po'llution/tra'dition nhấn âm 2; volun'teer nhấn âm 3.",
      },
    ],
  },
  {
    id: 'e0-5',
    order: 5,
    title: 'Khung câu đơn, câu ghép & Từ nối cơ bản',
    subtitle: 'Nền tảng vững để đọc hiểu nhanh và viết Essay không bí ý',
    estimatedMinutes: 10,
    warmup: {
      q: 'She passed the exam _______ her hard work.',
      opts: ['because', 'because of', 'although', 'however'],
      ans: 1,
      exp: '"her hard work" là cụm danh từ → dùng "because of".',
    },
    cards: [
      {
        title: '1. Cặp từ nối + Mệnh đề vs + Cụm danh từ',
        formula: '+ (S + V): because, although, though, even though | + (N / V-ing): because of, despite, in spite of',
        tip: 'Nhìn ngay sau chỗ trống: thấy có Chủ ngữ + Động từ chia thì → chọn nhóm trên; không có V chia thì → nhóm dưới.',
        trap: 'Tuyệt đối không ghép "Although ... but ..." hay "Because ... so ..." trong cùng 1 câu.',
        examples: ['Although it rained, we went out.', 'Despite the rain, we went out.'],
      },
      {
        title: '2. Trạng từ nối câu ghi điểm Essay',
        formula: 'Bổ sung: Moreover, / In addition, | Tương phản: However, | Kết quả: Therefore, / As a result, | Kết luận: In conclusion,',
        tip: 'Sau However / Therefore / Moreover đầu câu luôn có dấu phẩy (,).',
        trap: '"However" thường đứng giữa dấu chấm/chấm phẩy và dấu phẩy (". However," hoặc "; however,").',
        examples: ['The plan is cheap. However, it works well.'],
      },
      {
        title: '3. Công thức 1 câu đơn rõ nghĩa khi viết',
        formula: 'S (ai/cái gì) + V (làm gì) + O (tác động) + (Mục đích / Thời gian / Nơi chốn)',
        tip: 'Mỗi câu viết chỉ cần 1 ý rõ ràng + 1 từ nối chuẩn là đủ đạt điểm cao phần Writing.',
        trap: 'Không ghép 2 mệnh đề độc lập chỉ bằng dấu phẩy (comma splice) — hãy tách thành 2 câu hoặc thêm từ nối.',
        examples: ['Students should recycle plastic bottles to protect the environment.'],
      },
    ],
    checks: [
      {
        id: 'e0-5-c1',
        q: '_______ he was tired, he finished his homework.',
        opts: ['Despite', 'Because of', 'Although', 'However'],
        ans: 2,
        exp: '"he was tired" là mệnh đề (S + V) mang nghĩa nhượng bộ → Although.',
      },
      {
        id: 'e0-5-c2',
        q: 'Traffic is heavy. _______, we should use public buses.',
        opts: ['Although', 'Because', 'Therefore', 'Despite'],
        ans: 2,
        exp: 'Đầu câu sau dấu chấm, có dấu phẩy, chỉ kết quả → Therefore.',
      },
      {
        id: 'e0-5-c3',
        q: 'We stayed indoors _______ the heavy rain.',
        opts: ['because', 'because of', 'although', 'since'],
        ans: 1,
        exp: '"the heavy rain" là cụm danh từ → because of.',
      },
    ],
  },
];

export const ENGLISH_UNITS: EnglishUnitLesson[] = [
  {
    id: 'u1',
    order: 1,
    semester: 1,
    title: 'A Long and Healthy Life',
    titleVi: 'Sống lâu và khỏe mạnh',
    topics: ['Thói quen lành mạnh', 'Ăn uống cân bằng và tập luyện', 'Tuổi thọ & phòng bệnh'],
    grammarTopicIds: [1],
    pronunciationNote: 'Dạng mạnh / yếu của trợ động từ (Do /də/ vs /duː/, Have /həv/ vs /hæv/).',
    communicationFocus: 'Đưa và đáp lại lời khuyên sức khỏe (You should... / Why don’t you...?).',
    estimatedMinutes: 20,
    warmup: {
      id: 'u1-w',
      q: 'I _______ jogging every morning since last spring.',
      opts: ['started', 'have started', 'start', 'am starting'],
      ans: 1,
      exp: 'Dấu hiệu "since last spring" → Hiện tại hoàn thành: have started.',
    },
    quickChecks: [
      {
        id: 'u1-c1',
        q: 'Minh _______ three kilometres yesterday.',
        opts: ['has run', 'runs', 'ran', 'is running'],
        ans: 2,
        exp: 'Có "yesterday" (mốc thời gian đã kết thúc) → Quá khứ đơn: ran.',
      },
      {
        id: 'u1-c2',
        q: 'Eating a balanced _______ helps improve your health.',
        opts: ['germ', 'diet', 'muscle', 'treatment'],
        ans: 1,
        exp: '"balanced diet" = chế độ ăn cân bằng.',
      },
      {
        id: 'u1-c3',
        q: 'Have you finished your workout _______?',
        opts: ['already', 'yesterday', 'yet', 'ago'],
        ans: 2,
        exp: 'Câu hỏi thì Hiện tại hoàn thành dùng "yet" ở cuối câu.',
      },
      {
        id: 'u1-c4',
        q: 'Regular exercise builds up your _______ and strength.',
        opts: ['infection', 'muscles', 'germs', 'curfews'],
        ans: 1,
        exp: 'Tập luyện đều đặn giúp tăng cơ bắp (muscles) và sức mạnh.',
      },
    ],
    rewritePractice: {
      id: 'u1-rw',
      prompt: 'I started swimming in 2021.',
      hint: 'I have ...',
      acceptedAnswers: ['I have swum since 2021', 'I have been swimming since 2021'],
      exp: 'Chuyển Quá khứ đơn (started in + năm) → Hiện tại hoàn thành (have + V3 + since + năm).',
    },
  },
  {
    id: 'u2',
    order: 2,
    semester: 1,
    title: 'The Generation Gap',
    titleVi: 'Khoảng cách thế hệ',
    topics: ['Gia đình hạt nhân & nhiều thế hệ', 'Khác biệt quan điểm', 'Giá trị truyền thống'],
    grammarTopicIds: [2],
    pronunciationNote: "Dạng rút gọn của động từ khuyết thiếu và phủ định (I'm, don't, shouldn't, mustn't).",
    communicationFocus: 'Nêu ý kiến, đồng ý và phản đối lịch sự (In my opinion... / I see your point, but...).',
    estimatedMinutes: 20,
    warmup: {
      id: 'u2-w',
      q: "It's Sunday tomorrow, so I _______ get up early.",
      opts: ["mustn't", "don't have to", 'must', 'should'],
      ans: 1,
      exp: "Ngày Chủ nhật không cần thiết phải dậy sớm → don't have to (không cần).",
    },
    quickChecks: [
      {
        id: 'u2-c1',
        q: "Students _______ use mobile phones during the exam. It's strictly forbidden.",
        opts: ["don't have to", "mustn't", 'should', 'have to'],
        ans: 1,
        exp: "Bị cấm nghiêm ngặt (strictly forbidden) → mustn't.",
      },
      {
        id: 'u2-c2',
        q: 'You _______ listen calmly to your parents before arguing.',
        opts: ["mustn't", 'should', "don't have to", 'had'],
        ans: 1,
        exp: 'Đưa ra lời khuyên hợp lý → should.',
      },
      {
        id: 'u2-c3',
        q: 'A family with grandparents, parents and children is an _______ family.',
        opts: ['nuclear', 'extended', 'ancient', 'smart'],
        ans: 1,
        exp: 'extended family = gia đình nhiều thế hệ; nuclear family = gia đình hạt nhân.',
      },
      {
        id: 'u2-c4',
        q: 'My parents set a 9 p.m. _______ on weekdays.',
        opts: ['curfew', 'screen time', 'value', 'conflict'],
        ans: 0,
        exp: 'curfew = giờ giới nghiêm (quy định giờ phải về nhà).',
      },
    ],
    rewritePractice: {
      id: 'u2-rw',
      prompt: 'It is necessary for him to wear a helmet.',
      hint: 'He ...',
      acceptedAnswers: ['He has to wear a helmet', 'He must wear a helmet'],
      exp: '"necessary to V" chuyển sang động từ khuyết thiếu: has to / must + V.',
    },
  },
  {
    id: 'u3',
    order: 3,
    semester: 1,
    title: 'Cities of the Future',
    titleVi: 'Thành phố tương lai',
    topics: ['Thành phố thông minh', 'Giao thông xanh & cảm biến', 'Sống bền vững'],
    grammarTopicIds: [3],
    pronunciationNote: 'Nối phụ âm cuối với nguyên âm đầu (live‿in, look‿at, clean‿air).',
    communicationFocus: 'Diễn tả sự chắc chắn / không chắc chắn về tương lai.',
    estimatedMinutes: 20,
    warmup: {
      id: 'u3-w',
      q: 'The new electric metro line looks very _______.',
      opts: ['modernly', 'modern', 'modernize', 'modernity'],
      ans: 1,
      exp: 'Động từ nối "looks" + Tính từ (Adj) → modern.',
    },
    quickChecks: [
      {
        id: 'u3-c1',
        q: "I _______ about moving to a greener neighbourhood next year.",
        opts: ['think', 'am thinking', 'thinks', 'thought of'],
        ans: 1,
        exp: 'Nghĩa "đang cân nhắc" (hành động tạm thời) → dùng tiếp diễn: am thinking.',
      },
      {
        id: 'u3-c2',
        q: 'Public buses help reduce traffic _______ during rush hour.',
        opts: ['sensors', 'jams', 'nutrients', 'roofs'],
        ans: 1,
        exp: 'traffic jams = nạn tắc đường.',
      },
      {
        id: 'u3-c3',
        q: 'Your proposal sounds _______. Let us discuss it.',
        opts: ['wonderful', 'wonderfully', 'wonder', 'wonders'],
        ans: 0,
        exp: 'Linking verb "sounds" + Tính từ → wonderful.',
      },
      {
        id: 'u3-c4',
        q: 'Smart street lights save energy because they use _______ to detect movement.',
        opts: ['skyscrapers', 'sensors', 'pedestrians', 'curfews'],
        ans: 1,
        exp: 'sensors = cảm biến.',
      },
    ],
    rewritePractice: {
      id: 'u3-rw',
      prompt: 'The food has a delicious smell.',
      hint: 'The food smells ...',
      acceptedAnswers: ['The food smells delicious'],
      exp: 'Linking verb "smells" đi trực tiếp với Tính từ (delicious).',
    },
  },
  {
    id: 'u4',
    order: 4,
    semester: 1,
    title: 'ASEAN and Viet Nam',
    titleVi: 'ASEAN và Việt Nam',
    topics: ['Cộng đồng ASEAN (1967) & Việt Nam (1995)', 'Hoạt động thanh niên', 'Hợp tác khu vực'],
    grammarTopicIds: [4, 8],
    pronunciationNote: 'Lược nguyên âm yếu (elision): hist(o)ry, fam(i)ly, diff(e)rent.',
    communicationFocus: 'Đưa và đáp lại lời khen ngợi lịch sự (What a great...! / It’s kind of you to say so).',
    estimatedMinutes: 20,
    warmup: {
      id: 'u4-w',
      q: '_______ youth exchange programmes helps students build confidence.',
      opts: ['Join', 'Joined', 'Joining', 'To joining'],
      ans: 2,
      exp: 'Danh động từ (V-ing) làm chủ ngữ đầu câu → Joining (động từ chính chia số ít "helps").',
    },
    quickChecks: [
      {
        id: 'u4-c1',
        q: 'She is interested in _______ more about Thai culture.',
        opts: ['learn', 'to learn', 'learning', 'learned'],
        ans: 2,
        exp: 'Sau giới từ "in" dùng V-ing → learning.',
      },
      {
        id: 'u4-c2',
        q: 'Viet Nam became a member state of ASEAN in _______.',
        opts: ['1967', '1995', '2005', '2015'],
        ans: 1,
        exp: 'ASEAN thành lập 1967; Việt Nam gia nhập ngày 28/07/1995.',
      },
      {
        id: 'u4-c3',
        q: 'Would you mind _______ me prepare the slides?',
        opts: ['help', 'to help', 'helping', 'helped'],
        ans: 2,
        exp: 'Cấu trúc "Would/Do you mind + V-ing".',
      },
      {
        id: 'u4-c4',
        q: 'Regional _______ creates peace and stability for member states.',
        opts: ['cooperation', 'pollution', 'curfew', 'drought'],
        ans: 0,
        exp: 'cooperation = sự hợp tác.',
      },
    ],
    rewritePractice: {
      id: 'u4-rw',
      prompt: 'To learn about other cultures is fun.',
      hint: 'Learning ...',
      acceptedAnswers: ['Learning about other cultures is fun'],
      exp: 'Chuyển To-infinitive làm chủ ngữ sang Gerund (V-ing) + động từ số ít "is".',
    },
  },
  {
    id: 'u5',
    order: 5,
    semester: 1,
    title: 'Global Warming',
    titleVi: 'Sự nóng lên toàn cầu',
    topics: ['Nguyên nhân (khí nhà kính, phá rừng)', 'Hậu quả (lũ lụt, hạn hán)', 'Giảm khí thải'],
    grammarTopicIds: [5, 7],
    pronunciationNote: 'Trọng âm câu (sentence stress) và nhịp điệu nói tự nhiên.',
    communicationFocus: 'Đưa và đáp lại lời cảnh báo (Watch out! / Thanks for warning me).',
    estimatedMinutes: 22,
    warmup: {
      id: 'u5-w',
      q: '_______ coal, power plants release a lot of carbon dioxide.',
      opts: ['Burn', 'Burned', 'Burning', 'To burn'],
      ans: 2,
      exp: 'Chủ ngữ "power plants" tự đốt than (chủ động) → Present participle: Burning.',
    },
    quickChecks: [
      {
        id: 'u5-c1',
        q: '_______ by the heavy flood, the mountain road was closed for three days.',
        opts: ['Damaging', 'Damaged', 'Damage', 'To damage'],
        ans: 1,
        exp: '"the mountain road" bị hư hại (bị động) → Past participle: Damaged.',
      },
      {
        id: 'u5-c2',
        q: 'Coal, oil and natural gas are examples of fossil _______.',
        opts: ['gases', 'fuels', 'crops', 'soils'],
        ans: 1,
        exp: 'fossil fuels = nhiên liệu hóa thạch.',
      },
      {
        id: 'u5-c3',
        q: 'Cutting down large areas of forest is called _______.',
        opts: ['solidarity', 'deforestation', 'stability', 'conservation'],
        ans: 1,
        exp: 'deforestation = nạn phá rừng.',
      },
      {
        id: 'u5-c4',
        q: '_______ you save electricity, your monthly bill will rise.',
        opts: ['If', 'Unless', 'Although', 'Despite'],
        ans: 1,
        exp: 'Unless = If ... not (nếu em không tiết kiệm điện).',
      },
    ],
    rewritePractice: {
      id: 'u5-rw',
      prompt: 'The house was built in 1900. It needs repair.',
      hint: 'Built ...',
      acceptedAnswers: ['Built in 1900, the house needs repair'],
      exp: 'Rút gọn mệnh đề phân từ bị động: V3/ed..., S + V.',
    },
  },
  {
    id: 'u6',
    order: 6,
    semester: 2,
    title: 'Preserving Our Heritage',
    titleVi: 'Bảo tồn di sản',
    topics: ['Di sản văn hóa & thiên nhiên', 'Du lịch có trách nhiệm', 'Vai trò của giới trẻ'],
    grammarTopicIds: [6, 8],
    pronunciationNote: 'Ngữ điệu câu kể, câu mệnh lệnh và câu liệt kê (lên giữa, xuống cuối).',
    communicationFocus: 'Hỏi và chỉ đường tới địa điểm di sản.',
    estimatedMinutes: 20,
    warmup: {
      id: 'u6-w',
      q: 'Hoi An was one of the first towns _______ recognised as a World Heritage Site.',
      opts: ['being', 'been', 'to be', 'be'],
      ans: 2,
      exp: 'Sau "the first + N" dùng to-infinitive (bị động → to be recognised).',
    },
    quickChecks: [
      {
        id: 'u6-c1',
        q: 'We visited the imperial citadel _______ more about Vietnamese history.',
        opts: ['learn', 'to learn', 'learning', 'learned'],
        ans: 1,
        exp: 'Chỉ mục đích (để tìm hiểu thêm) → to learn.',
      },
      {
        id: 'u6-c2',
        q: 'Local volunteers work hard to _______ ancient temples.',
        opts: ['damage', 'release', 'preserve', 'pollute'],
        ans: 2,
        exp: 'preserve = gìn giữ, bảo tồn.',
      },
      {
        id: 'u6-c3',
        q: 'She was the last student _______ the heritage poster.',
        opts: ['finish', 'finished', 'finishing', 'to finish'],
        ans: 3,
        exp: 'Sau "the last + N" dùng to V → to finish.',
      },
      {
        id: 'u6-c4',
        q: 'Quan ho singing is a famous form of Vietnamese _______ music.',
        opts: ['folk', 'fossil', 'solar', 'smart'],
        ans: 0,
        exp: 'folk music / folk song = nhạc / dân ca truyền thống.',
      },
    ],
    rewritePractice: {
      id: 'u6-rw',
      prompt: 'He was the only person who knew the truth.',
      hint: 'He was the only person ...',
      acceptedAnswers: ['He was the only person to know the truth'],
      exp: 'Rút gọn mệnh đề quan hệ sau "the only" bằng To-infinitive: to know.',
    },
  },
  {
    id: 'u7',
    order: 7,
    semester: 2,
    title: 'Education Options for School-leavers',
    titleVi: 'Lựa chọn học tập sau THPT',
    topics: ['Giáo dục đại học', 'Đào tạo nghề & học việc', 'Học bổng & định hướng nghề'],
    grammarTopicIds: [5],
    pronunciationNote: 'Ngữ điệu câu hỏi Yes/No (lên cuối) và câu hỏi Wh- (xuống cuối).',
    communicationFocus: 'Đặt lịch hẹn & hỏi thông tin tuyển sinh.',
    estimatedMinutes: 20,
    warmup: {
      id: 'u7-w',
      q: '_______ her exams, Lan applied for a vocational course.',
      opts: ['Finished', 'Having finished', 'Finish', 'To finishing'],
      ans: 1,
      exp: 'Hành động thi xong xảy ra TRƯỚC rõ rệt → Perfect participle: Having + V3/ed.',
    },
    quickChecks: [
      {
        id: 'u7-c1',
        q: 'He admitted _______ late for the scholarship interview.',
        opts: ['to be', 'having been', 'be', 'been'],
        ans: 1,
        exp: 'admit + having V3/ed nhấn mạnh hành động đã xảy ra trước.',
      },
      {
        id: 'u7-c2',
        q: 'Students who prefer hands-on skills often choose _______ training.',
        opts: ['vocational', 'ancient', 'urban', 'global'],
        ans: 0,
        exp: 'vocational training = đào tạo nghề.',
      },
      {
        id: 'u7-c3',
        q: 'A _______ helps cover tuition fees for talented students.',
        opts: ['budget', 'scholarship', 'curfew', 'chore'],
        ans: 1,
        exp: 'scholarship = học bổng.',
      },
      {
        id: 'u7-c4',
        q: 'She regrets not _______ harder for the entrance exam.',
        opts: ['study', 'to study', 'having studied', 'studied'],
        ans: 2,
        exp: 'regret + (not) having V3/ed = hối tiếc vì đã (không) làm gì trong quá khứ.',
      },
    ],
    rewritePractice: {
      id: 'u7-rw',
      prompt: 'After she had eaten lunch, she left the house.',
      hint: 'Having ...',
      acceptedAnswers: ['Having eaten lunch, she left the house', 'Having eaten, she left the house'],
      exp: 'Rút gọn hành động xảy ra trước: Having + V3/ed (Having eaten).',
    },
  },
  {
    id: 'u8',
    order: 8,
    semester: 2,
    title: 'Becoming Independent',
    titleVi: 'Trở nên tự lập',
    topics: ['Kỹ năng sống thiết yếu', 'Quản lý thời gian & deadline', 'Quản lý tiền bạc & việc nhà'],
    grammarTopicIds: [9],
    pronunciationNote: 'Ngữ điệu trong lời mời, gợi ý và yêu cầu lịch sự.',
    communicationFocus: 'Chúc mừng, bày tỏ niềm vui và động viên bạn bè.',
    estimatedMinutes: 20,
    warmup: {
      id: 'u8-w',
      q: 'It was my mother _______ taught me how to cook.',
      opts: ['which', 'who', 'where', 'whose'],
      ans: 1,
      exp: 'Câu chẻ nhấn mạnh người ("my mother") → dùng who (hoặc that).',
    },
    quickChecks: [
      {
        id: 'u8-c1',
        q: 'It is regular practice _______ helps students build confidence.',
        opts: ['who', 'that', 'when', 'where'],
        ans: 1,
        exp: 'Câu chẻ nhấn mạnh sự vật/khái niệm ("regular practice") → that.',
      },
      {
        id: 'u8-c2',
        q: 'Washing dishes and sweeping the floor are daily household _______.',
        opts: ['chores', 'degrees', 'careers', 'crafts'],
        ans: 0,
        exp: 'household chores = việc nhà hằng ngày.',
      },
      {
        id: 'u8-c3',
        q: 'Good _______ management helps you never miss a deadline.',
        opts: ['time', 'carbon', 'folk', 'street'],
        ans: 0,
        exp: 'time management = kỹ năng quản lý thời gian.',
      },
      {
        id: 'u8-c4',
        q: 'It _______ in 2022 that Khoa first started living alone.',
        opts: ['is', 'was', 'has been', 'will be'],
        ans: 1,
        exp: 'Mốc quá khứ "in 2022" → câu chẻ quá khứ: It was.',
      },
    ],
    rewritePractice: {
      id: 'u8-rw',
      prompt: 'My dad cooks dinner every evening. (Dùng câu chẻ)',
      hint: 'It is ...',
      acceptedAnswers: [
        'It is my dad who cooks dinner every evening',
        'It is my dad that cooks dinner every evening',
      ],
      exp: 'Câu chẻ hiện tại nhấn mạnh người: It is + [người] + who/that + V...',
    },
  },
  {
    id: 'u9',
    order: 9,
    semester: 2,
    title: 'Social Issues',
    titleVi: 'Các vấn đề xã hội',
    topics: ['Bắt nạt học đường & trên mạng', 'Áp lực đồng trang lứa', 'Nâng cao nhận thức cộng đồng'],
    grammarTopicIds: [10],
    pronunciationNote: 'Ngữ điệu câu hỏi lựa chọn (lên ở lựa chọn đầu, xuống ở lựa chọn cuối).',
    communicationFocus: 'Bày tỏ sự cảm thông và hỗ trợ người gặp khó khăn.',
    estimatedMinutes: 20,
    warmup: {
      id: 'u9-w',
      q: '_______ it rained heavily, the volunteers finished the campaign.',
      opts: ['Despite', 'Because of', 'Although', 'However'],
      ans: 2,
      exp: '"it rained heavily" là mệnh đề (S + V) chỉ sự đối lập → Although.',
    },
    quickChecks: [
      {
        id: 'u9-c1',
        q: 'She stayed home yesterday _______ a bad cold.',
        opts: ['because', 'because of', 'although', 'however'],
        ans: 1,
        exp: '"a bad cold" là cụm danh từ → because of.',
      },
      {
        id: 'u9-c2',
        q: 'Hurting or insulting someone online is called _______.',
        opts: ['cyberbullying', 'biodiversity', 'apprenticeship', 'poverty'],
        ans: 0,
        exp: 'cyberbullying = bắt nạt trên mạng.',
      },
      {
        id: 'u9-c3',
        q: 'Peer pressure can be stressful. _______, good friends can motivate you.',
        opts: ['Although', 'Despite', 'However', 'Because'],
        ans: 2,
        exp: 'Nối 2 câu tách bằng dấu chấm, trước dấu phẩy → However.',
      },
      {
        id: 'u9-c4',
        q: 'The campaign aims to raise public _______ of mental health.',
        opts: ['awareness', 'emission', 'curfew', 'habitat'],
        ans: 0,
        exp: 'raise public awareness = nâng cao nhận thức cộng đồng.',
      },
    ],
    rewritePractice: {
      id: 'u9-rw',
      prompt: 'Although he was busy, he helped his friend.',
      hint: 'Despite ...',
      acceptedAnswers: ['Despite being busy, he helped his friend'],
      exp: 'Chuyển "Although + S + be + Adj" → "Despite + V-ing (being) + Adj".',
    },
  },
  {
    id: 'u10',
    order: 10,
    semester: 2,
    title: 'The Ecosystem',
    titleVi: 'Hệ sinh thái',
    topics: ['Đa dạng sinh học & chuỗi thức ăn', 'Vườn quốc gia & rừng ngập mặn', 'Bảo vệ động vật hoang dã'],
    grammarTopicIds: [11],
    pronunciationNote: 'Ngữ điệu câu hỏi đuôi (xuống giọng: xác nhận; lên giọng: hỏi thật).',
    communicationFocus: 'Bày tỏ thích / không thích và đề xuất giải pháp bảo tồn thiên nhiên.',
    estimatedMinutes: 20,
    warmup: {
      id: 'u10-w',
      q: 'Mangrove forests protect coastal villages, _______?',
      opts: ['do they', "don't they", "aren't they", "didn't they"],
      ans: 1,
      exp: 'Vế trước khẳng định hiện tại đơn ("protect", chủ ngữ số nhiều) → đuôi phủ định: don’t they?',
    },
    quickChecks: [
      {
        id: 'u10-c1',
        q: 'Which of the following is a compound noun?',
        opts: ['wildlife', 'protect', 'quickly', 'endangered'],
        ans: 0,
        exp: 'wildlife (wild + life) là danh từ ghép (Adj + N).',
      },
      {
        id: 'u10-c2',
        q: 'The natural environment where an animal lives is its _______.',
        opts: ['habitat', 'campaign', 'budget', 'curfew'],
        ans: 0,
        exp: 'habitat = môi trường sống tự nhiên.',
      },
      {
        id: 'u10-c3',
        q: "This rare species isn't easy to find, _______?",
        opts: ["isn't it", 'is it', 'does it', "doesn't it"],
        ans: 1,
        exp: 'Vế trước phủ định "isn’t" → đuôi khẳng định: is it?',
      },
      {
        id: 'u10-c4',
        q: 'Protecting _______ helps keep the balance of nature.',
        opts: ['biodiversity', 'cyberbullying', 'overpopulation', 'tuition'],
        ans: 0,
        exp: 'biodiversity = đa dạng sinh học.',
      },
    ],
    rewritePractice: {
      id: 'u10-rw',
      prompt: 'The rain was heavy, so the match stopped.',
      hint: 'Because of ...',
      acceptedAnswers: ['Because of the heavy rain, the match stopped'],
      exp: 'Chuyển mệnh đề nguyên nhân → cụm danh từ: "Because of the heavy rain".',
    },
  },
];

export interface EnglishExamScope {
  id: string;
  label: string;
  unitIds: string[];
}

export const ENGLISH_EXAM_SCOPES: EnglishExamScope[] = [
  { id: 'giua-ki-1', label: 'Giữa kì I', unitIds: ['u1', 'u2', 'u3'] },
  { id: 'cuoi-ki-1', label: 'Cuối kì I', unitIds: ['u1', 'u2', 'u3', 'u4', 'u5'] },
  { id: 'giua-ki-2', label: 'Giữa kì II', unitIds: ['u6', 'u7', 'u8'] },
  { id: 'cuoi-ki-2', label: 'Cuối kì II', unitIds: ['u6', 'u7', 'u8', 'u9', 'u10'] },
];

export function getEnglishFoundationLesson(id: string): FoundationLesson | undefined {
  return ENGLISH_FOUNDATION_LESSONS.find((l) => l.id === id);
}

export function getEnglishUnitLesson(id: string): EnglishUnitLesson | undefined {
  return ENGLISH_UNITS.find((u) => u.id === id);
}

export const TOTAL_ENGLISH_LESSONS_COUNT =
  ENGLISH_FOUNDATION_LESSONS.length + ENGLISH_UNITS.length;
