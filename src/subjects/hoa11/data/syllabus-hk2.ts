import {
  HOA11_CHAPTERS,
  HOA11_LESSONS_PART1,
  type ChemChapter,
  type ChemLesson,
} from './syllabus';

export const HOA11_LESSONS_HK2: ChemLesson[] = [
  // ===================== CHƯƠNG 4: HYDROCARBON (BÀI 15–18) =====================
  {
    id: 'b15',
    chapterId: 'ch4',
    order: 15,
    code: 'Bài 15',
    semester: 2,
    title: 'Alkane',
    subtitle: 'Hydrocarbon no, phản ứng thế halogen, cracking, reforming và nhiên liệu',
    estimatedMinutes: 14,
    objectives: [
      'Viết CTPT, đồng phân, gọi tên alkane C<sub>1</sub>–C<sub>6</sub> theo IUPAC.',
      'Trình bày phản ứng thế halogen (ưu tiên H bậc cao), cracking, reforming và cháy hoàn toàn.',
    ],
    warmup: {
      id: 'b15-w',
      q: 'Công thức tổng quát của alkane mạch hở là',
      opts: ['C<sub>n</sub>H<sub>2n</sub> (n ≥ 2).', 'C<sub>n</sub>H<sub>2n+2</sub> (n ≥ 1).', 'C<sub>n</sub>H<sub>2n-2</sub> (n ≥ 2).', 'C<sub>n</sub>H<sub>2n-6</sub> (n ≥ 6).'],
      ans: 1,
      exp: 'Alkane mạch hở chỉ có liên kết đơn C–C và C–H: C<sub>n</sub>H<sub>2n+2</sub> (n ≥ 1).',
    },
    sections: [
      {
        heading: '1. Đặc điểm & tính chất hóa học',
        keyRule: 'Đốt cháy alkane: n<sub>H2O</sub> &gt; n<sub>CO2</sub>  ⇒  n<sub>alkane</sub> = n<sub>H2O</sub> − n<sub>CO2</sub>',
        points: [
          'C1–C4 là chất khí (không tan trong nước, nhẹ hơn nước ở thể lỏng).',
          '<b>Phản ứng thế Cl<sub>2</sub>/Br<sub>2</sub> (ánh sáng):</b> Ưu tiên thế nguyên tử H ở carbon có <b>bậc cao hơn</b>.',
          '<b>Cracking:</b> Bẻ gãy mạch dài thành alkane ngắn hơn + alkene (tăng sản lượng xăng).',
          '<b>Reforming:</b> Chuyển alkane mạch thẳng thành mạch nhánh/vòng để tăng chỉ số octane.',
        ],
        trap: 'Alkane KHÔNG làm mất màu dung dịch Br<sub>2</sub> và dung dịch KMnO<sub>4</sub> ở nhiệt độ thường.',
      },
    ],
    equations: [
      { label: 'Thế Cl<sub>2</sub> (ánh sáng)', eq: 'CH<sub>4</sub> + Cl<sub>2</sub> —(as)→ CH<sub>3</sub>Cl + HCl' },
      { label: 'Phản ứng cháy tổng quát', eq: 'C<sub>n</sub>H<sub>2n+2</sub> + ((3n+1)/2)O<sub>2</sub> —(t°)→ nCO<sub>2</sub> + (n+1)H<sub>2</sub>O' },
    ],
    quickChecks: [
      {
        id: 'b15-c1',
        q: 'Đốt cháy hoàn toàn một hydrocarbon thu được n<sub>H2O</sub> = 0,4 mol và n<sub>CO2</sub> = 0,3 mol. Hydrocarbon đó là',
        opts: ['alkane (0,1 mol).', 'alkene (0,1 mol).', 'alkyne (0,1 mol).', 'arene.'],
        ans: 0,
        exp: 'Vì n<sub>H2O</sub> &gt; n<sub>CO2</sub> nên là alkane với n<sub>alkane</sub> = 0,4 − 0,3 = 0,1 mol.',
      },
    ],
    summaryTip: 'Nhớ dấu hiệu vàng: cháy ra H<sub>2</sub>O nhiều hơn CO<sub>2</sub> chắc chắn là alkane.',
  },
  {
    id: 'b16',
    chapterId: 'ch4',
    order: 16,
    code: 'Bài 16',
    semester: 2,
    title: 'Hydrocarbon không no',
    subtitle: 'Alkene, alkyne, đồng phân cis–trans, quy tắc Markovnikov và phản ứng alk-1-yne',
    estimatedMinutes: 16,
    objectives: [
      'Phân biệt điều kiện có đồng phân hình học <i>cis–trans</i> ở alkene.',
      'Áp dụng quy tắc Markovnikov khi cộng HX/H<sub>2</sub>O và nhận biết alk-1-yne bằng AgNO<sub>3</sub>/NH<sub>3</sub>.',
    ],
    warmup: {
      id: 'b16-w',
      q: 'Thuốc thử nhận biết được acetylene (CH≡CH) với ethylene (CH<sub>2</sub>=CH<sub>2</sub>) là',
      opts: ['nước Br<sub>2</sub>.', 'dd KMnO<sub>4</sub>.', 'dd AgNO<sub>3</sub>/NH<sub>3</sub>.', 'H<sub>2</sub> (xt Ni).'],
      ans: 2,
      exp: 'Chỉ alk-1-yne (như acetylene) phản ứng với AgNO<sub>3</sub>/NH<sub>3</sub> tạo kết tủa vàng nhạt.',
    },
    sections: [
      {
        heading: '1. Alkene (C<sub>n</sub>H<sub>2n</sub>) & Đồng phân cis–trans',
        points: [
          'Điều kiện có đồng phân hình học <i>cis–trans</i>: Mỗi C mang nối đôi C=C phải gắn với <b>2 nhóm thế khác nhau</b>.',
          '<b>Phản ứng cộng:</b> Làm mất màu dung dịch Br<sub>2</sub> (đặc trưng cho liên kết bội).',
          '<b>Quy tắc Markovnikov:</b> Khi cộng HX hoặc H<sub>2</sub>O vào alkene bất đối xứng, H cộng vào C có <b>nhiều H hơn</b> (X/-OH vào C ít H hơn).',
        ],
      },
      {
        heading: '2. Alkyne (C<sub>n</sub>H<sub>2n-2</sub>)',
        points: [
          'Cộng H<sub>2</sub> xúc tác <b>Lindlar</b> dừng lại ở alkene; xúc tác <b>Ni, t°</b> cộng thẳng lên alkane.',
          '<b>Alk-1-yne</b> (có liên kết ba đầu mạch ≡CH) tạo <b>kết tủa vàng nhạt</b> với dd AgNO<sub>3</sub>/NH<sub>3</sub>.',
        ],
        trap: 'But-2-yne (CH<sub>3</sub>-C≡C-CH<sub>3</sub>) KHÔNG có nối ba đầu mạch nên KHÔNG phản ứng với AgNO<sub>3</sub>/NH<sub>3</sub>.',
      },
    ],
    equations: [
      { label: 'Cộng theo Markovnikov', eq: 'CH<sub>3</sub>-CH=CH<sub>2</sub> + HBr → CH<sub>3</sub>-CHBr-CH<sub>3</sub> (sản phẩm chính)' },
      { label: 'Nhận biết acetylene', eq: 'HC≡CH + 2[Ag(NH<sub>3</sub>)<sub>2</sub>]OH → AgC≡CAg↓ (vàng nhạt) + 4NH<sub>3</sub> + 2H<sub>2</sub>O' },
    ],
    quickChecks: [
      {
        id: 'b16-c1',
        q: 'Alkene nào sau đây có đồng phân hình học <i>cis–trans</i>?',
        opts: ['CH<sub>2</sub>=CH-CH<sub>3</sub>.', 'CH<sub>3</sub>-CH=CH-CH<sub>3</sub>.', '(CH<sub>3</sub>)<sub>2</sub>C=CH<sub>2</sub>.', 'CH<sub>2</sub>=CH<sub>2</sub>.'],
        ans: 1,
        exp: 'But-2-ene có mỗi C nối đôi gắn 1 -H và 1 -CH<sub>3</sub> khác nhau → có cis/trans.',
      },
    ],
    summaryTip: 'Markovnikov nhớ câu cửa miệng: "Giàu càng giàu thêm" — H ưu tiên cộng vào C đang có nhiều H hơn.',
  },
  {
    id: 'b17',
    chapterId: 'ch4',
    order: 17,
    code: 'Bài 17',
    semester: 2,
    title: 'Arene (Hydrocarbon thơm)',
    subtitle: 'Benzene, toluene, styrene và quy tắc thế vào vòng thơm',
    estimatedMinutes: 14,
    objectives: [
      'Nắm cấu trúc vòng benzene, phản ứng thế (Br<sub>2</sub>/FeBr<sub>3</sub>, HNO<sub>3</sub>/H<sub>2</sub>SO<sub>4</sub> đặc).',
      'Phân biệt benzene, toluene và styrene bằng nước Br<sub>2</sub> và KMnO<sub>4</sub>.',
    ],
    warmup: {
      id: 'b17-w',
      q: 'Chất nào làm mất màu dung dịch Br<sub>2</sub> ngay ở nhiệt độ thường (không cần xúc tác)?',
      opts: ['Benzene.', 'Toluene.', 'Styrene.', 'Hexane.'],
      ans: 2,
      exp: 'Styrene (C<sub>6</sub>H<sub>5</sub>-CH=CH<sub>2</sub>) có nối đôi C=C ở nhánh nên làm mất màu Br<sub>2</sub> ngay.',
    },
    sections: [
      {
        heading: '1. Ba arene quan trọng nhất',
        points: [
          '<b>Benzene (C<sub>6</sub>H<sub>6</sub>):</b> Dễ thế, khó cộng, bền với chất oxi hóa (không mất màu Br<sub>2</sub>, KMnO<sub>4</sub>).',
          '<b>Toluene (C<sub>6</sub>H<sub>5</sub>CH<sub>3</sub>):</b> Thế vào vòng ưu tiên vị trí <b>ortho (o) và para (p)</b>; thế Br<sub>2</sub> (as) vào nhánh methyl; làm mất màu <b>KMnO<sub>4</sub> khi đun nóng</b>.',
          '<b>Styrene (C<sub>6</sub>H<sub>5</sub>CH=CH<sub>2</sub>):</b> Làm mất màu nước Br<sub>2</sub> và KMnO<sub>4</sub> ngay ở nhiệt độ thường.',
        ],
      },
    ],
    equations: [
      { label: 'Nitro hóa benzene', eq: 'C<sub>6</sub>H<sub>6</sub> + HNO<sub>3</sub> —(H<sub>2</sub>SO<sub>4</sub> đặc, t°)→ C<sub>6</sub>H<sub>5</sub>NO<sub>2</sub> + H<sub>2</sub>O' },
      { label: 'Oxi hóa nhánh toluene', eq: 'C<sub>6</sub>H<sub>5</sub>CH<sub>3</sub> + 2KMnO<sub>4</sub> —(t°)→ C<sub>6</sub>H<sub>5</sub>COOK + 2MnO<sub>2</sub>↓ + KOH + H<sub>2</sub>O' },
    ],
    quickChecks: [
      {
        id: 'b17-c1',
        q: 'Thuốc thử phân biệt benzene và toluene là',
        opts: ['nước Br<sub>2</sub>.', 'dd KMnO<sub>4</sub> đun nóng.', 'dd NaOH.', 'quỳ tím.'],
        ans: 1,
        exp: 'Toluene làm mất màu KMnO<sub>4</sub> khi đun nóng; benzene không phản ứng.',
      },
    ],
    summaryTip: 'Nhớ bộ 3 nhận biết: Styrene (mất màu Br<sub>2</sub> nguội), Toluene (mất màu KMnO<sub>4</sub> nóng), Benzene (không phản ứng).',
  },
  {
    id: 'b18',
    chapterId: 'ch4',
    order: 18,
    code: 'Bài 18',
    semester: 2,
    title: 'Ôn tập chương 4 · Hydrocarbon',
    subtitle: 'Bảng phân biệt alkane, alkene, alk-1-yne và arene',
    estimatedMinutes: 10,
    isReview: true,
    objectives: [
      'Phân biệt nhanh 4 dãy đồng đẳng hydrocarbon bằng thuốc thử đặc trưng.',
    ],
    warmup: {
      id: 'b18-w',
      q: 'Đốt cháy hoàn toàn hydrocarbon X thu được n<sub>CO2</sub> = n<sub>H2O</sub>. X thuộc dãy đồng đẳng nào?',
      opts: ['Alkane.', 'Alkene (mạch hở).', 'Alkyne.', 'Arene.'],
      ans: 1,
      exp: 'Alkene mạch hở C<sub>n</sub>H<sub>2n</sub> khi cháy luôn cho n<sub>CO2</sub> = n<sub>H2O</sub>.',
    },
    sections: [
      {
        heading: 'Bảng nhận biết nhanh Chương 4',
        points: [
          '<b>Alkane:</b> Không làm mất màu Br<sub>2</sub>, KMnO<sub>4</sub>.',
          '<b>Alkene:</b> Mất màu Br<sub>2</sub>, không phản ứng AgNO<sub>3</sub>/NH<sub>3</sub>.',
          '<b>Alk-1-yne:</b> Mất màu Br<sub>2</sub> + kết tủa vàng nhạt với AgNO<sub>3</sub>/NH<sub>3</sub>.',
          '<b>Toluene:</b> Mất màu KMnO<sub>4</sub> khi đun nóng.',
        ],
      },
    ],
    equations: [
      { label: 'Chốt so sánh cháy', eq: 'Alkane: H<sub>2</sub>O &gt; CO<sub>2</sub>  |  Alkene: H<sub>2</sub>O = CO<sub>2</sub>  |  Alkyne: H<sub>2</sub>O &lt; CO<sub>2</sub>' },
    ],
    quickChecks: [
      {
        id: 'b18-c1',
        q: 'Chất nào phản ứng được với cả nước Br<sub>2</sub> và dd AgNO<sub>3</sub>/NH<sub>3</sub>?',
        opts: ['Ethane.', 'Ethylene.', 'Propyne.', 'But-2-yne.'],
        ans: 2,
        exp: 'Propyne (CH<sub>3</sub>-C≡CH) là alk-1-yne có nối ba đầu mạch.',
      },
    ],
    summaryTip: 'Nắm chắc 3 tỉ lệ cháy (>, =, <) và bảng thuốc thử là ăn gọn bài tập hydrocarbon.',
  },

  // ===================== CHƯƠNG 5: DẪN XUẤT HALOGEN – ALCOHOL – PHENOL (BÀI 19–22) =====================
  {
    id: 'b19',
    chapterId: 'ch5',
    order: 19,
    code: 'Bài 19',
    semester: 2,
    title: 'Dẫn xuất halogen',
    subtitle: 'Phản ứng thế -OH, tách HX theo quy tắc Zaitsev và tác hại CFC',
    estimatedMinutes: 12,
    objectives: [
      'Phân biệt điều kiện phản ứng thế (NaOH/H<sub>2</sub>O) và tách HX (NaOH/ethanol).',
      'Áp dụng quy tắc Zaitsev xác định sản phẩm chính của phản ứng tách HX.',
    ],
    warmup: {
      id: 'b19-w',
      q: 'Đun nóng C<sub>2</sub>H<sub>5</sub>Br với dung dịch NaOH trong ethanol thu được sản phẩm hữu cơ chính là',
      opts: ['ethanol.', 'ethylene.', 'ethane.', 'acetylene.'],
      ans: 1,
      exp: 'Môi trường NaOH/ethanol, t° gây phản ứng tách HBr tạo alkene (C<sub>2</sub>H<sub>4</sub>).',
    },
    sections: [
      {
        heading: 'Thế vs Tách (Rất hay bẫy điều kiện)',
        keyRule: 'NaOH / H<sub>2</sub>O, t° → THẾ (alcohol)  |  NaOH / C<sub>2</sub>H<sub>5</sub>OH, t° → TÁCH (alkene)',
        points: [
          '<b>Quy tắc Zaitsev:</b> Trong phản ứng tách HX, nguyên tử halogen ưu tiên tách cùng nguyên tử H ở carbon bên cạnh có <b>bậc cao hơn (ít H hơn)</b>.',
          '<b>Môi trường:</b> Hợp chất CFC phá hủy tầng ozone; nay thay bằng HFC / công nghệ thân thiện hơn.',
        ],
      },
    ],
    equations: [
      { label: 'Thế trong nước', eq: 'CH<sub>3</sub>CH<sub>2</sub>Br + NaOH —(H<sub>2</sub>O, t°)→ CH<sub>3</sub>CH<sub>2</sub>OH + NaBr' },
      { label: 'Tách trong ethanol (Zaitsev)', eq: 'CH<sub>3</sub>-CHBr-CH<sub>2</sub>-CH<sub>3</sub> + NaOH —(EtOH, t°)→ CH<sub>3</sub>-CH=CH-CH<sub>3</sub> (chính) + NaBr + H<sub>2</sub>O' },
    ],
    quickChecks: [
      {
        id: 'b19-c1',
        q: 'Tách HCl từ 2-chlorobutane bằng KOH/ethanol (t°), sản phẩm chính là',
        opts: ['but-1-ene.', 'but-2-ene.', 'but-2-yne.', 'butane.'],
        ans: 1,
        exp: 'Theo quy tắc Zaitsev, but-2-ene có nhiều nhóm thế quanh nối đôi hơn nên là sản phẩm chính.',
      },
    ],
    summaryTip: 'Nhìn kỹ dung môi trên mũi tên: có H<sub>2</sub>O → thế ra alcohol; có ethanol/alcohol → tách ra alkene.',
  },
  {
    id: 'b20',
    chapterId: 'ch5',
    order: 20,
    code: 'Bài 20',
    semester: 2,
    title: 'Alcohol',
    subtitle: 'Bậc alcohol, liên kết hydrogen, phản ứng Cu(OH)<sub>2</sub>, tách nước và oxi hóa',
    estimatedMinutes: 15,
    objectives: [
      'Xác định đúng bậc alcohol và giải thích nhiệt độ sôi cao nhờ liên kết hydrogen.',
      'Phân biệt monoalcohol và polyalcohol liền kề bằng Cu(OH)<sub>2</sub>; biết sản phẩm oxi hóa bằng CuO.',
    ],
    warmup: {
      id: 'b20-w',
      q: 'Glycerol (propane-1,2,3-triol) phản ứng với Cu(OH)<sub>2</sub> tạo dung dịch có màu gì?',
      opts: ['Không màu.', 'Xanh lam thẫm.', 'Đỏ gạch.', 'Hồng.'],
      ans: 1,
      exp: 'Polyalcohol có các nhóm -OH liền kề (như ethylene glycol, glycerol) hòa tan Cu(OH)<sub>2</sub> tạo phức xanh lam.',
    },
    sections: [
      {
        heading: '1. Tính chất hóa học trọng tâm',
        points: [
          '<b>Phản ứng với Na:</b> Giải phóng khí H<sub>2</sub> (1 nhóm -OH tạo 0,5 mol H<sub>2</sub>).',
          '<b>Tách nước (H<sub>2</sub>SO<sub>4</sub> đặc):</b> Ở <b>170°C → alkene</b> (quy tắc Zaitsev); ở <b>140°C → ether</b>.',
          '<b>Oxi hóa không hoàn toàn bằng CuO (t°):</b> Bậc I → <b>aldehyde</b>; Bậc II → <b>ketone</b>; Bậc III → không bị oxi hóa nhẹ.',
          '<b>Phân biệt polyalcohol liền kề:</b> Hòa tan Cu(OH)<sub>2</sub> tạo dung dịch màu xanh lam.',
        ],
        trap: 'Đừng nhầm bậc của alcohol với số lượng nhóm -OH (bậc = bậc của nguyên tử C gắn -OH).',
      },
    ],
    equations: [
      { label: 'Tách nước tạo alkene (170°C)', eq: 'C<sub>2</sub>H<sub>5</sub>OH —(H<sub>2</sub>SO<sub>4</sub> đặc, 170°C)→ CH<sub>2</sub>=CH<sub>2</sub> + H<sub>2</sub>O' },
      { label: 'Oxi hóa alcohol bậc I', eq: 'CH<sub>3</sub>CH<sub>2</sub>OH + CuO —(t°)→ CH<sub>3</sub>CHO + Cu + H<sub>2</sub>O' },
    ],
    quickChecks: [
      {
        id: 'b20-c1',
        q: 'Alcohol bậc II bị oxi hóa bởi CuO (t°) tạo sản phẩm là',
        opts: ['aldehyde.', 'ketone.', 'carboxylic acid.', 'ester.'],
        ans: 1,
        exp: 'Bậc I → aldehyde, bậc II → ketone, bậc III khó bị oxi hóa.',
      },
    ],
    summaryTip: 'Nhớ cặp nhiệt độ kinh điển: 170°C ra alkene, 140°C ra ether.',
  },
  {
    id: 'b21',
    chapterId: 'ch5',
    order: 21,
    code: 'Bài 21',
    semester: 2,
    title: 'Phenol',
    subtitle: 'Tính acid yếu, phản ứng với nước Br<sub>2</sub> và HNO<sub>3</sub>/H<sub>2</sub>SO<sub>4</sub> đặc',
    estimatedMinutes: 14,
    objectives: [
      'So sánh lực acid: H<sub>2</sub>CO<sub>3</sub> &gt; phenol (C<sub>6</sub>H<sub>5</sub>OH) &gt; alcohol.',
      'Nhận biết phenol bằng nước Br<sub>2</sub> tạo kết tủa trắng 2,4,6-tribromophenol.',
    ],
    warmup: {
      id: 'b21-w',
      q: 'Dung dịch phenol (C<sub>6</sub>H<sub>5</sub>OH) phản ứng được với chất nào sau đây?',
      opts: ['NaHCO<sub>3</sub>.', 'NaOH.', 'HCl.', 'NaCl.'],
      ans: 1,
      exp: 'Phenol có tính acid rất yếu: phản ứng được với Na, NaOH nhưng không đổi màu quỳ và không tác dụng NaHCO<sub>3</sub>.',
    },
    sections: [
      {
        heading: 'Tính chất đặc trưng của Phenol (C<sub>6</sub>H<sub>5</sub>OH)',
        keyRule: 'Không đổi màu quỳ tím  |  Tác dụng NaOH (✓)  |  NaHCO<sub>3</sub> (✗)  |  Nước Br<sub>2</sub> → kết tủa trắng',
        points: [
          'Nhóm -OH gắn trực tiếp vào vòng benzene → phân cực hơn alcohol nên có tính acid yếu (nhưng vẫn yếu hơn H<sub>2</sub>CO<sub>3</sub>).',
          'Sục CO<sub>2</sub> vào dung dịch C<sub>6</sub>H<sub>5</sub>ONa sẽ đẩy phenol tách ra làm vẩn đục dung dịch.',
          'Phản ứng thế Br<sub>2</sub> xảy ra rất dễ ở vị trí 2,4,6 tạo kết tủa trắng.',
        ],
      },
    ],
    equations: [
      { label: 'Phản ứng nhận biết bằng nước Br<sub>2</sub>', eq: 'C<sub>6</sub>H<sub>5</sub>OH + 3Br<sub>2</sub> → C<sub>6</sub>H<sub>2</sub>Br<sub>3</sub>OH↓ (trắng) + 3HBr' },
      { label: 'Chứng minh yếu hơn H<sub>2</sub>CO<sub>3</sub>', eq: 'C<sub>6</sub>H<sub>5</sub>ONa + CO<sub>2</sub> + H<sub>2</sub>O → C<sub>6</sub>H<sub>5</sub>OH↓ + NaHCO<sub>3</sub>' },
    ],
    quickChecks: [
      {
        id: 'b21-c1',
        q: 'Thuốc thử nhận biết ethanol và phenol nhanh nhất là',
        opts: ['quỳ tím.', 'nước Br<sub>2</sub>.', 'kim loại Na.', 'dd NaCl.'],
        ans: 1,
        exp: 'Phenol tạo kết tủa trắng với nước Br<sub>2</sub>; ethanol không phản ứng.',
      },
    ],
    summaryTip: 'Nhớ 3 ý về phenol: Không đổi màu quỳ – Không gặp NaHCO<sub>3</sub> – Gặp Br<sub>2</sub> kết tủa trắng.',
  },
  {
    id: 'b22',
    chapterId: 'ch5',
    order: 22,
    code: 'Bài 22',
    semester: 2,
    title: 'Ôn tập chương 5 · Halogen – Alcohol – Phenol',
    subtitle: 'Phân biệt nhanh monoalcohol, polyalcohol liền kề và phenol',
    estimatedMinutes: 10,
    isReview: true,
    objectives: [
      'Tổng hợp đầy đủ quy tắc Zaitsev, phản ứng Cu(OH)<sub>2</sub> và nhận biết phenol.',
    ],
    warmup: {
      id: 'b22-w',
      q: 'Thứ tự thuốc thử nhận biết ethanol, glycerol và phenol là',
      opts: ['Na rồi nước Br<sub>2</sub>.', 'Cu(OH)<sub>2</sub> và nước Br<sub>2</sub>.', 'quỳ tím và Na.', 'NaOH và HCl.'],
      ans: 1,
      exp: 'Cu(OH)<sub>2</sub> nhận biết glycerol (xanh lam); nước Br<sub>2</sub> nhận biết phenol (kết tủa trắng); còn lại là ethanol.',
    },
    sections: [
      {
        heading: 'Chốt nhanh Chương 5',
        points: [
          '<b>Dẫn xuất halogen:</b> NaOH/H<sub>2</sub>O → alcohol; NaOH/EtOH → alkene (Zaitsev).',
          '<b>Alcohol:</b> Tách nước 170°C → alkene; Cu(OH)<sub>2</sub> nhận biết nhóm -OH liền kề.',
          '<b>Phenol:</b> Tan trong NaOH, không tan trong NaHCO<sub>3</sub>, kết tủa trắng với nước Br<sub>2</sub>.',
        ],
      },
    ],
    equations: [
      { label: 'Thứ tự lực acid tăng dần', eq: 'C<sub>2</sub>H<sub>5</sub>OH &lt; C<sub>6</sub>H<sub>5</sub>OH &lt; H<sub>2</sub>CO<sub>3</sub> &lt; CH<sub>3</sub>COOH' },
    ],
    quickChecks: [
      {
        id: 'b22-c1',
        q: 'Chất nào sau đây vừa tác dụng Na vừa tác dụng NaOH?',
        opts: ['Ethanol.', 'Glycerol.', 'Phenol.', 'Methane.'],
        ans: 2,
        exp: 'Phenol tác dụng với cả Na và NaOH (ethanol và glycerol chỉ tác dụng với Na).',
      },
    ],
    summaryTip: 'Thuộc thứ tự lực acid: Ethanol < Phenol < H<sub>2</sub>CO<sub>3</sub> < Carboxylic acid — đề thi cực hay hỏi.',
  },

  // ===================== CHƯƠNG 6: CARBONYL – CARBOXYLIC ACID (BÀI 23–25) =====================
  {
    id: 'b23',
    chapterId: 'ch6',
    order: 23,
    code: 'Bài 23',
    semester: 2,
    title: 'Hợp chất carbonyl (Aldehyde & Ketone)',
    subtitle: 'Phản ứng tráng bạc Tollens, Cu(OH)<sub>2</sub>/NaOH và phản ứng iodoform',
    estimatedMinutes: 15,
    objectives: [
      'Phân biệt aldehyde (R-CHO) và ketone (R-CO-R\') bằng thuốc thử Tollens / Cu(OH)<sub>2</sub>.',
      'Nhận diện chất có phản ứng iodoform tạo kết tủa vàng CHI<sub>3</sub>.',
    ],
    warmup: {
      id: 'b23-w',
      q: 'Hợp chất nào sau đây KHÔNG tham gia phản ứng tráng bạc với thuốc thử Tollens?',
      opts: ['HCHO.', 'CH<sub>3</sub>CHO.', 'CH<sub>3</sub>-CO-CH<sub>3</sub>.', 'C<sub>2</sub>H<sub>5</sub>CHO.'],
      ans: 2,
      exp: 'Acetone (CH<sub>3</sub>-CO-CH<sub>3</sub>) là ketone nên không có phản ứng tráng bạc.',
    },
    sections: [
      {
        heading: '1. Ba phản ứng nhận biết quan trọng nhất',
        points: [
          '<b>Thuốc thử Tollens ([Ag(NH<sub>3</sub>)<sub>2</sub>]OH):</b> Aldehyde tạo kết tủa Ag sáng (1 nhóm -CHO → 2Ag; riêng <b>HCHO → 4Ag</b>). Ketone KHÔNG phản ứng.',
          '<b>Cu(OH)<sub>2</sub>/NaOH, t°:</b> Aldehyde tạo kết tủa <b>đỏ gạch Cu<sub>2</sub>O</b>.',
          '<b>Phản ứng iodoform (I<sub>2</sub>/NaOH):</b> CH<sub>3</sub>CHO và methyl ketone (CH<sub>3</sub>-CO-R) tạo kết tủa <b>vàng CHI<sub>3</sub></b>.',
          '<b>Phản ứng khử (NaBH<sub>4</sub> / LiAlH<sub>4</sub>):</b> Aldehyde → alcohol bậc I; Ketone → alcohol bậc II.',
        ],
        trap: 'Đừng quên HCHO (methanal) tráng bạc cho 4 mol Ag (không phải 2 mol).',
      },
    ],
    equations: [
      { label: 'Tráng bạc aldehyde đơn chức', eq: 'R-CHO + 2[Ag(NH<sub>3</sub>)<sub>2</sub>]OH —(t°)→ R-COONH<sub>4</sub> + 2Ag↓ + 3NH<sub>3</sub> + H<sub>2</sub>O' },
      { label: 'Phản ứng với Cu(OH)<sub>2</sub>/OH<sup>-</sup>', eq: 'R-CHO + 2Cu(OH)<sub>2</sub> + NaOH —(t°)→ R-COONa + Cu<sub>2</sub>O↓ (đỏ gạch) + 3H<sub>2</sub>O' },
    ],
    quickChecks: [
      {
        id: 'b23-c1',
        q: '0,1 mol HCHO tham gia phản ứng tráng bạc hoàn toàn tạo ra bao nhiêu mol Ag?',
        opts: ['0,1 mol.', '0,2 mol.', '0,4 mol.', '0,3 mol.'],
        ans: 2,
        exp: '1 mol HCHO tạo 4 mol Ag ⇒ 0,1 mol tạo 0,4 mol Ag.',
      },
    ],
    summaryTip: 'Aldehyde = tráng bạc + Cu<sub>2</sub>O đỏ gạch. Methyl ketone (CH<sub>3</sub>-CO-) = CHI<sub>3</sub> vàng.',
  },
  {
    id: 'b24',
    chapterId: 'ch6',
    order: 24,
    code: 'Bài 24',
    semester: 2,
    title: 'Carboxylic acid',
    subtitle: 'Tính acid yếu, nhiệt độ sôi cao và phản ứng ester hóa thuận nghịch',
    estimatedMinutes: 14,
    objectives: [
      'Giải thích nhiệt độ sôi cao của carboxylic acid (liên kết hydrogen dạng dimer bền).',
      'Viết đúng phản ứng ester hóa và nắm đặc điểm thuận nghịch, xúc tác H<sub>2</sub>SO<sub>4</sub> đặc.',
    ],
    warmup: {
      id: 'b24-w',
      q: 'Xúc tác dùng trong phản ứng ester hóa giữa CH<sub>3</sub>COOH và C<sub>2</sub>H<sub>5</sub>OH là',
      opts: ['NaOH.', 'H<sub>2</sub>SO<sub>4</sub> đặc, t°.', 'H<sub>2</sub>SO<sub>4</sub> loãng.', 'Fe.'],
      ans: 1,
      exp: 'H<sub>2</sub>SO<sub>4</sub> đặc vừa làm xúc tác vừa hút nước giúp cân bằng dịch chuyển theo chiều tạo ester.',
    },
    sections: [
      {
        heading: '1. Tính chất vật lí & hóa học',
        points: [
          'Nhiệt độ sôi cao hơn alcohol và aldehyde cùng khối lượng phân tử nhờ tạo liên kết hydrogen mạnh (dạng dimer).',
          '<b>Tính acid yếu (nhưng mạnh hơn H<sub>2</sub>CO<sub>3</sub> và phenol):</b> Làm quỳ tím hóa đỏ, tác dụng kim loại trước H, oxide base, base và muối carbonate (giải phóng CO<sub>2</sub>↑).',
          '<b>Phản ứng ester hóa:</b> Phản ứng thuận nghịch giữa carboxylic acid và alcohol tạo ester + H<sub>2</sub>O.',
        ],
      },
    ],
    equations: [
      { label: 'Phản ứng ester hóa (thuận nghịch)', eq: 'CH<sub>3</sub>COOH + C<sub>2</sub>H<sub>5</sub>OH ⇌ CH<sub>3</sub>COOC<sub>2</sub>H<sub>5</sub> + H<sub>2</sub>O (H<sub>2</sub>SO<sub>4</sub> đặc, t°)' },
      { label: 'Nhận biết bằng muối carbonate', eq: '2CH<sub>3</sub>COOH + Na<sub>2</sub>CO<sub>3</sub> → 2CH<sub>3</sub>COONa + CO<sub>2</sub>↑ + H<sub>2</sub>O' },
    ],
    quickChecks: [
      {
        id: 'b24-c1',
        q: 'Chất nào sau đây có nhiệt độ sôi CAO nhất (xấp xỉ cùng M)?',
        opts: ['Alkane.', 'Aldehyde.', 'Alcohol.', 'Carboxylic acid.'],
        ans: 3,
        exp: 'Carboxylic acid tạo liên kết hydrogen bền hơn cả alcohol nên có nhiệt độ sôi cao nhất.',
      },
    ],
    summaryTip: 'Nhớ dãy nhiệt độ sôi: Hydrocarbon < Aldehyde/Ketone < Alcohol < Carboxylic acid.',
  },
  {
    id: 'b25',
    chapterId: 'ch6',
    order: 25,
    code: 'Bài 25',
    semester: 2,
    title: 'Ôn tập chương 6 · Carbonyl – Carboxylic acid',
    subtitle: 'Tổng kết toàn bộ chương trình SGK Hóa Học 11 (Kết nối tri thức)',
    estimatedMinutes: 12,
    isReview: true,
    objectives: [
      'Tổng hợp chuỗi chuyển hóa hữu cơ xuyên suốt HK II: Alkane → Alkene → Alcohol → Aldehyde → Acid → Ester.',
    ],
    warmup: {
      id: 'b25-w',
      q: 'Trong 3 chất ethanal, acetone và acetic acid, chất nào làm quỳ tím hóa đỏ?',
      opts: ['Ethanal.', 'Acetone.', 'Acetic acid.', 'Cả ba chất.'],
      ans: 2,
      exp: 'Chỉ carboxylic acid (acetic acid) làm quỳ tím hóa đỏ.',
    },
    sections: [
      {
        heading: 'Chuỗi chuyển hóa tổng kết cả năm Hóa hữu cơ 11',
        keyRule: 'Alkane → Alkene → Alcohol bậc I → Aldehyde → Carboxylic acid → Ester',
        points: [
          'Nhận biết nhanh: Acid (<b>quỳ đỏ / NaHCO<sub>3</sub></b>), Aldehyde (<b>Tollens → Ag / Cu<sub>2</sub>O đỏ gạch</b>), Methyl ketone (<b>I<sub>2</sub>/NaOH → CHI<sub>3</sub> vàng</b>), Phenol (<b>nước Br<sub>2</sub> → kết tủa trắng</b>).',
        ],
      },
    ],
    equations: [
      { label: 'Chốt phản ứng cuối chương', eq: 'CH<sub>3</sub>CH<sub>2</sub>OH —(CuO, t°)→ CH<sub>3</sub>CHO —(+[O])→ CH<sub>3</sub>COOH —(+C<sub>2</sub>H<sub>5</sub>OH)→ CH<sub>3</sub>COOC<sub>2</sub>H<sub>5</sub>' },
    ],
    quickChecks: [
      {
        id: 'b25-c1',
        q: 'Thuốc thử phân biệt dung dịch CH<sub>3</sub>CHO, CH<sub>3</sub>COCH<sub>3</sub> và CH<sub>3</sub>COOH là',
        opts: ['quỳ tím và thuốc thử Tollens.', 'nước Br<sub>2</sub>.', 'kim loại Na.', 'dd NaCl.'],
        ans: 0,
        exp: 'Quỳ tím nhận ra CH<sub>3</sub>COOH (đỏ); Tollens nhận ra CH<sub>3</sub>CHO (Ag↓); còn lại là CH<sub>3</sub>COCH<sub>3</sub>.',
      },
    ],
    summaryTip: 'Chúc mừng bạn đã đi hết toàn bộ 25 bài SGK Hóa Học 11 (Kết nối tri thức) + 5 bài bù gốc nền tảng.',
  },
];

export const HOA11_ALL_LESSONS: ChemLesson[] = [
  ...HOA11_LESSONS_PART1,
  ...HOA11_LESSONS_HK2,
];

export const TOTAL_HOA11_LESSONS_COUNT = HOA11_ALL_LESSONS.length;

export function getChemLessonById(id: string | undefined): ChemLesson | undefined {
  if (!id) return undefined;
  return HOA11_ALL_LESSONS.find((l) => l.id === id);
}

export function getChemLessonsByChapter(chapterId: string): ChemLesson[] {
  return HOA11_ALL_LESSONS.filter((l) => l.chapterId === chapterId);
}

export { HOA11_CHAPTERS, type ChemChapter, type ChemLesson };
