export interface ChemChapter {
  id: string;
  order: number;
  semester: 0 | 1 | 2;
  title: string;
  subtitle: string;
}

export interface ChemLessonSection {
  heading: string;
  keyRule?: string;
  points: string[];
  trap?: string;
}

export interface ChemLessonMcq {
  id: string;
  q: string;
  opts: [string, string, string, string];
  ans: 0 | 1 | 2 | 3;
  exp: string;
}

export interface ChemLessonEquation {
  label: string;
  eq: string;
}

export interface ChemLesson {
  id: string;
  chapterId: string;
  order: number;
  code: string;
  semester: 0 | 1 | 2;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  isReview?: boolean;
  objectives: string[];
  warmup: ChemLessonMcq;
  sections: ChemLessonSection[];
  equations: ChemLessonEquation[];
  quickChecks: ChemLessonMcq[];
  summaryTip: string;
}

export const HOA11_CHAPTERS: ChemChapter[] = [
  {
    id: 'ch0',
    order: 0,
    semester: 0,
    title: 'Chặng 0 · Bù gốc Hóa học',
    subtitle: '5 bài nền tảng giúp đọc công thức, cân bằng phản ứng và tính mol chắc tay trước khi vào SGK 11.',
  },
  {
    id: 'ch1',
    order: 1,
    semester: 1,
    title: 'Chương 1 · Cân bằng hóa học',
    subtitle: 'Phản ứng thuận nghịch, hằng số K<sub>C</sub>, chuyển dịch cân bằng, điện li, pH và chuẩn độ acid–base.',
  },
  {
    id: 'ch2',
    order: 2,
    semester: 1,
    title: 'Chương 2 · Nitrogen – Sulfur',
    subtitle: 'N<sub>2</sub>, NH<sub>3</sub>, muối ammonium, oxide của nitrogen, HNO<sub>3</sub>, S, SO<sub>2</sub>, H<sub>2</sub>SO<sub>4</sub> và muối sulfate.',
  },
  {
    id: 'ch3',
    order: 3,
    semester: 1,
    title: 'Chương 3 · Đại cương về hóa học hữu cơ',
    subtitle: 'Nhóm chức, phổ IR, tách tinh chế, công thức phân tử (MS) và cấu tạo hóa học hữu cơ.',
  },
  {
    id: 'ch4',
    order: 4,
    semester: 2,
    title: 'Chương 4 · Hydrocarbon',
    subtitle: 'Alkane, alkene, alkyne (hydrocarbon không no) và arene (hydrocarbon thơm).',
  },
  {
    id: 'ch5',
    order: 5,
    semester: 2,
    title: 'Chương 5 · Dẫn xuất halogen – Alcohol – Phenol',
    subtitle: 'Phản ứng thế, tách HX, liên kết hydrogen, tính chất đặc trưng của alcohol và phenol.',
  },
  {
    id: 'ch6',
    order: 6,
    semester: 2,
    title: 'Chương 6 · Hợp chất carbonyl – Carboxylic acid',
    subtitle: 'Aldehyde, ketone, phản ứng tráng bạc, iodoform và carboxylic acid – phản ứng ester hóa.',
  },
];

