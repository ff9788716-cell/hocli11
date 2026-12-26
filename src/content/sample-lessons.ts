import { LessonSchema, type Lesson } from './schemas';
import { EXTRA_LESSONS } from './lessons-extra';

const RAW_LESSONS: Lesson[] = [
  {
    id: 'c0-b01',
    chapter: 'ch0',
    topicId: 'c0-don-vi',
    order: 1,
    title: 'Đổi đơn vị & lũy thừa 10',
    estimatedMinutes: 15,
    warmupIds: ['c0-b01-q001', 'c0-b01-q002'],
    phenomenon: {
      title: 'Vì sao bấm đúng công thức vẫn ra sai 100 lần?',
      description: 'Trong phòng thi Vật lí 11, hơn một nửa lỗi mất điểm oan đến từ việc để lẫn cm với m, g với kg, phút với giây, hoặc nm với μm. Đổi xong đơn vị trước rồi mới thay số là thói quen cứu điểm nhanh nhất.',
    },
    cards: [
      {
        id: 'c0-b01-card1',
        title: 'Quy tắc độ dài (cm, mm → m)',
        body: 'Từ cm sang m: **chia 100** ($1\\,\\text{m} = 100\\,\\text{cm}$). Từ mm sang m: **chia 1000** ($1\\,\\text{m} = 1000\\,\\text{mm}$).',
      },
      {
        id: 'c0-b01-card2',
        title: 'Bước sóng ánh sáng (nm, μm → m)',
        body: '$1\\,\\mu\\text{m} = 10^{-6}\\,\\text{m}$; $1\\,\\text{nm} = 10^{-9}\\,\\text{m}$. Riêng đổi từ nm sang μm chỉ cần **chia 1000**.',
      },
      {
        id: 'c0-b01-card3',
        title: 'Khối lượng & Thời gian',
        body: 'Khối lượng: $1\\,\\text{kg} = 1000\\,\\text{g}$ (đổi g → kg phải chia 1000). Thời gian: $1$ phút $= 60\\,\\text{s}$; $1\\,\\text{ms} = 10^{-3}\\,\\text{s}$.',
      },
      {
        id: 'c0-b01-card4',
        title: 'Tần số sóng (kHz, MHz → Hz)',
        body: '$1\\,\\text{kHz} = 10^3\\,\\text{Hz}$ (nhân 1000). $1\\,\\text{MHz} = 10^6\\,\\text{Hz}$ (nhân 1 triệu).',
      },
    ],
    formulaAnatomyIds: ['f-c2-young-i', 'f-c2-song-dt'],
    workedExamples: [
      {
        id: 'c0-b01-ex1',
        title: 'Đổi bộ 3 đơn vị trước khi tính năng lượng & sóng',
        prompt: 'Đổi $m = 250\\,\\text{g}$, $A = 4\\,\\text{cm}$ và $\\lambda = 600\\,\\text{nm}$ sang $\\text{kg}$, $\\text{m}$ và $\\mu\\text{m}$.',
        lines: [
          { label: 'Khối lượng', text: '$250\\,\\text{g} \\div 1000 = 0{,}25\\,\\text{kg}$', highlightUnit: true },
          { label: 'Biên độ', text: '$4\\,\\text{cm} \\div 100 = 0{,}04\\,\\text{m}$', highlightUnit: true },
          { label: 'Bước sóng', text: '$600\\,\\text{nm} \\div 1000 = 0{,}6\\,\\mu\\text{m}$', highlightUnit: true },
        ],
        trapNote: 'Đổi đơn vị xong hãy ghi ngay bên cạnh phần tóm tắt rồi mới thay số vào công thức.',
      },
    ],
    guidedFills: [
      {
        id: 'c0-b01-fill1',
        prompt: 'Một con lắc có vật nặng $m = 200\\,\\text{g}$. Trước khi tính cơ năng (J), ta đổi $m$ sang kg:',
        blankLabel: 'Khối lượng m (kg)',
        expectedAnswer: 0.2,
        unit: 'kg',
        hint: 'Lấy 200 chia cho 1000.',
        explanation: '$200\\,\\text{g} \\div 1000 = 0{,}2\\,\\text{kg}$.',
      },
      {
        id: 'c0-b01-fill2',
        prompt: 'Ánh sáng có bước sóng $\\lambda = 500\\,\\text{nm}$. Để áp mẹo khe Young, đổi sang $\\mu\\text{m}$:',
        blankLabel: 'Bước sóng λ (μm)',
        expectedAnswer: 0.5,
        unit: 'μm',
        hint: 'Lấy 500 chia cho 1000.',
        explanation: '$500\\,\\text{nm} \\div 1000 = 0{,}5\\,\\mu\\text{m}$.',
      },
    ],
    practiceIds: ['c0-b01-q001', 'c0-b01-q002', 'c0-b01-q003'],
    summaryCard: {
      keyTakeaway: 'Gặp cm/mm/g/phút/nm/MHz là gạch chân đổi ngay trước khi bấm máy tính.',
      topTrap: 'Chia nhầm 100 thay vì 1000 khi đổi g → kg hoặc nm → μm.',
    },
  },

  {
    id: 'c1-b01',
    chapter: 'ch1',
    topicId: 'c1-dddh',
    order: 1,
    title: 'Dao động điều hoà',
    estimatedMinutes: 20,
    warmupIds: ['c1-b01-q001', 'c1-b01-q004'],
    phenomenon: {
      title: 'Quả lắc đồng hồ và chiếc xích đu',
      description: 'Vật chuyển động qua lại đều đặn quanh vị trí cân bằng theo quy luật hình sin (hoặc cosin) theo thời gian được gọi là dao động điều hòa.',
      simId: 'dao-dong',
    },
    cards: [
      {
        id: 'c1-b01-card1',
        title: 'Phương trình li độ',
        body: 'Mọi dao động điều hòa đều viết được dưới dạng $x = A\\cos(\\omega t + \\varphi)$, trong đó $x$ là li độ tính từ vị trí cân bằng.',
        formulaId: 'f-c1-pt',
        figure: { kind: 'xt', A: 5, T: 0.5, phiRad: 0, unitX: 'cm', cycles: 2, caption: 'Đồ thị li độ x theo thời gian t' },
      },
      {
        id: 'c1-b01-card2',
        title: 'Biên độ A và chiều dài quỹ đạo L',
        body: 'Vật chạy từ biên âm ($-A$) sang biên dương ($+A$) nên chiều dài quỹ đạo $L = 2A \\Rightarrow A = \\frac{L}{2}$.',
      },
      {
        id: 'c1-b01-card3',
        title: 'Quãng đường trong 1 chu kì',
        body: 'Trong 1 chu kì, vật đi hết một vòng khép kín: $S_{1T} = 4A$ (gấp đôi chiều dài quỹ đạo).',
      },
    ],
    formulaAnatomyIds: ['f-c1-pt'],
    workedExamples: [
      {
        id: 'c1-b01-ex1',
        title: 'Đọc biên độ và tính quãng đường 1 chu kì',
        prompt: 'Một vật dao động điều hòa trên đoạn thẳng dài $L = 12\\,\\text{cm}$. Tìm biên độ $A$ và quãng đường đi được trong 1 chu kì.',
        lines: [
          { label: 'Bước 1 · Công thức', text: '$L = 2A \\Rightarrow A = \\frac{L}{2}$; $S_{1T} = 4A$.' },
          { label: 'Bước 2 · Tóm tắt', text: '$L = 12\\,\\text{cm}$ (cùng đơn vị $\\text{cm}$, không cần đổi).' },
          { label: 'Bước 3 · Thay số', text: '$A = \\frac{12}{2} = 6\\,\\text{cm}$; $S_{1T} = 4 \\cdot 6 = 24\\,\\text{cm}$.' },
        ],
        trapNote: 'Biên độ bằng NỬA quỹ đạo ($L/2$), KHÔNG phải chia tư ($L/4$).',
      },
    ],
    guidedFills: [
      {
        id: 'c1-b01-fill1',
        prompt: 'Vật có quỹ đạo dài $L = 16\\,\\text{cm}$. Biên độ $A$ bằng:',
        blankLabel: 'Biên độ A (cm)',
        expectedAnswer: 8,
        unit: 'cm',
        hint: 'Chia đôi chiều dài quỹ đạo $L$.',
        explanation: '$A = \\frac{16}{2} = 8\\,\\text{cm}$.',
      },
      {
        id: 'c1-b01-fill2',
        prompt: 'Với $A = 8\\,\\text{cm}$, quãng đường vật đi được trong 1 chu kì là:',
        blankLabel: 'Quãng đường S (cm)',
        expectedAnswer: 32,
        unit: 'cm',
        hint: 'Nhân biên độ $A$ với $4$.',
        explanation: '$S = 4A = 4 \\cdot 8 = 32\\,\\text{cm}$.',
      },
    ],
    practiceIds: ['c1-b01-q004', 'c1-b01-q001', 'c1-b01-q002'],
    summaryCard: {
      keyTakeaway: 'Nhớ cặp vàng: quỹ đạo $L = 2A$ và quãng đường 1 chu kì $S = 4A$.',
      topTrap: 'Nhầm biên độ $A$ với cả chiều dài quỹ đạo $L$ hoặc chia tư $L/4$.',
    },
  },

  {
    id: 'c1-b02',
    chapter: 'ch1',
    topicId: 'c1-mo-ta',
    order: 2,
    title: 'Mô tả dao động điều hoà',
    estimatedMinutes: 20,
    warmupIds: ['c1-b02-q002', 'c1-b02-q003'],
    phenomenon: {
      title: 'Nhanh hay chậm? Chu kì T và tần số f',
      description: 'Chu kì $T$ trả lời câu hỏi "mất mấy giây cho 1 lần lặp lại?", còn tần số $f$ trả lời "trong 1 giây lặp được mấy lần?". Hai đại lượng này luôn nghịch đảo nhau.',
    },
    cards: [
      {
        id: 'c1-b02-card1',
        title: 'Công thức chu kì T',
        body: '$T = \\frac{\\Delta t}{N} = \\frac{1}{f} = \\frac{2\\pi}{\\omega}$ (đơn vị chuẩn: giây, s).',
        formulaId: 'f-c1-chu-ki',
      },
      {
        id: 'c1-b02-card2',
        title: 'Công thức tần số f & tần số góc ω',
        body: '$f = \\frac{1}{T} = \\frac{N}{\\Delta t}$ (Hz). Tần số góc $\\omega = 2\\pi f = \\frac{2\\pi}{T}$ (rad/s).',
      },
      {
        id: 'c1-b02-card3',
        title: 'Độ lệch pha giữa 2 dao động cùng tần số',
        body: '$\\Delta\\varphi = \\varphi_2 - \\varphi_1$. Cùng pha khi $\\Delta\\varphi = 2k\\pi$; ngược pha khi $\\Delta\\varphi = (2k+1)\\pi$.',
      },
    ],
    formulaAnatomyIds: ['f-c1-chu-ki'],
    workedExamples: [
      {
        id: 'c1-b02-ex1',
        title: 'Tìm chu kì T khi đề cho thời gian theo phút',
        prompt: 'Một vật thực hiện $180$ dao động toàn phần trong $1{,}5$ phút. Tính $T$, $f$ và $\\omega$.',
        lines: [
          { label: 'Bước 1 · Đổi đơn vị', text: '$\\Delta t = 1{,}5$ phút $\\times 60 = 90\\,\\text{s}$', highlightUnit: true },
          { label: 'Bước 2 · Chu kì T', text: '$T = \\frac{\\Delta t}{N} = \\frac{90}{180} = 0{,}5\\,\\text{s}$.' },
          { label: 'Bước 3 · f và ω', text: '$f = \\frac{1}{0{,}5} = 2\\,\\text{Hz}$; $\\omega = 2\\pi \\cdot 2 = 4\\pi\\,\\text{rad/s}$.' },
        ],
        trapNote: 'Đề cho phút thì phải đổi ra giây ngay dòng đầu tiên!',
      },
    ],
    guidedFills: [
      {
        id: 'c1-b02-fill1',
        prompt: 'Vật dao động trong $\\Delta t = 0{,}5$ phút. Đổi $\\Delta t$ sang giây:',
        blankLabel: 'Thời gian Δt (s)',
        expectedAnswer: 30,
        unit: 's',
        hint: 'Nhân $0{,}5$ với $60$.',
        explanation: '$0{,}5 \\times 60 = 30\\,\\text{s}$.',
      },
      {
        id: 'c1-b02-fill2',
        prompt: 'Nếu $T = 0{,}25\\,\\text{s}$ thì tần số $f$ bằng:',
        blankLabel: 'Tần số f (Hz)',
        expectedAnswer: 4,
        unit: 'Hz',
        hint: 'Dùng $f = \\frac{1}{T}$.',
        explanation: '$f = \\frac{1}{0{,}25} = 4\\,\\text{Hz}$.',
      },
    ],
    practiceIds: ['c1-b02-q001', 'c1-b02-q002', 'c1-b02-q003'],
    summaryCard: {
      keyTakeaway: 'Nhớ $T = \\frac{\\Delta t}{N} = \\frac{1}{f} = \\frac{2\\pi}{\\omega}$ (thời gian luôn ở trên tử).',
      topTrap: 'Quên đổi phút sang giây hoặc bấm nhầm $N / \\Delta t$ khi đề hỏi $T$.',
    },
  },

  {
    id: 'c2-b08',
    chapter: 'ch2',
    topicId: 'c2-mo-ta-song',
    order: 8,
    title: 'Mô tả sóng & PT truyền sóng',
    estimatedMinutes: 25,
    warmupIds: ['c2-b08-q002', 'c2-b08-q003'],
    phenomenon: {
      title: 'Gợn sóng mặt nước — pha truyền đi, chiếc phao ở lại',
      description: 'Thả chiếc phao trên mặt hồ có sóng đi qua: phao chỉ nhấp nhô lên xuống tại chỗ chứ không trôi theo sóng. Thứ lan đi là **pha dao động và năng lượng**.',
    },
    cards: [
      {
        id: 'c2-b08-card1',
        title: 'Bước sóng λ',
        body: 'Là khoảng cách 2 điểm gần nhau nhất trên phương truyền sóng dao động cùng pha: $\\lambda = vT = \\frac{v}{f}$ (mẹo: **nhân T, chia f**).',
        formulaId: 'f-c2-buoc-song',
        figure: { kind: 'ux', A: 6, lambda: 20, unitU: 'cm', unitX: 'cm', cycles: 2, caption: 'Hai điểm cắt trục Ox liên tiếp cách nhau λ/2' },
      },
      {
        id: 'c2-b08-card2',
        title: 'Mẹo đọc nhanh v từ phương trình sóng',
        body: 'Với $u = A\\cos(\\omega t - ax)$: lấy **(hệ số trước t) ÷ (hệ số trước x)** là ra ngay $v$ theo đơn vị của $x$ và $t$.',
        formulaId: 'f-c2-pt-song',
      },
      {
        id: 'c2-b08-card3',
        title: 'Bẫy đếm đỉnh sóng & cường độ sóng',
        body: 'Khoảng cách từ đỉnh 1 đến đỉnh $n$ chỉ có $(n - 1)\\lambda$. Cường độ sóng $I = \\frac{P}{S}$ có đơn vị chuẩn $\\text{W/m}^2$.',
        formulaId: 'f-c2-cuong-do',
      },
    ],
    formulaAnatomyIds: ['f-c2-buoc-song', 'f-c2-pt-song', 'f-c2-lech-pha'],
    workedExamples: [
      {
        id: 'c2-b08-ex1',
        title: 'Tính nhanh tần số sóng có bẫy cm → m',
        prompt: 'Một sóng có tốc độ $v = 110\\,\\text{m/s}$ và bước sóng $\\lambda = 25\\,\\text{cm}$. Tính tần số $f$.',
        lines: [
          { label: 'Bước 1 · Công thức', text: 'Từ $\\lambda = \\frac{v}{f} \\Rightarrow f = \\frac{v}{\\lambda}$.' },
          { label: 'Bước 2 · Đổi đơn vị', text: '$\\lambda = 25\\,\\text{cm} = 0{,}25\\,\\text{m}$ (khớp với m/s).', highlightUnit: true },
          { label: 'Bước 3 · Bấm máy', text: '$f = 110 \\div 0{,}25 = 440\\,\\text{Hz}$.' },
        ],
        trapNote: 'Không giữ nguyên 25 cm khi tốc độ là m/s!',
      },
    ],
    guidedFills: [
      {
        id: 'c2-b08-fill1',
        prompt: 'Từ phương trình $u = 4\\cos(20\\pi t - 0{,}2\\pi x)$ (cm, s), tốc độ truyền sóng $v$ bằng:',
        blankLabel: 'Tốc độ v (cm/s)',
        expectedAnswer: 100,
        unit: 'cm/s',
        hint: 'Lấy $20 \\div 0{,}2$.',
        explanation: '$v = \\frac{20\\pi}{0{,}2\\pi} = 100\\,\\text{cm/s}$.',
      },
      {
        id: 'c2-b08-fill2',
        prompt: 'Bước sóng $\\lambda = 6\\,\\text{cm}$. Khoảng cách từ đỉnh thứ 1 đến đỉnh thứ 5 là:',
        blankLabel: 'Khoảng cách d (cm)',
        expectedAnswer: 24,
        unit: 'cm',
        hint: 'Từ đỉnh 1 đến đỉnh 5 chỉ có $(5 - 1) = 4$ khoảng $\\lambda$.',
        explanation: '$d = (5 - 1) \\cdot 6 = 24\\,\\text{cm}$.',
      },
    ],
    practiceIds: ['c2-b08-q001', 'c2-b08-q002', 'c2-b08-q003', 'c2-b08-e001'],
    summaryCard: {
      keyTakeaway: 'Trọng tâm 37,5% điểm CKI: nhớ $\\lambda = vT = v/f$, mẹo $v = \\omega/a$, và đỉnh 1→n là $(n-1)\\lambda$.',
      topTrap: 'Nhầm tốc độ truyền sóng $v$ với tốc độ cực đại phần tử $v_{\\max} = \\omega A$.',
    },
  },

  {
    id: 'c2-b12b',
    chapter: 'ch2',
    topicId: 'c2-giao-thoa',
    order: 12,
    title: 'Giao thoa ánh sáng khe Young',
    estimatedMinutes: 20,
    warmupIds: ['c2-b12b-q001', 'c2-b12-q003'],
    phenomenon: {
      title: 'Các vạch sáng tối xen kẽ trên màn ảnh',
      description: 'Khi ánh sáng đơn sắc đi qua 2 khe hẹp song song, hai chùm sáng gặp nhau tạo thành hệ vân sáng – tối cách đều nhau. Khoảng cách giữa 2 vân sáng liên tiếp gọi là khoảng vân $i$.',
      simId: 'khe-young',
    },
    cards: [
      {
        id: 'c2-b12b-card1',
        title: 'Mẹo đơn vị thần tốc tính khoảng vân i',
        body: '$i = \\frac{\\lambda D}{a}$. Chỉ cần giữ $\\lambda$ (**$\\mu$m**), $a$ (**mm**), $D$ (**m**) thì $i$ ra thẳng **mm**!',
        formulaId: 'f-c2-young-i',
        figure: { kind: 'young', lambdaUm: 0.55, aMm: 1.0, Dm: 2.0, caption: 'Sơ đồ thí nghiệm giao thoa ánh sáng hai khe Young' },
      },
      {
        id: 'c2-b12b-card2',
        title: 'Vị trí vân sáng & bẫy vân tối thứ n',
        body: 'Vân sáng bậc $k$: $x_s = \\pm k i$. **Vân tối thứ $n$**: $x_t = \\pm (n - 0{,}5)i$ (tức $k = n - 1$).',
        formulaId: 'f-c2-young-vi-tri',
      },
      {
        id: 'c2-b12b-card3',
        title: 'Khoảng cách 2 vân cùng phía / khác phía',
        body: 'Cùng phía so với vân trung tâm → **trừ nhau** ($|x_1 - x_2|$). Khác phía → **cộng nhau** ($|x_1| + |x_2|$).',
      },
    ],
    formulaAnatomyIds: ['f-c2-young-i', 'f-c2-young-vi-tri'],
    workedExamples: [
      {
        id: 'c2-b12b-ex1',
        title: 'Tính khoảng cách giữa vân sáng và vân tối',
        prompt: 'Cho $\\lambda = 500\\,\\text{nm}$, $a = 1\\,\\text{mm}$, $D = 2\\,\\text{m}$. Tính khoảng cách giữa vân sáng bậc 2 và vân tối thứ 3 nằm **khác phía** nhau.',
        lines: [
          { label: 'Bước 1 · Đổi đơn vị', text: '$\\lambda = 500\\,\\text{nm} \\div 1000 = 0{,}5\\,\\mu\\text{m}$.', highlightUnit: true },
          { label: 'Bước 2 · Tính i', text: '$i = \\frac{0{,}5 \\cdot 2}{1} = 1\\,\\text{mm}$.' },
          { label: 'Bước 3 · Cộng khác phía', text: '$x_{s2} = 2i = 2\\,\\text{mm}$; $x_{t3} = (3 - 0{,}5)i = 2{,}5\\,\\text{mm}$. Khác phía: $d = 2 + 2{,}5 = 4{,}5\\,\\text{mm}$.' },
        ],
        trapNote: 'Vân tối thứ 3 là 2,5i (KHÔNG phải 3,5i)!',
      },
    ],
    guidedFills: [
      {
        id: 'c2-b12b-fill1',
        prompt: 'Đổi bước sóng $\\lambda = 400\\,\\text{nm}$ sang $\\mu\\text{m}$ để áp mẹo khe Young:',
        blankLabel: 'λ (μm)',
        expectedAnswer: 0.4,
        unit: 'μm',
        hint: 'Chia cho $1000$.',
        explanation: '$400 \\div 1000 = 0{,}4\\,\\mu\\text{m}$.',
      },
      {
        id: 'c2-b12b-fill2',
        prompt: 'Nếu khoảng vân $i = 1{,}2\\,\\text{mm}$, vân tối thứ 2 cách vân trung tâm bao nhiêu mm?',
        blankLabel: 'x_t2 (mm)',
        expectedAnswer: 1.8,
        unit: 'mm',
        hint: 'Vân tối thứ 2 nằm ở $(2 - 0{,}5)i = 1{,}5i$.',
        explanation: '$1{,}5 \\times 1{,}2 = 1{,}8\\,\\text{mm}$.',
      },
    ],
    practiceIds: ['c2-b12b-q001', 'c2-b12-q003'],
    summaryCard: {
      keyTakeaway: 'Thuộc bộ mẹo $\\mu$m · m ÷ mm = mm và quy tắc vân tối thứ $n$ là $(n - 0{,}5)i$.',
      topTrap: 'Quên trừ 0,5 ở vân tối thứ n hoặc nhầm cộng/trừ khi 2 vân cùng/khác phía.',
    },
  },

  {
    id: 'c2-b13',
    chapter: 'ch2',
    topicId: 'c2-song-dung',
    order: 13,
    title: 'Sóng dừng',
    estimatedMinutes: 20,
    warmupIds: ['c2-b13-q001', 'c2-b08-q002'],
    phenomenon: {
      title: 'Dây đàn ghi-ta rung thành các bó sóng đứng yên',
      description: 'Khi sóng tới và sóng phản xạ gặp nhau trên cùng một sợi dây, chúng tạo ra các điểm luôn đứng yên (**nút**) và các điểm dao động mạnh nhất (**bụng**).',
      simId: 'song-dung',
    },
    cards: [
      {
        id: 'c2-b13-card1',
        title: 'Hai đầu cố định',
        body: 'Điều kiện có sóng dừng: $L = n\\frac{\\lambda}{2}$ ($n = 1, 2, 3, \\dots$). Có **$n$ bụng sóng** và **$n + 1$ nút sóng**.',
        formulaId: 'f-c2-song-dung',
      },
      {
        id: 'c2-b13-card2',
        title: 'Một đầu cố định – một đầu tự do',
        body: 'Điều kiện có sóng dừng: $L = (2k + 1)\\frac{\\lambda}{4}$ ($k = 0, 1, 2, \\dots$). Có **$k + 1$ bụng** và **$k + 1$ nút**.',
        formulaId: 'f-c2-song-dung',
      },
      {
        id: 'c2-b13-card3',
        title: 'Khoảng cách bụng – nút',
        body: 'Hai bụng liên tiếp hoặc hai nút liên tiếp cách nhau $\\frac{\\lambda}{2}$. Một bụng và một nút kề nhau cách nhau $\\frac{\\lambda}{4}$.',
      },
    ],
    formulaAnatomyIds: ['f-c2-song-dung'],
    workedExamples: [
      {
        id: 'c2-b13-ex1',
        title: 'Tìm bước sóng từ số nút trên dây 2 đầu cố định',
        prompt: 'Sợi dây dài $L = 90\\,\\text{cm}$ có hai đầu cố định. Khi có sóng dừng, trên dây đếm được **$4$ nút sóng** (kể cả hai đầu). Tính bước sóng $\\lambda$.',
        lines: [
          { label: 'Bước 1 · Đếm số bó', text: 'Có $4$ nút $\\Rightarrow$ số bụng (số bó) là $n = 4 - 1 = 3$.', highlightUnit: true },
          { label: 'Bước 2 · Công thức', text: '$L = n\\frac{\\lambda}{2} \\Rightarrow \\lambda = \\frac{2L}{n}$.' },
          { label: 'Bước 3 · Thay số', text: '$\\lambda = \\frac{2 \\cdot 90}{3} = 60\\,\\text{cm}$.' },
        ],
        trapNote: 'Hai đầu cố định: số nút luôn nhiều hơn số bụng 1 đơn vị ($n_{\\text{nút}} = n_{\\text{bụng}} + 1$).',
      },
    ],
    guidedFills: [
      {
        id: 'c2-b13-fill1',
        prompt: 'Dây 2 đầu cố định có **5 bụng sóng**. Hỏi trên dây có tất cả bao nhiêu **nút sóng** (kể cả 2 đầu)?',
        blankLabel: 'Số nút sóng',
        expectedAnswer: 6,
        unit: 'nút',
        hint: 'Số nút = số bụng + 1.',
        explanation: '$5 + 1 = 6$ nút sóng.',
      },
      {
        id: 'c2-b13-fill2',
        prompt: 'Bước sóng trên dây là $\\lambda = 40\\,\\text{cm}$. Khoảng cách giữa 1 bụng và 1 nút kề nhau là:',
        blankLabel: 'Khoảng cách (cm)',
        expectedAnswer: 10,
        unit: 'cm',
        hint: 'Bụng – nút kề nhau cách nhau $\\frac{\\lambda}{4}$.',
        explanation: '$\\frac{40}{4} = 10\\,\\text{cm}$.',
      },
    ],
    practiceIds: ['c2-b13-q001'],
    summaryCard: {
      keyTakeaway: '2 đầu cố định: $L = n\\lambda/2$ ($n$ bụng, $n+1$ nút). 1 đầu tự do: $L = (2k+1)\\lambda/4$.',
      topTrap: 'Nhầm số nút với số bó sóng khi thay vào $L = n\\lambda/2$.',
    },
  },

  // ===== HỌC KÌ II: 4 BÀI HỌC 7 BƯỚC (CHƯƠNG 3 & 4) =====
  {
    id: 'c3-b16',
    chapter: 'ch3',
    topicId: 'c3-coulomb',
    order: 16,
    title: 'Lực tương tác giữa hai điện tích',
    estimatedMinutes: 20,
    warmupIds: ['c3-b16-q001', 'pf-c3-coul-mc-2'],
    phenomenon: {
      title: 'Thước nhựa cọ xát hút vụn giấy',
      description: 'Hai vật nhiễm điện tương tác hút nhau (trái dấu) hoặc đẩy nhau (cùng dấu) với độ lớn lực tuân theo định luật Coulomb.',
    },
    cards: [
      {
        id: 'c3-b16-card1',
        title: 'Biểu thức định luật Coulomb',
        body: '$F = k\\frac{|q_1 q_2|}{\\varepsilon r^2}$ với $k = 9 \\cdot 10^9\\,\\text{N}\\cdot\\text{m}^2/\\text{C}^2$ (chân không $\\varepsilon = 1$).',
        formulaId: 'f-c3-coulomb',
      },
      {
        id: 'c3-b16-card2',
        title: 'Quy tắc đổi đơn vị bắt buộc',
        body: 'Điện tích: $1\\,\\mu\\text{C} = 10^{-6}\\,\\text{C}$, $1\\,\\text{nC} = 10^{-9}\\,\\text{C}$. Khoảng cách: **cm → m** (chia 100) trước khi bình phương!',
      },
    ],
    formulaAnatomyIds: ['f-c3-coulomb'],
    workedExamples: [
      {
        id: 'c3-b16-ex1',
        title: 'Tính lực Coulomb có bẫy μC và cm',
        prompt: 'Hai điện tích $q_1 = +2\\,\\mu\\text{C}$, $q_2 = -2\\,\\mu\\text{C}$ cách nhau $r = 30\\,\\text{cm}$ trong chân không. Tính độ lớn lực hút.',
        lines: [
          { label: 'Bước 1 · Đổi đơn vị', text: '$|q_1| = |q_2| = 2 \\cdot 10^{-6}\\,\\text{C}$; $r = 0{,}3\\,\\text{m}$.', highlightUnit: true },
          { label: 'Bước 2 · Công thức', text: '$F = k\\frac{|q_1 q_2|}{r^2}$.' },
          { label: 'Bước 3 · Bấm máy', text: '$F = 9 \\cdot 10^9 \\cdot \\frac{(2 \\cdot 10^{-6})^2}{0{,}3^2} = 0{,}4\\,\\text{N}$.' },
        ],
        trapNote: 'Quên bình phương $r$ hoặc quên đổi $\\mu\\text{C} \\to \\text{C}$ sẽ lệch hàng nghìn lần!',
      },
    ],
    guidedFills: [
      {
        id: 'c3-b16-fill1',
        prompt: 'Khi khoảng cách giữa hai điện tích **tăng lên 3 lần**, lực Coulomb giảm mấy lần?',
        blankLabel: 'Số lần giảm',
        expectedAnswer: 9,
        unit: 'lần',
        hint: 'Lực tỉ lệ nghịch với $r^2$.',
        explanation: '$3^2 = 9$ lần.',
      },
    ],
    practiceIds: ['c3-b16-q001', 'pf-c3-coul-sa-1', 'pf-c3-coul-mc-2'],
    summaryCard: {
      keyTakeaway: 'Cùng dấu đẩy, trái dấu hút; độ lớn $F = k\\frac{|q_1 q_2|}{\\varepsilon r^2}$.',
      topTrap: 'Quên đổi cm → m hoặc quên bình phương $r$.',
    },
  },

  {
    id: 'c3-b17',
    chapter: 'ch3',
    topicId: 'c3-dien-truong',
    order: 17,
    title: 'Khái niệm điện trường',
    estimatedMinutes: 25,
    warmupIds: ['pf-c3-e-mc-1', 'pf-c3-e-sa-1'],
    phenomenon: {
      title: 'Vùng không gian truyền lực điện — đường sức điện',
      description: 'Xung quanh mọi điện tích có điện trường. Kéo thanh trượt Q₁, Q₂ bên dưới để thấy rõ quy tắc **dương tỏa ra, âm hút vào** và cường độ điện trường tại M.',
      simId: 'dien-truong',
    },
    cards: [
      {
        id: 'c3-b17-card1',
        title: 'Cường độ điện trường E',
        body: '$E = \\frac{F}{|q|} = k\\frac{|Q|}{\\varepsilon r^2}$ (đơn vị chuẩn: $\\text{V/m}$ hoặc $\\text{N/C}$; $1\\,\\text{kV/m} = 1000\\,\\text{V/m}$).',
        formulaId: 'f-c3-cuong-do-e',
      },
      {
        id: 'c3-b17-card2',
        title: 'Nguyên lí chồng chất điện trường',
        body: '$\\vec{E} = \\vec{E}_1 + \\vec{E}_2$: cùng chiều thì **cộng**, ngược chiều thì **trừ**, vuông góc thì dùng **Pythagoras**.',
        formulaId: 'f-c3-chong-chat',
      },
    ],
    formulaAnatomyIds: ['f-c3-cuong-do-e', 'f-c3-chong-chat'],
    workedExamples: [
      {
        id: 'c3-b17-ex1',
        title: 'Tính điện trường tại điểm M theo kV/m',
        prompt: 'Điện tích điểm $Q = 4\\,\\mu\\text{C}$ đặt trong chân không. Tính $E$ tại $M$ cách $Q$ đoạn $r = 20\\,\\text{cm}$ (theo $\\text{kV/m}$).',
        lines: [
          { label: 'Bước 1 · Đổi đơn vị', text: '$Q = 4 \\cdot 10^{-6}\\,\\text{C}$; $r = 0{,}2\\,\\text{m}$.', highlightUnit: true },
          { label: 'Bước 2 · Tính V/m', text: '$E = 9 \\cdot 10^9 \\cdot \\frac{4 \\cdot 10^{-6}}{0{,}2^2} = 900\\,000\\,\\text{V/m}$.' },
          { label: 'Bước 3 · Đổi kV/m', text: '$E = 900\\,000 \\div 1000 = 900\\,\\text{kV/m}$.', highlightUnit: true },
        ],
        trapNote: 'Đề hay hỏi kV/m nhưng công thức luôn ra V/m — nhớ chia 1000!',
      },
    ],
    guidedFills: [
      {
        id: 'c3-b17-fill1',
        prompt: 'Hai vectơ điện trường vuông góc có độ lớn $E_1 = 3\\,\\text{kV/m}$ và $E_2 = 4\\,\\text{kV/m}$. Độ lớn điện trường tổng hợp là:',
        blankLabel: 'E tổng hợp (kV/m)',
        expectedAnswer: 5,
        unit: 'kV/m',
        hint: 'Dùng Pythagoras $\\sqrt{3^2 + 4^2}$.',
        explanation: '$E = \\sqrt{9 + 16} = 5\\,\\text{kV/m}$.',
      },
    ],
    practiceIds: ['pf-c3-e-sa-1', 'pf-c3-e-mc-1', 'pf-c3-e-tf-1'],
    summaryCard: {
      keyTakeaway: 'Dương tỏa ra, âm hút vào; $E = k|Q|/r^2$ và cộng vectơ theo đúng góc hợp.',
      topTrap: 'Cộng đại số $E_1 + E_2$ khi hai vectơ ngược chiều hoặc vuông góc.',
    },
  },

  {
    id: 'c3-b21',
    chapter: 'ch3',
    topicId: 'c3-tu-dien',
    order: 21,
    title: 'Tụ điện',
    estimatedMinutes: 20,
    warmupIds: ['c3-b21-q001', 'pf-c3-tu-q-1'],
    phenomenon: {
      title: 'Bộ nhớ nhỏ tích năng lượng điện trường',
      description: 'Tụ điện tích trữ điện tích $Q$ và năng lượng $W = \\frac{1}{2}CU^2$ để phóng ra nhanh (như đèn flash máy ảnh hay mạch lọc nguồn).',
    },
    cards: [
      {
        id: 'c3-b21-card1',
        title: 'Điện dung & năng lượng tụ',
        body: '$C = \\frac{Q}{U}$ ($Q = C\\cdot U$); năng lượng $W = \\frac{1}{2}CU^2 = \\frac{1}{2}QU$. Đổi nhanh: $\\mu\\text{F} = 10^{-6}\\,\\text{F}$, $\\text{nF} = 10^{-9}\\,\\text{F}$, $\\text{pF} = 10^{-12}\\,\\text{F}$.',
        formulaId: 'f-c3-tu-dien',
      },
      {
        id: 'c3-b21-card2',
        title: 'Ghép tụ điện NGƯỢC với ghép điện trở',
        body: '**Song song:** $C_b = C_1 + C_2$ (cùng $U$). **Nối tiếp:** $C_b = \\frac{C_1 C_2}{C_1 + C_2}$ (cùng $Q$).',
        formulaId: 'f-c3-ghep-tu',
      },
    ],
    formulaAnatomyIds: ['f-c3-tu-dien', 'f-c3-ghep-tu'],
    workedExamples: [
      {
        id: 'c3-b21-ex1',
        title: 'Tính năng lượng tụ theo mJ',
        prompt: 'Tụ $C = 10\\,\\mu\\text{F}$ nạp dưới $U = 20\\,\\text{V}$. Tính năng lượng $W$ (đơn vị $\\text{mJ}$).',
        lines: [
          { label: 'Bước 1 · Đổi đơn vị', text: '$C = 10 \\cdot 10^{-6}\\,\\text{F}$.', highlightUnit: true },
          { label: 'Bước 2 · Tính Jun', text: '$W = 0{,}5 \\cdot 10^{-5} \\cdot 20^2 = 0{,}002\\,\\text{J}$.' },
          { label: 'Bước 3 · Đổi mJ', text: '$W = 0{,}002 \\cdot 1000 = 2\\,\\text{mJ}$.', highlightUnit: true },
        ],
        trapNote: 'Đừng nhầm ghép tụ song song với ghép điện trở song song!',
      },
    ],
    guidedFills: [
      {
        id: 'c3-b21-fill1',
        prompt: 'Hai tụ $C_1 = 4\\,\\mu\\text{F}$ và $C_2 = 6\\,\\mu\\text{F}$ ghép **song song**. Điện dung bộ tụ bằng:',
        blankLabel: 'C bộ tụ (μF)',
        expectedAnswer: 10,
        unit: 'μF',
        hint: 'Tụ ghép song song cộng thẳng.',
        explanation: '$C_b = 4 + 6 = 10\\,\\mu\\text{F}$.',
      },
    ],
    practiceIds: ['c3-b21-q001', 'pf-c3-tu-sa-1', 'pf-c3-tu-ghep-sa-1', 'pf-c3-tu-tf-1'],
    summaryCard: {
      keyTakeaway: 'Nhớ $Q = CU$, $W = \\frac{1}{2}CU^2$ và tụ ghép ngược hoàn toàn với điện trở.',
      topTrap: 'Dùng công thức tích chia tổng cho hai tụ mắc song song.',
    },
  },

  {
    id: 'c4-b24',
    chapter: 'ch4',
    topicId: 'c4-nguon-dien',
    order: 24,
    title: 'Nguồn điện',
    estimatedMinutes: 25,
    warmupIds: ['c4-b24-q001', 'pf-c4-src-h-1'],
    phenomenon: {
      title: 'Pin càng cũ, điện trở trong r càng tăng — hiệu điện thế U sụt xuống',
      description: 'Mỗi nguồn điện thật đều có suất điện động $\\xi$ và điện trở trong $r$. Kéo thanh trượt $\\xi, r, R_1, R_2$ trong mô phỏng để quan sát dòng $I$, áp ngoài $U$ và hiệu suất $H$.',
      simId: 'mach-dien',
    },
    cards: [
      {
        id: 'c4-b24-card1',
        title: 'Định luật Ôm cho toàn mạch',
        body: '$I = \\frac{\\xi}{R + r}$ và $U = \\xi - Ir = IR$. Đừng bao giờ quên cộng $r$ dưới mẫu số!',
        formulaId: 'f-c4-toan-mach',
      },
      {
        id: 'c4-b24-card2',
        title: 'Công suất nguồn & hiệu suất',
        body: '$P_{\\text{ng}} = \\xi I$; hiệu suất nguồn $H = \\frac{U}{\\xi} = \\frac{R}{R + r}$. Đọc đồ thị $U-I$: cắt trục $U$ là $\\xi$, độ dốc là $r$.',
        formulaId: 'f-c4-cong-suat-nguon',
      },
    ],
    formulaAnatomyIds: ['f-c4-toan-mach', 'f-c4-cong-suat-nguon', 'f-c4-do-thi-ui'],
    workedExamples: [
      {
        id: 'c4-b24-ex1',
        title: 'Tính I, U và H của mạch kín',
        prompt: 'Nguồn $\\xi = 12\\,\\text{V}$, $r = 2\\,\\Omega$ mắc nối tiếp với $R = 6\\,\\Omega$. Tính $I$, $U$ và $H$.',
        lines: [
          { label: 'Bước 1 · Tính I', text: '$I = \\frac{\\xi}{R + r} = \\frac{12}{6 + 2} = 1{,}5\\,\\text{A}$.' },
          { label: 'Bước 2 · Tính U', text: '$U = \\xi - Ir = 12 - 1{,}5 \\cdot 2 = 9\\,\\text{V}$ (kiểm tra: $IR = 9\\,\\text{V}$).' },
          { label: 'Bước 3 · Hiệu suất H', text: '$H = \\frac{R}{R + r} = \\frac{6}{8} = 75\\%$.' },
        ],
        trapNote: 'Lỗi mất điểm kinh điển: quên cộng $r$ nên ra $I = 12/6 = 2\\,\\text{A}$.',
      },
    ],
    guidedFills: [
      {
        id: 'c4-b24-fill1',
        prompt: 'Một nguồn $\\xi = 9\\,\\text{V}$, $r = 1\\,\\Omega$ mắc với $R = 2\\,\\Omega$. Cường độ dòng điện $I$ bằng:',
        blankLabel: 'Dòng điện I (A)',
        expectedAnswer: 3,
        unit: 'A',
        hint: 'Tính $9 \\div (2 + 1)$.',
        explanation: '$I = \\frac{9}{2 + 1} = 3\\,\\text{A}$.',
      },
    ],
    practiceIds: ['c4-b24-q001', 'pf-c4-src-sa-1', 'pf-c4-src-tf-1', 'pf-c4-src-e1'],
    summaryCard: {
      keyTakeaway: 'Toàn mạch luôn có $r$: $I = \\frac{\\xi}{R+r}$, $U = \\xi - Ir$, $H = \\frac{R}{R+r}$.',
      topTrap: 'Dùng $U$ thay cho $\\xi$ khi tính công suất nguồn, hoặc quên cộng $r$.',
    },
  },
];

export const SAMPLE_LESSONS: Lesson[] = [
  ...RAW_LESSONS.map((l) => LessonSchema.parse(l)),
  ...EXTRA_LESSONS,
];
