import { LessonSchema, type Lesson } from './schemas';

const RAW_EXTRA_LESSONS: Lesson[] = [
  // ===== CHẶNG 0 BỔ SUNG (6 mô-đun: 0.2 – 0.7) =====
  {
    id: 'c0-b02',
    chapter: 'ch0',
    topicId: 'c0-bien-doi',
    order: 2,
    title: 'Biến đổi công thức',
    estimatedMinutes: 12,
    warmupIds: ['pf-c0-alg-1', 'pf-c0-alg-2'],
    phenomenon: {
      title: 'Một công thức gốc suy ra cả 3 biến thể',
      description: 'Thay vì học vẹt 30 công thức rời rạc, chỉ cần thành thạo nhân chéo và đổi vế là em tự rút được mọi đại lượng cần tìm trong phòng thi.',
    },
    cards: [
      { id: 'c0-b02-c1', title: 'Quy tắc đổi chỗ chéo', body: 'Nếu $a = \\frac{b}{c}$ thì **$c = \\frac{b}{a}$** và **$b = a \\cdot c$** (mẹo: chữ dưới mẫu nhảy lên vế kia!).' },
      { id: 'c0-b02-c2', title: 'Tỉ lệ thuận & nghịch', body: 'Đại lượng ở tử số tăng thì kết quả tăng (**thuận**); ở mẫu số tăng thì kết quả giảm (**nghịch**). Chú ý mũ 2: tăng $2$ lần → đổi $4$ lần!' },
    ],
    formulaAnatomyIds: ['f-c2-buoc-song', 'f-c1-chu-ki'],
    workedExamples: [
      {
        id: 'c0-b02-ex1',
        title: 'Rút f và v từ λ = v/f',
        prompt: 'Cho $\\lambda = \\frac{v}{f}$, hãy rút ra biểu thức của $v$ và $f$.',
        lines: [
          { label: 'Tìm v (ở tử)', text: 'Nhân $f$ sang vế trái: $v = \\lambda \\cdot f$.' },
          { label: 'Tìm f (ở mẫu)', text: 'Đổi chỗ $f$ và $\\lambda$: $f = \\frac{v}{\\lambda}$.' },
        ],
        trapNote: 'Không viết nhầm $f = \\lambda / v$ — luôn thử thay số đơn giản ($2 = 6/3 \\Rightarrow 3 = 6/2$) để tự kiểm!',
      },
    ],
    guidedFills: [
      {
        id: 'c0-b02-f1',
        prompt: 'Từ $W = \\frac{1}{2}kA^2$, nếu tăng $A$ lên $3$ lần (giữ nguyên $k$) thì $W$ tăng mấy lần?',
        blankLabel: 'Số lần tăng',
        expectedAnswer: 9,
        unit: 'lần',
        hint: 'Tính $3^2$.',
        explanation: 'Vì $W \\propto A^2$ nên tăng $3^2 = 9$ lần.',
      },
    ],
    practiceIds: ['pf-c0-alg-1', 'pf-c0-alg-2'],
    summaryCard: {
      keyTakeaway: 'Dùng phép thử số nhỏ ($2 = 6/3$) mỗi khi nghi ngờ mình rút sai công thức.',
      topTrap: 'Quên bình phương khi xét tỉ lệ của đại lượng có mũ 2 ($A^2, r^2, I^2, U^2$).',
    },
  },
  {
    id: 'c0-b03',
    chapter: 'ch0',
    topicId: 'c0-luong-giac',
    order: 3,
    title: 'Lượng giác cơ bản',
    estimatedMinutes: 15,
    warmupIds: ['pf-c0-trig-1', 'pf-c0-trig-2'],
    phenomenon: {
      title: 'Đường tròn lượng giác — chiếc la bàn của dao động & sóng',
      description: 'Mọi bài toán pha dao động, vị trí biên/VTCB ở Chương 1 và Chương 2 đều đọc nhanh bằng 4 mốc góc $0, \\pi/2, \\pi, -\\pi/2$.',
    },
    cards: [
      { id: 'c0-b03-c1', title: 'Đổi độ ↔ radian', body: 'Mốc chuẩn: **$\\pi\\,\\text{rad} = 180^\\circ$**. Nên $\\frac{\\pi}{2} = 90^\\circ$, $\\frac{\\pi}{3} = 60^\\circ$, $\\frac{\\pi}{4} = 45^\\circ$, $\\frac{\\pi}{6} = 30^\\circ$.' },
      { id: 'c0-b03-c2', title: 'Bấm máy chế độ RAD', body: 'Khi bấm $\\cos(\\omega t + \\varphi)$ có chữ $\\pi$, máy tính Casio phải hiện chữ **R (RAD)** ở mép trên màn hình.' },
    ],
    formulaAnatomyIds: ['f-c1-pt'],
    workedExamples: [
      {
        id: 'c0-b03-ex1',
        title: 'Đọc vị trí vật từ pha ban đầu φ',
        prompt: 'Với $x = A\\cos(\\omega t + \\varphi)$, xác định vị trí tại $t = 0$ khi $\\varphi = 0, \\pi/2, \\pi$.',
        lines: [
          { label: 'φ = 0', text: '$x = A\\cos(0) = +A$ (biên dương).' },
          { label: 'φ = π/2', text: '$x = A\\cos(\\pi/2) = 0$ (VTCB, đi chiều âm).' },
          { label: 'φ = π', text: '$x = A\\cos(\\pi) = -A$ (biên âm).' },
        ],
        trapNote: 'Quên chuyển máy tính sang RAD sẽ làm $\\cos(\\pi)$ ra $0{,}998$ thay vì $-1$!',
      },
    ],
    guidedFills: [
      {
        id: 'c0-b03-f1',
        prompt: 'Góc $\\frac{\\pi}{6}\\,\\text{rad}$ tương ứng bao nhiêu độ?',
        blankLabel: 'Góc (độ)',
        expectedAnswer: 30,
        unit: 'độ',
        hint: 'Lấy $180 \\div 6$.',
        explanation: '$\\frac{180^\\circ}{6} = 30^\\circ$.',
      },
    ],
    practiceIds: ['pf-c0-trig-1', 'pf-c0-trig-2'],
    summaryCard: {
      keyTakeaway: 'Thuộc 4 mốc $0 (+A), \\pi/2 (0), \\pi (-A), -\\pi/2 (0)$ và bật RAD trên Casio.',
      topTrap: 'Bấm sin/cos theo radian khi máy tính đang để DEG.',
    },
  },
  {
    id: 'c0-b04',
    chapter: 'ch0',
    topicId: 'c0-do-thi',
    order: 4,
    title: 'Đọc đồ thị',
    estimatedMinutes: 15,
    warmupIds: ['pf-c0-graph-1', 'pf-c0-graph-2'],
    phenomenon: {
      title: 'Chiến thuật 3 bước đọc mọi đồ thị Vật lí 11',
      description: 'Học sinh mất gốc hay mất điểm oan ở câu Đúng/Sai vì nhìn số mà quên đọc **tên và đơn vị** trên hai trục.',
    },
    cards: [
      {
        id: 'c0-b04-c1',
        title: 'Luôn đọc đơn vị trục trước',
        body: 'Trục ngang có thể là $t$ (s hoặc ms) cho chu kì $T$, hoặc là $x$ (cm hoặc m) cho bước sóng $\\lambda$.',
        figure: { kind: 'xt', A: 6, T: 0.4, phiRad: 0, unitX: 'cm', cycles: 2, caption: 'Trục tung: cực đại A = 6 cm · Trục ngang: 2 đỉnh cách T = 0,4 s' },
      },
      { id: 'c0-b04-c2', title: 'Khoảng cách 2 điểm cắt trục', body: 'Hai điểm liên tiếp cắt trục ngang luôn cách nhau **nửa chu kì ($T/2$)** hoặc **nửa bước sóng ($\\lambda/2$)**.' },
    ],
    formulaAnatomyIds: ['f-c1-pt', 'f-c2-buoc-song'],
    workedExamples: [
      {
        id: 'c0-b04-ex1',
        title: 'Phân biệt T và λ trên đồ thị',
        prompt: 'Đọc biên độ $A$ và chu kì $T$ trên đồ thị $x-t$ có đỉnh $+6\\,\\text{cm}$ lặp lại tại $t = 0$ và $t = 0{,}4\\,\\text{s}$.',
        lines: [
          { label: 'Trục tung', text: '$A = 6\\,\\text{cm}$ (chỉ lấy từ $0$ lên đỉnh).', highlightUnit: true },
          { label: 'Trục ngang', text: '$T = 0{,}4 - 0 = 0{,}4\\,\\text{s}$.' },
        ],
        trapNote: 'Hai điểm cắt trục liên tiếp chỉ là $T/2$ (hoặc $\\lambda/2$), nhớ nhân đôi mới ra $T$ (hoặc $\\lambda$).',
      },
    ],
    guidedFills: [
      {
        id: 'c0-b04-f1',
        prompt: 'Nếu 2 điểm cắt trục ngang $Ox$ liên tiếp cách nhau $15\\,\\text{cm}$ thì bước sóng $\\lambda$ bằng:',
        blankLabel: 'Bước sóng λ (cm)',
        expectedAnswer: 30,
        unit: 'cm',
        hint: 'Nhân đôi $15$.',
        explanation: '$\\lambda/2 = 15 \\Rightarrow \\lambda = 30\\,\\text{cm}$.',
      },
    ],
    practiceIds: ['pf-c0-graph-1', 'pf-c0-graph-2'],
    summaryCard: {
      keyTakeaway: 'Thứ tự vàng: đọc **tên trục + đơn vị → cực đại → chu kì/bước sóng**.',
      topTrap: 'Đọc nhầm nửa bước sóng thành cả bước sóng.',
    },
  },
  {
    id: 'c0-b05',
    chapter: 'ch0',
    topicId: 'c0-vecto',
    order: 5,
    title: 'Vectơ',
    estimatedMinutes: 12,
    warmupIds: ['pf-c0-vec-1', 'pf-c0-vec-2'],
    phenomenon: {
      title: 'Cộng vectơ lực & điện trường không được cộng mù',
      description: 'Ở Chương 3 (Điện trường), lực điện và cường độ điện trường đều là **vectơ** — phải vẽ chiều rồi mới chọn công thức cộng, trừ hay Pythagoras.',
    },
    cards: [
      { id: 'c0-b05-c1', title: '3 trường hợp đặc biệt', body: 'Cùng chiều: **$c = a + b$**. Ngược chiều: **$c = |a - b|$**. Vuông góc: **$c = \\sqrt{a^2 + b^2}$**.' },
      { id: 'c0-b05-c2', title: 'Bộ 3 Pythagoras hay gặp', body: 'Nhớ nhanh: **$(3, 4, 5)$**, **$(6, 8, 10)$**, **$(30, 40, 50)$** để nhẩm siêu nhanh!' },
    ],
    formulaAnatomyIds: ['f-c3-chong-chat'],
    workedExamples: [
      {
        id: 'c0-b05-ex1',
        title: 'Tổng hợp 2 lực 6 N và 8 N',
        prompt: 'Tính độ lớn hợp lực khi $\\vec{F}_1$ và $\\vec{F}_2$ cùng chiều, ngược chiều, vuông góc.',
        lines: [
          { label: 'Cùng chiều', text: '$F = 6 + 8 = 14\\,\\text{N}$.' },
          { label: 'Ngược chiều', text: '$F = |6 - 8| = 2\\,\\text{N}$.' },
          { label: 'Vuông góc', text: '$F = \\sqrt{6^2 + 8^2} = 10\\,\\text{N}$.' },
        ],
        trapNote: 'Hai vectơ ngược chiều luôn lấy trị tuyệt đối (kết quả độ lớn không bao giờ âm!).',
      },
    ],
    guidedFills: [
      {
        id: 'c0-b05-f1',
        prompt: 'Hai vectơ ngược chiều có độ lớn $9$ và $5$. Độ lớn vectơ tổng là:',
        blankLabel: 'Độ lớn tổng',
        expectedAnswer: 4,
        unit: 'đv',
        hint: 'Tính $|9 - 5|$.',
        explanation: '$|9 - 5| = 4$.',
      },
    ],
    practiceIds: ['pf-c0-vec-1', 'pf-c0-vec-2'],
    summaryCard: {
      keyTakeaway: 'Luôn vẽ chiều vectơ trước khi chọn cộng, trừ hay Pythagoras.',
      topTrap: 'Cộng thẳng $E_1 + E_2$ khi đề cho ngược chiều hoặc vuông góc.',
    },
  },
  {
    id: 'c0-b06',
    chapter: 'ch0',
    topicId: 'c0-co-hoc-10',
    order: 6,
    title: 'Cơ học lớp 10',
    estimatedMinutes: 12,
    warmupIds: ['pf-c0-mech-1', 'pf-c0-mech-2'],
    phenomenon: {
      title: 'Cầu nối từ lớp 10 lên Dao động & Điện trường 11',
      description: 'Chỉ cần nhớ lại 3 công thức cốt lõi: định luật II Newton ($F = ma$), động năng ($W_d = \\frac{1}{2}mv^2$) và công ($A = Fs$).',
    },
    cards: [
      { id: 'c0-b06-c1', title: 'Định luật II Newton', body: '$F = m \\cdot a$ ($m$: kg, $a$: m/s², $F$: N). Giải thích lực kéo về trong dao động và gia tốc điện tích trong điện trường đều.' },
      { id: 'c0-b06-c2', title: 'Động năng & Công', body: '$W_d = \\frac{1}{2}mv^2$ (J). Công $A = F \\cdot s$ khi lực cùng chiều chuyển động.' },
    ],
    formulaAnatomyIds: ['f-c1-nang-luong'],
    workedExamples: [
      {
        id: 'c0-b06-ex1',
        title: 'Tính động năng có bẫy gam → kilôgam',
        prompt: 'Vật $m = 500\\,\\text{g}$ chuyển động với $v = 2\\,\\text{m/s}$. Tính $W_d$.',
        lines: [
          { label: 'Đổi đơn vị', text: '$m = 500\\,\\text{g} = 0{,}5\\,\\text{kg}$.', highlightUnit: true },
          { label: 'Thay số', text: '$W_d = 0{,}5 \\cdot 0{,}5 \\cdot 2^2 = 1\\,\\text{J}$.' },
        ],
        trapNote: 'Không quên chia $1000$ đổi g → kg!',
      },
    ],
    guidedFills: [
      {
        id: 'c0-b06-f1',
        prompt: 'Vật $m = 4\\,\\text{kg}$ có gia tốc $a = 2\\,\\text{m/s}^2$. Độ lớn hợp lực $F$ bằng:',
        blankLabel: 'Lực F (N)',
        expectedAnswer: 8,
        unit: 'N',
        hint: 'Tính $4 \\times 2$.',
        explanation: '$F = 4 \\cdot 2 = 8\\,\\text{N}$.',
      },
    ],
    practiceIds: ['pf-c0-mech-1', 'pf-c0-mech-2'],
    summaryCard: {
      keyTakeaway: 'Thuộc chắc $F = ma$ và $W_d = \\frac{1}{2}mv^2$ với chuẩn SI (kg, m, s).',
      topTrap: 'Để khối lượng theo gam hoặc quên bình phương $v$.',
    },
  },
  {
    id: 'c0-b07',
    chapter: 'ch0',
    topicId: 'c0-dien-thcs',
    order: 7,
    title: 'Điện cơ bản THCS',
    estimatedMinutes: 12,
    warmupIds: ['pf-c0-elec-1', 'pf-c0-elec-2'],
    phenomenon: {
      title: 'Gốc vững để chinh phục Chương 4 (Dòng điện, mạch điện)',
      description: 'Nhớ nhanh cách ghép điện trở nối tiếp/song song và cách mắc ampe kế, vôn kế.',
    },
    cards: [
      {
        id: 'c0-b07-c1',
        title: 'Nối tiếp & Song song',
        body: '**Nối tiếp:** $R_{\\text{nt}} = R_1 + R_2$ (cùng $I$). **Song song:** $R_{\\text{ss}} = \\frac{R_1 R_2}{R_1 + R_2}$ (cùng $U$).',
        figure: { kind: 'mach-dien', emf: 12, r: 0, R: 6, topology: 'series', caption: 'Mạch điện cơ bản gồm nguồn và điện trở R' },
      },
      { id: 'c0-b07-c2', title: 'Ampe kế & Vôn kế', body: 'Ampe kế đo dòng $I$ luôn mắc **nối tiếp**. Vôn kế đo áp $U$ luôn mắc **song song**.' },
    ],
    formulaAnatomyIds: ['f-c4-ghep-r'],
    workedExamples: [
      {
        id: 'c0-b07-ex1',
        title: 'Tính điện trở tương đương khi ghép song song',
        prompt: 'Mắc $R_1 = 6\\,\\Omega$ song song với $R_2 = 12\\,\\Omega$.',
        lines: [
          { label: 'Công thức', text: '$R_{\\text{ss}} = \\frac{R_1 R_2}{R_1 + R_2}$.' },
          { label: 'Tính toán', text: '$R_{\\text{ss}} = \\frac{72}{18} = 4\\,\\Omega$.' },
        ],
        trapNote: 'Mẹo tự kiểm: $R_{\\text{ss}}$ luôn **nhỏ hơn** điện trở bé nhất ($4 < 6$).',
      },
    ],
    guidedFills: [
      {
        id: 'c0-b07-f1',
        prompt: 'Hai điện trở $R_1 = 4\\,\\Omega$, $R_2 = 6\\,\\Omega$ mắc nối tiếp. $R_{\\text{nt}}$ bằng:',
        blankLabel: 'R tương đương (Ω)',
        expectedAnswer: 10,
        unit: 'Ω',
        hint: 'Cộng trực tiếp $4 + 6$.',
        explanation: '$R_{\\text{nt}} = 4 + 6 = 10\\,\\Omega$.',
      },
    ],
    practiceIds: ['pf-c0-elec-1', 'pf-c0-elec-2'],
    summaryCard: {
      keyTakeaway: 'Nối tiếp cộng thẳng; song song tích chia tổng (nhỏ hơn từng $R$).',
      topTrap: 'Nhầm quy tắc ghép điện trở với ghép tụ điện ở Chương 3.',
    },
  },

  // ===== CHƯƠNG 1 BỔ SUNG (5 bài: 3, 4, 5, 6, 7) =====
  {
    id: 'c1-b03',
    chapter: 'ch1',
    topicId: 'c1-van-toc-gia-toc',
    order: 3,
    title: 'Vận tốc, gia tốc trong DĐĐH',
    estimatedMinutes: 25,
    warmupIds: ['pf-c1-vg-mc-1', 'pf-c1-vg-vmax-1'],
    phenomenon: {
      title: 'Ở VTCB chạy nhanh nhất, ở biên dừng lại đổi chiều',
      description: 'Vận tốc $v$ sớm pha $\\pi/2$ so với li độ $x$; gia tốc $a = -\\omega^2 x$ luôn hướng về VTCB.',
    },
    cards: [
      { id: 'c1-b03-c1', title: 'Vận tốc cực đại & Gia tốc cực đại', body: '$v_{\\max} = \\omega A$ (tại VTCB). $a_{\\max} = \\omega^2 A$ (tại biên).', formulaId: 'f-c1-van-toc' },
      {
        id: 'c1-b03-c2',
        title: 'Đồ thị elip (v–x) & độc lập thời gian',
        body: 'Hệ thức độc lập: $x^2 + \\frac{v^2}{\\omega^2} = A^2$. Đồ thị $v$ theo $x$ là một đường elip!',
        formulaId: 'f-c1-doc-lap',
        figure: { kind: 'vx', A: 5, omega: 4, unitX: 'cm', unitV: 'cm/s', caption: 'Đường elip pha v–x (A = 5 cm, ω = 4 rad/s ⇒ v_max = 20 cm/s)' },
      },
    ],
    formulaAnatomyIds: ['f-c1-van-toc', 'f-c1-gia-toc', 'f-c1-doc-lap'],
    workedExamples: [
      {
        id: 'c1-b03-ex1',
        title: 'Tính gia tốc có bẫy dấu trừ',
        prompt: 'Vật có $\\omega = 5\\,\\text{rad/s}$ đi qua $x = -4\\,\\text{cm}$. Tính $a$.',
        lines: [
          { label: 'Công thức', text: '$a = -\\omega^2 x$.' },
          { label: 'Thay số', text: '$a = -(5^2)\\cdot(-4) = +100\\,\\text{cm/s}^2$.' },
        ],
        trapNote: 'Hai dấu trừ nhân nhau thành dấu cộng! Gia tốc $a$ luôn trái dấu với li độ $x$.',
      },
    ],
    guidedFills: [
      {
        id: 'c1-b03-f1',
        prompt: 'Vật có $A = 5\\,\\text{cm}$ và $\\omega = 4\\,\\text{rad/s}$. Tốc độ cực đại $v_{\\max}$ bằng:',
        blankLabel: 'v_max (cm/s)',
        expectedAnswer: 20,
        unit: 'cm/s',
        hint: 'Tính $\\omega \\cdot A$.',
        explanation: '$v_{\\max} = 4 \\cdot 5 = 20\\,\\text{cm/s}$.',
      },
    ],
    practiceIds: ['pf-c1-vg-vmax-1', 'pf-c1-vg-amax-1', 'pf-c1-vg-mc-1'],
    summaryCard: {
      keyTakeaway: 'Trọng tâm 25% GKI: nhớ $v_{\\max}=\\omega A$, $a_{\\max}=\\omega^2 A$, $a=-\\omega^2 x$.',
      topTrap: 'Quên bình phương $\\omega$ hoặc bỏ dấu âm trong $a = -\\omega^2 x$.',
    },
  },
  {
    id: 'c1-b04',
    chapter: 'ch1',
    topicId: 'c1-van-toc-gia-toc',
    order: 4,
    title: 'Bài tập về dao động điều hoà',
    estimatedMinutes: 20,
    warmupIds: ['pf-c1-vg-ind-1', 'pf-c1-dddh-tf-1'],
    phenomenon: {
      title: 'Phối hợp đồ thị x–t và hệ thức độc lập',
      description: 'Dùng mô phỏng bên dưới, bật đường $v-t$ để thấy rõ khi $x = 0$ thì $|v|$ cực đại và khi $x = \\pm A$ thì $v = 0$.',
      simId: 'dao-dong',
    },
    cards: [
      { id: 'c1-b04-c1', title: 'Tìm biên độ A khi biết x, v, ω', body: '$A = \\sqrt{x^2 + \\left(\\frac{v}{\\omega}\\right)^2}$. Nhớ giữ cùng đơn vị $x$ (cm) và $v$ (cm/s)!', formulaId: 'f-c1-doc-lap' },
      { id: 'c1-b04-c2', title: 'Kiểm tra dấu vận tốc từ đồ thị', body: 'Đồ thị đi lên ($x$ tăng) → **$v > 0$**. Đồ thị đi xuống ($x$ giảm) → **$v < 0$**.' },
    ],
    formulaAnatomyIds: ['f-c1-doc-lap'],
    workedExamples: [
      {
        id: 'c1-b04-ex1',
        title: 'Dùng bộ 3 Pythagoras tìm A',
        prompt: 'Cho $\\omega = 2\\,\\text{rad/s}$, $x = 3\\,\\text{cm}$, $v = 8\\,\\text{cm/s}$. Tìm $A$.',
        lines: [
          { label: 'Chia v cho ω', text: '$v/\\omega = 8/2 = 4\\,\\text{cm}$.' },
          { label: 'Pythagoras', text: '$A = \\sqrt{3^2 + 4^2} = 5\\,\\text{cm}$.' },
        ],
        trapNote: 'Quên chia $v$ cho $\\omega$ trước khi bình phương là lỗi sai số 1!',
      },
    ],
    guidedFills: [
      {
        id: 'c1-b04-f1',
        prompt: 'Với $\\omega = 5\\,\\text{rad/s}$, $x = 6\\,\\text{cm}$, $v = 40\\,\\text{cm/s}$. Giá trị $v/\\omega$ bằng:',
        blankLabel: 'v/ω (cm)',
        expectedAnswer: 8,
        unit: 'cm',
        hint: 'Tính $40 \\div 5$.',
        explanation: '$v/\\omega = 8\\,\\text{cm}$ (từ đó $A = \\sqrt{6^2 + 8^2} = 10\\,\\text{cm}$).',
      },
    ],
    practiceIds: ['pf-c1-vg-ind-1', 'pf-c1-vg-vmax-2', 'pf-c1-vg-amax-2'],
    summaryCard: {
      keyTakeaway: 'Luôn chia $v$ cho $\\omega$ trước khi áp Pythagoras tính $A$.',
      topTrap: 'Dùng lẫn đơn vị $x$ (cm) với $v$ (m/s).',
    },
  },
  {
    id: 'c1-b05',
    chapter: 'ch1',
    topicId: 'c1-nang-luong',
    order: 5,
    title: 'Động năng, thế năng & Con lắc',
    estimatedMinutes: 25,
    warmupIds: ['pf-c1-nl-mc-2', 'c1-b05-q001'],
    phenomenon: {
      title: 'Cơ năng bảo toàn — động năng và thế năng đổi chỗ cho nhau',
      description: 'Đây là chuyên đề chiếm tỉ trọng điểm **lớn nhất (37,5%)** trong đề Giữa kì I. Chỉ cần nhớ đúng đơn vị **m, kg → J** là ăn trọn điểm.',
    },
    cards: [
      { id: 'c1-b05-c1', title: 'Cơ năng con lắc lò xo', body: '$W = \\frac{1}{2}kA^2 = \\frac{1}{2}m\\omega^2 A^2 = W_d + W_t$.', formulaId: 'f-c1-nang-luong' },
      { id: 'c1-b05-c2', title: 'Chu kì CLLX & Con lắc đơn', body: 'CLLX: $T = 2\\pi\\sqrt{\\frac{m}{k}}$. Con lắc đơn: $T = 2\\pi\\sqrt{\\frac{l}{g}}$.', formulaId: 'f-c1-cllx' },
    ],
    formulaAnatomyIds: ['f-c1-nang-luong', 'f-c1-cllx', 'f-c1-cld'],
    workedExamples: [
      {
        id: 'c1-b05-ex1',
        title: 'Tính cơ năng con lắc lò xo',
        prompt: 'Cho $k = 50\\,\\text{N/m}$, $A = 4\\,\\text{cm}$. Tính $W$.',
        lines: [
          { label: 'Đổi đơn vị', text: '$A = 4\\,\\text{cm} = 0{,}04\\,\\text{m}$.', highlightUnit: true },
          { label: 'Thay số', text: '$W = 0{,}5 \\cdot 50 \\cdot 0{,}04^2 = 0{,}04\\,\\text{J}$.' },
        ],
        trapNote: 'Quên đổi cm → m sẽ ra $400\\,\\text{J}$ (sai $10\\,000$ lần!).',
      },
    ],
    guidedFills: [
      {
        id: 'c1-b05-f1',
        prompt: 'CLLX có $k = 100\\,\\text{N/m}$ và $m = 250\\,\\text{g} = 0{,}25\\,\\text{kg}$. Tần số góc $\\omega = \\sqrt{k/m}$ bằng:',
        blankLabel: 'ω (rad/s)',
        expectedAnswer: 20,
        unit: 'rad/s',
        hint: 'Tính $\\sqrt{100 / 0{,}25} = \\sqrt{400}$.',
        explanation: '$\\omega = 20\\,\\text{rad/s}$.',
      },
    ],
    practiceIds: ['c1-b05-q001', 'pf-c1-nl-sa-1', 'pf-c1-nl-omega-1', 'pf-c1-nl-tf-1'],
    summaryCard: {
      keyTakeaway: 'Tâm điểm 37,5% GKI: luôn đổi **cm→m, g→kg** trước khi tính $W = \\frac{1}{2}kA^2$.',
      topTrap: 'Để nguyên cm hoặc g khi tính cơ năng theo Jun.',
    },
  },
  {
    id: 'c1-b06',
    chapter: 'ch1',
    topicId: 'c1-tat-dan-cong-huong',
    order: 6,
    title: 'Dao động tắt dần, cưỡng bức, cộng hưởng',
    estimatedMinutes: 15,
    warmupIds: ['c1-b06-q001', 'pf-c1-ch-mc-1'],
    phenomenon: {
      title: 'Khi nào chiếc xích đu bay cao nhất?',
      description: 'Đẩy đúng "nhịp" tần số riêng của xích đu ($f = f_0$) chính là hiện tượng **cộng hưởng** — biên độ tăng vọt cực đại.',
    },
    cards: [
      { id: 'c1-b06-c1', title: 'Tắt dần & Duy trì', body: 'Tắt dần do lực cản/ma sát (giảm xóc xe máy). Duy trì bù đúng năng lượng mất đi (quả lắc đồng hồ).' },
      { id: 'c1-b06-c2', title: 'Cưỡng bức & Cộng hưởng', body: 'Tần số dao động cưỡng bức luôn bằng tần số lực $f$. Cộng hưởng xảy ra khi **$f = f_0$**.', formulaId: 'f-c1-cong-huong' },
    ],
    formulaAnatomyIds: ['f-c1-cong-huong'],
    workedExamples: [
      {
        id: 'c1-b06-ex1',
        title: 'Phân biệt yếu tố ảnh hưởng biên độ cưỡng bức',
        prompt: 'Biên độ dao động cưỡng bức **không** phụ thuộc vào yếu tố nào?',
        lines: [
          { label: 'Có phụ thuộc', text: 'Biên độ ngoại lực, lực cản môi trường, độ lệch $|f - f_0|$.' },
          { label: 'Không phụ thuộc', text: 'Pha ban đầu của ngoại lực cưỡng bức.' },
        ],
        trapNote: 'Cộng hưởng có lợi (hộp đàn, radio) và có hại (cầu treo rung mạnh).',
      },
    ],
    guidedFills: [
      {
        id: 'c1-b06-f1',
        prompt: 'Hệ có tần số dao động riêng $f_0 = 2{,}5\\,\\text{Hz}$. Để xảy ra cộng hưởng, tần số lực cưỡng bức phải bằng:',
        blankLabel: 'f cưỡng bức (Hz)',
        expectedAnswer: 2.5,
        unit: 'Hz',
        hint: 'Điều kiện $f = f_0$.',
        explanation: '$f = f_0 = 2{,}5\\,\\text{Hz}$.',
      },
    ],
    practiceIds: ['c1-b06-q001', 'pf-c1-ch-mc-1', 'pf-c1-ch-mc-2', 'pf-c1-ch-mc-3'],
    summaryCard: {
      keyTakeaway: 'Cộng hưởng: $f = f_0$. Tần số cưỡng bức luôn theo ngoại lực.',
      topTrap: 'Nhầm dao động duy trì (đồng hồ quả lắc) với dao động tắt dần.',
    },
  },
  {
    id: 'c1-b07',
    chapter: 'ch1',
    topicId: 'c1-nang-luong',
    order: 7,
    title: 'Bài tập chuyển hoá năng lượng',
    estimatedMinutes: 20,
    warmupIds: ['pf-c1-nl-mc-1', 'pf-c1-nl-mc-3'],
    phenomenon: {
      title: 'Tốc độ đổi màu giữa động năng và thế năng',
      description: 'Trong 1 chu kì li độ, vật qua VTCB 2 lần và qua biên 2 lần — nên $W_d$ và $W_t$ biến thiên nhanh **gấp đôi** ($T\' = T/2, f\' = 2f$).',
    },
    cards: [
      { id: 'c1-b07-c1', title: 'Bảo toàn năng lượng', body: 'Tại mọi thời điểm: $W_d + W_t = W = \\text{hằng số}$. Suy ra $W_d = W - W_t$.', formulaId: 'f-c1-nang-luong' },
      { id: 'c1-b07-c2', title: 'Mẹo vị trí $W_d = n W_t$', body: 'Dùng nhanh $x = \\pm\\frac{A}{\\sqrt{n+1}}$. Khi $W_d = W_t \\Rightarrow x = \\pm\\frac{A}{\\sqrt{2}}$.' },
    ],
    formulaAnatomyIds: ['f-c1-nang-luong'],
    workedExamples: [
      {
        id: 'c1-b07-ex1',
        title: 'Tìm tỉ số Wđ / Wt tại x = A/2',
        prompt: 'Tại li độ $x = A/2$, tính tỉ số $W_d / W_t$.',
        lines: [
          { label: 'Tính Wt/W', text: '$W_t/W = (x/A)^2 = (1/2)^2 = 1/4$.' },
          { label: 'Suy ra Wđ/W', text: '$W_d/W = 1 - 1/4 = 3/4 \\Rightarrow W_d/W_t = 3$.' },
        ],
        trapNote: 'Động năng và thế năng biến thiên tuần hoàn với chu kì **$T/2$**, không phải $T$.',
      },
    ],
    guidedFills: [
      {
        id: 'c1-b07-f1',
        prompt: 'Li độ có chu kì $T = 0{,}8\\,\\text{s}$. Động năng biến thiên với chu kì bao nhiêu giây?',
        blankLabel: 'Chu kì Wđ (s)',
        expectedAnswer: 0.4,
        unit: 's',
        hint: 'Chia đôi $T$.',
        explanation: '$T\' = T/2 = 0{,}4\\,\\text{s}$.',
      },
    ],
    practiceIds: ['pf-c1-nl-mc-1', 'pf-c1-nl-mc-3', 'pf-c1-nl-sa-2'],
    summaryCard: {
      keyTakeaway: '$T_{W_d} = T_{W_t} = T/2$; $W_d = W - W_t$.',
      topTrap: 'Tưởng động năng tăng 2 lần khi biên độ $A$ tăng 2 lần (thực ra tăng 4 lần!).',
    },
  },

  // ===== CHƯƠNG 2 BỔ SUNG (6 bài: 9, 10, 11, 12, 14, 15) =====
  {
    id: 'c2-b09',
    chapter: 'ch2',
    topicId: 'c2-song-ngang-doc',
    order: 9,
    title: 'Sóng ngang, sóng dọc, năng lượng',
    estimatedMinutes: 15,
    warmupIds: ['c2-b09-q001', 'pf-c2-snd-mc-1'],
    phenomenon: {
      title: 'Chiếc lò xo — gõ dọc thành sóng dọc, vẩy ngang thành sóng ngang',
      description: 'Thứ truyền đi theo sóng là **pha dao động và năng lượng**, còn các phần tử vật chất chỉ dao động quanh chỗ cũ.',
    },
    cards: [
      { id: 'c2-b09-c1', title: 'Phân biệt Ngang vs Dọc', body: '**Ngang:** dao động **vuông góc** phương truyền (rắn, mặt lỏng). **Dọc:** dao động **trùng phương** truyền (rắn, lỏng, khí).' },
      { id: 'c2-b09-c2', title: 'Tốc độ truyền âm', body: '$v_{\\text{rắn}} > v_{\\text{lỏng}} > v_{\\text{khí}}$. Sóng cơ **KHÔNG** truyền được trong chân không!' },
    ],
    formulaAnatomyIds: ['f-c2-cuong-do'],
    workedExamples: [
      {
        id: 'c2-b09-ex1',
        title: 'Phân loại sóng âm',
        prompt: 'Sóng âm trong không khí là sóng ngang hay sóng dọc? Tính $\\lambda$ khi $v = 340\\,\\text{m/s}, f = 170\\,\\text{Hz}$.',
        lines: [
          { label: 'Phân loại', text: 'Trong không khí chỉ có sóng dọc.' },
          { label: 'Tính λ', text: '$\\lambda = v/f = 340/170 = 2\\,\\text{m}$.' },
        ],
        trapNote: 'Đọc kỹ từ khóa **"không"** trong câu hỏi trắc nghiệm lý thuyết!',
      },
    ],
    guidedFills: [
      {
        id: 'c2-b09-f1',
        prompt: 'Sóng âm $v = 330\\,\\text{m/s}$, $f = 165\\,\\text{Hz}$. Bước sóng $\\lambda$ bằng:',
        blankLabel: 'λ (m)',
        expectedAnswer: 2,
        unit: 'm',
        hint: 'Tính $330 \\div 165$.',
        explanation: '$\\lambda = 2\\,\\text{m}$.',
      },
    ],
    practiceIds: ['c2-b09-q001', 'pf-c2-snd-mc-1', 'pf-c2-snd-sa-1'],
    summaryCard: {
      keyTakeaway: 'Ngang = vuông góc, Dọc = trùng phương, sóng cơ KHÔNG qua chân không.',
      topTrap: 'Tưởng sóng cơ mang cả hạt nước/không khí trôi theo.',
    },
  },
  {
    id: 'c2-b10',
    chapter: 'ch2',
    topicId: 'c2-mo-ta-song',
    order: 10,
    title: 'Thực hành: Đo tần số sóng âm',
    estimatedMinutes: 15,
    warmupIds: ['c2-b08-q002', 'pf-c2-song-sa-1'],
    phenomenon: {
      title: 'Đọc chu kì T trên màn hình dao động kí',
      description: 'Đếm số ô ngang (`div`) của 1 chu kì rồi nhân với thang thời gian (`ms/div`), đổi sang **giây** rồi lấy nghịch đảo $f = 1/T$.',
    },
    cards: [
      { id: 'c2-b10-c1', title: 'Đổi thang thời gian ms → s', body: '$1\\,\\text{ms} = 10^{-3}\\,\\text{s}$ (chia 1000). Ví dụ: $T = 2\\,\\text{ms} = 0{,}002\\,\\text{s} \\Rightarrow f = 500\\,\\text{Hz}$.' },
      { id: 'c2-b10-c2', title: 'Mẹo đọc 2–3 chu kì cho chuẩn', body: 'Đọc tổng thời gian của $N$ chu kì trên màn rồi tính $T = \\Delta t / N$ để giảm sai số.' },
    ],
    formulaAnatomyIds: ['f-c1-chu-ki', 'f-c2-buoc-song'],
    workedExamples: [
      {
        id: 'c2-b10-ex1',
        title: 'Đọc tần số từ dao động kí',
        prompt: 'Một chu kì sóng âm chiếm $4$ ô trên dao động kí, mỗi ô ứng với $0{,}5\\,\\text{ms}$. Tính $f$.',
        lines: [
          { label: 'Tính T (ms)', text: '$T = 4 \\cdot 0{,}5 = 2\\,\\text{ms}$.' },
          { label: 'Đổi sang giây', text: '$T = 2\\,\\text{ms} = 0{,}002\\,\\text{s}$.', highlightUnit: true },
          { label: 'Tính f', text: '$f = 1 / 0{,}002 = 500\\,\\text{Hz}$.' },
        ],
        trapNote: 'Quên đổi `ms` sang `s` sẽ ra $0{,}5\\,\\text{Hz}$ thay vì $500\\,\\text{Hz}$!',
      },
    ],
    guidedFills: [
      {
        id: 'c2-b10-f1',
        prompt: 'Chu kì sóng âm đo được là $T = 5\\,\\text{ms} = 0{,}005\\,\\text{s}$. Tần số $f$ bằng:',
        blankLabel: 'f (Hz)',
        expectedAnswer: 200,
        unit: 'Hz',
        hint: 'Tính $1 \\div 0{,}005$.',
        explanation: '$f = 200\\,\\text{Hz}$.',
      },
    ],
    practiceIds: ['c2-b08-q002', 'pf-c2-song-sa-1', 'pf-c2-song-tf-1'],
    summaryCard: {
      keyTakeaway: 'Đọc ô `ms/div` → đổi `ms → s` → tính $f = 1/T$.',
      topTrap: 'Để nguyên mili-giây khi tính $f = 1/T$.',
    },
  },
  {
    id: 'c2-b11',
    chapter: 'ch2',
    topicId: 'c2-song-dien-tu',
    order: 11,
    title: 'Sóng điện từ',
    estimatedMinutes: 18,
    warmupIds: ['c2-b11-q001', 'pf-c2-sdt-sa-1'],
    phenomenon: {
      title: 'Sóng radio, ánh sáng, tia X — tất cả cùng một gia đình!',
      description: 'Mọi sóng điện từ đều là **sóng ngang**, truyền được trong **chân không** với tốc độ ánh sáng $c = 3 \\cdot 10^8\\,\\text{m/s}$.',
    },
    cards: [
      { id: 'c2-b11-c1', title: 'Thang sóng điện từ', body: 'Bước sóng **giảm dần** (tần số tăng dần): **Vô tuyến → Hồng ngoại → Nhìn thấy → Tử ngoại → Tia X → Tia gamma**.', formulaId: 'f-c2-song-dt' },
      { id: 'c2-b11-c2', title: 'Mẹo đổi MHz → m cực nhanh', body: 'Với $c = 3 \\cdot 10^8\\,\\text{m/s}$: chỉ cần lấy **$300 \\div f(\\text{MHz})$** là ra thẳng bước sóng **$\\lambda$ (mét)**!' },
    ],
    formulaAnatomyIds: ['f-c2-song-dt'],
    workedExamples: [
      {
        id: 'c2-b11-ex1',
        title: 'Tính bước sóng FM',
        prompt: 'Đài phát FM ở tần số $f = 100\\,\\text{MHz}$. Tính bước sóng trong chân không.',
        lines: [
          { label: 'Đổi đơn vị', text: '$f = 100\\,\\text{MHz} = 100 \\cdot 10^6\\,\\text{Hz}$.', highlightUnit: true },
          { label: 'Tính λ', text: '$\\lambda = \\frac{3 \\cdot 10^8}{100 \\cdot 10^6} = 3\\,\\text{m}$.' },
        ],
        trapNote: 'Ánh sáng nhìn thấy nằm trong khoảng **$0{,}38\\,\\mu\\text{m} \\to 0{,}76\\,\\mu\\text{m}$** ($380\\text{–}760\\,\\text{nm}$).',
      },
    ],
    guidedFills: [
      {
        id: 'c2-b11-f1',
        prompt: 'Sóng vô tuyến tần số $f = 60\\,\\text{MHz}$. Dùng mẹo $300 / f(\\text{MHz})$, bước sóng $\\lambda$ bằng:',
        blankLabel: 'λ (m)',
        expectedAnswer: 5,
        unit: 'm',
        hint: 'Tính $300 \\div 60$.',
        explanation: '$\\lambda = 5\\,\\text{m}$.',
      },
    ],
    practiceIds: ['c2-b11-q001', 'pf-c2-sdt-sa-1', 'pf-c2-sdt-mc-1'],
    summaryCard: {
      keyTakeaway: 'Nhớ $c = 3\\cdot 10^8\\,\\text{m/s}$, mẹo $\\lambda(\\text{m}) = 300 / f(\\text{MHz})$ và thứ tự thang sóng.',
      topTrap: 'Đảo ngược thứ tự bước sóng giảm dần với tần số giảm dần.',
    },
  },
  {
    id: 'c2-b12',
    chapter: 'ch2',
    topicId: 'c2-giao-thoa',
    order: 12,
    title: 'Giao thoa sóng cơ (2 nguồn cùng pha)',
    estimatedMinutes: 25,
    warmupIds: ['pf-c2-gt-mc-1', 'pf-c2-gt-cnt-1'],
    phenomenon: {
      title: 'Hai viên sỏi rơi đồng thời xuống mặt hồ phẳng',
      description: 'Hai hệ gợn sóng tròn giao nhau tạo các vân **cực đại** (rung mạnh) và **cực tiểu** (đứng yên) xen kẽ ổn định.',
    },
    cards: [
      {
        id: 'c2-b12-c1',
        title: 'Điều kiện cực đại & cực tiểu',
        body: 'Hai nguồn **cùng pha**: CĐ khi $d_2 - d_1 = k\\lambda$; CT khi $d_2 - d_1 = (k + 0{,}5)\\lambda$.',
        formulaId: 'f-c2-gt-co',
        figure: { kind: 'giao-thoa', S1S2: 14, lambda: 4, unit: 'cm', caption: 'Vân trung tâm k = 0 là cực đại; hai bên xen kẽ CĐ–CT' },
      },
      { id: 'c2-b12-c2', title: 'Đếm số cực đại trên đoạn S₁S₂', body: 'Kẹp bất đẳng thức **$-\\frac{AB}{\\lambda} < k < \\frac{AB}{\\lambda}$** rồi đếm đủ số nguyên $k$ (đừng quên $k = 0$!).' },
    ],
    formulaAnatomyIds: ['f-c2-gt-co'],
    workedExamples: [
      {
        id: 'c2-b12-ex1',
        title: 'Đếm cực đại trên đoạn nối 2 nguồn',
        prompt: 'Hai nguồn cùng pha cách nhau $AB = 14\\,\\text{cm}$, $\\lambda = 4\\,\\text{cm}$. Có bao nhiêu cực đại trên $AB$?',
        lines: [
          { label: 'Kẹp khoảng', text: '$-14/4 < k < 14/4 \\Rightarrow -3{,}5 < k < 3{,}5$.' },
          { label: 'Đếm nguyên k', text: '$k \\in \\{-3,-2,-1,0,1,2,3\\} \\Rightarrow 7$ điểm.' },
        ],
        trapNote: 'Số cực đại trên đoạn nối 2 nguồn cùng pha luôn là **số lẻ**!',
      },
    ],
    guidedFills: [
      {
        id: 'c2-b12-f1',
        prompt: 'Điểm $M$ cách 2 nguồn cùng pha $d_1 = 12\\,\\text{cm}$, $d_2 = 18\\,\\text{cm}$, $\\lambda = 3\\,\\text{cm}$. Tỉ số $(d_2 - d_1)/\\lambda$ bằng:',
        blankLabel: 'Bậc k',
        expectedAnswer: 2,
        unit: '',
        hint: 'Tính $(18 - 12) \\div 3$.',
        explanation: '$k = 2$ (số nguyên ⇒ cực đại bậc 2).',
      },
    ],
    practiceIds: ['pf-c2-gt-mc-1', 'pf-c2-gt-cnt-1', 'pf-c2-gt-tf-1'],
    summaryCard: {
      keyTakeaway: 'Trọng tâm 35% CKI cùng khe Young: CĐ = $k\\lambda$, CT = $(k+0{,}5)\\lambda$, kẹp $-AB/\\lambda < k < AB/\\lambda$.',
      topTrap: 'Quên đếm cực đại trung tâm $k = 0$.',
    },
  },
  {
    id: 'c2-b14',
    chapter: 'ch2',
    topicId: 'c2-mo-ta-song',
    order: 14,
    title: 'Bài tập về sóng',
    estimatedMinutes: 20,
    warmupIds: ['c2-b08-q003', 'pf-c2-eq-mc-1'],
    phenomenon: {
      title: 'Tổng hợp nhanh mọi công thức sóng trên một trang',
      description: 'Ghép linh hoạt $v = \\omega / a$, $\\lambda = vT = v/f$, khoảng cách đỉnh $(n-1)\\lambda$ và đọc đồ thị $u-x$.',
    },
    cards: [
      { id: 'c2-b14-c1', title: 'Đọc nhanh phương trình sóng', body: 'Từ $u = A\\cos(\\omega t - ax)$: $v = \\frac{\\omega}{a}$ và $\\lambda = \\frac{2\\pi}{a}$.', formulaId: 'f-c2-pt-song' },
      { id: 'c2-b14-c2', title: 'Bẫy đỉnh sóng & tốc độ', body: 'Từ đỉnh 1 đến đỉnh $n$ là **$(n-1)\\lambda$**. Phân biệt rõ tốc độ truyền sóng $v$ và tốc độ dao động cực đại $v_{\\max} = \\omega A$.' },
    ],
    formulaAnatomyIds: ['f-c2-pt-song', 'f-c2-buoc-song'],
    workedExamples: [
      {
        id: 'c2-b14-ex1',
        title: 'Tìm tốc độ và bước sóng từ phương trình',
        prompt: 'Cho $u = 5\\cos(20\\pi t - 0{,}4\\pi x)$ (cm, s). Tính $v$ và $\\lambda$.',
        lines: [
          { label: 'Tính v', text: '$v = \\frac{20\\pi}{0{,}4\\pi} = 50\\,\\text{cm/s}$.' },
          { label: 'Tính λ', text: '$\\lambda = \\frac{2\\pi}{0{,}4\\pi} = 5\\,\\text{cm}$.' },
        ],
        trapNote: 'Hai chữ $\\pi$ triệt tiêu hoàn toàn khi chia.',
      },
    ],
    guidedFills: [
      {
        id: 'c2-b14-f1',
        prompt: 'Khoảng cách giữa **4 đỉnh sóng liên tiếp** là $18\\,\\text{cm}$. Bước sóng $\\lambda$ bằng:',
        blankLabel: 'λ (cm)',
        expectedAnswer: 6,
        unit: 'cm',
        hint: '4 đỉnh có $(4 - 1) = 3$ khoảng $\\lambda$.',
        explanation: '$\\lambda = 18 / 3 = 6\\,\\text{cm}$.',
      },
    ],
    practiceIds: ['c2-b08-q003', 'pf-c2-eq-mc-1', 'pf-c2-peak-mc-1'],
    summaryCard: {
      keyTakeaway: 'Dùng mẹo $v = \\omega/a$, $\\lambda = 2\\pi/a$ và nhớ đỉnh $1 \\to n$ là $(n-1)\\lambda$.',
      topTrap: 'Chia cho $n$ thay vì $n - 1$ khi đề cho $n$ đỉnh sóng liên tiếp.',
    },
  },
  {
    id: 'c2-b15',
    chapter: 'ch2',
    topicId: 'c2-song-dung',
    order: 15,
    title: 'Thực hành: Đo tốc độ truyền âm',
    estimatedMinutes: 15,
    warmupIds: ['c2-b13-q001', 'pf-c2-sd-mc-1'],
    phenomenon: {
      title: 'Sóng dừng trong ống khí cộng hưởng âm',
      description: 'Mặt nước là **nút**, miệng ống hở là **bụng**. Kéo piston tìm 2 vị trí nghe âm to nhất liên tiếp — hiệu chiều dài chính là $\\lambda/2$!',
    },
    cards: [
      {
        id: 'c2-b15-c1',
        title: 'Khoảng cách 2 lần cộng hưởng liên tiếp',
        body: '$\\Delta L = L_2 - L_1 = \\frac{\\lambda}{2} \\Rightarrow \\lambda = 2(L_2 - L_1)$.',
        formulaId: 'f-c2-song-dung',
        figure: { kind: 'song-dung', L: 75, lambda: 60, ends: 'one_free', unit: 'cm', caption: 'Ống khí 1 đầu kín (nút) – 1 đầu hở (bụng)' },
      },
      { id: 'c2-b15-c2', title: 'Suy ra tốc độ truyền âm', body: 'Sau khi có $\\lambda$, nhân với tần số âm thoa $f$: **$v = \\lambda \\cdot f$** (đổi $\\lambda$ sang mét để ra m/s).' },
    ],
    formulaAnatomyIds: ['f-c2-song-dung', 'f-c2-buoc-song'],
    workedExamples: [
      {
        id: 'c2-b15-ex1',
        title: 'Đo tốc độ âm trong không khí',
        prompt: 'Âm thoa $f = 500\\,\\text{Hz}$. Hai lần cộng hưởng liên tiếp cách nhau $34\\,\\text{cm}$. Tính $v$.',
        lines: [
          { label: 'Tính λ', text: '$\\lambda = 2 \\cdot 34 = 68\\,\\text{cm} = 0{,}68\\,\\text{m}$.', highlightUnit: true },
          { label: 'Tính v', text: '$v = 0{,}68 \\cdot 500 = 340\\,\\text{m/s}$.' },
        ],
        trapNote: 'Hai vị trí âm to nhất liên tiếp cách nhau $\\lambda/2$ (không phải $\\lambda$).',
      },
    ],
    guidedFills: [
      {
        id: 'c2-b15-f1',
        prompt: 'Nếu $L_2 - L_1 = 25\\,\\text{cm}$ thì bước sóng âm $\\lambda$ bằng:',
        blankLabel: 'λ (cm)',
        expectedAnswer: 50,
        unit: 'cm',
        hint: 'Nhân đôi $25$.',
        explanation: '$\\lambda = 2 \\cdot 25 = 50\\,\\text{cm}$.',
      },
    ],
    practiceIds: ['c2-b13-q001', 'pf-c2-sd-sa-1', 'pf-c2-sd-mc-1'],
    summaryCard: {
      keyTakeaway: 'Ống cộng hưởng: $\\lambda = 2(L_2 - L_1)$ rồi tính $v = \\lambda f$.',
      topTrap: 'Quên đổi cm sang m khi tính $v$ (m/s).',
    },
  },

  // ===== CHƯƠNG 3 BỔ SUNG (3 bài: 18, 19, 20) =====
  {
    id: 'c3-b18',
    chapter: 'ch3',
    topicId: 'c3-dien-truong-deu',
    order: 18,
    title: 'Điện trường đều',
    estimatedMinutes: 18,
    warmupIds: ['pf-c3-E-sa-1', 'pf-c3-deu-mc-1'],
    phenomenon: {
      title: 'Khoảng không giữa hai bản kim loại phẳng song song',
      description: 'Trong điện trường đều, các đường sức **song song và cách đều nhau**; cường độ điện trường như nhau tại mọi điểm.',
    },
    cards: [
      { id: 'c3-b18-c1', title: 'Mẹo nhớ U = E · d ("U Em Đẹp")', body: '$E = \\frac{U}{d}$ (đổi $d$ từ **cm → m** trước khi chia!).', formulaId: 'f-c3-deu' },
      { id: 'c3-b18-c2', title: 'Lực tác dụng lên điện tích', body: '$\\vec{F} = q\\vec{E}$. Với điện tích dương: cùng chiều $\\vec{E}$; với **electron ($q < 0$)**: ngược chiều $\\vec{E}$.' },
    ],
    formulaAnatomyIds: ['f-c3-deu'],
    workedExamples: [
      {
        id: 'c3-b18-ex1',
        title: 'Tính E giữa hai bản phẳng',
        prompt: 'Hai bản cách nhau $d = 2\\,\\text{cm}$, hiệu điện thế $U = 100\\,\\text{V}$. Tính $E$.',
        lines: [
          { label: 'Đổi đơn vị', text: '$d = 2\\,\\text{cm} = 0{,}02\\,\\text{m}$.', highlightUnit: true },
          { label: 'Tính E', text: '$E = 100 / 0{,}02 = 5000\\,\\text{V/m}$.' },
        ],
        trapNote: 'Chữ $d$ là **hình chiếu** dọc theo đường sức, không phải độ dài đường xiên.',
      },
    ],
    guidedFills: [
      {
        id: 'c3-b18-f1',
        prompt: 'Hai bản cách nhau $d = 4\\,\\text{cm} = 0{,}04\\,\\text{m}$, $U = 200\\,\\text{V}$. Tính $E$:',
        blankLabel: 'E (V/m)',
        expectedAnswer: 5000,
        unit: 'V/m',
        hint: 'Tính $200 \\div 0{,}04$.',
        explanation: '$E = 5000\\,\\text{V/m}$.',
      },
    ],
    practiceIds: ['pf-c3-E-sa-1', 'pf-c3-deu-sa-1', 'pf-c3-deu-mc-1'],
    summaryCard: {
      keyTakeaway: 'Thuộc $U = Ed$ (mẹo: đổi cm → m) và electron chịu lực ngược chiều $\\vec{E}$.',
      topTrap: 'Quên đổi $d$ sang mét.',
    },
  },
  {
    id: 'c3-b19',
    chapter: 'ch3',
    topicId: 'c3-the-nang-dien',
    order: 19,
    title: 'Thế năng điện',
    estimatedMinutes: 18,
    warmupIds: ['pf-c3-work-mc-1', 'pf-c3-work-sa-1'],
    phenomenon: {
      title: 'Công lực điện không phụ thuộc đường đi',
      description: 'Dù điện tích đi đường thẳng hay đường vòng từ $M$ đến $N$, công của lực điện vẫn luôn là $A_{MN} = qEd$ — chỉ phụ thuộc điểm đầu và cuối.',
    },
    cards: [
      { id: 'c3-b19-c1', title: 'Mẹo nhớ A = qEd ("Anh quên Em đi")', body: 'Phải giữ nguyên **cả dấu của $q$** và **dấu của $d$** (đi cùng chiều đường sức: $d > 0$).', formulaId: 'f-c3-cong' },
      { id: 'c3-b19-c2', title: 'Đi vuông góc đường sức', body: 'Hình chiếu $d = 0 \\Rightarrow A = 0$. Đơn vị nhỏ hay gặp: $1\\,\\text{mJ} = 10^{-3}\\,\\text{J}$.' },
    ],
    formulaAnatomyIds: ['f-c3-cong'],
    workedExamples: [
      {
        id: 'c3-b19-ex1',
        title: 'Tính công khi điện tích mang dấu âm',
        prompt: 'Cho $q = -4\\,\\mu\\text{C}$, $E = 2000\\,\\text{V/m}$, đi cùng chiều đường sức $d = +25\\,\\text{cm}$. Tính $A$.',
        lines: [
          { label: 'Đổi đơn vị', text: '$q = -4\\cdot 10^{-6}\\,\\text{C}$; $d = +0{,}25\\,\\text{m}$.', highlightUnit: true },
          { label: 'Tính A', text: '$A = (-4\\cdot 10^{-6})\\cdot 2000\\cdot 0{,}25 = -0{,}002\\,\\text{J} = -2\\,\\text{mJ}$.' },
        ],
        trapNote: 'Dấu âm có nghĩa lực điện đang **cản trở** (công cản).',
      },
    ],
    guidedFills: [
      {
        id: 'c3-b19-f1',
        prompt: 'Một điện tích đi theo phương **vuông góc** với đường sức điện đều. Công lực điện bằng:',
        blankLabel: 'Công A (J)',
        expectedAnswer: 0,
        unit: 'J',
        hint: 'Hình chiếu $d = 0$.',
        explanation: '$A = qE \\cdot 0 = 0\\,\\text{J}$.',
      },
    ],
    practiceIds: ['pf-c3-work-sa-1', 'pf-c3-work-mc-1', 'pf-c3-work-mc-2'],
    summaryCard: {
      keyTakeaway: '$A = qEd$, giữ nguyên dấu $q$ và $d$, không phụ thuộc hình dạng đường đi.',
      topTrap: 'Bỏ dấu âm của $q$ hoặc quên đổi J ↔ mJ.',
    },
  },
  {
    id: 'c3-b20',
    chapter: 'ch3',
    topicId: 'c3-dien-the',
    order: 20,
    title: 'Điện thế',
    estimatedMinutes: 15,
    warmupIds: ['pf-c3-V-mc-1', 'pf-c3-v-sa-1'],
    phenomenon: {
      title: 'Điện thế giống như "độ cao" của dòng điện',
      description: 'Điện tích dương tự chạy từ nơi điện thế cao xuống thấp; chênh lệch điện thế giữa 2 điểm chính là **hiệu điện thế $U_{MN}$**.',
    },
    cards: [
      { id: 'c3-b20-c1', title: 'Điện thế & Hiệu điện thế', body: '$V_M = \\frac{W_M}{q}$; **$U_{MN} = V_M - V_N = \\frac{A_{MN}}{q}$** (đơn vị: Vôn, V).', formulaId: 'f-c3-dien-the' },
      { id: 'c3-b20-c2', title: 'Quy tắc đổi thứ tự chỉ số', body: '$U_{NM} = -U_{MN}$. Đảo chữ thì đổi dấu!' },
    ],
    formulaAnatomyIds: ['f-c3-dien-the'],
    workedExamples: [
      {
        id: 'c3-b20-ex1',
        title: 'Tính U_MN từ công và điện tích',
        prompt: 'Cho $q = 2\\,\\mu\\text{C}$, $A_{MN} = 0{,}2\\,\\text{mJ}$. Tính $U_{MN}$.',
        lines: [
          { label: 'Đổi đơn vị', text: '$A = 0{,}2\\cdot 10^{-3}\\,\\text{J}$; $q = 2\\cdot 10^{-6}\\,\\text{C}$.', highlightUnit: true },
          { label: 'Tính toán', text: '$U_{MN} = \\frac{0{,}2\\cdot 10^{-3}}{2\\cdot 10^{-6}} = 100\\,\\text{V}$.' },
        ],
        trapNote: 'Lấy điện thế điểm ĐẦU trừ điểm CUỐI ($V_M - V_N$).',
      },
    ],
    guidedFills: [
      {
        id: 'c3-b20-f1',
        prompt: 'Cho $V_M = 50\\,\\text{V}$, $V_N = 10\\,\\text{V}$. Hiệu điện thế $U_{MN}$ bằng:',
        blankLabel: 'U_MN (V)',
        expectedAnswer: 40,
        unit: 'V',
        hint: 'Tính $50 - 10$.',
        explanation: '$U_{MN} = 50 - 10 = 40\\,\\text{V}$.',
      },
    ],
    practiceIds: ['pf-c3-V-mc-1', 'pf-c3-v-sa-1', 'pf-c3-v-sa-2'],
    summaryCard: {
      keyTakeaway: '$U_{MN} = V_M - V_N = A_{MN}/q$; đảo $M, N$ thì đổi dấu.',
      topTrap: 'Lấy nhầm $V_N - V_M$.',
    },
  },

  // ===== CHƯƠNG 4 BỔ SUNG (4 bài: 22, 23, 25, 26) =====
  {
    id: 'c4-b22',
    chapter: 'ch4',
    topicId: 'c4-cuong-do',
    order: 22,
    title: 'Cường độ dòng điện',
    estimatedMinutes: 15,
    warmupIds: ['pf-c4-i-sa-1', 'pf-c4-i-mc-1'],
    phenomenon: {
      title: 'Lưu lượng điện tích chảy qua dây dẫn',
      description: 'Cường độ dòng điện $I$ giống như lượng nước chảy qua ống trong 1 giây: nhiều điện lượng đi qua nhanh thì $I$ lớn.',
    },
    cards: [
      { id: 'c4-b22-c1', title: 'Hai công thức cường độ dòng điện', body: '$I = \\frac{\\Delta q}{\\Delta t}$ (điện lượng / thời gian) và biểu thức vi mô **$I = Snve$**.', formulaId: 'f-c4-cuong-do-i' },
      { id: 'c4-b22-c2', title: 'Chiều quy ước & đổi mA', body: 'Quy ước đi từ cực dương sang âm (ngược chiều electron tự do trong kim loại). $1\\,\\text{A} = 1000\\,\\text{mA}$.' },
    ],
    formulaAnatomyIds: ['f-c4-cuong-do-i'],
    workedExamples: [
      {
        id: 'c4-b22-ex1',
        title: 'Tính điện lượng có bẫy mA và phút',
        prompt: 'Dòng điện $I = 500\\,\\text{mA}$ chạy trong $2$ phút. Tính $\\Delta q$.',
        lines: [
          { label: 'Đổi đơn vị', text: '$I = 0{,}5\\,\\text{A}$; $t = 120\\,\\text{s}$.', highlightUnit: true },
          { label: 'Tính Δq', text: '$\\Delta q = 0{,}5 \\cdot 120 = 60\\,\\text{C}$.' },
        ],
        trapNote: 'Luôn đổi mA → A và phút → s trước khi nhân.',
      },
    ],
    guidedFills: [
      {
        id: 'c4-b22-f1',
        prompt: 'Trong $4\\,\\text{s}$ có $\\Delta q = 12\\,\\text{C}$ đi qua dây. Cường độ dòng điện $I$ bằng:',
        blankLabel: 'I (A)',
        expectedAnswer: 3,
        unit: 'A',
        hint: 'Tính $12 \\div 4$.',
        explanation: '$I = 3\\,\\text{A}$.',
      },
    ],
    practiceIds: ['pf-c4-i-sa-1', 'pf-c4-i-mc-1', 'pf-c4-i-mc-2'],
    summaryCard: {
      keyTakeaway: '$I = \\Delta q / \\Delta t = Snve$; nhớ đổi mA → A, phút → s.',
      topTrap: 'Nhầm chiều quy ước dòng điện với chiều chuyển động của electron.',
    },
  },
  {
    id: 'c4-b23',
    chapter: 'ch4',
    topicId: 'c4-dien-tro',
    order: 23,
    title: 'Điện trở & Định luật Ôm',
    estimatedMinutes: 20,
    warmupIds: ['pf-c4-om-sa-1', 'pf-c4-r-ss-1'],
    phenomenon: {
      title: 'Dây càng dài càng mảnh, điện trở càng lớn',
      description: 'Đặc tuyến V–A của điện trở thuần là một đường thẳng đi qua gốc tọa độ với độ dốc tỉ lệ nghịch với $R$.',
    },
    cards: [
      { id: 'c4-b23-c1', title: 'Định luật Ôm & công thức dây dẫn', body: '$I = \\frac{U}{R}$; $R = \\rho\\frac{l}{S}$. Nhớ **$1\\,\\text{mm}^2 = 10^{-6}\\,\\text{m}^2$**!', formulaId: 'f-c4-om-doan-mach' },
      { id: 'c4-b23-c2', title: 'Ảnh hưởng của nhiệt độ', body: 'Kim loại nóng lên thì điện trở tăng: $R = R_0[1 + \\alpha(t - t_0)]$.', formulaId: 'f-c4-nhiet-tro' },
    ],
    formulaAnatomyIds: ['f-c4-om-doan-mach', 'f-c4-ghep-r', 'f-c4-nhiet-tro'],
    workedExamples: [
      {
        id: 'c4-b23-ex1',
        title: 'Tính điện trở dây đồng có bẫy mm²',
        prompt: 'Dây dài $10\\,\\text{m}$, $S = 0{,}5\\,\\text{mm}^2$, $\\rho = 1{,}7\\cdot 10^{-8}\\,\\Omega\\cdot\\text{m}$. Tính $R$.',
        lines: [
          { label: 'Đổi tiết diện', text: '$S = 0{,}5 \\cdot 10^{-6}\\,\\text{m}^2$.', highlightUnit: true },
          { label: 'Tính R', text: '$R = 1{,}7\\cdot 10^{-8} \\cdot \\frac{10}{0{,}5\\cdot 10^{-6}} = 0{,}34\\,\\Omega$.' },
        ],
        trapNote: 'Kéo dãn dây dài gấp đôi (thể tích không đổi) làm $S$ giảm đôi → $R$ tăng **4 lần**!',
      },
    ],
    guidedFills: [
      {
        id: 'c4-b23-f1',
        prompt: 'Hai điện trở $R_1 = 6\\,\\Omega$ và $R_2 = 12\\,\\Omega$ mắc song song. $R_{\\text{ss}}$ bằng:',
        blankLabel: 'R_ss (Ω)',
        expectedAnswer: 4,
        unit: 'Ω',
        hint: 'Tính $(6 \\times 12) \\div (6 + 12)$.',
        explanation: '$R_{\\text{ss}} = 4\\,\\Omega$.',
      },
    ],
    practiceIds: ['pf-c4-om-sa-1', 'pf-c4-r-ss-1', 'pf-c4-r-len-1'],
    summaryCard: {
      keyTakeaway: '$I = U/R$, $R = \\rho l/S$, đổi $1\\,\\text{mm}^2 = 10^{-6}\\,\\text{m}^2$.',
      topTrap: 'Đổi sai $\\text{mm}^2 \\to \\text{m}^2$ thành $10^{-3}$ thay vì $10^{-6}$.',
    },
  },
  {
    id: 'c4-b25',
    chapter: 'ch4',
    topicId: 'c4-cong-suat',
    order: 25,
    title: 'Năng lượng và công suất điện',
    estimatedMinutes: 20,
    warmupIds: ['c4-b25-q001', 'pf-c4-P-sa-1'],
    phenomenon: {
      title: 'Cách tính "số điện" (kWh) trên hóa đơn gia đình',
      description: 'Chỉ cần đổi công suất sang **kW** và thời gian sang **giờ**, nhân lại là ra ngay số điện tiêu thụ `kWh`.',
    },
    cards: [
      { id: 'c4-b25-c1', title: 'A, P và định luật Jun–Len-xơ', body: '$A = UIt$, $P = UI = RI^2$, $Q = RI^2 t$.', formulaId: 'f-c4-cong-suat' },
      { id: 'c4-b25-c2', title: 'Quy đổi 1 số điện', body: '**$1\\,\\text{kWh} = 1000\\,\\text{W} \\times 3600\\,\\text{s} = 3{,}6 \\cdot 10^6\\,\\text{J}$**.' },
    ],
    formulaAnatomyIds: ['f-c4-cong-suat'],
    workedExamples: [
      {
        id: 'c4-b25-ex1',
        title: 'Tính điện năng tiêu thụ theo kWh',
        prompt: 'Bếp điện $1500\\,\\text{W}$ chạy trong $2$ giờ. Tính số điện.',
        lines: [
          { label: 'Đổi đơn vị', text: '$P = 1500\\,\\text{W} = 1{,}5\\,\\text{kW}$.', highlightUnit: true },
          { label: 'Tính kWh', text: '$A = 1{,}5 \\cdot 2 = 3\\,\\text{kWh}$.' },
        ],
        trapNote: 'Trong $Q = RI^2 t$, đừng quên **bình phương $I$**!',
      },
    ],
    guidedFills: [
      {
        id: 'c4-b25-f1',
        prompt: 'Dòng $I = 2\\,\\text{A}$ chạy qua $R = 5\\,\\Omega$ trong $t = 10\\,\\text{s}$. Nhiệt lượng $Q$ bằng:',
        blankLabel: 'Q (J)',
        expectedAnswer: 200,
        unit: 'J',
        hint: 'Tính $5 \\cdot 2^2 \\cdot 10$.',
        explanation: '$Q = 5 \\cdot 4 \\cdot 10 = 200\\,\\text{J}$.',
      },
    ],
    practiceIds: ['c4-b25-q001', 'pf-c4-P-sa-1', 'pf-c4-q-sa-1', 'pf-c4-p-tf-1'],
    summaryCard: {
      keyTakeaway: '$Q = RI^2 t$ và $1\\,\\text{kWh} = 3{,}6\\cdot 10^6\\,\\text{J}$.',
      topTrap: 'Nhầm $1\\,\\text{kWh} = 3600\\,\\text{J}$ (quên chữ kilo).',
    },
  },
  {
    id: 'c4-b26',
    chapter: 'ch4',
    topicId: 'c4-nguon-dien',
    order: 26,
    title: 'Thực hành: Đo ξ và r của nguồn',
    estimatedMinutes: 18,
    warmupIds: ['pf-c4-src-ui-1', 'pf-c4-src-mc-3'],
    phenomenon: {
      title: 'Đọc thông số pin trực tiếp từ đồ thị U–I',
      description: 'Thay đổi điện trở ngoài $R$ trong mô phỏng bên dưới để thấy rõ khi $I$ tăng thì $U$ hai cực nguồn giảm tuyến tính theo $U = \\xi - rI$.',
      simId: 'mach-dien',
    },
    cards: [
      { id: 'c4-b26-c1', title: 'Đọc ξ và r từ đồ thị U–I', body: 'Giao điểm trục tung ($I = 0$) là **$\\xi$**. Điện trở trong: **$r = \\frac{\\xi - U}{I}$** (luôn dương).', formulaId: 'f-c4-do-thi-ui' },
      { id: 'c4-b26-c2', title: 'Dòng điện ngắn mạch', body: 'Khi $U = 0$ (chập mạch): $I_{\\text{ngắn}} = \\frac{\\xi}{r}$. Trong thực hành tránh chập 2 cực pin!' },
    ],
    formulaAnatomyIds: ['f-c4-do-thi-ui', 'f-c4-toan-mach'],
    workedExamples: [
      {
        id: 'c4-b26-ex1',
        title: 'Tìm ξ và r từ 2 điểm đo',
        prompt: 'Đo được $(I=0; U=6\\,\\text{V})$ và $(I=2\\,\\text{A}; U=4\\,\\text{V})$. Tính $\\xi, r$.',
        lines: [
          { label: 'Đọc ξ', text: 'Tại $I = 0 \\Rightarrow \\xi = 6\\,\\text{V}$.' },
          { label: 'Tính r', text: '$r = \\frac{6 - 4}{2} = 1\\,\\Omega$.' },
        ],
        trapNote: 'Luôn lấy giá trị dương cho điện trở trong $r$.',
      },
    ],
    guidedFills: [
      {
        id: 'c4-b26-f1',
        prompt: 'Nguồn có $\\xi = 9\\,\\text{V}$, tại $I = 3\\,\\text{A}$ thì $U = 3\\,\\text{V}$. Điện trở trong $r$ bằng:',
        blankLabel: 'r (Ω)',
        expectedAnswer: 2,
        unit: 'Ω',
        hint: 'Tính $(9 - 3) \\div 3$.',
        explanation: '$r = 6 / 3 = 2\\,\\Omega$.',
      },
    ],
    practiceIds: ['pf-c4-src-ui-1', 'pf-c4-src-mc-3', 'pf-c4-src-h-1'],
    summaryCard: {
      keyTakeaway: 'Trên đồ thị $U-I$: cắt trục $U$ là $\\xi$; $r = (\\xi - U)/I$.',
      topTrap: 'Để kết quả $r$ mang dấu âm khi lấy độ dốc đường thẳng đi xuống.',
    },
  },
];

export const EXTRA_LESSONS: Lesson[] = RAW_EXTRA_LESSONS.map((l) => LessonSchema.parse(l));
