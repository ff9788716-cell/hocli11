export interface SchoolMcqItem {
  q: string;
  opts: [string, string, string, string];
  ans: number;
  exp: string;
}

export interface SchoolMatchingPair {
  id: number;
  word: string;
  letter: string; // 'a'..'j'
  definition: string;
}

export interface SchoolClozePassage {
  title: string;
  text: string; // contains (1)___ .. (5)___
  qs: SchoolMcqItem[];
  note?: string;
}

export interface SchoolReadingPassage {
  title: string;
  text: string;
  qs: SchoolMcqItem[];
}

export interface SchoolRewriteItem {
  q: string;
  hint: string;
  ans: string[];
  exp: string;
}

export interface SchoolRewriteSet {
  label: string;
  items: SchoolRewriteItem[];
}

export interface SchoolExamPack {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  pronunciation: SchoolMcqItem[];
  stress: SchoolMcqItem[];
  language: SchoolMcqItem[];
  cloze?: SchoolClozePassage;
  reading?: SchoolReadingPassage;
  matching?: {
    title: string;
    points: number;
    pairs: SchoolMatchingPair[];
  };
  rewriteSets: SchoolRewriteSet[];
  notes?: string;
}

export const SCHOOL_EXAM_PACKS: SchoolExamPack[] = [
  {
    id: 'mock-01',
    title: 'End-of-Term Mock Test 01',
    subtitle: 'Phát âm · Trọng âm · MCQ · Cloze · Đọc hiểu · Viết lại câu',
    badge: 'Đề trường · Mã 01',
    pronunciation: [
      {
        q: '1. Choose the word whose underlined part differs in pronunciation:',
        opts: ['w[ar]ming', 'p[ar]king', 'p[ar]ticipate', 'rest[ar]t'],
        ans: 0,
        exp: 'warming /ˈwɔːmɪŋ/ có "ar" đọc /ɔː/; parking, participate, restart đọc /ɑː/.',
      },
      {
        q: '2. Choose the word whose underlined part differs in pronunciation:',
        opts: ['rem[o]ve', 'pr[o]mote', 'pr[o]pose', 'pr[o]gram'],
        ans: 0,
        exp: 'remove /rɪˈmuːv/ có "o" đọc /uː/; promote, propose, program đọc /əʊ/.',
      },
      {
        q: '3. Choose the word whose underlined part differs in pronunciation:',
        opts: ['o[th]er', '[th]eme', '[th]rough', 'sou[th]east'],
        ans: 0,
        exp: 'other /ˈʌðə/ có "th" hữu thanh /ð/; theme, through, southeast đọc vô thanh /θ/.',
      },
    ],
    stress: [
      {
        q: '1. Choose the word that differs in primary stress:',
        opts: ['project', 'event', 'bamboo', 'idea'],
        ans: 0,
        exp: "'project (n) nhấn âm 1; e'vent, bam'boo, i'dea nhấn âm 2.",
      },
      {
        q: '2. Choose the word that differs in primary stress:',
        opts: ['represent', 'contribute', 'understand', 'introduce'],
        ans: 1,
        exp: "con'tribute nhấn âm 2; ,repre'sent, ,under'stand, ,intro'duce nhấn âm 3.",
      },
    ],
    language: [
      {
        q: "1. After weeks of practice, the students' presentations on environmental protection sounded ___ and well-prepared.",
        opts: ['confidence', 'confidently', 'confident', 'confide'],
        ans: 2,
        exp: 'Sau linking verb "sounded" bắt buộc dùng tính từ: confident (không dùng trạng từ -ly).',
      },
      {
        q: '2. Encouraging young people to limit single-use plastic is considered an effective solution ___ the problem of environmental pollution.',
        opts: ['of', 'for', 'to', 'with'],
        ans: 2,
        exp: 'Cụm cố định: a solution TO sth (giải pháp cho vấn đề gì).',
      },
      {
        q: '3. If people continue to ___ natural resources without control, future generations will face serious shortages.',
        opts: ['throw away', 'use up', 'find out', 'scare away'],
        ans: 1,
        exp: 'use up = dùng cạn kiệt (tài nguyên thiên nhiên).',
      },
      {
        q: '4. ___ energy at home is one of the most effective ways to protect the environment.',
        opts: ['Save', 'Saving', 'To saving', 'Saved'],
        ans: 1,
        exp: 'Động từ làm chủ ngữ đứng đầu câu → dùng danh động từ V-ing: Saving energy.',
      },
      {
        q: '5. The documentary ___ on plastic pollution has raised public awareness worldwide.',
        opts: ['focuses', 'focusing', 'focused', 'which focus'],
        ans: 1,
        exp: 'Rút gọn mệnh đề quan hệ chủ động → V-ing (focusing). (Bản gốc in nhầm "focuses" sau chỗ trống.)',
      },
      {
        q: '6. At the beginning of the online discussion, the host told a short story to ___ the ice and encourage everyone to share their opinions.',
        opts: ['make', 'do', 'break', 'take'],
        ans: 2,
        exp: 'Thành ngữ: break the ice (phá vỡ sự ngượng ngùng, làm không khí cởi mở).',
      },
      {
        q: '7. The main ___ of the campaign is to raise awareness of gender equality.',
        opts: ['aim', 'effect', 'method', 'influence'],
        ans: 0,
        exp: 'The main aim of sth = mục tiêu chính của chiến dịch.',
      },
      {
        q: '8. Plastic waste can take hundreds of years to ___ naturally.',
        opts: ['break', 'wash', 'disappear', 'decompose'],
        ans: 3,
        exp: 'decompose = phân hủy (sinh học/tự nhiên).',
      },
      {
        q: '9. A: "Your essay was very well written. I really enjoyed reading it." — B: ___',
        opts: [
          "Not at all. I didn't write it.",
          "Thank you. I'm glad you liked it.",
          "Yes, I know it's very good.",
          "That's impossible.",
        ],
        ans: 1,
        exp: 'Đáp lại lời khen lịch sự: "Thank you. I\'m glad you liked it."',
      },
      {
        q: '10. A: "You should reduce plastic use, or global warming will continue to worsen." — B: ___',
        opts: [
          "Thanks for the warning. I'll try to use less plastic.",
          'Plastic is very convenient.',
          'I bought some plastic bags yesterday.',
          'Global warming is interesting.',
        ],
        ans: 0,
        exp: 'Đáp lại lời cảnh báo về môi trường hợp lý nhất là cảm ơn và hứa thay đổi.',
      },
    ],
    cloze: {
      title: 'Human Activities and Climate Change',
      text: 'Climate change is a global issue that affects every part of the planet. The Earth, (1) ___ provides a home for millions of species, is warming at an alarming rate. One major reason for this problem is the greenhouse effect, caused by gases released from industries and coal plants. (2) ___ fossil fuels to produce energy releases a large amount of carbon dioxide into the atmosphere. These gases trap heat and prevent it from escaping, which leads to rising temperatures and melting polar ice caps. As a result, rising sea levels threaten coastal areas and flooded rice fields. The situation is (3) ___ serious in many countries as extreme weather events happen more often. Farmers suffer from crop losses, and many communities face serious floods. To respond (4) ___ climate change, climate experts recommend switching to renewable energy and reducing solid waste. Finding effective solutions depends (5) ___ cooperation between governments, industries, and individuals. Only by taking responsibility can humans protect the planet for future generations.',
      qs: [
        {
          q: '(1)',
          opts: ['where', 'which', 'who', 'whose'],
          ans: 1,
          exp: 'Mệnh đề quan hệ không xác định chỉ vật (The Earth), làm chủ ngữ cho "provides" → which.',
        },
        {
          q: '(2)',
          opts: ['Burn', 'Burning', 'Burnt', 'To be burnt'],
          ans: 1,
          exp: 'Danh động từ làm chủ ngữ đứng đầu câu → Burning fossil fuels.',
        },
        {
          q: '(3)',
          opts: ['taking', 'doing', 'becoming', 'having'],
          ans: 2,
          exp: 'becoming serious = đang trở nên nghiêm trọng (linking verb + adj).',
        },
        {
          q: '(4)',
          opts: ['for', 'with', 'to', 'on'],
          ans: 2,
          exp: 'Cụm cố định: respond TO sth (ứng phó với).',
        },
        {
          q: '(5)',
          opts: ['in', 'on', 'for', 'with'],
          ans: 1,
          exp: 'Cụm cố định: depend ON sth (phụ thuộc vào).',
        },
      ],
    },
    reading: {
      title: 'ASEAN Cooperation',
      text: 'ASEAN plays an important role in improving the quality of life in Southeast Asia. Since its establishment, the organization has encouraged its member countries to work together in different fields, including education, healthcare, and environmental protection. Through regional cooperation, ASEAN aims to create better opportunities for people and promote peace and development. One important area of cooperation is education. ASEAN supports student exchange programmes and encourages universities to share teaching experiences. These activities give young people opportunities to learn about different cultures and improve their language skills. Students can also develop friendships with people from other countries. ASEAN also pays attention to healthcare. Member countries share information about diseases and cooperate to improve medical services. During public health emergencies, this cooperation helps countries respond more effectively and protect their citizens. In addition, ASEAN encourages people to take part in activities that promote healthy lifestyles. However, regional cooperation still faces some challenges. Differences in economic development and education systems may make it difficult for all countries to achieve the same goals. Therefore, stronger partnerships and greater efforts are needed. By working together, ASEAN members can build a more connected and prosperous region.',
      qs: [
        {
          q: '1. What is the passage mainly about?',
          opts: [
            'The history of education in Southeast Asia.',
            "ASEAN's cooperation in different areas of development.",
            'The economic problems facing university students.',
            'The differences between healthcare systems worldwide.',
          ],
          ans: 1,
          exp: 'Bài đọc nói về sự hợp tác của ASEAN trong giáo dục, y tế và bảo vệ môi trường.',
        },
        {
          q: '2. In paragraph 2, the word "These" refers to ___.',
          opts: [
            'different cultures and language skills.',
            'universities and teaching experiences.',
            'student exchange programmes and shared teaching experiences.',
            'young people and their friendships.',
          ],
          ans: 2,
          exp: '"These activities" thay cho câu ngay trước: student exchange programmes & share teaching experiences.',
        },
        {
          q: '3. The word "effectively" in paragraph 3 is closest in meaning to ___.',
          opts: ['successfully', 'slowly', 'carelessly', 'separately'],
          ans: 0,
          exp: 'effectively (một cách hiệu quả) gần nghĩa nhất với successfully.',
        },
        {
          q: '4. Which of the following is NOT mentioned as an area of ASEAN cooperation?',
          opts: ['Education', 'Healthcare', 'Environmental protection', 'Space exploration'],
          ans: 3,
          exp: 'Không hề nhắc đến "Space exploration" (khám phá không gian) trong bài.',
        },
      ],
    },
    rewriteSets: [
      {
        label: 'Viết lại câu (1,0 điểm · 4 câu)',
        items: [
          {
            q: '1. Because they were inspired by traditional festivals, many young people decided to learn more about their cultural heritage.',
            hint: 'Inspired ...',
            ans: [
              'Inspired by traditional festivals, many young people decided to learn more about their cultural heritage',
            ],
            exp: 'Rút gọn mệnh đề trạng ngữ bị động (were inspired) → dùng V3/ed ở đầu câu: Inspired by...',
          },
          {
            q: "2. The local authorities didn't provide sufficient funding, so several historical sites continued to deteriorate.",
            hint: 'If ...',
            ans: [
              'If the local authorities had provided sufficient funding, several historical sites would not have continued to deteriorate',
              "If the local authorities had provided sufficient funding, several historical sites wouldn't have continued to deteriorate",
            ],
            exp: 'Trái quá khứ → Câu điều kiện loại 3: If + S + had + V3, S + would (not) have + V3.',
          },
          {
            q: '3. It is important to preserve traditional customs for future generations.',
            hint: 'Preserving ...',
            ans: [
              'Preserving traditional customs for future generations is important',
              'Preserving traditional customs is important for future generations',
            ],
            exp: 'Chuyển cấu trúc "It is + adj + to V" → "V-ing + ... + is + adj".',
          },
          {
            q: '4. Ca Mau was the first province that organised a large-scale cultural heritage festival.',
            hint: 'Ca Mau was the first province ...',
            ans: [
              'Ca Mau was the first province to organise a large-scale cultural heritage festival',
              'Ca Mau was the first province to organize a large-scale cultural heritage festival',
            ],
            exp: 'Sau "the first/second/last/only + N" rút gọn mệnh đề quan hệ bằng to V.',
          },
        ],
      },
    ],
  },
  {
    id: 'mock-02',
    title: 'End-of-Term Mock Test 02 (Nhóm 2)',
    subtitle: 'Phát âm · Trọng âm · MCQ · Cloze · Đọc hiểu UNESCO · Nối từ 10 cặp · 16 viết lại câu',
    badge: 'Đề trường · Mã 02',
    pronunciation: [
      {
        q: '1. Choose the word whose underlined part differs in pronunciation:',
        opts: ['b[u]rn', 's[u]n', 'c[u]lture', 'disc[u]ss'],
        ans: 0,
        exp: 'burn /bɜːn/ đọc /ɜː/; sun, culture, discuss đọc /ʌ/.',
      },
      {
        q: '2. Choose the word whose underlined part differs in pronunciation:',
        opts: ['esc[a]pe', 'imp[a]ct', '[a]tmosphere', 'progr[a]m'],
        ans: 0,
        exp: 'escape /ɪˈskeɪp/ đọc /eɪ/; impact, atmosphere, program đọc /æ/.',
      },
      {
        q: '3. Choose the word whose underlined part differs in pronunciation:',
        opts: ['de[c]ide', '[c]entury', '[c]ertain', '[c]ancer'],
        ans: 3,
        exp: 'cancer /k/ (trước a); decide, century, certain đọc /s/ (trước e, i). (Bản gốc ghi "ocean" /ʃ/ dễ gây 2 đáp án lệch nên chỉnh sang "decide" cho chuẩn xác.)',
      },
    ],
    stress: [
      {
        q: '1. Choose the word that differs in primary stress:',
        opts: ['suffer', 'release', 'renew', 'promote'],
        ans: 0,
        exp: "'suffer là động từ ngoại lệ nhấn âm 1; re'lease, re'new, pro'mote nhấn âm 2.",
      },
      {
        q: '2. Choose the word that differs in primary stress:',
        opts: ['relation', 'confidence', 'calendar', 'consequence'],
        ans: 0,
        exp: "re'lation có đuôi -tion nhấn âm 2; 'confidence, 'calendar, 'consequence nhấn âm 1.",
      },
    ],
    language: [
      {
        q: '1. As global warming intensifies, the climate in many regions ___ more unpredictable.',
        opts: ['becomes', 'changes', 'affects', 'causes'],
        ans: 0,
        exp: 'Linking verb "becomes" + tính từ "more unpredictable".',
      },
      {
        q: '2. Many coastal communities in ASEAN countries suffer ___ rising sea levels caused by global warming.',
        opts: ['of', 'for', 'to', 'from'],
        ans: 3,
        exp: 'Cụm cố định: suffer FROM sth (chịu đựng hậu quả từ).',
      },
      {
        q: '3. Heavy floods caused by global warming can ___ houses and farmland in coastal areas of Vietnam.',
        opts: ['wash away', 'run out', 'find out', 'call on'],
        ans: 0,
        exp: 'wash away = cuốn trôi (nhà cửa, đất đai).',
      },
      {
        q: '4. Do you mind ___ part in environmental campaigns to protect ASEAN’s natural resources?',
        opts: ['taking', 'to take', 'take', 'taken'],
        ans: 0,
        exp: 'Sau "mind" bắt buộc dùng V-ing: Do you mind taking part in...?',
      },
      {
        q: '5. ___ by member states, regional economic integration can promote regional prosperity and strengthen economic ties.',
        opts: ['Supporting', 'Supported', 'To support', 'Having supported'],
        ans: 1,
        exp: 'Có dấu hiệu bị động "by member states" → rút gọn mệnh đề bằng V3/ed: Supported.',
      },
      {
        q: '6. When developing climate adaptation strategies, governments must ___ into account the needs of vulnerable coastal communities.',
        opts: ['take', 'look', 'put', 'bring'],
        ans: 0,
        exp: 'Cụm cố định: take sth into account = cân nhắc, tính đến.',
      },
      {
        q: '7. The destruction of natural habitats is a major cause of ___, threatening many plant and animal species.',
        opts: ['cultural diversity', 'biodiversity loss', 'regional stability', 'social inclusion'],
        ans: 1,
        exp: 'Phá hủy môi trường sống → suy giảm đa dạng sinh học (biodiversity loss).',
      },
      {
        q: '8. Many coastal communities are particularly ___ to extreme weather events because they are located in low-lying areas.',
        opts: ['sustainable', 'endangered', 'vulnerable', 'renewable'],
        ans: 2,
        exp: 'vulnerable to = dễ bị tổn thương trước (thời tiết cực đoan).',
      },
      {
        q: '9. John: "I\'ve just received international recognition for my scientific research." — Susan: ___',
        opts: [
          "Congratulations! That's a significant breakthrough.",
          'Be careful! Climate change is a serious concern.',
          'You should look into this issue carefully.',
          'I think we should put aside our differences.',
        ],
        ans: 0,
        exp: 'Chúc mừng thành tựu khoa học: "Congratulations! That\'s a significant breakthrough."',
      },
      {
        q: '10. Susan sees John throwing toxic waste into a river. John: "You\'re right. I\'ll follow environmental laws and dispose of it properly." — Susan: ___',
        opts: [
          'Your environmental practices are excellent!',
          'Be careful! Releasing toxic waste can cause environmental degradation.',
          "That's a significant breakthrough in environmental protection.",
          "You've made a difference to natural ecosystems.",
        ],
        ans: 1,
        exp: 'John đáp "You\'re right" → Susan đang đưa lời cảnh báo tác hại môi trường.',
      },
    ],
    cloze: {
      title: 'Environmental Problems & Climate Action',
      text: 'Environmental problems have become a serious concern in many parts of the world. Air pollution, deforestation and the increasing use of fossil fuels are damaging natural ecosystems. (1) ___ the causes of these problems, people can understand their environmental impact and find practical solutions. Climate change is one of the greatest challenges facing humanity. If each country (2) ___ immediate action to reduce carbon emissions, the situation may become more difficult in the future. Rising temperatures and extreme weather events are already affecting coastal areas and agricultural productivity. As a result, many endangered species have become (3) ___ to changes in their natural habitats. Governments and communities should work together to improve environmental protection. They need to invest (4) ___ renewable energy sources and encourage people to adopt low-carbon lifestyles. In addition, schools can raise public awareness of the importance of recycling materials and reducing single-use plastics. Environmental protection requires a concerted effort. Every individual can contribute to a cleaner environment by changing daily habits. Such actions may help reduce environmental degradation and support (5) ___ as well as sustainable development.',
      note: 'Ghi chú: Câu (5) bị khuyết chỗ trống trên bản in gốc, đã chèn tự nhiên vào câu cuối để em luyện đủ 5 câu.',
      qs: [
        {
          q: '(1)',
          opts: ['Examining', 'Examined', 'To examine', 'Having examining'],
          ans: 0,
          exp: 'Chủ động (people tự xem xét nguyên nhân) → V-ing: Examining.',
        },
        {
          q: '(2)',
          opts: ['take', 'took', 'takes', 'taking'],
          ans: 2,
          exp: 'Điều kiện loại 1 (mệnh đề chính "may become") với chủ ngữ số ít "each country" → takes.',
        },
        {
          q: '(3)',
          opts: ['vulnerability', 'vulnerable', 'vulnerably', 'vulnerablely'],
          ans: 1,
          exp: 'Sau linking verb "become" → tính từ vulnerable.',
        },
        {
          q: '(4)',
          opts: ['at', 'on', 'in', 'for'],
          ans: 2,
          exp: 'Cụm cố định: invest IN sth (đầu tư vào).',
        },
        {
          q: '(5)',
          opts: ['biodiversity', 'stability', 'uncertainty', 'reputation'],
          ans: 0,
          exp: 'Ngữ cảnh môi trường: bảo vệ đa dạng sinh học (biodiversity) và phát triển bền vững.',
        },
      ],
    },
    reading: {
      title: 'UNESCO and Global Cooperation',
      text: "The United Nations Educational, Scientific and Cultural Organization (UNESCO) is an international organization that promotes education, scientific research and cultural diversity. Its main goal is to build peace through international cooperation and mutual understanding. UNESCO believes that education and culture can help people respect different ways of life and develop a sense of global responsibility. One of UNESCO's important activities is protecting cultural heritage. It works with member states to identify and preserve historical buildings, natural sites and cultural traditions. These places are valuable because they represent the history and cultural identity of different communities. By protecting them, UNESCO helps future generations understand their past and appreciate cultural diversity. UNESCO also supports education around the world. It encourages countries to improve educational opportunities and bridge the gap between different communities. In addition, the organization promotes scientific research to find practical solutions to common concerns, including environmental problems. However, protecting heritage and improving education require a concerted effort. Governments, local communities and individuals must take on responsibility for these shared goals. Through cooperation, UNESCO continues to make a difference in building a more peaceful and understanding world.",
      qs: [
        {
          q: '1. What is the best title for the passage?',
          opts: [
            'UNESCO and Its Contributions to Global Cooperation',
            'The History of International Educational Organizations',
            'The Importance of Modern Technology in Education',
            'Cultural Differences Among Developing Countries',
          ],
          ans: 0,
          exp: 'Toàn bài giới thiệu các đóng góp của UNESCO trong bảo tồn di sản, giáo dục và hợp tác toàn cầu.',
        },
        {
          q: '2. The word "preserve" in paragraph 2 is CLOSEST in meaning to ___.',
          opts: ['protect', 'replace', 'discover', 'exchange'],
          ans: 0,
          exp: 'preserve (bảo tồn) = protect (bảo vệ).',
        },
        {
          q: '3. According to paragraph 3, what does UNESCO encourage countries to do?',
          opts: [
            'Focus only on scientific research.',
            'Improve educational opportunities.',
            'Replace local traditions with modern culture.',
            'Reduce cooperation among communities.',
          ],
          ans: 1,
          exp: 'Đoạn 3 ghi rõ: "It encourages countries to improve educational opportunities..."',
        },
        {
          q: '4. The word "them" in paragraph 2 refers to ___.',
          opts: [
            'member states',
            'different communities',
            'historical buildings, natural sites and cultural traditions',
            'future generations',
          ],
          ans: 2,
          exp: '"By protecting them" thay cho các di sản vừa liệt kê: historical buildings, natural sites and cultural traditions.',
        },
      ],
    },
    matching: {
      title: 'Match the words with their meanings (1,0 pt · 10 cặp)',
      points: 1,
      pairs: [
        { id: 1, word: 'Cooperation (n)', letter: 'c', definition: 'the fact of doing something together or of working together towards a shared aim' },
        { id: 2, word: 'exchange (n)', letter: 'a', definition: 'an act of giving something to somebody or doing something for somebody and receiving something in return' },
        { id: 3, word: 'Current (adj)', letter: 'f', definition: 'happening now; of the present time' },
        { id: 4, word: 'Eye-opening (adj)', letter: 'i', definition: 'causing a feeling of surprise because it shows you something that you did not already know' },
        { id: 5, word: 'Represent (v)', letter: 'b', definition: 'to be a member of a group of people and act or speak for them at an event, a meeting, etc.' },
        { id: 6, word: 'Consequence (n)', letter: 'j', definition: 'a result of something that has happened, especially an unpleasant result' },
        { id: 7, word: 'Trap (v)', letter: 'd', definition: 'to put somebody in a dangerous place that they cannot get out of' },
        { id: 8, word: 'Non-renewable (adj)', letter: 'h', definition: 'that cannot be replaced after use' },
        { id: 9, word: 'Balance (v)', letter: 'e', definition: 'to put your body or something else into a position where it is steady and does not fall' },
        { id: 10, word: 'Deforestation (n)', letter: 'g', definition: 'the act of cutting down or burning the trees in an area' },
      ],
    },
    rewriteSets: [
      {
        label: 'Phần chính (4 câu · 1,0đ)',
        items: [
          {
            q: '1. Many rural schools cannot provide modern learning facilities because they do not receive enough financial support.',
            hint: 'If rural schools ...',
            ans: [
              'If rural schools received enough financial support, they could provide modern learning facilities',
              'If rural schools received enough financial support, they would provide modern learning facilities',
            ],
            exp: 'Trái hiện tại → Điều kiện loại 2: If + S + V2/ed, S + could/would + V.',
          },
          {
            q: '2. Because he wanted to improve the quality of education in his community, Peter volunteered to teach children in a remote village.',
            hint: 'Wanting ...',
            ans: [
              'Wanting to improve the quality of education in his community, Peter volunteered to teach children in a remote village',
            ],
            exp: 'Rút gọn mệnh đề nguyên nhân chủ động → V-ing: Wanting...',
          },
          {
            q: '3. Lan enjoys taking part in international programmes that promote cultural exchange.',
            hint: 'Lan is interested ...',
            ans: [
              'Lan is interested in taking part in international programmes that promote cultural exchange',
            ],
            exp: 'enjoy + V-ing = be interested in + V-ing.',
          },
          {
            q: '4. No other member of the environmental club can raise public awareness more effectively than Linda.',
            hint: 'Linda is the most effective member of the environmental club ...',
            ans: [
              'Linda is the most effective member of the environmental club to raise public awareness',
            ],
            exp: 'Sau so sánh nhất (the most effective member) dùng To-infinitive (to raise).',
          },
        ],
      },
      {
        label: 'Luyện thêm A (4 câu)',
        items: [
          {
            q: '1. The local authorities did not take immediate action, so the environmental damage became more serious.',
            hint: 'If the local authorities ...',
            ans: [
              'If the local authorities had taken immediate action, the environmental damage would not have become more serious',
              "If the local authorities had taken immediate action, the environmental damage wouldn't have become more serious",
            ],
            exp: 'Trái quá khứ → Điều kiện loại 3.',
          },
          {
            q: '2. When Anna finished collecting the survey data, she began writing her research report.',
            hint: 'Finishing ...',
            ans: [
              'Finishing collecting the survey data, Anna began writing her research report',
            ],
            exp: 'Rút gọn chủ động: Finishing... (nhớ giữ chủ ngữ Anna ở mệnh đề chính).',
          },
          {
            q: '3. We are excited about joining the volunteer programme to support disadvantaged communities next month.',
            hint: 'We look forward ...',
            ans: [
              'We look forward to joining the volunteer programme to support disadvantaged communities next month',
            ],
            exp: 'be excited about + V-ing = look forward to + V-ing.',
          },
          {
            q: '4. No other student in the English club can communicate in English more fluently than James.',
            hint: 'James is the most fluent student ...',
            ans: [
              'James is the most fluent student in the English club to communicate in English',
            ],
            exp: 'Sau so sánh nhất (the most fluent student) → dùng to V (to communicate).',
          },
        ],
      },
      {
        label: 'Luyện thêm B (4 câu)',
        items: [
          {
            q: '1. If the government does not take immediate action to protect the environment, air pollution will become more serious.',
            hint: 'Unless ...',
            ans: [
              'Unless the government takes immediate action to protect the environment, air pollution will become more serious',
            ],
            exp: 'Unless = If ... not (chủ ngữ số ít "the government" → takes).',
          },
          {
            q: '2. It is necessary to reduce plastic waste to protect marine ecosystems and endangered species worldwide.',
            hint: 'Reducing ...',
            ans: [
              'Reducing plastic waste to protect marine ecosystems and endangered species worldwide is necessary',
              'Reducing plastic waste is necessary to protect marine ecosystems and endangered species worldwide',
            ],
            exp: 'It is necessary to V → V-ing + ... + is necessary.',
          },
          {
            q: '3. Because the local residents were encouraged by the government, they took part in the environmental campaign.',
            hint: 'Encouraged ...',
            ans: [
              'Encouraged by the government, the local residents took part in the environmental campaign',
            ],
            exp: 'Rút gọn bị động (were encouraged) → V3/ed ở đầu câu.',
          },
          {
            q: '4. The local government built a new sports centre because it wanted to improve public health.',
            hint: 'The local government built a new sports centre ...',
            ans: [
              'The local government built a new sports centre to improve public health',
              'The local government built a new sports centre in order to improve public health',
            ],
            exp: 'because it wanted to V → chỉ mục đích bằng to V / in order to V.',
          },
        ],
      },
      {
        label: 'Luyện thêm C (4 câu)',
        items: [
          {
            q: '1. If the government had invested more money in renewable energy, the country could have reduced its carbon emissions.',
            hint: 'Had ...',
            ans: [
              'Had the government invested more money in renewable energy, the country could have reduced its carbon emissions',
            ],
            exp: 'Đảo ngữ điều kiện loại 3: Had + S + V3/ed, S + could have + V3/ed.',
          },
          {
            q: '2. It is important to preserve cultural heritage for future generations in every community around the world.',
            hint: 'Preserving ...',
            ans: [
              'Preserving cultural heritage for future generations in every community around the world is important',
              'Preserving cultural heritage is important for future generations in every community around the world',
            ],
            exp: 'Chuyển sang danh động từ làm chủ ngữ: Preserving ... is important.',
          },
          {
            q: '3. When she walked into the classroom, Mary greeted all her classmates.',
            hint: 'Walking ...',
            ans: ['Walking into the classroom, Mary greeted all her classmates'],
            exp: 'Rút gọn mệnh đề thời gian chủ động → Walking into the classroom.',
          },
          {
            q: '4. Emma was the first student who presented her project at the international conference.',
            hint: 'Emma was the first student ...',
            ans: [
              'Emma was the first student to present her project at the international conference',
            ],
            exp: 'Sau "the first student" dùng to V: to present.',
          },
        ],
      },
    ],
  },
  {
    id: 'review-16',
    title: 'Review Tuần 16 (Nhóm 2)',
    subtitle: '2 bộ Phát âm/Trọng âm/MCQ (30 câu) · Nối từ 10 cặp · 6 Set Viết lại câu (24 câu)',
    badge: 'Ôn tập · Tuần 16',
    pronunciation: [
      {
        q: 'Bộ 1 - Q1: Choose the word whose underlined part differs:',
        opts: ['c[o]mmon', 'f[o]ster', 'pr[o]mise', 'gl[o]bal'],
        ans: 3,
        exp: 'global /əʊ/; common, foster, promise đọc /ɒ/.',
      },
      {
        q: 'Bộ 1 - Q2: Choose the word whose underlined part differs:',
        opts: ['exp[e]riment', '[e]nergy', '[e]stablish', 'inf[e]ctious'],
        ans: 2,
        exp: 'establish có chữ e đầu đọc /ɪ/; các vị trí đánh dấu còn lại đọc /e/.',
      },
      {
        q: 'Bộ 1 - Q3: Choose the word whose underlined part differs:',
        opts: ['[Th]ailand', '[th]eme', 'me[th]ane', '[th]oughtful'],
        ans: 0,
        exp: 'Thailand đọc /t/; theme, methane, thoughtful đọc /θ/.',
      },
      {
        q: 'Bộ 2 - Q1: Choose the word whose underlined part differs:',
        opts: ['ph[a]se', 'exch[a]nge', 'enh[a]nce', 'tr[a]ding'],
        ans: 2,
        exp: 'enhance đọc /ɑː/; phase, exchange, trading đọc /eɪ/.',
      },
      {
        q: 'Bộ 2 - Q2: Choose the word whose underlined part differs:',
        opts: ['e[x]hibition', 'e[x]change', 'e[x]am', 'e[x]it'],
        ans: 2,
        exp: 'exam đọc /ɡz/; exhibition, exchange, exit đọc /ks/.',
      },
      {
        q: 'Bộ 2 - Q3: Choose the word whose underlined part differs:',
        opts: ['re[g]ion', 're[g]ister', 'dialo[g]ue', 'challen[g]e'],
        ans: 2,
        exp: 'dialogue đọc /ɡ/; region, register, challenge đọc /dʒ/.',
      },
    ],
    stress: [
      {
        q: 'Bộ 1 - Q1: Primary stress:',
        opts: ['resume', 'absorb', 'capture', 'address'],
        ans: 2,
        exp: "'capture (âm 1); re'sume, ab'sorb, a'ddress (âm 2).",
      },
      {
        q: 'Bộ 1 - Q2: Primary stress:',
        opts: ['partnership', 'transition', 'horizon', 'consensus'],
        ans: 0,
        exp: "'partnership (âm 1); tran'sition, ho'rizon, con'sensus (âm 2).",
      },
      {
        q: 'Bộ 2 - Q1: Primary stress:',
        opts: ['extreme', 'aware', 'marine', 'toxic'],
        ans: 3,
        exp: "'toxic (âm 1); ex'treme, a'ware, ma'rine (âm 2).",
      },
      {
        q: 'Bộ 2 - Q2: Primary stress:',
        opts: ['establish', 'stimulate', 'mitigate', 'implement'],
        ans: 0,
        exp: "e'stablish (âm 2); 'stimulate, 'mitigate, 'implement (âm 1).",
      },
    ],
    language: [
      {
        q: "B1-Q1. Despite recent economic uncertainties, the region's political situation remains relatively ___.",
        opts: ['stability', 'stable', 'stabilize', 'stably'],
        ans: 1,
        exp: 'Sau linking verb "remains" → tính từ stable.',
      },
      {
        q: 'B1-Q2. ASEAN countries have made considerable progress ___ strengthening their diplomatic relations through regional cooperation.',
        opts: ['at', 'on', 'in', 'for'],
        ans: 2,
        exp: 'Cụm cố định: make progress IN + V-ing.',
      },
      {
        q: 'B1-Q3. The establishment of stronger trade partnerships can ___ new economic opportunities for developing countries.',
        opts: ['bring about', 'take after', 'put aside', 'look into'],
        ans: 0,
        exp: 'bring about = mang lại, tạo ra (cơ hội kinh tế mới).',
      },
      {
        q: 'B1-Q4. Many young people can broaden their horizons by ___ in international exchange programmes.',
        opts: ['participate', 'participated', 'participating', 'to participate'],
        ans: 2,
        exp: 'Sau giới từ "by" → V-ing: participating.',
      },
      {
        q: 'B1-Q5. The regional cooperation programme, ___ by several international organisations, aims to promote sustainable development.',
        opts: ['supporting', 'supported', 'to support', 'having supported'],
        ans: 1,
        exp: 'Có "by several..." → bị động → V3/ed: supported.',
      },
      {
        q: 'B1-Q6. During the negotiations, representatives from different countries worked together to ___ on a common strategy for regional development.',
        opts: ['broaden their horizons', 'achieve consensus', 'take immediate action', 'reduce their dependence'],
        ans: 1,
        exp: 'achieve consensus on sth = đạt được sự đồng thuận về.',
      },
      {
        q: 'B1-Q7. The growing use of digital technology has highlighted the problem of the ___, particularly between urban and remote communities.',
        opts: ['regional prosperity', 'political stability', 'digital divide', 'cultural identity'],
        ans: 2,
        exp: 'digital divide = khoảng cách số (giữa thành thị và vùng sâu vùng xa).',
      },
      {
        q: 'B1-Q8. Governments should introduce effective policies to ___ the negative effects of climate change on agricultural productivity.',
        opts: ['mitigate', 'facilitate', 'capture', 'establish'],
        ans: 0,
        exp: 'mitigate = giảm nhẹ tác động tiêu cực.',
      },
      {
        q: 'B1-Q9. Lisa: "I heard you organised the cultural exchange event. Many students really enjoyed it." — Tom: ___',
        opts: [
          "That's very kind of you to say. I'm glad everyone enjoyed it.",
          "I don't think cultural exchange is important.",
          'You should organise another event next year.',
          "I'm afraid the event did not attract enough students.",
        ],
        ans: 0,
        exp: 'Đáp lại lời khen một cách lịch sự.',
      },
      {
        q: "B1-Q10. A student suggests burning rubbish in the schoolyard. Student: \"You're right. I'll find a safer way to deal with the rubbish.\" — Teacher: ___",
        opts: [
          "That's a useful idea for keeping the school clean!",
          'Be careful! Burning rubbish can cause serious air pollution.',
          'What a great contribution to environmental protection!',
          'You should be proud of your environmental practices!',
        ],
        ans: 1,
        exp: 'Học sinh đáp "You\'re right" → Giáo viên vừa đưa ra cảnh báo ô nhiễm không khí.',
      },
      {
        q: 'B2-Q1. The new economic partnership ___ beneficial to both countries, although experts are still examining its long-term effects.',
        opts: ['appears', 'investigates', 'develops', 'considers'],
        ans: 0,
        exp: 'Linking verb "appears" + tính từ beneficial (có vẻ có lợi).',
      },
      {
        q: 'B2-Q2. Regional cooperation plays an important role ___ promoting political stability and strengthening diplomatic ties among ASEAN countries.',
        opts: ['at', 'for', 'in', 'with'],
        ans: 2,
        exp: 'play an important role IN + V-ing.',
      },
      {
        q: 'B2-Q3. The international committee has decided to ___ the causes of regional economic uncertainty before proposing practical solutions.',
        opts: ['take after', 'look into', 'put aside', 'bring up'],
        ans: 1,
        exp: 'look into = điều tra, xem xét kỹ.',
      },
      {
        q: 'B2-Q4. Young delegates are looking forward ___ views with representatives from other countries at the regional conference.',
        opts: ['exchange', 'exchanged', 'to exchanging', 'to exchange'],
        ans: 2,
        exp: 'look forward TO + V-ing: to exchanging.',
      },
      {
        q: 'B2-Q5. ___ the international agreement, the two governments began implementing their joint development programme.',
        opts: ['Signing', 'Having sign', 'To sign', 'Being signed'],
        ans: 0,
        exp: 'Chủ động (the two governments ký thỏa thuận) → Signing. ("Having sign" sai chính tả, phải là "Having signed" mới đúng.)',
      },
      {
        q: 'B2-Q6. Regional organisations should ___ resources to address climate-related challenges more effectively.',
        opts: ['take', 'pool', 'bridge', 'broaden'],
        ans: 1,
        exp: 'pool resources = góp chung / hợp nhất nguồn lực.',
      },
      {
        q: 'B2-Q7. The increasing concentration of greenhouse gases in the atmosphere has accelerated global ___.',
        opts: ['integration', 'cooperation', 'warming', 'stability'],
        ans: 2,
        exp: 'global warming = nóng lên toàn cầu.',
      },
      {
        q: 'B2-Q8. Governments should gradually ___ coal-fired power plants to reduce carbon emissions.',
        opts: ['phase out', 'establish', 'strengthen', 'facilitate'],
        ans: 0,
        exp: 'phase out = loại bỏ dần.',
      },
      {
        q: 'B2-Q9. Peter: "Your presentation was really interesting. You explained everything so clearly!" — Sarah: ___',
        opts: [
          "That's very kind of you to say. I'm glad you liked it.",
          'You should prepare more carefully next time.',
          "I don't think renewable energy is necessary.",
          "I'm afraid I didn't understand the topic.",
        ],
        ans: 0,
        exp: 'Đáp lại lời khen về bài thuyết trình.',
      },
      {
        q: 'B2-Q10. Teacher: "Be careful! Plastic waste can seriously pollute the water and harm marine life." — Student: ___',
        opts: [
          "That's a great way to protect marine habitats!",
          "You're right. I'll put the bottles in the recycling bin instead.",
          'Congratulations on your environmental achievements!',
          "I think plastic waste is not a serious problem.",
        ],
        ans: 1,
        exp: 'Đáp lại lời cảnh báo một cách tích cực.',
      },
    ],
    matching: {
      title: 'Match the words with their meanings (1,0 pt · 10 cặp)',
      points: 1,
      pairs: [
        { id: 1, word: 'Emission (n)', letter: 'f', definition: 'the production or sending out of light, heat, gas, etc.' },
        { id: 2, word: 'Relation (n)', letter: 'i', definition: 'the way in which two people, groups or countries behave towards each other or deal with each other' },
        { id: 3, word: 'Breakthrough (n)', letter: 'a', definition: 'an important development that may lead to an agreement or achievement' },
        { id: 4, word: 'Horizon (n)', letter: 'g', definition: 'the limit of your desires, knowledge or interests' },
        { id: 5, word: 'Carbon footprint (n)', letter: 'b', definition: 'a measure of the amount of carbon dioxide that is produced by the activities of a person or company' },
        { id: 6, word: 'Low-lying (adj)', letter: 'c', definition: '(of land) not high, and usually fairly flat' },
        { id: 7, word: 'Sustainable (adj)', letter: 'd', definition: 'involving the use of natural products and energy in a way that does not harm the environment' },
        { id: 8, word: 'Infectious (adj)', letter: 'e', definition: 'that can be passed easily from one person to another, especially through air or water' },
        { id: 9, word: 'Enhance (v)', letter: 'h', definition: 'to increase or further improve the good quality, value or status of somebody/something' },
        { id: 10, word: 'Mitigate (v)', letter: 'j', definition: 'to make something less harmful, serious, etc.' },
      ],
    },
    rewriteSets: [
      {
        label: 'SET 1 (4 câu)',
        items: [
          {
            q: '1. You should reduce your daily electricity consumption, or your household energy bills will increase.',
            hint: 'If you ...',
            ans: [
              'If you do not reduce your daily electricity consumption, your household energy bills will increase',
              "If you don't reduce your daily electricity consumption, your household energy bills will increase",
            ],
            exp: 'Mệnh lệnh/lời khuyên + or + will → Điều kiện loại 1 phủ định.',
          },
          {
            q: '2. Many young people enjoy participating in community projects that support disadvantaged children.',
            hint: 'Many young people are interested ...',
            ans: [
              'Many young people are interested in participating in community projects that support disadvantaged children',
            ],
            exp: 'enjoy + V-ing = be interested in + V-ing.',
          },
          {
            q: '3. Because the workers were provided with professional training, they completed the environmental project successfully.',
            hint: 'Provided ...',
            ans: [
              'Provided with professional training, the workers completed the environmental project successfully',
            ],
            exp: 'Rút gọn bị động (were provided) → V3/ed ở đầu câu.',
          },
          {
            q: "4. Sarah was the first employee who proposed a practical solution to the company's waste-management problem.",
            hint: 'Sarah was the first employee ...',
            ans: [
              "Sarah was the first employee to propose a practical solution to the company's waste-management problem",
            ],
            exp: 'Sau "the first employee" → dùng To-infinitive: to propose.',
          },
        ],
      },
      {
        label: 'SET 2 (4 câu)',
        items: [
          {
            q: '1. If the government does not provide more employment opportunities, graduate unemployment will continue to rise.',
            hint: 'Unless ...',
            ans: [
              'Unless the government provides more employment opportunities, graduate unemployment will continue to rise',
            ],
            exp: 'Unless = If ... not (chủ ngữ số ít → provides).',
          },
          {
            q: '2. It is essential to protect endangered species to maintain ecological balance.',
            hint: 'Protecting ...',
            ans: [
              'Protecting endangered species to maintain ecological balance is essential',
              'Protecting endangered species is essential to maintain ecological balance',
            ],
            exp: 'It is essential to V → V-ing + ... + is essential.',
          },
          {
            q: '3. When the volunteers entered the flooded village, they immediately distributed food and clean water.',
            hint: 'Entering ...',
            ans: [
              'Entering the flooded village, the volunteers immediately distributed food and clean water',
            ],
            exp: 'Rút gọn mệnh đề thời gian chủ động → Entering...',
          },
          {
            q: '4. The company reduced its operating costs because it wanted to improve its financial performance.',
            hint: 'The company reduced its operating costs ...',
            ans: [
              'The company reduced its operating costs to improve its financial performance',
              'The company reduced its operating costs in order to improve its financial performance',
            ],
            exp: 'because it wanted to V → to V / in order to V.',
          },
        ],
      },
      {
        label: 'SET 3 (4 câu)',
        items: [
          {
            q: '1. If they offered me a well-paid position abroad, I would consider working there for several years.',
            hint: 'Were ...',
            ans: [
              'Were they to offer me a well-paid position abroad, I would consider working there for several years',
            ],
            exp: 'Đảo ngữ điều kiện loại 2 với động từ thường: Were + S + to V, S + would + V.',
          },
          {
            q: '2. The employees are looking forward to attending the professional development workshop next month.',
            hint: 'The employees are excited ...',
            ans: [
              'The employees are excited about attending the professional development workshop next month',
            ],
            exp: 'look forward to + V-ing = be excited about + V-ing.',
          },
          {
            q: '3. Because the local residents were concerned about water pollution, they organised a public awareness campaign.',
            hint: 'Concerned ...',
            ans: [
              'Concerned about water pollution, the local residents organised a public awareness campaign',
            ],
            exp: 'Rút gọn mệnh đề trạng ngữ bị động/tính từ → Concerned about...',
          },
          {
            q: '4. No other candidate in the competition performed better than Michael.',
            hint: 'Michael was the best candidate ...',
            ans: [
              'Michael was the best candidate in the competition to perform',
              'Michael was the best candidate to perform in the competition',
            ],
            exp: 'Sau "the best candidate" → dùng to V (to perform).',
          },
        ],
      },
      {
        label: 'SET 4 (4 câu)',
        items: [
          {
            q: '1. The local authorities failed to control industrial waste, so the river became severely polluted.',
            hint: 'If ...',
            ans: [
              'If the local authorities had controlled industrial waste, the river would not have become severely polluted',
              "If the local authorities had controlled industrial waste, the river wouldn't have become severely polluted",
            ],
            exp: 'Trái quá khứ (failed) → Điều kiện loại 3: If + had controlled, ... would not have become.',
          },
          {
            q: '2. The employees are interested in developing their professional skills through practical training courses.',
            hint: 'The employees enjoy ...',
            ans: [
              'The employees enjoy developing their professional skills through practical training courses',
            ],
            exp: 'be interested in + V-ing = enjoy + V-ing.',
          },
          {
            q: '3. The students completed their environmental research. They presented their findings at an international conference.',
            hint: 'Completing ...',
            ans: [
              'Completing their environmental research, the students presented their findings at an international conference',
            ],
            exp: 'Rút gọn hành động liên tiếp chủ động → Completing...',
          },
          {
            q: '4. The university introduced an internship programme because it wanted to give students practical work experience.',
            hint: 'The university introduced an internship programme ...',
            ans: [
              'The university introduced an internship programme to give students practical work experience',
              'The university introduced an internship programme in order to give students practical work experience',
            ],
            exp: 'because it wanted to V → to give / in order to give.',
          },
        ],
      },
      {
        label: 'SET 5 (4 câu)',
        items: [
          {
            q: '1. Improve your professional communication skills, or you may find it difficult to succeed in an international working environment.',
            hint: 'If ...',
            ans: [
              'If you do not improve your professional communication skills, you may find it difficult to succeed in an international working environment',
              "If you don't improve your professional communication skills, you may find it difficult to succeed in an international working environment",
            ],
            exp: 'Mệnh lệnh + or + may → Điều kiện loại 1 phủ định.',
          },
          {
            q: '2. It is important to preserve traditional festivals to maintain cultural identity in modern society.',
            hint: 'Preserving ...',
            ans: [
              'Preserving traditional festivals to maintain cultural identity in modern society is important',
              'Preserving traditional festivals is important to maintain cultural identity in modern society',
            ],
            exp: 'It is important to V → V-ing + ... + is important.',
          },
          {
            q: '3. Because the candidates were selected for the international exchange programme, they were invited to attend an orientation session.',
            hint: 'Selected ...',
            ans: [
              'Selected for the international exchange programme, the candidates were invited to attend an orientation session',
            ],
            exp: 'Rút gọn mệnh đề bị động (were selected) → V3/ed ở đầu câu.',
          },
          {
            q: '4. Linda was the first employee who completed it successfully.',
            hint: 'Linda was the first employee ...',
            ans: ['Linda was the first employee to complete it successfully'],
            exp: 'Sau "the first employee" → dùng to V: to complete.',
          },
        ],
      },
      {
        label: 'SET 6 (4 câu)',
        items: [
          {
            q: '1. If the company had invested more in employee training, its workers could have improved their productivity.',
            hint: 'Had ...',
            ans: [
              'Had the company invested more in employee training, its workers could have improved their productivity',
            ],
            exp: 'Đảo ngữ điều kiện loại 3: Had + S + V3/ed.',
          },
          {
            q: '2. The environmental organisation managed to raise public awareness of climate change.',
            hint: 'The environmental organisation succeeded ...',
            ans: [
              'The environmental organisation succeeded in raising public awareness of climate change',
            ],
            exp: 'manage to V = succeed IN + V-ing.',
          },
          {
            q: '3. When the manager arrived at the conference room, he greeted all the participants.',
            hint: 'Arriving ...',
            ans: [
              'Arriving at the conference room, the manager greeted all the participants',
            ],
            exp: 'Rút gọn mệnh đề thời gian chủ động → Arriving...',
          },
          {
            q: '4. The government launched a scholarship programme because it wanted to encourage talented students from disadvantaged backgrounds to pursue higher education.',
            hint: 'The government launched a scholarship programme ...',
            ans: [
              'The government launched a scholarship programme to encourage talented students from disadvantaged backgrounds to pursue higher education',
              'The government launched a scholarship programme in order to encourage talented students from disadvantaged backgrounds to pursue higher education',
            ],
            exp: 'because it wanted to V → to encourage / in order to encourage.',
          },
        ],
      },
    ],
  },
];