export const HOA11_LESSONS_PART1: ChemLesson[] = [
  // ===================== CHẶNG 0: BÙ GỐC (5 BÀI) =====================
  {
    id: 'h0-1',
    chapterId: 'ch0',
    order: 1,
    code: '0.1',
    semester: 0,
    title: 'Số mol, nồng độ & điều kiện chuẩn mới',
    subtitle: 'Dùng đúng 24,79 L/mol (đkc), công thức n = m/M, C<sub>M</sub> và C%',
    estimatedMinutes: 10,
    objectives: [
      'Tính đúng số mol từ khối lượng, thể tích khí (đkc 25°C, 1 bar) và dung dịch.',
      'Chuyển đổi chính xác đơn vị mL ↔ L và khối lượng dung dịch với khối lượng chất tan.',
    ],
    warmup: {
      id: 'h0-1-w',
      q: 'Ở điều kiện chuẩn (25°C, 1 bar), 1 mol chất khí bất kì chiếm thể tích là',
      opts: ['22,4 L.', '24,79 L.', '24,0 L.', '25,0 L.'],
      ans: 1,
      exp: 'Theo chương trình GDPT 2018, điều kiện chuẩn (đkc: 25°C, 1 bar) dùng hằng số 24,79 L/mol (không dùng 22,4 L/mol cũ).',
    },
    sections: [
      {
        heading: '1. Bộ 4 công thức tính số mol cốt lõi',
        keyRule: 'n = m / M  |  n = V<sub>đkc</sub> / 24,79  |  n = C<sub>M</sub> · V<sub>L</sub>  |  C% = (m<sub>ct</sub> / m<sub>dd</sub>) · 100%',
        points: [
          '<b>V<sub>L</sub></b> luôn phải đổi từ mL sang L bằng cách chia 1000 (ví dụ 300 mL = 0,3 L).',
          '<b>m<sub>dd</sub> = D · V<sub>mL</sub></b> (khối lượng riêng D tính bằng g/mL) và <b>m<sub>dd</sub> = m<sub>ct</sub> + m<sub>dung môi</sub></b>.',
          'Khi pha loãng hoặc trộn dung dịch, lượng chất tan bảo toàn: <b>n<sub>sau</sub> = n<sub>trước</sub></b>.',
        ],
        trap: 'Hay quên đổi 24,79 L/mol khi gặp chữ (đkc) hoặc quên chia 1000 cho thể tích mL.',
      },
      {
        heading: '2. Bảo toàn khối lượng & tính nhanh muối',
        points: [
          '<b>Bảo toàn khối lượng:</b> Tổng khối lượng chất tham gia bằng tổng khối lượng sản phẩm.',
          'Kim loại tác dụng H<sub>2</sub>SO<sub>4</sub> loãng sinh H<sub>2</sub>: <b>m<sub>muối</sub> = m<sub>KL</sub> + 96 · n<sub>H2</sub></b>.',
          'Đọc đúng khối lượng mol hay dùng: H<sub>2</sub>O (18), CO<sub>2</sub> (44), SO<sub>2</sub> (64), H<sub>2</sub>SO<sub>4</sub> (98), BaSO<sub>4</sub> (233), HNO<sub>3</sub> (63), NH<sub>3</sub> (17).',
        ],
      },
    ],
    equations: [
      { label: 'Chuyển đổi nhanh C% và C<sub>M</sub>', eq: 'C<sub>M</sub> = (10 · D · C%) / M' },
      { label: 'Hiệu suất phản ứng', eq: 'H% = (n<sub>thực tế</sub> / n<sub>lý thuyết</sub>) · 100%  (tính chất phản ứng cần chia H, tính sản phẩm nhân H)' },
    ],
    quickChecks: [
      {
        id: 'h0-1-c1',
        q: 'Số mol của 4,958 L khí SO<sub>2</sub> ở điều kiện chuẩn (25°C, 1 bar) là',
        opts: ['0,1 mol.', '0,2 mol.', '0,22 mol.', '0,5 mol.'],
        ans: 1,
        exp: 'n = 4,958 / 24,79 = 0,2 mol.',
      },
      {
        id: 'h0-1-c2',
        q: 'Số mol Na<sub>2</sub>SO<sub>4</sub> trong 250 mL dung dịch 0,4M là',
        opts: ['0,1 mol.', '1,0 mol.', '0,01 mol.', '0,16 mol.'],
        ans: 0,
        exp: 'Đổi 250 mL = 0,25 L ⇒ n = 0,4 × 0,25 = 0,1 mol.',
      },
    ],
    summaryTip: 'Luôn kiểm tra đơn vị (L vs mL, g vs tấn) và hằng số 24,79 trước khi bấm máy tính.',
  },
  {
    id: 'h0-2',
    chapterId: 'ch0',
    order: 2,
    code: '0.2',
    semester: 0,
    title: 'Cấu hình electron & vị trí trong bảng tuần hoàn',
    subtitle: 'Từ số hiệu nguyên tử Z suy ra chu kì, nhóm, số e độc thân và tính chất',
    estimatedMinutes: 10,
    objectives: [
      'Viết đúng cấu hình electron cho các nguyên tố thường gặp lớp 11 (C, N, O, Na, Mg, Al, S, Cl).',
      'Xác định nhanh số electron lớp ngoài cùng và số e độc thân ở trạng thái cơ bản.',
    ],
    warmup: {
      id: 'h0-2-w',
      q: 'Nguyên tố Nitrogen (Z = 7) có cấu hình electron là',
      opts: ['1s<sup>2</sup>2s<sup>2</sup>2p<sup>3</sup>.', '1s<sup>2</sup>2s<sup>2</sup>2p<sup>5</sup>.', '1s<sup>2</sup>2s<sup>2</sup>2p<sup>4</sup>.', '1s<sup>2</sup>2s<sup>2</sup>2p<sup>6</sup>3s<sup>1</sup>.'],
      ans: 0,
      exp: 'Tổng số e = 2 + 2 + 3 = 7 → chu kì 2, nhóm VA, có 3 electron độc thân ở phân lớp 2p.',
    },
    sections: [
      {
        heading: '1. Quy tắc xác định vị trí nguyên tố nhóm A',
        keyRule: 'Ô nguyên tố = Z  |  Chu kì = số lớp electron  |  Nhóm A = số electron lớp ngoài cùng',
        points: [
          '<b>Thứ tự mức năng lượng:</b> 1s → 2s → 2p → 3s → 3p → 4s → 3d.',
          '<b>Quy tắc Hund:</b> Electron điền vào từng orbital (ô lượng tử) độc thân trước rồi mới ghép đôi.',
          '<b>C (Z=6):</b> 1s<sup>2</sup>2s<sup>2</sup>2p<sup>2</sup> (4e hóa trị → luôn có hóa trị IV trong hợp chất hữu cơ).',
          '<b>S (Z=16):</b> 1s<sup>2</sup>2s<sup>2</sup>2p<sup>6</sup>3s<sup>2</sup>3p<sup>4</sup> (3p có 3 orbital → 1 cặp + 2e độc thân).',
        ],
        trap: 'Đừng nhầm số electron lớp ngoài cùng (6 với S) với số electron độc thân (2 với S).',
      },
    ],
    equations: [
      { label: 'Liên kết cộng hóa trị điển hình', eq: 'N ≡ N (liên kết ba, 945 kJ/mol)  |  C = C  |  C ≡ C  |  C = O' },
    ],
    quickChecks: [
      {
        id: 'h0-2-c1',
        q: 'Nguyên tử Oxygen (Z = 8) có bao nhiêu electron lớp ngoài cùng?',
        opts: ['2.', '4.', '6.', '8.'],
        ans: 2,
        exp: 'Cấu hình 1s<sup>2</sup>2s<sup>2</sup>2p<sup>4</sup> → lớp ngoài cùng (lớp 2) có 2 + 4 = 6 electron.',
      },
      {
        id: 'h0-2-c2',
        q: 'Số electron độc thân của N (Z = 7) ở trạng thái cơ bản là',
        opts: ['1.', '2.', '3.', '5.'],
        ans: 2,
        exp: 'Phân lớp 2p<sup>3</sup> có 3 orbital, mỗi orbital chứa 1 electron độc thân.',
      },
    ],
    summaryTip: 'Nắm vững Z = 6 (C), 7 (N), 8 (O), 16 (S), 17 (Cl) giúp giải quyết hầu hết câu cấu tạo nguyên tử lớp 11.',
  },
  {
    id: 'h0-3',
    chapterId: 'ch0',
    order: 3,
    code: '0.3',
    semester: 0,
    title: 'Số oxi hóa & cân bằng phản ứng oxi hóa – khử',
    subtitle: 'Phân biệt nhanh chất khử, chất oxi hóa và kỹ thuật bảo toàn electron',
    estimatedMinutes: 12,
    objectives: [
      'Xác định chính xác số oxi hóa của N, S, C, Fe trong mọi hợp chất và ion.',
      'Dùng câu nhớ "Khử tăng – O giảm" và bảo toàn electron để cân bằng nhanh HNO<sub>3</sub>, H<sub>2</sub>SO<sub>4</sub> đặc.',
    ],
    warmup: {
      id: 'h0-3-w',
      q: 'Số oxi hóa của N trong ion NO<sub>3</sub><sup>-</sup> là',
      opts: ['+3.', '+4.', '+5.', '-3.'],
      ans: 2,
      exp: 'x + 3×(-2) = -1 ⇒ x = +5.',
    },
    sections: [
      {
        heading: '1. Quy tắc tính số oxi hóa',
        keyRule: 'Tổng số oxi hóa: phân tử trung hòa = 0  |  ion đa nguyên tử = điện tích ion',
        points: [
          'Đơn chất (N<sub>2</sub>, O<sub>2</sub>, S, Cu) luôn bằng <b>0</b>.',
          'Trong hầu hết hợp chất: <b>H = +1</b>, <b>O = -2</b>, kim loại kiềm (Na, K) = +1, kiềm thổ (Mg, Ca, Ba) = +2.',
          '<b>Khử tăng – O giảm:</b> Chất có số oxi hóa TĂNG là <b>chất khử</b> (bị oxi hóa); GIẢM là <b>chất oxi hóa</b> (bị khử).',
        ],
        trap: 'Cẩn thận câu hỏi đánh tráo giữa "chất oxi hóa" và "chất bị oxi hóa" (chất bị oxi hóa = chất khử).',
      },
      {
        heading: '2. Bảo toàn electron (tính siêu nhanh)',
        keyRule: '∑ n<sub>e nhường</sub> = ∑ n<sub>e nhận</sub>',
        points: [
          'Cu → Cu<sup>2+</sup> + 2e ; Fe → Fe<sup>3+</sup> + 3e (trong HNO<sub>3</sub>, H<sub>2</sub>SO<sub>4</sub> đặc dư).',
          'N<sup>+5</sup> + 1e → NO<sub>2</sub> ; N<sup>+5</sup> + 3e → NO ; S<sup>+6</sup> + 2e → SO<sub>2</sub>.',
        ],
      },
    ],
    equations: [
      { label: 'Thăng bằng e với HNO<sub>3</sub> loãng', eq: '3Cu + 8HNO<sub>3</sub> → 3Cu(NO<sub>3</sub>)<sub>2</sub> + 2NO↑ + 4H<sub>2</sub>O' },
      { label: 'Thăng bằng e với H<sub>2</sub>SO<sub>4</sub> đặc', eq: 'Cu + 2H<sub>2</sub>SO<sub>4</sub> (đặc, t°) → CuSO<sub>4</sub> + SO<sub>2</sub>↑ + 2H<sub>2</sub>O' },
    ],
    quickChecks: [
      {
        id: 'h0-3-c1',
        q: 'Số oxi hóa của S trong SO<sub>2</sub> và H<sub>2</sub>SO<sub>4</sub> lần lượt là',
        opts: ['+2 và +4.', '+4 và +6.', '-2 và +6.', '+4 và +4.'],
        ans: 1,
        exp: 'SO<sub>2</sub>: x + 2(-2) = 0 ⇒ +4. H<sub>2</sub>SO<sub>4</sub>: 2(+1) + x + 4(-2) = 0 ⇒ +6.',
      },
      {
        id: 'h0-3-c2',
        q: 'Trong phản ứng 4NH<sub>3</sub> + 3O<sub>2</sub> → 2N<sub>2</sub> + 6H<sub>2</sub>O, NH<sub>3</sub> đóng vai trò là',
        opts: ['chất oxi hóa.', 'chất khử.', 'vừa khử vừa oxi hóa.', 'chất xúc tác.'],
        ans: 1,
        exp: 'N tăng số oxi hóa từ -3 lên 0 → NH<sub>3</sub> là chất khử.',
      },
    ],
    summaryTip: 'Nhớ mẹo ngắn: "Khử tăng cho (e), O giảm nhận (e)" — áp dụng đúng cả vô cơ và hữu cơ.',
  },
  {
    id: 'h0-4',
    chapterId: 'ch0',
    order: 4,
    code: '0.4',
    semester: 0,
    title: 'Acid – Base – Muối & phản ứng trao đổi ion',
    subtitle: 'Điều kiện xảy ra phản ứng trong dung dịch và thuốc thử nhận biết nhanh',
    estimatedMinutes: 10,
    objectives: [
      'Phân biệt acid mạnh / yếu, base mạnh / yếu và cách viết phương trình ion rút gọn.',
      'Thuộc bảng nhận biết ion NH<sub>4</sub><sup>+</sup>, SO<sub>4</sub><sup>2-</sup>, CO<sub>3</sub><sup>2-</sup>, Cl<sup>-</sup>.',
    ],
    warmup: {
      id: 'h0-4-w',
      q: 'Phản ứng nào sau đây là phản ứng trao đổi ion xảy ra được trong dung dịch?',
      opts: ['NaCl + KNO<sub>3</sub>.', 'Na<sub>2</sub>SO<sub>4</sub> + BaCl<sub>2</sub>.', 'NaCl + H<sub>2</sub>SO<sub>4</sub> loãng.', 'KOH + NaCl.'],
      ans: 1,
      exp: 'Na<sub>2</sub>SO<sub>4</sub> + BaCl<sub>2</sub> tạo kết tủa trắng BaSO<sub>4</sub>↓ nên phản ứng xảy ra.',
    },
    sections: [
      {
        heading: '1. Điều kiện phản ứng trao đổi ion',
        keyRule: 'Phải tạo ít nhất 1 trong 3: Kết tủa (↓)  |  Chất khí (↑)  |  Chất điện li yếu (H<sub>2</sub>O, acid yếu...)',
        points: [
          '<b>Acid mạnh:</b> HCl, HBr, HI, HNO<sub>3</sub>, H<sub>2</sub>SO<sub>4</sub>.',
          '<b>Base mạnh (kiềm tan):</b> NaOH, KOH, Ba(OH)<sub>2</sub>, Ca(OH)<sub>2</sub>.',
          '<b>Thuốc thử vàng:</b> Ba<sup>2+</sup> nhận biết SO<sub>4</sub><sup>2-</sup> (BaSO<sub>4</sub>↓ trắng); OH<sup>-</sup> đun nóng nhận biết NH<sub>4</sub><sup>+</sup> (khí NH<sub>3</sub> mùi khai); H<sup>+</sup> nhận biết CO<sub>3</sub><sup>2-</sup> (khí CO<sub>2</sub>↑).',
        ],
        trap: 'Tất cả muối Na<sup>+</sup>, K<sup>+</sup>, NH<sub>4</sub><sup>+</sup> và NO<sub>3</sub><sup>-</sup> đều TAN trong nước.',
      },
    ],
    equations: [
      { label: 'Phương trình ion rút gọn trung hòa', eq: 'H<sup>+</sup> + OH<sup>-</sup> → H<sub>2</sub>O' },
      { label: 'Nhận biết sulfate & ammonium', eq: 'Ba<sup>2+</sup> + SO<sub>4</sub><sup>2-</sup> → BaSO<sub>4</sub>↓ (trắng)  |  NH<sub>4</sub><sup>+</sup> + OH<sup>-</sup> —(t°)→ NH<sub>3</sub>↑ + H<sub>2</sub>O' },
    ],
    quickChecks: [
      {
        id: 'h0-4-c1',
        q: 'Ion nào sau đây KHÔNG tạo kết tủa với ion SO<sub>4</sub><sup>2-</sup>?',
        opts: ['Ba<sup>2+</sup>.', 'K<sup>+</sup>.', 'Ag<sup>+</sup> (đặc).', 'Ca<sup>2+</sup> (đặc).'],
        ans: 1,
        exp: 'K<sub>2</sub>SO<sub>4</sub> tan hoàn toàn trong nước.',
      },
      {
        id: 'h0-4-c2',
        q: 'Khí sinh ra khi cho H<sub>2</sub>SO<sub>4</sub> loãng vào Na<sub>2</sub>CO<sub>3</sub> là',
        opts: ['SO<sub>2</sub>.', 'H<sub>2</sub>.', 'CO<sub>2</sub>.', 'O<sub>2</sub>.'],
        ans: 2,
        exp: 'CO<sub>3</sub><sup>2-</sup> + 2H<sup>+</sup> → CO<sub>2</sub>↑ + H<sub>2</sub>O.',
      },
    ],
    summaryTip: 'Viết phương trình ion rút gọn giúp nhìn ra ngay bản chất phản ứng mà không bị rối bởi ion khán giả.',
  },
  {
    id: 'h0-5',
    chapterId: 'ch0',
    order: 5,
    code: '0.5',
    semester: 0,
    title: 'Đọc tên IUPAC & đồng phân hóa học hữu cơ cơ bản',
    subtitle: 'Thuộc 10 tiền tố mạch carbon (meth–dec) để làm chủ toàn bộ HK II',
    estimatedMinutes: 10,
    objectives: [
      'Ghi nhớ tiền tố chỉ số nguyên tử carbon từ C1 đến C10.',
      'Nắm chắc quy tắc chọn mạch chính và đánh số theo danh pháp thay thế IUPAC.',
    ],
    warmup: {
      id: 'h0-5-w',
      q: 'Tiền tố IUPAC tương ứng với mạch chính có 4 nguyên tử carbon là',
      opts: ['prop-.', 'but-.', 'pent-.', 'eth-.'],
      ans: 1,
      exp: 'C1: meth-, C2: eth-, C3: prop-, C4: but-, C5: pent-.',
    },
    sections: [
      {
        heading: '1. Bảng 10 tiền tố mạch carbon (Bắt buộc thuộc)',
        keyRule: '1: meth · 2: eth · 3: prop · 4: but · 5: pent · 6: hex · 7: hept · 8: oct · 9: non · 10: dec',
        points: [
          '<b>Bước 1:</b> Chọn mạch dài nhất chứa nhóm chức hoặc liên kết bội làm mạch chính.',
          '<b>Bước 2:</b> Đánh số từ đầu gần <b>nhóm chức → liên kết bội → nhánh</b> nhất.',
          '<b>Bước 3:</b> Tên gọi = [Số chỉ vị trí – Tên nhánh] + [Tên mạch chính] + [Vị trí – Hậu tố đặc trưng].',
        ],
        trap: 'Hậu tố quyết định loại chất: -ane (no), -ene (nối đôi), -yne (nối ba), -ol (alcohol), -al (aldehyde), -one (ketone), -oic acid (carboxylic acid).',
      },
    ],
    equations: [
      { label: 'Ví dụ danh pháp thay thế', eq: 'CH<sub>3</sub>-CH<sub>2</sub>-OH (ethanol)  |  CH<sub>3</sub>-CH(CH<sub>3</sub>)-CH<sub>3</sub> (2-methylpropane)' },
    ],
    quickChecks: [
      {
        id: 'h0-5-c1',
        q: 'Chất có hậu tố "-ol" thuộc loại hợp chất nào?',
        opts: ['Alkene.', 'Alcohol.', 'Aldehyde.', 'Carboxylic acid.'],
        ans: 1,
        exp: 'Alcohol dùng hậu tố -ol (ví dụ methanol, ethanol).',
      },
      {
        id: 'h0-5-c2',
        q: 'Số lượng liên kết cộng hóa trị của nguyên tử carbon trong hợp chất hữu cơ luôn là',
        opts: ['2.', '3.', '4.', '6.'],
        ans: 2,
        exp: 'Carbon luôn có hóa trị IV (4 liên kết xung quanh).',
      },
    ],
    summaryTip: 'Thuộc 5 tiền tố đầu (meth, eth, prop, but, pent) và 7 hậu tố là đủ giải hơn 90% bài đọc tên lớp 11.',
  },

  // ===================== CHƯƠNG 1: CÂN BẰNG HÓA HỌC (BÀI 1–3) =====================
  {
    id: 'b1',
    chapterId: 'ch1',
    order: 1,
    code: 'Bài 1',
    semester: 1,
    title: 'Khái niệm về cân bằng hóa học',
    subtitle: 'Phản ứng thuận nghịch, hằng số K<sub>C</sub> và nguyên lí Le Chatelier',
    estimatedMinutes: 15,
    objectives: [
      'Trình bày được trạng thái cân bằng động (v<sub>thuận</sub> = v<sub>nghịch</sub> ≠ 0).',
      'Viết được biểu thức K<sub>C</sub> và dự đoán chiều chuyển dịch cân bằng khi đổi T, p, C.',
    ],
    warmup: {
      id: 'b1-w',
      q: 'Tại trạng thái cân bằng hóa học của phản ứng thuận nghịch, điều nào đúng?',
      opts: ['Phản ứng dừng lại hoàn toàn.', 'v<sub>thuận</sub> = v<sub>nghịch</sub> ≠ 0.', 'Nồng độ chất đầu luôn bằng sản phẩm.', 'Áp suất luôn bằng 1 bar.'],
      ans: 1,
      exp: 'Cân bằng hóa học là cân bằng động: phản ứng vẫn xảy ra ở cả 2 chiều với tốc độ bằng nhau.',
    },
    sections: [
      {
        heading: '1. Hằng số cân bằng K<sub>C</sub>',
        keyRule: 'aA + bB ⇌ cC + dD  ⇒  K<sub>C</sub> = ([C]<sup>c</sup> · [D]<sup>d</sup>) / ([A]<sup>a</sup> · [B]<sup>b</sup>)',
        points: [
          'K<sub>C</sub> <b>chỉ phụ thuộc vào nhiệt độ</b> và bản chất phản ứng.',
          '<b>KHÔNG đưa chất rắn (s)</b> và chất lỏng nguyên chất (như H<sub>2</sub>O ở trạng thái lỏng) vào biểu thức K<sub>C</sub>.',
          'Giá trị K<sub>C</sub> càng lớn thì phản ứng thuận xảy ra càng nhiều.',
        ],
        trap: 'Hay quên bỏ chất rắn (như CaCO<sub>3</sub>, C, Fe) khỏi biểu thức K<sub>C</sub>.',
      },
      {
        heading: '2. Nguyên lí chuyển dịch cân bằng Le Chatelier',
        points: [
          '<b>Tăng nồng độ chất A</b> → cân bằng chuyển dịch theo chiều <b>làm giảm A</b>.',
          '<b>Tăng nhiệt độ</b> → chuyển dịch theo chiều <b>thu nhiệt (Δ<sub>r</sub>H &gt; 0)</b>; giảm T → chiều tỏa nhiệt (Δ<sub>r</sub>H &lt; 0).',
          '<b>Tăng áp suất chung</b> → chuyển dịch theo chiều <b>giảm tổng số mol khí</b> (nếu Δn<sub>khí</sub> = 0 thì áp suất không ảnh hưởng).',
          '<b>Chất xúc tác:</b> KHÔNG làm chuyển dịch cân bằng, chỉ giúp phản ứng đạt cân bằng nhanh hơn.',
        ],
      },
    ],
    equations: [
      { label: 'Tổng hợp ammonia (Haber–Bosch)', eq: 'N<sub>2</sub>(g) + 3H<sub>2</sub>(g) ⇌ 2NH<sub>3</sub>(g), Δ<sub>r</sub>H°<sub>298</sub> = -91,8 kJ' },
      { label: 'Cân bằng nhiệt phân đá vôi (loại chất rắn)', eq: 'CaCO<sub>3</sub>(s) ⇌ CaO(s) + CO<sub>2</sub>(g)  ⇒  K<sub>C</sub> = [CO<sub>2</sub>]' },
    ],
    quickChecks: [
      {
        id: 'b1-c1',
        q: 'Yếu tố nào sau đây KHÔNG làm chuyển dịch cân bằng hóa học?',
        opts: ['Nhiệt độ.', 'Áp suất (khi Δn<sub>khí</sub> ≠ 0).', 'Nồng độ.', 'Chất xúc tác.'],
        ans: 3,
        exp: 'Chất xúc tác làm tăng tốc độ thuận và nghịch như nhau nên không làm dịch chuyển cân bằng.',
      },
      {
        id: 'b1-c2',
        q: 'Với N<sub>2</sub> + 3H<sub>2</sub> ⇌ 2NH<sub>3</sub> (Δ<sub>r</sub>H &lt; 0), để tăng hiệu suất tạo NH<sub>3</sub> cần',
        opts: ['tăng nhiệt độ, giảm áp suất.', 'giảm nhiệt độ thích hợp, tăng áp suất.', 'thêm xúc tác để dịch chuyển cân bằng.', 'giảm nồng độ N<sub>2</sub>.'],
        ans: 1,
        exp: 'Chiều thuận tỏa nhiệt (ưu tiên T không quá cao) và giảm số mol khí (4 → 2, ưu tiên p cao).',
      },
    ],
    summaryTip: 'Nhớ quy tắc "Phản ứng chống lại sự thay đổi": tăng gì cân bằng chạy theo chiều làm giảm cái đó.',
  },
  {
    id: 'b2',
    chapterId: 'ch1',
    order: 2,
    code: 'Bài 2',
    semester: 1,
    title: 'Cân bằng trong dung dịch nước',
    subtitle: 'Sự điện li, thuyết Brønsted–Lowry, pH, sự thủy phân ion và chuẩn độ',
    estimatedMinutes: 15,
    objectives: [
      'Phân biệt chất điện li mạnh, yếu, không điện li; acid và base theo Brønsted–Lowry.',
      'Tính nhanh pH của dung dịch acid mạnh / base mạnh và bài toán chuẩn độ.',
    ],
    warmup: {
      id: 'b2-w',
      q: 'Dung dịch HCl có nồng độ 0,01 M có giá trị pH bằng',
      opts: ['1.', '2.', '12.', '13.'],
      ans: 1,
      exp: '[H<sup>+</sup>] = 0,01 = 10<sup>-2</sup> M ⇒ pH = -lg(10<sup>-2</sup>) = 2.',
    },
    sections: [
      {
        heading: '1. Thuyết acid–base Brønsted–Lowry',
        keyRule: 'Acid: chất cho proton (H<sup>+</sup>)  |  Base: chất nhận proton (H<sup>+</sup>)',
        points: [
          '<b>Chất điện li mạnh</b> (mũi tên 1 chiều →): HCl, HNO<sub>3</sub>, H<sub>2</sub>SO<sub>4</sub>, NaOH, KOH, hầu hết muối tan.',
          '<b>Chất điện li yếu</b> (mũi tên 2 chiều ⇌): CH<sub>3</sub>COOH, HF, H<sub>2</sub>CO<sub>3</sub>, NH<sub>3</sub>, H<sub>2</sub>O.',
          '<b>Chất không điện li:</b> đường saccharose, ethanol, benzene.',
        ],
      },
      {
        heading: '2. Thang pH và chuẩn độ acid–base',
        keyRule: 'pH = -lg[H<sup>+</sup>]  |  pH + pOH = 14 (ở 25°C)  |  Chuẩn độ 1:1: C<sub>a</sub>·V<sub>a</sub> = C<sub>b</sub>·V<sub>b</sub>',
        points: [
          '<b>Môi trường:</b> pH &lt; 7 (acid), pH = 7 (trung tính), pH &gt; 7 (base).',
          '<b>Chỉ thị:</b> Quỳ tím (acid đỏ, base xanh); Phenolphthalein (base hồng, acid/trung tính không màu).',
          '<b>Thủy phân muối:</b> Na<sub>2</sub>CO<sub>3</sub> tạo môi trường base (pH &gt; 7); FeCl<sub>3</sub>, AlCl<sub>3</sub>, NH<sub>4</sub>Cl tạo môi trường acid (pH &lt; 7).',
        ],
        trap: 'Với dung dịch base như NaOH 0,01 M thì pOH = 2 ⇒ pH = 14 - 2 = 12 (đừng kết luận pH = 2).',
      },
    ],
    equations: [
      { label: 'Sự điện li của nước', eq: 'H<sub>2</sub>O ⇌ H<sup>+</sup> + OH<sup>-</sup>  ([H<sup>+</sup>]·[OH<sup>-</sup>] = 10<sup>-14</sup> ở 25°C)' },
      { label: 'NH<sub>3</sub> là base Brønsted–Lowry', eq: 'NH<sub>3</sub> + H<sub>2</sub>O ⇌ NH<sub>4</sub><sup>+</sup> + OH<sup>-</sup>' },
    ],
    quickChecks: [
      {
        id: 'b2-c1',
        q: 'Dung dịch NaOH 0,001 M có pH (ở 25°C) là',
        opts: ['3.', '7.', '11.', '13.'],
        ans: 2,
        exp: '[OH<sup>-</sup>] = 10<sup>-3</sup> ⇒ pOH = 3 ⇒ pH = 14 - 3 = 11.',
      },
      {
        id: 'b2-c2',
        q: 'Chuẩn độ 20 mL dung dịch HCl cần đúng 25 mL dung dịch NaOH 0,1 M. Nồng độ HCl là',
        opts: ['0,08 M.', '0,10 M.', '0,125 M.', '0,20 M.'],
        ans: 2,
        exp: 'C<sub>HCl</sub> = (0,1 × 25) / 20 = 0,125 M.',
      },
    ],
    summaryTip: 'Nhớ nhanh: Muối của "mạnh thắng yếu" (gốc mạnh quyết định môi trường acid hay base).',
  },
  {
    id: 'b3',
    chapterId: 'ch1',
    order: 3,
    code: 'Bài 3',
    semester: 1,
    title: 'Ôn tập chương 1 · Cân bằng hóa học',
    subtitle: 'Hệ thống hóa K<sub>C</sub>, Le Chatelier, pH và bài tập chuẩn độ tổng hợp',
    estimatedMinutes: 12,
    isReview: true,
    objectives: [
      'Tổng hợp toàn bộ công thức và bẫy trắc nghiệm thường gặp của Chương 1.',
      'Giải thành thạo bài toán K<sub>C</sub>, pH và chuẩn độ.',
    ],
    warmup: {
      id: 'b3-w',
      q: 'Dung dịch muối nào sau đây làm quỳ tím chuyển màu xanh?',
      opts: ['NaCl.', 'NH<sub>4</sub>Cl.', 'Na<sub>2</sub>CO<sub>3</sub>.', 'AlCl<sub>3</sub>.'],
      ans: 2,
      exp: 'Na<sub>2</sub>CO<sub>3</sub> tạo từ base mạnh (NaOH) và acid yếu (H<sub>2</sub>CO<sub>3</sub>) → pH &gt; 7.',
    },
    sections: [
      {
        heading: 'Checklist kiến thức Chương 1',
        keyRule: 'K<sub>C</sub> chỉ đổi theo T  |  pH = -lg[H<sup>+</sup>]  |  Δ<sub>r</sub>H &lt; 0: tỏa nhiệt',
        points: [
          'Cân bằng động: v<sub>thuận</sub> = v<sub>nghịch</sub> ≠ 0; nồng độ không đổi theo thời gian.',
          'Tính K<sub>C</sub> bỏ chất rắn và dung môi lỏng; đơn vị thường lược bỏ ở bài THPT.',
          'Chuẩn độ đọc thể tích ở điểm tương đương khi phenolphthalein vừa chuyển hồng nhạt bền 30 giây.',
        ],
      },
    ],
    equations: [
      { label: 'Cân bằng este/khí', eq: 'H<sub>2</sub>(g) + I<sub>2</sub>(g) ⇌ 2HI(g)  (Δn = 0 ⇒ p không làm dịch chuyển)' },
    ],
    quickChecks: [
      {
        id: 'b3-c1',
        q: 'Trộn 100 mL H<sub>2</sub>SO<sub>4</sub> 0,05 M với nước thu được 1 L dung dịch. Giá trị pH là',
        opts: ['1.', '2.', '3.', '13.'],
        ans: 1,
        exp: 'n<sub>H+</sub> = 2 × 0,1 × 0,05 = 0,01 mol ⇒ [H<sup>+</sup>] = 0,01 M ⇒ pH = 2.',
      },
    ],
    summaryTip: 'Hoàn thành Bài 3 trước khi chuyển sang Chương 2 (Nitrogen – Sulfur) sẽ nắm chắc K<sub>C</sub> trong bài tập NH<sub>3</sub>.',
  },

  // ===================== CHƯƠNG 2: NITROGEN – SULFUR (BÀI 4–9) =====================
  {
    id: 'b4',
    chapterId: 'ch2',
    order: 4,
    code: 'Bài 4',
    semester: 1,
    title: 'Nitrogen',
    subtitle: 'Cấu tạo liên kết ba N ≡ N, tính trơ ở nhiệt độ thường và ứng dụng',
    estimatedMinutes: 12,
    objectives: [
      'Giải thích vì sao N<sub>2</sub> kém hoạt động ở nhiệt độ thường.',
      'Viết phương trình thể hiện tính oxi hóa và tính khử của N<sub>2</sub>.',
    ],
    warmup: {
      id: 'b4-w',
      q: 'Trong khí quyển Trái Đất, khí nitrogen chiếm khoảng',
      opts: ['21% thể tích.', '78% thể tích.', '50% thể tích.', '1% thể tích.'],
      ans: 1,
      exp: 'Không khí khô chứa khoảng 78% N<sub>2</sub>, 21% O<sub>2</sub> và 1% các khí khác.',
    },
    sections: [
      {
        heading: '1. Cấu tạo & tính chất vật lí',
        keyRule: 'N<sub>2</sub>: N ≡ N (E<sub>b</sub> = 945 kJ/mol) → trơ ở nhiệt độ thường',
        points: [
          'Z = 7 (1s<sup>2</sup>2s<sup>2</sup>2p<sup>3</sup>), chu kì 2, nhóm VA. Trong hợp chất có số oxi hóa -3, +1, +2, +3, +4, +5.',
          'Chất khí không màu, không mùi, không duy trì sự cháy/hô hấp, ít tan trong nước → thu bằng phương pháp <b>dời nước</b>.',
        ],
      },
      {
        heading: '2. Tính chất hóa học',
        points: [
          '<b>Tính oxi hóa:</b> Tác dụng H<sub>2</sub> (tạo NH<sub>3</sub>), kim loại (Li ở nhiệt độ thường tạo Li<sub>3</sub>N).',
          '<b>Tính khử:</b> Tác dụng O<sub>2</sub> ở ~3000°C hoặc có tia lửa điện (sấm chớp) tạo NO.',
          '<b>Ứng dụng:</b> Tạo khí quyển trơ bảo quản thực phẩm/mẫu sinh học, sản xuất NH<sub>3</sub>.',
        ],
      },
    ],
    equations: [
      { label: 'Tính oxi hóa', eq: 'N<sub>2</sub> + 3H<sub>2</sub> ⇌ 2NH<sub>3</sub> (t°, p, xt Fe)' },
      { label: 'Tính khử (sấm chớp)', eq: 'N<sub>2</sub> + O<sub>2</sub> ⇌ 2NO (3000°C / tia lửa điện)' },
    ],
    quickChecks: [
      {
        id: 'b4-c1',
        q: 'Phản ứng chứng minh N<sub>2</sub> thể hiện tính khử là',
        opts: ['N<sub>2</sub> + 3H<sub>2</sub> ⇌ 2NH<sub>3</sub>.', 'N<sub>2</sub> + O<sub>2</sub> ⇌ 2NO.', 'N<sub>2</sub> + 6Li → 2Li<sub>3</sub>N.', 'N<sub>2</sub> + 3Mg → Mg<sub>3</sub>N<sub>2</sub>.'],
        ans: 1,
        exp: 'Số oxi hóa N tăng từ 0 lên +2.',
      },
    ],
    summaryTip: 'N<sub>2</sub> có liên kết ba bền vững → nhiệt độ thường rất trơ, nhiệt độ cao vừa khử vừa oxi hóa.',
  },
  {
    id: 'b5',
    chapterId: 'ch2',
    order: 5,
    code: 'Bài 5',
    semester: 1,
    title: 'Ammonia – Muối ammonium',
    subtitle: 'Cấu tạo chóp tam giác, tính base yếu, tính khử mạnh và nhiệt phân muối NH<sub>4</sub><sup>+</sup>',
    estimatedMinutes: 15,
    objectives: [
      'Giải thích tính tan rất tốt, tính base và tính khử của NH<sub>3</sub>.',
      'Nhận biết ion NH<sub>4</sub><sup>+</sup> và thuộc bẫy nhiệt phân NH<sub>4</sub>NO<sub>2</sub>, NH<sub>4</sub>NO<sub>3</sub>.',
    ],
    warmup: {
      id: 'b5-w',
      q: 'Nhỏ vài giọt phenolphthalein vào dung dịch NH<sub>3</sub>, dung dịch chuyển màu gì?',
      opts: ['Không màu.', 'Xanh lam.', 'Hồng.', 'Vàng.'],
      ans: 2,
      exp: 'Dung dịch NH<sub>3</sub> có môi trường base yếu (OH<sup>-</sup>) nên làm phenolphthalein hóa hồng.',
    },
    sections: [
      {
        heading: '1. Ammonia (NH<sub>3</sub>)',
        keyRule: 'Hình chóp tam giác · Cặp e tự do trên N → base yếu · N(-3) → tính khử mạnh',
        points: [
          'Khí không màu, mùi khai xốc, nhẹ hơn không khí, tan rất tốt nhờ liên kết hydrogen với H<sub>2</sub>O.',
          'Quỳ tím ẩm hóa xanh; tạo khói trắng NH<sub>4</sub>Cl khi gặp khí HCl.',
        ],
      },
      {
        heading: '2. Muối ammonium (NH<sub>4</sub><sup>+</sup>)',
        points: [
          '<b>Nhận biết:</b> Tác dụng dung dịch kiềm đun nóng → khí mùi khai NH<sub>3</sub> làm xanh quỳ tím ẩm.',
          '<b>Nhiệt phân:</b> NH<sub>4</sub>Cl, NH<sub>4</sub>HCO<sub>3</sub> → tạo NH<sub>3</sub>. <b>Ngoại lệ:</b> NH<sub>4</sub>NO<sub>2</sub> → N<sub>2</sub>; NH<sub>4</sub>NO<sub>3</sub> → N<sub>2</sub>O.',
        ],
        trap: 'NH<sub>4</sub>NO<sub>2</sub> và NH<sub>4</sub>NO<sub>3</sub> KHÔNG sinh khí NH<sub>3</sub> khi nhiệt phân.',
      },
    ],
    equations: [
      { label: 'Cháy trong O<sub>2</sub>', eq: '4NH<sub>3</sub> + 3O<sub>2</sub> —(t°)→ 2N<sub>2</sub> + 6H<sub>2</sub>O' },
      { label: 'Nhận biết & nhiệt phân bẫy', eq: 'NH<sub>4</sub>Cl + NaOH —(t°)→ NaCl + NH<sub>3</sub>↑ + H<sub>2</sub>O  |  NH<sub>4</sub>NO<sub>3</sub> —(t°)→ N<sub>2</sub>O + 2H<sub>2</sub>O' },
    ],
    quickChecks: [
      {
        id: 'b5-c1',
        q: 'Nhiệt phân muối nào KHÔNG sinh ra khí NH<sub>3</sub>?',
        opts: ['NH<sub>4</sub>Cl.', 'NH<sub>4</sub>HCO<sub>3</sub>.', '(NH<sub>4</sub>)<sub>2</sub>CO<sub>3</sub>.', 'NH<sub>4</sub>NO<sub>3</sub>.'],
        ans: 3,
        exp: 'NH<sub>4</sub>NO<sub>3</sub> nhiệt phân cho N<sub>2</sub>O và H<sub>2</sub>O.',
      },
    ],
    summaryTip: 'Nhớ 3 từ khóa NH<sub>3</sub>: chóp tam giác – base yếu – khử mạnh. Luyện thêm ở tab 50 câu TN.',
  },
  {
    id: 'b6',
    chapterId: 'ch2',
    order: 6,
    code: 'Bài 6',
    semester: 1,
    title: 'Một số hợp chất của nitrogen với oxygen',
    subtitle: 'NO<sub>x</sub>, mưa acid, hiện tượng phú dưỡng và acid nitric (HNO<sub>3</sub>)',
    estimatedMinutes: 15,
    objectives: [
      'Nêu được nguồn gốc NO<sub>x</sub>, cơ chế gây mưa acid và hiện tượng phú dưỡng.',
      'Phân biệt tính acid mạnh và tính oxi hóa mạnh của HNO<sub>3</sub> (Au, Pt không tan; Fe, Al, Cr thụ động đặc nguội).',
    ],
    warmup: {
      id: 'b6-w',
      q: 'Màu sắc đặc trưng của khí NO<sub>2</sub> ở điều kiện thường là',
      opts: ['không màu.', 'nâu đỏ.', 'vàng lục.', 'trắng.'],
      ans: 1,
      exp: 'NO là khí không màu (hóa nâu trong không khí tạo NO<sub>2</sub> màu nâu đỏ).',
    },
    sections: [
      {
        heading: '1. Các oxide NO<sub>x</sub>, mưa acid & phú dưỡng',
        points: [
          '<b>Mưa acid:</b> Do SO<sub>2</sub> và NO<sub>x</sub> hòa tan trong nước mưa tạo H<sub>2</sub>SO<sub>4</sub>, HNO<sub>3</sub> (nước mưa có pH &lt; 5,6).',
          '<b>Hiện tượng phú dưỡng (Eutrophication):</b> Ao hồ dư thừa chất dinh dưỡng (N, P) → tảo nở hoa → thiếu O<sub>2</sub> → thủy sinh chết.',
        ],
      },
      {
        heading: '2. Nitric acid (HNO<sub>3</sub>)',
        keyRule: 'N ở mức +5 (cao nhất) → acid mạnh + chất oxi hóa rất mạnh',
        points: [
          '<b>Tính acid:</b> Tác dụng base, oxide base, muối carbonate (không đổi số oxi hóa).',
          '<b>Tính oxi hóa:</b> Tác dụng hầu hết kim loại (trừ <b>Au, Pt</b>), không giải phóng H<sub>2</sub> mà tạo NO<sub>2</sub>, NO, N<sub>2</sub>O, N<sub>2</sub>...',
          '<b>Thụ động hóa:</b> <b>Fe, Al, Cr</b> không phản ứng trong HNO<sub>3</sub> đặc, <b>nguội</b>.',
        ],
        trap: 'HNO<sub>3</sub> đặc nóng vẫn hòa tan tốt Fe, Al, Cr; chỉ nguội mới bị thụ động.',
      },
    ],
    equations: [
      { label: 'Chuyển hóa NO → NO<sub>2</sub> → HNO<sub>3</sub>', eq: '2NO + O<sub>2</sub> → 2NO<sub>2</sub>  |  4NO<sub>2</sub> + O<sub>2</sub> + 2H<sub>2</sub>O → 4HNO<sub>3</sub>' },
      { label: 'Cu với HNO<sub>3</sub> đặc & loãng', eq: 'Cu + 4HNO<sub>3</sub> (đặc) → Cu(NO<sub>3</sub>)<sub>2</sub> + 2NO<sub>2</sub>↑ + 2H<sub>2</sub>O  |  3Cu + 8HNO<sub>3</sub> (loãng) → 3Cu(NO<sub>3</sub>)<sub>2</sub> + 2NO↑ + 4H<sub>2</sub>O' },
    ],
    quickChecks: [
      {
        id: 'b6-c1',
        q: 'Nước mưa bị gọi là mưa acid khi có giá trị pH',
        opts: ['lớn hơn 7.', 'nhỏ hơn 5,6.', 'bằng 7.', 'từ 6,0 đến 7,0.'],
        ans: 1,
        exp: 'Nước mưa bình thường hòa tan CO<sub>2</sub> có pH ≈ 5,6; nhỏ hơn 5,6 là mưa acid.',
      },
    ],
    summaryTip: 'Nước mưa bình thường là 5,6 (nhờ CO<sub>2</sub>); thêm SO<sub>2</sub>/NO<sub>x</sub> tụt xuống dưới 5,6 thành mưa acid.',
  },
  {
    id: 'b7',
    chapterId: 'ch2',
    order: 7,
    code: 'Bài 7',
    semester: 1,
    title: 'Sulfur và sulfur dioxide',
    subtitle: 'Cấu tạo vòng S<sub>8</sub>, tính khử/oxi hóa của S và SO<sub>2</sub>',
    estimatedMinutes: 12,
    objectives: [
      'Nắm cấu tạo S<sub>8</sub>, tính chất vật lí và hai vai trò oxi hóa / khử của S.',
      'Giải thích cơ chế làm mất màu nước Br<sub>2</sub> và phản ứng với H<sub>2</sub>S của SO<sub>2</sub>.',
    ],
    warmup: {
      id: 'b7-w',
      q: 'Ở nhiệt độ thường, đơn chất sulfur tồn tại ở dạng phân tử vòng khép kín gồm',
      opts: ['2 nguyên tử.', '4 nguyên tử.', '6 nguyên tử.', '8 nguyên tử.'],
      ans: 3,
      exp: 'Phân tử sulfur ở nhiệt độ phòng là S<sub>8</sub>, màu vàng, không tan trong nước.',
    },
    sections: [
      {
        heading: '1. Đơn chất Sulfur (S)',
        points: [
          'Z = 16 (3s<sup>2</sup>3p<sup>4</sup>), chu kì 3, nhóm VIA. Không tan trong nước, tan tốt trong CS<sub>2</sub>.',
          '<b>Tính oxi hóa:</b> Tác dụng H<sub>2</sub>, kim loại (Fe, <b>Hg ở nhiệt độ thường</b>).',
          '<b>Tính khử:</b> Tác dụng O<sub>2</sub>, F<sub>2</sub>.',
        ],
      },
      {
        heading: '2. Sulfur dioxide (SO<sub>2</sub>)',
        points: [
          'Oxide acid, mùi hắc, độc, nguyên nhân chính gây mưa acid.',
          'Vừa khử (làm mất màu Br<sub>2</sub>) vừa oxi hóa (gặp H<sub>2</sub>S tạo kết tủa S vàng). Làm khô bằng <b>P<sub>2</sub>O<sub>5</sub></b>.',
        ],
      },
    ],
    equations: [
      { label: 'Tính khử của SO<sub>2</sub>', eq: 'SO<sub>2</sub> + Br<sub>2</sub> + 2H<sub>2</sub>O → H<sub>2</sub>SO<sub>4</sub> + 2HBr' },
      { label: 'Tính oxi hóa của SO<sub>2</sub>', eq: 'SO<sub>2</sub> + 2H<sub>2</sub>S → 3S↓ + 2H<sub>2</sub>O' },
    ],
    quickChecks: [
      {
        id: 'b7-c1',
        q: 'Chất rắn nào dùng để làm khô khí SO<sub>2</sub> ẩm?',
        opts: ['NaOH.', 'KOH.', 'CaO.', 'P<sub>2</sub>O<sub>5</sub>.'],
        ans: 3,
        exp: 'P<sub>2</sub>O<sub>5</sub> hút ẩm mạnh và không phản ứng với SO<sub>2</sub>.',
      },
    ],
    summaryTip: 'Nhớ mẹo: Xử lí thủy ngân (Hg) rơi vãi dùng bột sulfur (S) vì phản ứng xảy ra ngay ở nhiệt độ thường.',
  },
  {
    id: 'b8',
    chapterId: 'ch2',
    order: 8,
    code: 'Bài 8',
    semester: 1,
    title: 'Sulfuric acid và muối sulfate',
    subtitle: 'Tính háo nước, quy tắc pha loãng, phương pháp tiếp xúc và nhận biết SO<sub>4</sub><sup>2-</sup>',
    estimatedMinutes: 15,
    objectives: [
      'Phân biệt tính chất của H<sub>2</sub>SO<sub>4</sub> loãng và H<sub>2</sub>SO<sub>4</sub> đặc nóng.',
      'Trình bày 3 giai đoạn sản xuất theo phương pháp tiếp xúc và giải bài toán oleum.',
    ],
    warmup: {
      id: 'b8-w',
      q: 'Cách pha loãng H<sub>2</sub>SO<sub>4</sub> đặc đúng và an toàn là',
      opts: ['rót nhanh nước vào acid.', 'rót từ từ nước vào acid.', 'rót từ từ acid vào nước và khuấy đều.', 'rót nhanh acid vào nước.'],
      ans: 2,
      exp: 'H<sub>2</sub>SO<sub>4</sub> đặc tan tỏa nhiệt rất mạnh nên phải rót từ từ acid vào nước và khuấy nhẹ.',
    },
    sections: [
      {
        heading: '1. So sánh H<sub>2</sub>SO<sub>4</sub> loãng và đặc',
        points: [
          '<b>Loãng:</b> Acid mạnh, không tác dụng kim loại sau H (Cu, Ag, Au, Pt).',
          '<b>Đặc:</b> Tính <b>háo nước mạnh</b> (than hóa đường saccharose), oxi hóa mạnh (hòa tan Cu, C, KBr… trừ Au, Pt; thụ động hóa Fe, Al, Cr ở trạng thái đặc nguội).',
        ],
      },
      {
        heading: '2. Sản xuất & nhận biết muối sulfate',
        keyRule: 'FeS<sub>2</sub>/S → SO<sub>2</sub> → SO<sub>3</sub> → oleum (H<sub>2</sub>SO<sub>4</sub>·nSO<sub>3</sub>) → H<sub>2</sub>SO<sub>4</sub>',
        points: [
          'Hấp thụ SO<sub>3</sub> bằng <b>H<sub>2</sub>SO<sub>4</sub> 98%</b> (không dùng nước vì tạo sương mù acid).',
          'Nhận biết SO<sub>4</sub><sup>2-</sup> bằng dung dịch BaCl<sub>2</sub> → kết tủa trắng BaSO<sub>4</sub>.',
          'Thạch cao sống: <b>CaSO<sub>4</sub>·2H<sub>2</sub>O</b>.',
        ],
      },
    ],
    equations: [
      { label: 'Than hóa đường saccharose', eq: 'C<sub>12</sub>H<sub>22</sub>O<sub>11</sub> —(H<sub>2</sub>SO<sub>4</sub> đặc)→ 12C + 11H<sub>2</sub>O' },
      { label: 'Hòa tan oleum', eq: 'H<sub>2</sub>SO<sub>4</sub>·nSO<sub>3</sub> + nH<sub>2</sub>O → (n + 1)H<sub>2</sub>SO<sub>4</sub>' },
    ],
    quickChecks: [
      {
        id: 'b8-c1',
        q: 'Thuốc thử nhận biết ion SO<sub>4</sub><sup>2-</sup> là',
        opts: ['NaOH.', 'BaCl<sub>2</sub>.', 'HCl.', 'AgNO<sub>3</sub>.'],
        ans: 1,
        exp: 'Tạo kết tủa trắng BaSO<sub>4</sub> không tan trong acid mạnh.',
      },
    ],
    summaryTip: 'Ôn trọn gói 50 TN + 4 Đ/S + 8 TLN + 2 chuỗi phản ứng của Chương 2 ngay tại tab Luyện & Tự luận.',
  },
  {
    id: 'b9',
    chapterId: 'ch2',
    order: 9,
    code: 'Bài 9',
    semester: 1,
    title: 'Ôn tập chương 2 · Nitrogen – Sulfur',
    subtitle: 'Tổng duyệt trục số oxi hóa N & S và các dạng câu hỏi cuối HK I',
    estimatedMinutes: 10,
    isReview: true,
    objectives: [
      'Gắn kết toàn bộ chuỗi phản ứng hợp chất N và S.',
      'Chuẩn bị sẵn sàng cho Phòng thi thử 45 phút Cuối HK I.',
    ],
    warmup: {
      id: 'b9-w',
      q: 'Trong chuỗi NH<sub>3</sub> → NO → NO<sub>2</sub> → HNO<sub>3</sub>, số phản ứng mà N tăng số oxi hóa là',
      opts: ['1.', '2.', '3.', '0.'],
      ans: 2,
      exp: 'Cả 3 bước: -3 → +2 → +4 → +5 (đều tăng số oxi hóa).',
    },
    sections: [
      {
        heading: 'Liên kết nhanh đến ngân hàng đề cương Chương 2',
        points: [
          '<b>Lý thuyết & Flashcard:</b> 16 thẻ lật 3D tại mục Lý thuyết (/hoa/ly-thuyet).',
          '<b>Bài tập tự luyện:</b> 50 TN + 4 Đúng–Sai + 8 TLN tại mục Luyện (/hoa/luyen).',
          '<b>Tự luận & Chuỗi PT:</b> 2 chuỗi tương tác + 24 PT + Câu 3–5 tại mục Tự luận (/hoa/tu-luan).',
        ],
      },
    ],
    equations: [
      { label: 'Tổng hợp NH<sub>3</sub>', eq: 'N<sub>2</sub> + 3H<sub>2</sub> ⇌ 2NH<sub>3</sub>' },
      { label: 'Oxi hóa SO<sub>2</sub>', eq: '2SO<sub>2</sub> + O<sub>2</sub> ⇌ 2SO<sub>3</sub> (450°C, xt V<sub>2</sub>O<sub>5</sub>)' },
    ],
    quickChecks: [
      {
        id: 'b9-c1',
        q: 'Hai kim loại không tan trong cả HNO<sub>3</sub> đặc nóng và H<sub>2</sub>SO<sub>4</sub> đặc nóng là',
        opts: ['Cu và Ag.', 'Fe và Al.', 'Au và Pt.', 'Zn và Pb.'],
        ans: 2,
        exp: 'Au và Pt là kim loại quý, không tan trong HNO<sub>3</sub> và H<sub>2</sub>SO<sub>4</sub> đặc nóng.',
      },
    ],
    summaryTip: 'Sau bài này, hãy thử sức với Đề thi thật 45 phút trong mục Thi thử (/hoa/thi).',
  },

  // ===================== CHƯƠNG 3: ĐẠI CƯƠNG HỮU CƠ (BÀI 10–14) =====================
  {
    id: 'b10',
    chapterId: 'ch3',
    order: 10,
    code: 'Bài 10',
    semester: 1,
    title: 'Hợp chất hữu cơ và hóa học hữu cơ',
    subtitle: 'Nhận diện nhóm chức và đọc phổ hồng ngoại (IR) cơ bản',
    estimatedMinutes: 14,
    objectives: [
      'Phân loại hydrocarbon và dẫn xuất hydrocarbon dựa vào nhóm chức.',
      'Đọc tín hiệu hấp thụ đặc trưng trên phổ IR để nhận diện O–H, C=O.',
    ],
    warmup: {
      id: 'b10-w',
      q: 'Hợp chất hữu cơ nhất thiết phải chứa nguyên tố nào?',
      opts: ['Oxygen.', 'Hydrogen.', 'Carbon.', 'Nitrogen.'],
      ans: 2,
      exp: 'Hợp chất hữu cơ là hợp chất của carbon (trừ CO, CO<sub>2</sub>, muối carbonate, cyanide, carbide…).',
    },
    sections: [
      {
        heading: '1. Nhóm chức phổ biến & tín hiệu phổ IR',
        keyRule: 'O–H (alcohol): ~3300–3500 cm<sup>-1</sup>  |  C=O: ~1700–1740 cm<sup>-1</sup>  |  O–H (acid): ~2500–3300 cm<sup>-1</sup> (rất rộng)',
        points: [
          '<b>Alcohol:</b> -OH. <b>Aldehyde:</b> -CHO. <b>Ketone:</b> -CO-. <b>Carboxylic acid:</b> -COOH.',
          '<b>Ester:</b> -COO-. <b>Amine:</b> -NH<sub>2</sub>. <b>Dẫn xuất halogen:</b> -F, -Cl, -Br, -I.',
        ],
        trap: 'Tín hiệu CO<sub>2</sub>, Na<sub>2</sub>CO<sub>3</sub>, CaCO<sub>3</sub>, HCN là hợp chất VÔ CƠ dù có chứa C.',
      },
    ],
    equations: [
      { label: 'Ví dụ nhận diện nhóm chức', eq: 'CH<sub>3</sub>-CH<sub>2</sub>-OH (alcohol)  |  CH<sub>3</sub>-CHO (aldehyde)  |  CH<sub>3</sub>-COOH (carboxylic acid)' },
    ],
    quickChecks: [
      {
        id: 'b10-c1',
        q: 'Chất nào sau đây là hợp chất hữu cơ?',
        opts: ['CO<sub>2</sub>.', 'NaHCO<sub>3</sub>.', 'CH<sub>4</sub>.', 'CaC<sub>2</sub>.'],
        ans: 2,
        exp: 'CH<sub>4</sub> (methane) là hydrocarbon đơn giản nhất.',
      },
    ],
    summaryTip: 'Trên phổ IR, chỉ cần khoanh đúng vùng ~3300 (O–H) và ~1700 (C=O) là loại được 2–3 đáp án sai.',
  },
  {
    id: 'b11',
    chapterId: 'ch3',
    order: 11,
    code: 'Bài 11',
    semester: 1,
    title: 'Phương pháp tách biệt và tinh chế hợp chất hữu cơ',
    subtitle: 'Chưng cất, chiết, kết tinh và sắc kí cột',
    estimatedMinutes: 12,
    objectives: [
      'Chọn đúng phương pháp tách/tinh chế phù hợp với tính chất vật lí của từng hỗn hợp.',
    ],
    warmup: {
      id: 'b11-w',
      q: 'Để tách dầu ăn và nước (hai chất lỏng không trộn lẫn), ta dùng phương pháp nào?',
      opts: ['Chưng cất.', 'Chiết lỏng–lỏng.', 'Kết tinh.', 'Sắc kí cột.'],
      ans: 1,
      exp: 'Dùng phễu chiết vì dầu ăn và nước tách thành 2 lớp không tan vào nhau.',
    },
    sections: [
      {
        heading: '4 phương pháp tách & tinh chế trọng tâm',
        points: [
          '<b>Chưng cất:</b> Dựa vào sự khác nhau về <b>nhiệt độ sôi</b> (nấu rượu, tách tinh dầu sả).',
          '<b>Chiết:</b> Dựa vào sự khác nhau về <b>độ tan trong 2 dung môi không trộn lẫn</b> (chiết lỏng–lỏng, ngâm rượu thuốc lỏng–rắn).',
          '<b>Kết tinh:</b> Dựa vào sự khác nhau về <b>độ tan theo nhiệt độ</b> (làm đường kính từ nước mía, tách chất rắn).',
          '<b>Sắc kí cột:</b> Dựa vào sự khác nhau về khả năng bị hấp phụ / tốc độ di chuyển trong pha động (tách hợp chất lượng nhỏ).',
        ],
      },
    ],
    equations: [
      { label: 'Quy tắc chọn nhanh', eq: 'Khác t° sôi → Chưng cất  |  Không tan/khác độ tan 2 dung môi → Chiết  |  Chất rắn → Kết tinh' },
    ],
    quickChecks: [
      {
        id: 'b11-c1',
        q: 'Phương pháp làm đường cát từ nước mía dựa trên nguyên tắc của',
        opts: ['chiết.', 'kết tinh.', 'chưng cất phân đoạn.', 'sắc kí cột.'],
        ans: 1,
        exp: 'Cô đặc và hạ nhiệt độ cho đường saccharose kết tinh thành chất rắn.',
      },
    ],
    summaryTip: 'Đọc đúng từ khóa đề bài: "nhiệt độ sôi" = chưng cất, "tách lớp" = chiết, "kết tủa/tinh thể" = kết tinh.',
  },
  {
    id: 'b12',
    chapterId: 'ch3',
    order: 12,
    code: 'Bài 12',
    semester: 1,
    title: 'Công thức phân tử hợp chất hữu cơ',
    subtitle: 'Từ % khối lượng đến công thức đơn giản nhất (CTĐGN) và phổ khối lượng (MS)',
    estimatedMinutes: 14,
    objectives: [
      'Lập công thức đơn giản nhất C<sub>x</sub>H<sub>y</sub>O<sub>z</sub> từ tỉ lệ % khối lượng.',
      'Đọc phân tử khối M từ pic ion phân tử [M<sup>+</sup>] trên phổ khối lượng (MS).',
    ],
    warmup: {
      id: 'b12-w',
      q: 'Trên phổ khối lượng (MS) của ethanol có pic ion phân tử lớn nhất ở m/z = 46. Phân tử khối của ethanol là',
      opts: ['28.', '44.', '46.', '32.'],
      ans: 2,
      exp: 'Giá trị m/z của pic ion phân tử [M<sup>+</sup>] chính bằng phân tử khối M = 46.',
    },
    sections: [
      {
        heading: 'Quy trình 3 bước lập công thức phân tử (CTPT)',
        keyRule: 'x : y : z = (%C/12) : (%H/1) : (%O/16)  →  CTĐGN  →  (CTĐGN)<sub>n</sub> = M (từ MS)',
        points: [
          'Bước 1: Kiểm tra %O = 100% − %C − %H (nếu đề không cho sẵn).',
          'Bước 2: Lập tỉ lệ mol tối giản để ra CTĐGN (ví dụ CH<sub>2</sub>O).',
          'Bước 3: Lấy M (đọc từ pic m/z lớn nhất trên phổ MS) chia cho M<sub>CTĐGN</sub> tìm n.',
        ],
      },
    ],
    equations: [
      { label: 'Ví dụ acetic acid', eq: 'CTĐGN: CH<sub>2</sub>O (30), MS cho M = 60 ⇒ n = 60/30 = 2 ⇒ CTPT: C<sub>2</sub>H<sub>4</sub>O<sub>2</sub>' },
    ],
    quickChecks: [
      {
        id: 'b12-c1',
        q: 'Chất X có CTĐGN là CH<sub>3</sub> và phân tử khối M = 30. CTPT của X là',
        opts: ['CH<sub>4</sub>.', 'C<sub>2</sub>H<sub>6</sub>.', 'C<sub>3</sub>H<sub>8</sub>.', 'C<sub>2</sub>H<sub>4</sub>.'],
        ans: 1,
        exp: 'M<sub>CH3</sub> = 15 ⇒ n = 30/15 = 2 ⇒ C<sub>2</sub>H<sub>6</sub>.',
      },
    ],
    summaryTip: 'Trên phổ MS của học sinh THPT, pic ion phân tử luôn là pic cao nhất ở phía bên phải cùng.',
  },
  {
    id: 'b13',
    chapterId: 'ch3',
    order: 13,
    code: 'Bài 13',
    semester: 1,
    title: 'Cấu tạo hóa học hợp chất hữu cơ',
    subtitle: 'Thuyết cấu tạo hóa học, đồng đẳng và đồng phân',
    estimatedMinutes: 12,
    objectives: [
      'Phân biệt chất đồng đẳng và chất đồng phân (mạch C, vị trí liên kết bội/nhóm chức).',
    ],
    warmup: {
      id: 'b13-w',
      q: 'Cặp chất nào sau đây là đồng phân của nhau?',
      opts: ['CH<sub>4</sub> và C<sub>2</sub>H<sub>6</sub>.', 'CH<sub>3</sub>-CH<sub>2</sub>-OH và CH<sub>3</sub>-O-CH<sub>3</sub>.', 'C<sub>2</sub>H<sub>4</sub> và C<sub>2</sub>H<sub>2</sub>.', 'CH<sub>3</sub>OH và C<sub>2</sub>H<sub>5</sub>OH.'],
      ans: 1,
      exp: 'Cả hai đều có CTPT C<sub>2</sub>H<sub>6</sub>O nhưng khác cấu tạo → đồng phân nhóm chức.',
    },
    sections: [
      {
        heading: 'So sánh Đồng phân và Đồng đẳng',
        points: [
          '<b>Đồng phân:</b> Có <b>cùng CTPT</b> nhưng khác nhau về công thức cấu tạo (tính chất khác nhau).',
          '<b>Đồng đẳng:</b> Hơn kém nhau một hay nhiều nhóm <b>-CH<sub>2</sub>-</b> và có <b>tính chất hóa học tương tự nhau</b>.',
          '<b>Biểu diễn công thức:</b> Công thức cấu tạo đầy đủ, thu gọn và công thức khung phân tử (mỗi đỉnh là 1 C).',
        ],
      },
    ],
    equations: [
      { label: 'Dãy đồng đẳng alkane', eq: 'CH<sub>4</sub>, C<sub>2</sub>H<sub>6</sub>, C<sub>3</sub>H<sub>8</sub>, … , C<sub>n</sub>H<sub>2n+2</sub> (n ≥ 1)' },
    ],
    quickChecks: [
      {
        id: 'b13-c1',
        q: 'Hai chất thuộc cùng dãy đồng đẳng hơn kém nhau một hay nhiều nhóm nào?',
        opts: ['-CH<sub>3</sub>.', '-CH<sub>2</sub>-.', '-OH.', '-CO-.'],
        ans: 1,
        exp: 'Định nghĩa đồng đẳng: hơn kém nhau 1 hay nhiều nhóm -CH<sub>2</sub>- và tương tự về cấu tạo.',
      },
    ],
    summaryTip: 'Cùng CTPT = Đồng phân. Hơn kém -CH<sub>2</sub>- + cùng nhóm chức = Đồng đẳng.',
  },
  {
    id: 'b14',
    chapterId: 'ch3',
    order: 14,
    code: 'Bài 14',
    semester: 1,
    title: 'Ôn tập chương 3 · Đại cương hóa hữu cơ',
    subtitle: 'Tổng hợp phổ IR, MS, phương pháp tách chất và đồng phân – đồng đẳng',
    estimatedMinutes: 10,
    isReview: true,
    objectives: [
      'Kết nối mạch kiến thức từ Chương 3 để học mượt toàn bộ Hóa hữu cơ HK II.',
    ],
    warmup: {
      id: 'b14-w',
      q: 'Phương pháp nào giúp xác định phân tử khối M của hợp chất hữu cơ?',
      opts: ['Phổ hồng ngoại (IR).', 'Phổ khối lượng (MS).', 'Chưng cất.', 'Chiết.'],
      ans: 1,
      exp: 'Phổ MS xác định phân tử khối M; phổ IR xác định nhóm chức.',
    },
    sections: [
      {
        heading: 'Ghi nhớ nhanh Chương 3',
        points: [
          '<b>IR</b> → tìm nhóm chức (-OH, C=O, -COOH).',
          '<b>MS</b> → tìm phân tử khối M (pic m/z lớn nhất).',
          '<b>Tách chất:</b> Chưng cất (t° sôi), Chiết (độ tan 2 dung môi), Kết tinh (chất rắn), Sắc kí cột (hấp phụ).',
        ],
      },
    ],
    equations: [
      { label: 'Chốt công thức', eq: 'CTĐGN → MS (M) → CTPT → IR (nhóm chức) → CTCT' },
    ],
    quickChecks: [
      {
        id: 'b14-c1',
        q: 'Tín hiệu hấp thụ mạnh, nhọn khoảng 1700–1740 cm<sup>-1</sup> trên phổ IR đặc trưng cho liên kết nào?',
        opts: ['O–H.', 'C–H.', 'C=O.', 'C–C.'],
        ans: 2,
        exp: 'Vùng 1700–1740 cm<sup>-1</sup> đặc trưng cho liên kết đôi C=O.',
      },
    ],
    summaryTip: 'Kết thúc HK I! Từ Bài 15 trở đi là toàn bộ Hóa học hữu cơ trọng tâm HK II.',
  },
];
