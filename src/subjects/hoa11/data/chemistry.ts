export interface ChemFlashcard {
  id: number;
  tag: string;
  front: string;
  back: string;
}

export interface OxidationStep {
  value: string;
  species: string;
  role?: string;
  tone: 'reductor' | 'both' | 'neutral' | 'oxidizer';
}

export interface OxidationScale {
  id: 'nitrogen' | 'sulfur';
  title: string;
  meta: string;
  tip: string;
  steps: OxidationStep[];
}

export interface ChemTheoryCard {
  id: number;
  title: string;
  points: string[];
}

export type ChemTopic = 'Nitrogen' | 'NH3 & HNO3' | 'Sulfur & SO2' | 'H2SO4';

export interface ChemMcq {
  id: number;
  topic: ChemTopic;
  q: string;
  opts: [string, string, string, string];
  ans: 0 | 1 | 2 | 3;
  exp: string;
}

export interface ChemTfItem {
  k: 'a' | 'b' | 'c' | 'd';
  text: string;
  ans: boolean;
  exp: string;
}

export interface ChemTfQuestion {
  id: number;
  stem: string;
  items: [ChemTfItem, ChemTfItem, ChemTfItem, ChemTfItem];
}

export interface ChemShortQuestion {
  id: number;
  q: string;
  ans: string;
  exp: string;
}

export interface ChemChain {
  id: string;
  title: string;
  nodes: string[];
  eqs: string[];
}

export interface ChemEquationGroup {
  id: string;
  title: string;
  eqs: Array<[string, string]>;
}

export interface ChemEssaySolution {
  id: string;
  badge: string;
  prompt: string;
  steps: string[];
}

export const HOA11_TOPICS: ChemTopic[] = ['Nitrogen', 'NH3 & HNO3', 'Sulfur & SO2', 'H2SO4'];

export const HOA11_OXIDATION_SCALES: OxidationScale[] = [
  {
    id: 'nitrogen',
    title: 'Trục số oxi hóa của Nitrogen (Z = 7)',
    meta: 'Chu kì 2 • Nhóm VA',
    tip: '<b>Mẹo nhớ:</b> Tăng số oxi hóa = <b>Chất khử</b> (bị oxi hóa). Giảm số oxi hóa = <b>Chất oxi hóa</b> (bị khử).',
    steps: [
      { value: '-3', species: 'NH<sub>3</sub>, NH<sub>4</sub><sup>+</sup>', role: 'Chỉ khử', tone: 'reductor' },
      { value: '0', species: 'N<sub>2</sub>', role: 'Khử & OXH', tone: 'both' },
      { value: '+1', species: 'N<sub>2</sub>O', tone: 'neutral' },
      { value: '+2', species: 'NO', tone: 'neutral' },
      { value: '+3', species: 'HNO<sub>2</sub>', tone: 'neutral' },
      { value: '+4', species: 'NO<sub>2</sub>', tone: 'neutral' },
      { value: '+5', species: 'HNO<sub>3</sub>, NO<sub>3</sub><sup>-</sup>', role: 'Chỉ OXH', tone: 'oxidizer' },
    ],
  },
  {
    id: 'sulfur',
    title: 'Trục số oxi hóa của Sulfur (Z = 16)',
    meta: 'Chu kì 3 • Nhóm VIA',
    tip: '<b>Lưu ý:</b> Cấu hình e lớp ngoài cùng của S là <b>3s<sup>2</sup>3p<sup>4</sup></b> (6e ngoài cùng, 2e độc thân ở trạng thái cơ bản).',
    steps: [
      { value: '-2', species: 'H<sub>2</sub>S, FeS<sub>2</sub>', role: 'Chỉ tính khử', tone: 'reductor' },
      { value: '0', species: 'S (S<sub>8</sub>)', role: 'Khử & OXH', tone: 'both' },
      { value: '+4', species: 'SO<sub>2</sub>, H<sub>2</sub>SO<sub>3</sub>', role: 'Khử & OXH', tone: 'both' },
      { value: '+6', species: 'SO<sub>3</sub>, H<sub>2</sub>SO<sub>4</sub>, oleum', role: 'Chỉ tính OXH', tone: 'oxidizer' },
    ],
  },
];

export const HOA11_FLASHCARDS: ChemFlashcard[] = [
  { id: 1, tag: 'Nitrogen', front: 'Vì sao N<sub>2</sub> kém hoạt động (trơ) ở nhiệt độ thường?', back: 'Do phân tử N<sub>2</sub> có liên kết ba (N ≡ N) năng lượng liên kết rất lớn, rất bền vững.' },
  { id: 2, tag: 'Nitrogen', front: 'Thu khí N<sub>2</sub> trong PTN bằng phương pháp nào? Vì sao?', back: 'Phương pháp dời nước vì khí N<sub>2</sub> ít tan trong nước.' },
  { id: 3, tag: 'Nitrogen', front: 'Các số oxi hóa của Nitrogen TRONG HỢP CHẤT?', back: '-3, +1, +2, +3, +4, +5 (KHÔNG có mức 0 vì 0 là đơn chất N<sub>2</sub>).' },
  { id: 4, tag: 'Ammonia', front: 'Hình dạng phân tử NH<sub>3</sub> và nguyên nhân gây tính base?', back: 'Dạng chóp tam giác. Có tính base yếu vì trên nguyên tử N còn 1 cặp electron tự do có khả năng nhận H<sup>+</sup>.' },
  { id: 5, tag: 'Ammonia', front: 'Hiện tượng thí nghiệm phun tia khí NH<sub>3</sub> vào nước có phenolphthalein?', back: 'NH<sub>3</sub> tan rất nhiều làm giảm áp suất, hút nước phun thành tia màu hồng (dung dịch có tính base).' },
  { id: 6, tag: 'Muối Ammonium', front: 'Thuốc thử nhận biết ion NH<sub>4</sub><sup>+</sup> và hiện tượng?', back: 'Dùng dung dịch kiềm (NaOH) đun nóng nhẹ → có khí mùi khai (NH<sub>3</sub>) bay lên làm xanh quỳ tím ẩm.' },
  { id: 7, tag: 'Bẫy nhiệt phân', front: 'Muối ammonium nào nhiệt phân KHÔNG tạo khí NH<sub>3</sub>?', back: 'NH<sub>4</sub>NO<sub>2</sub> (tạo N<sub>2</sub> + 2H<sub>2</sub>O) và NH<sub>4</sub>NO<sub>3</sub> (tạo N<sub>2</sub>O + 2H<sub>2</sub>O).' },
  { id: 8, tag: 'HNO3', front: 'Kim loại nào KHÔNG tác dụng với HNO<sub>3</sub> đặc, nóng?', back: 'Au và Pt. (Lưu ý: Fe, Al, Cr bị thụ động hóa trong HNO<sub>3</sub> đặc, NGUỘI).' },
  { id: 9, tag: 'Sulfur', front: 'Cấu hình electron lớp ngoài cùng và số e độc thân của S (Z=16)?', back: '3s<sup>2</sup>3p<sup>4</sup> (Chu kì 3, nhóm VIA). Ở trạng thái cơ bản có 2 electron độc thân.' },
  { id: 10, tag: 'Sulfur', front: 'Cấu tạo phân tử sulfur đơn chất ở nhiệt độ phòng và tính tan?', back: 'Phân tử S<sub>8</sub> dạng vòng khép kín, chất rắn màu vàng, không tan trong nước, tan tốt trong CS<sub>2</sub>.' },
  { id: 11, tag: 'Khoáng vật', front: 'Công thức hóa học của thạch cao sống?', back: 'CaSO<sub>4</sub>·2H<sub>2</sub>O (ứng dụng sản xuất xi măng, phấn viết bảng...).' },
  { id: 12, tag: 'SO2', front: 'Chất rắn dùng để làm khô khí SO<sub>2</sub> ẩm?', back: 'P<sub>2</sub>O<sub>5</sub> (KHÔNG dùng KOH, NaOH, CaO vì các chất này phản ứng với SO<sub>2</sub>).' },
  { id: 13, tag: 'SO2', front: 'SO<sub>2</sub> thể hiện tính khử hay oxi hóa khi gặp Br<sub>2</sub> và H<sub>2</sub>S?', back: 'Gặp nước Br<sub>2</sub>: tính khử (làm mất màu Br<sub>2</sub>). Gặp H<sub>2</sub>S: tính oxi hóa (tạo kết tủa S vàng).' },
  { id: 14, tag: 'H2SO4 đặc', front: 'Cách pha loãng dung dịch H<sub>2</sub>SO<sub>4</sub> đặc an toàn?', back: 'Rót từ từ acid vào nước và khuấy đều (KHÔNG rót nước vào acid vì tỏa nhiệt mạnh gây bắn bỏng).' },
  { id: 15, tag: 'H2SO4 đặc', front: 'Hiện tượng nhỏ H<sub>2</sub>SO<sub>4</sub> 98% vào đường saccharose & nguyên nhân gây bỏng?', back: 'Đường hóa đen và sủi bọt do H<sub>2</sub>SO<sub>4</sub> đặc có tính háo nước rất mạnh và tỏa nhiều nhiệt.' },
  { id: 16, tag: 'Nhận biết', front: 'Thuốc thử nhận biết ion SO<sub>4</sub><sup>2-</sup> (như Na<sub>2</sub>SO<sub>4</sub>, H<sub>2</sub>SO<sub>4</sub>)?', back: 'Dung dịch BaCl<sub>2</sub> → tạo kết tủa trắng BaSO<sub>4</sub> không tan trong acid.' },
];

export const HOA11_THEORY_CARDS: ChemTheoryCard[] = [
  {
    id: 1,
    title: '1. Nitrogen (N<sub>2</sub>) & Ammonia (NH<sub>3</sub>)',
    points: [
      '<b>N<sub>2</sub> trơ ở nhiệt độ thường</b> do phân tử có liên kết ba <b>N ≡ N</b> rất bền; thu bằng phương pháp <b>dời nước</b> vì ít tan trong nước.',
      'Khi có sấm chớp: N<sub>2</sub> + O<sub>2</sub> ⇌ 2NO (N<sub>2</sub> thể hiện <b>tính khử</b>). Tổng hợp NH<sub>3</sub> cần t° cao, p cao, xt Fe (không phải tia sét).',
      '<b>NH<sub>3</sub></b> có dạng hình học <b>chóp tam giác</b>, trên N còn cặp e tự do nên có <b>tính base yếu</b> (nhận H<sup>+</sup>) và <b>tính khử mạnh</b>.',
      'NH<sub>3</sub> tan rất tốt nhờ tạo liên kết hydrogen với nước, làm <b>quỳ tím ẩm hóa xanh</b>, <b>phenolphthalein hóa hồng</b> (thí nghiệm phun tia màu hồng).',
    ],
  },
  {
    id: 2,
    title: '2. Muối Ammonium & Nitric Acid (HNO<sub>3</sub>)',
    points: [
      '<b>Nhận biết NH<sub>4</sub><sup>+</sup>:</b> Dùng dd kiềm (NaOH) đun nóng nhẹ → có <b>khí mùi khai (NH<sub>3</sub>)</b> bay lên làm xanh quỳ tím ẩm.',
      '<b>Nhiệt phân muối ammonium:</b> NH<sub>4</sub>Cl, NH<sub>4</sub>HCO<sub>3</sub>, (NH<sub>4</sub>)<sub>2</sub>CO<sub>3</sub> → tạo <b>NH<sub>3</sub></b>; NH<sub>4</sub>NO<sub>2</sub> → tạo <b>N<sub>2</sub></b>; NH<sub>4</sub>NO<sub>3</sub> → tạo <b>N<sub>2</sub>O</b> (KHÔNG tạo NH<sub>3</sub>).',
      '<b>HNO<sub>3</sub></b> có N ở mức <b>+5</b> (cao nhất): không tác dụng với <b>Au, Pt</b>; <b>thụ động hóa Fe, Al, Cr</b> trong HNO<sub>3</sub> đặc, nguội.',
      'Tác dụng NaOH, Cu(OH)<sub>2</sub>, CaCO<sub>3</sub> → thể hiện <b>tính acid</b>; tác dụng Cu, FeO, S → thể hiện <b>tính oxi hóa mạnh</b>.',
    ],
  },
  {
    id: 3,
    title: '3. Sulfur (S) & Sulfur Dioxide (SO<sub>2</sub>)',
    points: [
      '<b>S<sub>8</sub></b> dạng vòng khép kín, chất rắn màu vàng, <b>không tan trong nước</b>, tan tốt trong CS<sub>2</sub>. Phần lớn dùng sản xuất H<sub>2</sub>SO<sub>4</sub>.',
      '<b>Thạch cao sống:</b> CaSO<sub>4</sub>·2H<sub>2</sub>O. S tác dụng O<sub>2</sub> → chất khử; tác dụng H<sub>2</sub>, Fe, Hg → chất oxi hóa (chất bị khử).',
      '<b>SO<sub>2</sub></b> là nguyên nhân chính gây <b>mưa acid</b>, tẩy trắng bột gỗ/đường. Làm <b>mất màu nước Br<sub>2</sub></b> (tính khử), tác dụng <b>H<sub>2</sub>S tạo S vàng</b> (tính oxi hóa).',
      '<b>Làm khô khí SO<sub>2</sub>:</b> Dùng <b>P<sub>2</sub>O<sub>5</sub></b> (không dùng KOH, NaOH, CaO vì phản ứng với SO<sub>2</sub>).',
    ],
  },
  {
    id: 4,
    title: '4. Sulfuric Acid (H<sub>2</sub>SO<sub>4</sub>) & Sản Xuất',
    points: [
      '<b>H<sub>2</sub>SO<sub>4</sub> đặc</b> có tính <b>háo nước mạnh</b> (làm đường saccharose C<sub>12</sub>H<sub>22</sub>O<sub>11</sub> <b>hóa đen</b>), gây bỏng nặng chủ yếu do háo nước & tỏa nhiệt.',
      '<b>Pha loãng H<sub>2</sub>SO<sub>4</sub> đặc:</b> PHẢI <b>rót từ từ acid vào nước</b> và khuấy đều (tuyệt đối không rót nước vào acid).',
      '<b>H<sub>2</sub>SO<sub>4</sub> loãng</b> không tác dụng Cu, Ag, Au, Pt; <b>H<sub>2</sub>SO<sub>4</sub> đặc nóng</b> hòa tan được Cu, C, KBr... (trừ Au, Pt).',
      '<b>Nhận biết ion SO<sub>4</sub><sup>2-</sup>:</b> Dùng dd <b>BaCl<sub>2</sub></b> → kết tủa trắng <b>BaSO<sub>4</sub></b>. Sản xuất công nghiệp theo <b>phương pháp tiếp xúc</b> (hấp thụ SO<sub>3</sub> bằng H<sub>2</sub>SO<sub>4</sub> 98% tạo oleum H<sub>2</sub>SO<sub>4</sub>·nSO<sub>3</sub>).',
    ],
  },
];

export const HOA11_MCQS: ChemMcq[] = [
  { id: 1, topic: 'Nitrogen', q: 'Vị trí của nitrogen (Z = 7) trong bảng hệ thống tuần hoàn là', opts: ['ô 14, chu kỳ 2, nhóm VA.', 'ô 14, chu kỳ 3, nhóm IIIA.', 'ô 7, chu kỳ 2, nhóm VA.', 'ô 7, chu kỳ 3, nhóm IIIA.'], ans: 2, exp: 'Z = 7 → cấu hình 1s<sup>2</sup>2s<sup>2</sup>2p<sup>3</sup> → ô 7, chu kỳ 2, nhóm VA.' },
  { id: 2, topic: 'Nitrogen', q: 'Phân tử nitrogen có cấu tạo là', opts: ['N = N.', 'N ≡ N.', 'N – N.', 'N → N.'], ans: 1, exp: 'Mỗi nguyên tử N góp chung 3 electron tạo liên kết ba N ≡ N.' },
  { id: 3, topic: 'Nitrogen', q: 'Trong hợp chất nitrogen có các mức oxi hoá (đặc trưng) nào sau đây?', opts: ['-3, +3, +5.', '-3, 0, +3, +5.', '-3, +1, +2, +3, +4, +5.', '-3, 0, +1, +2, +3, +4, +5.'], ans: 2, exp: 'Đề hỏi TRONG HỢP CHẤT nên loại mức 0 (đơn chất N<sub>2</sub>) → đáp án C.' },
  { id: 4, topic: 'Nitrogen', q: 'Ở nhiệt độ thường, nitrogen kém hoạt động hóa học là do', opts: ['nitrogen có bán kính nguyên tử nhỏ.', 'nitrogen có độ âm điện lớn nhất trong nhóm.', 'phân tử nitrogen có liên kết ba khá bền.', 'phân tử nitrogen không phân cực.'], ans: 2, exp: 'Liên kết ba N ≡ N có năng lượng liên kết rất lớn (945 kJ/mol) nên rất khó bẻ gãy ở nhiệt độ thường.' },
  { id: 5, topic: 'Nitrogen', q: 'Trong những nhận xét dưới đây, nhận xét nào là đúng?', opts: ['Nitrogen không duy trì sự cháy, sự hô hấp và là một khí độc.', 'Ở điều kiện thường, nitrogen trơ về mặt hóa học do phân tử có một liên kết ba bền vững.', 'Trong các phản ứng hóa học, nitrogen chỉ thể hiện tính khử.', 'Số oxi hóa của nitrogen trong các ion và hợp chất NH<sub>4</sub><sup>+</sup>, NO<sub>3</sub><sup>-</sup>, N<sub>2</sub>O lần lượt là -3, +5, +4.'], ans: 1, exp: 'A sai (N<sub>2</sub> không độc); C sai (vừa khử vừa oxi hóa); D sai (N<sub>2</sub>O là +1).' },
  { id: 6, topic: 'Nitrogen', q: 'Trong phòng thí nghiệm, người ta thu khí nitrogen bằng phương pháp dời nước vì', opts: ['N<sub>2</sub> nhẹ hơn không khí.', 'N<sub>2</sub> ít tan trong nước.', 'N<sub>2</sub> không duy trì sự sống, sự cháy.', 'N<sub>2</sub> dễ hoá lỏng, hóa rắn ở nhiệt độ thấp.'], ans: 1, exp: 'Các khí ít tan trong nước được thu bằng phương pháp dời nước.' },
  { id: 7, topic: 'Nitrogen', q: 'Khi có sấm chớp, nitrogen phản ứng với oxygen trong khí quyển sinh ra khí', opts: ['CO.', 'NO.', 'SO<sub>2</sub>.', 'CO<sub>2</sub>.'], ans: 1, exp: 'N<sub>2</sub> + O<sub>2</sub> ⇌ 2NO (ở ~3000°C hoặc có tia lửa điện).' },
  { id: 8, topic: 'Nitrogen', q: 'Phản ứng nào sau đây nitrogen thể hiện tính khử?', opts: ['N<sub>2</sub> + O<sub>2</sub> ⇌ 2NO', 'N<sub>2</sub> + 3H<sub>2</sub> ⇌ 2NH<sub>3</sub>', 'N<sub>2</sub> + 6Li → 2Li<sub>3</sub>N', 'N<sub>2</sub> + 3Ca → Ca<sub>3</sub>N<sub>2</sub>'], ans: 0, exp: 'Trong N<sub>2</sub> + O<sub>2</sub> → 2NO, số oxi hóa của N tăng từ 0 lên +2 → chất khử.' },
  { id: 9, topic: 'Nitrogen', q: 'Cho các phản ứng sau: (1) N<sub>2</sub> + O<sub>2</sub> ⇌ 2NO; (2) N<sub>2</sub> + 3H<sub>2</sub> ⇌ 2NH<sub>3</sub>. Trong hai phản ứng trên thì nitrogen', opts: ['chỉ thể hiện tính oxi hóa.', 'chỉ thể hiện tính khử.', 'thể hiện tính khử và tính oxi hóa.', 'không thể hiện tính khử và tính oxi hóa.'], ans: 2, exp: 'Ở (1) N tăng 0 → +2 (tính khử); ở (2) N giảm 0 → -3 (tính oxi hóa).' },
  { id: 10, topic: 'Nitrogen', q: 'Cho các phát biểu về nitrogen: (a) Trong hợp chất, số oxi hóa thường gặp là -3, 0, +4, +5. (b) Khí nitrogen kém hoạt động ở nhiệt độ thường. (c) Nitrogen là phi kim tương đối hoạt động ở nhiệt độ cao. (d) Trong tự nhiên, nitrogen chỉ tồn tại ở dạng đơn chất. (e) Nitrogen là chất khí, không màu, tan ít trong nước. Số phát biểu đúng là', opts: ['3.', '2.', '5.', '4.'], ans: 0, exp: 'Các phát biểu đúng là (b), (c), (e) → 3 phát biểu. (a) sai vì có 0; (d) sai vì tồn tại cả dạng hợp chất.' },
  { id: 11, topic: 'NH3 & HNO3', q: 'Công thức phân tử của ammonia là', opts: ['N<sub>2</sub>H<sub>4</sub>.', 'NH<sub>4</sub>Cl.', 'NH<sub>3</sub>.', 'HNO<sub>3</sub>.'], ans: 2, exp: 'Ammonia có công thức phân tử là NH<sub>3</sub>.' },
  { id: 12, topic: 'NH3 & HNO3', q: 'Trong ammonia, nitrogen có số oxi hoá là', opts: ['+3.', '-3.', '+4.', '+5.'], ans: 1, exp: 'Trong NH<sub>3</sub>, H là +1 nên N có số oxi hóa là -3.' },
  { id: 13, topic: 'NH3 & HNO3', q: 'Ammonia là một nguyên liệu hóa học quan trọng. Phát biểu nào sau đây về tính chất của khí ammonia là <b>sai</b>?', opts: ['Không màu.', 'Dễ hóa lỏng.', 'Tan trong nước.', 'Không mùi.'], ans: 3, exp: 'Khí NH<sub>3</sub> có mùi khai và xốc đặc trưng, không phải không mùi.' },
  { id: 14, topic: 'NH3 & HNO3', q: 'Tính base của NH<sub>3</sub> do', opts: ['trên N còn cặp electron tự do.', 'phân tử có 3 liên kết cộng hóa trị phân cực.', 'NH<sub>3</sub> tan được nhiều trong nước.', 'NH<sub>3</sub> tác dụng với nước tạo NH<sub>4</sub>OH.'], ans: 0, exp: 'Cặp e chưa liên kết trên N giúp NH<sub>3</sub> nhận proton H<sup>+</sup> (tính base theo Brønsted–Lowry).' },
  { id: 15, topic: 'NH3 & HNO3', q: 'Khí ammonia làm giấy quỳ tím ẩm', opts: ['chuyển thành màu đỏ.', 'chuyển thành màu xanh.', 'không đổi màu.', 'mất màu.'], ans: 1, exp: 'NH<sub>3</sub> + H<sub>2</sub>O ⇌ NH<sub>4</sub><sup>+</sup> + OH<sup>-</sup> → môi trường base làm quỳ tím hóa xanh.' },
  { id: 16, topic: 'NH3 & HNO3', q: 'Tính chất hóa học của NH<sub>3</sub> là', opts: ['tính base mạnh, tính khử.', 'tính base yếu, tính oxi hóa.', 'tính khử mạnh, tính base yếu.', 'tính base mạnh, tính oxi hóa.'], ans: 2, exp: 'NH<sub>3</sub> có tính base yếu và tính khử mạnh (N ở mức thấp nhất -3).' },
  { id: 17, topic: 'NH3 & HNO3', q: 'Thí nghiệm nạp đầy khí NH<sub>3</sub> vào bình rồi nhúng ống vuốt nhọn vào chậu nước có phenolphthalein. Cho các phát biểu: (1) Nước phun vào bình thành tia màu hồng. (2) Phenolphthalein hóa hồng chứng tỏ dung dịch có tính acid. (3) NH<sub>3</sub> tan nhiều làm giảm áp suất nên nước bị hút vào. (4) Thay NH<sub>3</sub> bằng HCl hiện tượng tương tự. (5) Thí nghiệm chứng minh NH<sub>3</sub> có tính khử mạnh. Số phát biểu đúng là', opts: ['3.', '5.', '2.', '4.'], ans: 2, exp: 'Chỉ có (1) và (3) đúng → 2 phát biểu. (2) sai (tính base); (4) sai (HCl không làm hồng phenolphthalein); (5) sai.' },
  { id: 18, topic: 'NH3 & HNO3', q: 'Chất nào dưới đây là muối ammonium?', opts: ['NaNO<sub>3</sub>.', 'NH<sub>4</sub>Cl.', 'NH<sub>3</sub>.', 'NO.'], ans: 1, exp: 'Muối ammonium chứa cation NH<sub>4</sub><sup>+</sup> → NH<sub>4</sub>Cl.' },
  { id: 19, topic: 'NH3 & HNO3', q: 'Để nhận ra sự có mặt của ion ammonium có thể dùng hóa chất nào dưới đây?', opts: ['HCl.', 'H<sub>2</sub>SO<sub>4</sub>.', 'NaNO<sub>3</sub>.', 'NaOH.'], ans: 3, exp: 'NH<sub>4</sub><sup>+</sup> + OH<sup>-</sup> → NH<sub>3</sub>↑ (mùi khai) + H<sub>2</sub>O.' },
  { id: 20, topic: 'NH3 & HNO3', q: 'Cho từ từ dung dịch NH<sub>4</sub>Cl vào dung dịch NaOH, đun nóng nhẹ. Hiện tượng xảy ra là', opts: ['có kết tủa trắng.', 'không có hiện tượng.', 'có khí mùi khai bay lên và kết tủa trắng.', 'có khí mùi khai bay lên.'], ans: 3, exp: 'NH<sub>4</sub>Cl + NaOH → NaCl + NH<sub>3</sub>↑ (mùi khai) + H<sub>2</sub>O.' },
  { id: 21, topic: 'NH3 & HNO3', q: 'Chất nào dưới đây nhiệt phân <b>không</b> thu được khí NH<sub>3</sub>?', opts: ['NH<sub>4</sub>Cl.', 'NH<sub>4</sub>HCO<sub>3</sub>.', '(NH<sub>4</sub>)<sub>2</sub>CO<sub>3</sub>.', 'NH<sub>4</sub>NO<sub>3</sub>.'], ans: 3, exp: 'NH<sub>4</sub>NO<sub>3</sub> → N<sub>2</sub>O + 2H<sub>2</sub>O (t°), không sinh ra NH<sub>3</sub>.' },
  { id: 22, topic: 'NH3 & HNO3', q: 'Trong phân tử HNO<sub>3</sub>, nguyên tử N có', opts: ['số oxi hoá +2.', 'số oxi hoá +5.', 'số oxi hoá +4.', 'số oxi hoá +3.'], ans: 1, exp: 'H(+1) + N(x) + 3×O(-2) = 0 ⇒ x = +5.' },
  { id: 23, topic: 'NH3 & HNO3', q: 'Kim loại nào sau đây <b>không</b> tác dụng với HNO<sub>3</sub> đặc, nóng?', opts: ['Fe.', 'Cu.', 'Ag.', 'Pt.'], ans: 3, exp: 'HNO<sub>3</sub> không tác dụng với Au và Pt.' },
  { id: 24, topic: 'NH3 & HNO3', q: 'Phản ứng của HNO<sub>3</sub> với chất nào sau đây chứng minh HNO<sub>3</sub> có tính acid?', opts: ['Cu.', 'NaOH.', 'S.', 'FeO.'], ans: 1, exp: 'HNO<sub>3</sub> + NaOH → NaNO<sub>3</sub> + H<sub>2</sub>O (phản ứng trung hòa, không thay đổi số oxi hóa).' },
  { id: 25, topic: 'NH3 & HNO3', q: 'Trong phản ứng với chất nào sau đây, HNO<sub>3</sub> đóng vai trò là chất oxi hoá?', opts: ['Cu.', 'NaOH.', 'Cu(OH)<sub>2</sub>.', 'CaCO<sub>3</sub>.'], ans: 0, exp: 'Cu + 4HNO<sub>3</sub> đặc → Cu(NO<sub>3</sub>)<sub>2</sub> + 2NO<sub>2</sub> + 2H<sub>2</sub>O (N giảm +5 → +4).' },
  { id: 26, topic: 'Sulfur & SO2', q: 'Nguyên tố S (Z = 16) có cấu hình electron lớp ngoài cùng là', opts: ['3s<sup>2</sup>3p<sup>4</sup>.', '3s<sup>2</sup>3p<sup>6</sup>.', '3s<sup>2</sup>3p<sup>5</sup>.', '3s<sup>2</sup>3p<sup>3</sup>.'], ans: 0, exp: 'Z = 16: 1s<sup>2</sup>2s<sup>2</sup>2p<sup>6</sup>3s<sup>2</sup>3p<sup>4</sup>.' },
  { id: 27, topic: 'Sulfur & SO2', q: 'Nguyên tố sulfur ở ô số 16, nhóm VIA, chu kì 3 trong bảng tuần hoàn. Ở trạng thái cơ bản, nguyên tử sulfur có số electron độc thân là', opts: ['1.', '2.', '3.', '6.'], ans: 1, exp: 'Phân lớp 3p<sup>4</sup> có 3 orbital: 1 orbital đã ghép đôi và 2 orbital chứa 1e độc thân.' },
  { id: 28, topic: 'Sulfur & SO2', q: 'Vị trí nguyên tố S (Z = 16) trong bảng tuần hoàn là', opts: ['chu kì 3, nhóm IIA.', 'chu kì 3, nhóm IVA.', 'chu kì 3, nhóm VIA.', 'chu kì 2, nhóm IVA.'], ans: 2, exp: '3 lớp e → chu kì 3; 6e lớp ngoài cùng → nhóm VIA.' },
  { id: 29, topic: 'Sulfur & SO2', q: 'Số oxi hóa thấp nhất của nguyên tử sulfur (S) trong hợp chất là', opts: ['-1.', '+4.', '+6.', '-2.'], ans: 3, exp: 'Nhóm VIA có số oxi hóa thấp nhất là 6 - 8 = -2 (ví dụ H<sub>2</sub>S).' },
  { id: 30, topic: 'Sulfur & SO2', q: 'Số oxi hóa cao nhất của nguyên tử sulfur (S) trong hợp chất là', opts: ['-1.', '+4.', '+6.', '-2.'], ans: 2, exp: 'Nhóm VIA có số oxi hóa cao nhất là +6 (ví dụ SO<sub>3</sub>, H<sub>2</sub>SO<sub>4</sub>).' },
  { id: 31, topic: 'Sulfur & SO2', q: 'Phát biểu nào sau đây đúng?', opts: ['Nguyên tử sulfur có cấu hình electron là 1s<sup>2</sup>2s<sup>2</sup>2p<sup>6</sup>3s<sup>2</sup>3p<sup>6</sup>3d<sup>10</sup>4s<sup>2</sup>.', 'Khi tác dụng với kim loại, sulfur thể hiện tính khử.', 'Khi tác dụng với fluorine, sulfur thể hiện tính oxi hóa.', 'Phần lớn sulfur dùng để sản xuất sulfuric acid.'], ans: 3, exp: 'Phần lớn (~90%) sulfur khai thác dùng sản xuất H<sub>2</sub>SO<sub>4</sub>.' },
  { id: 32, topic: 'Sulfur & SO2', q: 'Phát biểu nào sau đây <b>không đúng</b>?', opts: ['Phân tử sulfur gồm 8 nguyên tử (S<sub>8</sub>) có dạng vòng khép kín.', 'Sulfur tan nhiều trong nước, ít tan trong alcohol và carbon disulfide.', 'Trong tự nhiên, sulfur tồn tại cả ở dạng đơn chất và hợp chất.', 'Các khoáng vật pyrite, chalcopyrite, thần sa, thạch cao đều có chứa sulfur.'], ans: 1, exp: 'Sulfur không tan trong nước, tan tốt trong CS<sub>2</sub> (carbon disulfide).' },
  { id: 33, topic: 'Sulfur & SO2', q: 'Sulfur đóng vai trò chất khử khi tác dụng với đơn chất nào sau đây?', opts: ['Fe.', 'O<sub>2</sub>.', 'H<sub>2</sub>.', 'Hg.'], ans: 1, exp: 'S + O<sub>2</sub> → SO<sub>2</sub> (S tăng 0 → +4 → chất khử).' },
  { id: 34, topic: 'Sulfur & SO2', q: 'Trong phản ứng: S + O<sub>2</sub> → SO<sub>2</sub> (t°). Sulfur đóng vai trò là', opts: ['chất khử.', 'chất oxi hóa.', 'chất bị khử.', 'kim loại.'], ans: 0, exp: 'S tăng số oxi hóa từ 0 lên +4 → chất khử.' },
  { id: 35, topic: 'Sulfur & SO2', q: 'Trong phản ứng: S + H<sub>2</sub> → H<sub>2</sub>S (t°). Sulfur đóng vai trò là', opts: ['chất khử.', 'chất bị khử.', 'chất bị oxi hóa.', 'vừa là chất khử, vừa là chất oxi hóa.'], ans: 1, exp: 'S giảm từ 0 xuống -2 → chất oxi hóa (tức là chất bị khử).' },
  { id: 36, topic: 'Sulfur & SO2', q: 'Trong công nghiệp, phần lớn sulfur đơn chất sau khi khai thác ở các mỏ được dùng làm nguyên liệu để', opts: ['lưu hoá cao su tự nhiên.', 'sản xuất sulfuric acid.', 'điều chế thuốc bảo vệ thực vật.', 'bảo chế thuốc đông y.'], ans: 1, exp: 'Phần lớn sulfur đơn chất dùng để sản xuất sulfuric acid (H<sub>2</sub>SO<sub>4</sub>).' },
  { id: 37, topic: 'Sulfur & SO2', q: 'Thạch cao sống là một dạng tồn tại phổ biến của sulfur trong tự nhiên, được sử dụng làm nguyên liệu để sản xuất xi măng, phấn viết bảng,... Công thức của thạch cao sống là', opts: ['BaSO<sub>4</sub>.', 'CaSO<sub>4</sub>·2H<sub>2</sub>O.', 'MgSO<sub>4</sub>.', 'CuSO<sub>4</sub>·5H<sub>2</sub>O.'], ans: 1, exp: 'Thạch cao sống có công thức là CaSO<sub>4</sub>·2H<sub>2</sub>O.' },
  { id: 38, topic: 'Sulfur & SO2', q: 'Ở điều kiện thích hợp, sulfur dioxide đóng vai trò là chất oxi hoá khi tác dụng với', opts: ['NO<sub>2</sub>.', 'H<sub>2</sub>S.', 'NaOH.', 'Ca(OH)<sub>2</sub>.'], ans: 1, exp: 'SO<sub>2</sub> + 2H<sub>2</sub>S → 3S↓ + 2H<sub>2</sub>O (S trong SO<sub>2</sub> giảm +4 → 0).' },
  { id: 39, topic: 'Sulfur & SO2', q: 'Thí nghiệm điều chế khí SO<sub>2</sub> từ dd H<sub>2</sub>SO<sub>4</sub> + Na<sub>2</sub>SO<sub>3</sub> rồi dẫn vào ống nghiệm đựng nước Br<sub>2</sub> (có bông tẩm NaOH ở miệng ống). Hiện tượng quan sát được trong ống nghiệm đựng nước Br<sub>2</sub> là', opts: ['Có kết tủa xuất hiện.', 'Dung dịch nước Br<sub>2</sub> bị mất màu.', 'Vừa có kết tủa vừa mất màu dung dịch nước Br<sub>2</sub>.', 'Dung dịch nước Br<sub>2</sub> không bị mất màu.'], ans: 1, exp: 'SO<sub>2</sub> + Br<sub>2</sub> + 2H<sub>2</sub>O → H<sub>2</sub>SO<sub>4</sub> + 2HBr → nước Br<sub>2</sub> bị mất màu.' },
  { id: 40, topic: 'Sulfur & SO2', q: 'Sau khi điều chế, khí SO<sub>2</sub> có lẫn hơi nước được dẫn qua bình làm khô chứa các hạt chất rắn T rồi thu vào bình chứa khí SO<sub>2</sub> khô. Chất T có thể là', opts: ['KOH.', 'NaOH.', 'CaO.', 'P<sub>2</sub>O<sub>5</sub>.'], ans: 3, exp: 'P<sub>2</sub>O<sub>5</sub> hút ẩm mạnh và không phản ứng với SO<sub>2</sub> (còn KOH, NaOH, CaO đều phản ứng với SO<sub>2</sub>).' },
  { id: 41, topic: 'Sulfur & SO2', q: 'Khi núi lửa hoạt động có sinh ra khí sulfur dioxide gây ô nhiễm không khí. Công thức của sulfur dioxide là', opts: ['H<sub>2</sub>S.', 'SO<sub>3</sub>.', 'SO<sub>2</sub>.', 'NO<sub>2</sub>.'], ans: 2, exp: 'Sulfur dioxide là SO<sub>2</sub>.' },
  { id: 42, topic: 'Sulfur & SO2', q: 'Trong khí thải do đốt nhiên liệu hóa thạch có chất khí X không màu, mùi hắc, gây viêm đường hô hấp ở người. Khi khuếch tán vào bầu khí quyển, X là nguyên nhân chủ yếu gây hiện tượng "mưa acid". X là', opts: ['SO<sub>2</sub>.', 'CO<sub>2</sub>.', 'H<sub>2</sub>S.', 'CO.'], ans: 0, exp: 'SO<sub>2</sub> là nguyên nhân chính gây mưa acid và có mùi hắc.' },
  { id: 43, topic: 'Sulfur & SO2', q: 'Khí Y làm đục nước vôi trong và được dùng làm chất tẩy trắng bột gỗ trong công nghiệp giấy, khử màu trong sản xuất đường, chống nấm mốc cho sản phẩm mây tre đan. Chất Y là', opts: ['CO<sub>2</sub>.', 'O<sub>3</sub>.', 'NH<sub>3</sub>.', 'SO<sub>2</sub>.'], ans: 3, exp: 'Đây là các ứng dụng điển hình của khí SO<sub>2</sub>.' },
  { id: 44, topic: 'Sulfur & SO2', q: 'Sulphur dioxide (SO<sub>2</sub>) là một trong những chất gây ô nhiễm không khí phổ biến. Biện pháp nào sau đây <b>không thể</b> giảm phát thải SO<sub>2</sub>?', opts: ['Phát triển các nguồn năng lượng sạch, thân thiện với môi trường.', 'Sử dụng các nguồn nhiên liệu như dầu mỏ, khí đốt.', 'Xây dựng hệ thống xử lí khí thải tại các nhà máy, khu công nghiệp.', 'Thu hồi sulfur từ các khí thải như H<sub>2</sub>S, SO<sub>2</sub>,...'], ans: 1, exp: 'Đốt dầu mỏ, khí đốt làm tăng phát thải SO<sub>2</sub> chứ không giảm.' },
  { id: 45, topic: 'H2SO4', q: 'Số oxi hóa của Sulfur trong H<sub>2</sub>SO<sub>4</sub> là', opts: ['+2.', '+4.', '+6.', '-4.'], ans: 2, exp: '2×(+1) + x + 4×(-2) = 0 ⇒ x = +6.' },
  { id: 46, topic: 'H2SO4', q: 'Cho vài giọt dung dịch BaCl<sub>2</sub> vào dung dịch nào sau đây sẽ tạo kết tủa trắng?', opts: ['NaCl.', 'Na<sub>2</sub>SO<sub>4</sub>.', 'NaNO<sub>3</sub>.', 'Na.'], ans: 1, exp: 'BaCl<sub>2</sub> + Na<sub>2</sub>SO<sub>4</sub> → BaSO<sub>4</sub>↓ (trắng) + 2NaCl.' },
  { id: 47, topic: 'H2SO4', q: 'Kim loại nào sau đây <b>không</b> tác dụng với dung dịch H<sub>2</sub>SO<sub>4</sub> loãng?', opts: ['Ag.', 'Mg.', 'Na.', 'Ca.'], ans: 0, exp: 'Ag đứng sau H trong dãy hoạt động hóa học nên không phản ứng với H<sub>2</sub>SO<sub>4</sub> loãng.' },
  { id: 48, topic: 'H2SO4', q: 'Kim loại nào sau đây tan trong dung dịch H<sub>2</sub>SO<sub>4</sub> đặc, nóng nhưng <b>không</b> tan trong H<sub>2</sub>SO<sub>4</sub> loãng?', opts: ['Cu.', 'Fe.', 'Al.', 'Zn.'], ans: 0, exp: 'Cu đứng sau H (không tan trong H<sub>2</sub>SO<sub>4</sub> loãng), nhưng tan trong H<sub>2</sub>SO<sub>4</sub> đặc, nóng sinh ra SO<sub>2</sub>.' },
  { id: 49, topic: 'H2SO4', q: 'Nhỏ dung dịch H<sub>2</sub>SO<sub>4</sub> 98% vào cốc đựng đường saccharose thì sẽ có hiện tượng gì?', opts: ['Đường bay hơi.', 'Đường hoá màu đen.', 'Đường hoá màu vàng.', 'Đường bị vón cục.'], ans: 1, exp: 'H<sub>2</sub>SO<sub>4</sub> đặc háo nước mạnh làm than hóa đường saccharose (hóa đen).' },
  { id: 50, topic: 'H2SO4', q: 'Cách pha loãng dung dịch H<sub>2</sub>SO<sub>4</sub> đặc nào sau đây đúng?', opts: ['Rót nhanh acid vào nước và khuấy đều.', 'Rót nhanh nước vào acid và khuấy đều.', 'Rót từ từ nước vào acid và khuấy đều.', 'Rót từ từ acid vào nước và khuấy đều.'], ans: 3, exp: 'Luôn rót từ từ acid vào nước và khuấy đều để phân tán nhiệt an toàn.' },
];

export const HOA11_TF_QUESTIONS: ChemTfQuestion[] = [
  {
    id: 1,
    stem: 'Cho phản ứng tổng hợp ammonia sau: N<sub>2</sub>(g) + 3H<sub>2</sub>(g) ⇌ 2NH<sub>3</sub>(g) (t°, p, xt), Δ<sub>r</sub>H°<sub>298</sub> = -91,8 kJ.',
    items: [
      { k: 'a', text: 'Trong phản ứng trên, phân tử N<sub>2</sub> đóng vai trò chất oxi hóa.', ans: true, exp: 'N giảm số oxi hóa từ 0 xuống -3 → chất oxi hóa.' },
      { k: 'b', text: 'Phản ứng trên phải được xúc tác từ các tia sét mới có thể xảy ra.', ans: false, exp: 'Tổng hợp NH<sub>3</sub> cần nhiệt độ cao, áp suất cao và xúc tác Fe (tia sét là phản ứng N<sub>2</sub> + O<sub>2</sub>).' },
      { k: 'c', text: 'Ammonia là hợp chất có tính khử mạnh và tính acid.', ans: false, exp: 'Ammonia có tính khử mạnh và tính base yếu (không phải tính acid).' },
      { k: 'd', text: 'Phản ứng trên là quá trình trung gian để sản xuất nitric acid.', ans: true, exp: 'Trong công nghiệp, NH<sub>3</sub> được oxi hóa thành NO → NO<sub>2</sub> → HNO<sub>3</sub>.' },
    ],
  },
  {
    id: 2,
    stem: 'Cho công thức Lewis và dạng hình học của phân tử ammonia (NH<sub>3</sub>). Các đặc điểm về cấu tạo phân tử ammonia sau đây là đúng hay sai?',
    items: [
      { k: 'a', text: 'Phân tử Ammonia có 3 nguyên tử hydrogen.', ans: true, exp: 'Công thức phân tử NH<sub>3</sub> gồm 1 N và 3 H.' },
      { k: 'b', text: 'Có dạng hình học là chóp tam giác.', ans: true, exp: 'Do N còn 1 cặp e tự do đẩy 3 cặp e liên kết → chóp tam giác.' },
      { k: 'c', text: 'Phân tử ammonia có tính base vì có thể cho đi một H.', ans: false, exp: 'Có tính base vì nguyên tử N còn cặp e tự do có khả năng NHẬN ion H<sup>+</sup>.' },
      { k: 'd', text: 'Phân tử NH<sub>3</sub> có thể tạo liên kết hydrogen với nước.', ans: true, exp: 'Liên kết hydrogen với H<sub>2</sub>O giúp NH<sub>3</sub> tan rất nhiều trong nước.' },
    ],
  },
  {
    id: 3,
    stem: 'Cho sơ đồ điều chế sulfuric acid từ quặng pyrite theo 3 giai đoạn: FeS<sub>2</sub> → SO<sub>2</sub> → SO<sub>3</sub> → H<sub>2</sub>SO<sub>4</sub>·nSO<sub>3</sub>.',
    items: [
      { k: 'a', text: 'Có thể thay thế quặng pyrite bằng thạch cao sống.', ans: false, exp: 'Thạch cao sống (CaSO<sub>4</sub>·2H<sub>2</sub>O) không cháy tạo SO<sub>2</sub>.' },
      { k: 'b', text: 'Sản xuất sulfuric acid theo quy trình trên gọi là phương pháp tiếp xúc.', ans: true, exp: 'Đúng, đây là phương pháp tiếp xúc trong công nghiệp.' },
      { k: 'c', text: 'Ở giai đoạn 3 nếu dùng nước để hấp thụ SO<sub>3</sub>, thì acid thu được sẽ có nồng độ cao hơn.', ans: false, exp: 'Dùng nước tạo sương mù acid, hấp thụ kém; phải dùng H<sub>2</sub>SO<sub>4</sub> đặc 98%.' },
      { k: 'd', text: 'Một loại quặng pyrite chứa 96% FeS<sub>2</sub>. Nếu mỗi ngày nhà máy sản xuất 100 tấn sulfuric acid 98% thì cần 68,44 tấn quặng pyrite với hiệu suất cả quá trình là 90%.', ans: false, exp: 'n<sub>H2SO4</sub> = 98/98 = 1 ⇒ n<sub>FeS2</sub> = 0,5/0,9 ⇒ m<sub>quặng</sub> = (0,5×120)/(0,9×0,96) = <b>69,44 tấn</b> ≠ 68,44 tấn.' },
    ],
  },
  {
    id: 4,
    stem: 'Học sinh A tiến hành thí nghiệm pha loãng 10 mL dung dịch H<sub>2</sub>SO<sub>4</sub> 98% (d = 1,84 g/mL) bằng 60 mL H<sub>2</sub>O (d = 1 g/mL).',
    items: [
      { k: 'a', text: 'Khi pha loãng acid, học sinh A rót từ từ nước vào acid và dùng đũa thủy tinh khuấy đều.', ans: false, exp: 'Phải rót từ từ ACID vào NƯỚC, không làm ngược lại.' },
      { k: 'b', text: 'Quá trình pha loãng sulfuric acid tỏa nhiều nhiệt.', ans: true, exp: 'H<sub>2</sub>SO<sub>4</sub> đặc tan trong nước tỏa nhiệt rất lớn.' },
      { k: 'c', text: 'Nồng độ phần trăm của dung dịch H<sub>2</sub>SO<sub>4</sub> sau khi pha loãng là 25,76%.', ans: false, exp: 'm<sub>dd acid</sub> = 18,4g; m<sub>ct</sub> = 18,032g; m<sub>dd sau</sub> = 78,4g ⇒ C% = 18,032/78,4 × 100% = <b>23%</b>.' },
      { k: 'd', text: 'Sulfuric acid đặc dễ gây bỏng khi rơi vào da, nguyên nhân chủ yếu là do nó có tính acid mạnh.', ans: false, exp: 'Nguyên nhân chủ yếu là do tính háo nước rất mạnh và tỏa nhiều nhiệt.' },
    ],
  },
];

export const HOA11_SHORT_QUESTIONS: ChemShortQuestion[] = [
  { id: 1, q: 'Cho 4 phản ứng: (1) N<sub>2</sub> + 3H<sub>2</sub> ⇌ 2NH<sub>3</sub>; (2) N<sub>2</sub> + O<sub>2</sub> ⇌ 2NO; (3) 4NH<sub>3</sub> + 3O<sub>2</sub> → 2N<sub>2</sub> + 6H<sub>2</sub>O; (4) NH<sub>3</sub> + HCl → NH<sub>4</sub>Cl. Số phương trình mà nguyên tố N có số oxi hóa giảm là bao nhiêu?', ans: '1', exp: 'Chỉ có (1) N giảm từ 0 → -3. Lưu ý bẫy: ở (3) N tăng từ -3 → 0.' },
  { id: 2, q: 'Cho sơ đồ: NH<sub>3</sub> → NO → NO<sub>2</sub> → HNO<sub>3</sub> → Cu(NO<sub>3</sub>)<sub>2</sub> → NO<sub>2</sub>. Số phản ứng mà nitrogen đóng vai trò chất khử là bao nhiêu?', ans: '3', exp: 'Gồm 3 phản ứng đầu: -3→+2, +2→+4, +4→+5 (đều tăng số oxi hóa).' },
  { id: 3, q: 'Cho phản ứng N<sub>2</sub>(g) + 3H<sub>2</sub>(g) ⇌ 2NH<sub>3</sub>(g). Ở trạng thái cân bằng: [N<sub>2</sub>] = 0,5M; [H<sub>2</sub>] = 0,1M; [NH<sub>3</sub>] = 0,3M. Hằng số cân bằng K<sub>C</sub> có giá trị là bao nhiêu?', ans: '180', exp: 'K<sub>C</sub> = [NH<sub>3</sub>]<sup>2</sup> / ([N<sub>2</sub>]·[H<sub>2</sub>]<sup>3</sup>) = 0,3<sup>2</sup> / (0,5 × 0,1<sup>3</sup>) = 0,09 / 0,0005 = <b>180</b>.' },
  { id: 4, q: 'Sản xuất 10 tấn dung dịch HNO<sub>3</sub> 68% từ ammonia theo sơ đồ NH<sub>3</sub> → NO → NO<sub>2</sub> → HNO<sub>3</sub> với hiệu suất 90%. Cần dùng bao nhiêu tấn ammonia? (Làm tròn đến hàng phần trăm)', ans: '2.04', exp: 'm<sub>HNO3</sub> = 6,8 tấn ⇒ n = 6,8/63. Cần m<sub>NH3</sub> = (6,8/63) × 17 / 0,9 ≈ <b>2,04 tấn</b>.' },
  { id: 5, q: 'Cho 5 phát biểu về sulfur: (1) S có 6e lớp ngoài cùng; (2) ở nhiệt độ thường S là chất rắn màu vàng; (3) SO<sub>2</sub> vừa có tính oxi hóa, vừa có tính khử; (4) H<sub>2</sub>SO<sub>4</sub> đặc háo nước mạnh gây bỏng nặng; (5) pha loãng H<sub>2</sub>SO<sub>4</sub> đặc rót nhanh nước vào acid. Số phát biểu ĐÚNG là bao nhiêu?', ans: '4', exp: 'Các phát biểu đúng là (1), (2), (3), (4) → 4 phát biểu. (5) sai.' },
  { id: 6, q: 'Cho các chất: Fe, Cu, dd BaCl<sub>2</sub>, NH<sub>3</sub>, dd NaCl, CuO, KOH. Số chất phản ứng được với dung dịch H<sub>2</sub>SO<sub>4</sub> loãng là bao nhiêu?', ans: '5', exp: '5 chất phản ứng: Fe, BaCl<sub>2</sub>, NH<sub>3</sub>, CuO, KOH (trừ Cu và NaCl).' },
  { id: 7, q: 'Cho các chất: C, ZnO, Au, CaCO<sub>3</sub>, KBr, C<sub>12</sub>H<sub>22</sub>O<sub>11</sub>. Số chất có phản ứng với sulfuric acid đặc nóng là bao nhiêu?', ans: '5', exp: '5 chất phản ứng: C, ZnO, CaCO<sub>3</sub>, KBr, C<sub>12</sub>H<sub>22</sub>O<sub>11</sub> (chỉ trừ Au).' },
  { id: 8, q: 'Ở nhiệt độ phòng, phân tử sulfur đơn chất gồm bao nhiêu nguyên tử liên kết với nhau bằng liên kết cộng hóa trị tạo thành dạng vòng khép kín?', ans: '8', exp: 'Phân tử sulfur đơn chất ở nhiệt độ phòng là S<sub>8</sub> (8 nguyên tử).' },
];

export const HOA11_CHAINS: ChemChain[] = [
  {
    id: 'chain-n',
    title: 'Chuỗi 1 — Hợp chất Nitrogen',
    nodes: ['NH<sub>4</sub>NO<sub>2</sub>', 'N<sub>2</sub>', 'NO', 'NO<sub>2</sub>', 'HNO<sub>3</sub>', 'Ca(NO<sub>3</sub>)<sub>2</sub>'],
    eqs: [
      '(1) NH<sub>4</sub>NO<sub>2</sub> —(t°)→ N<sub>2</sub>↑ + 2H<sub>2</sub>O',
      '(2) N<sub>2</sub> + O<sub>2</sub> ⇌ 2NO (t° ~ 3000°C / tia lửa điện)',
      '(3) 2NO + O<sub>2</sub> → 2NO<sub>2</sub> (nhiệt độ thường)',
      '(4) 4NO<sub>2</sub> + O<sub>2</sub> + 2H<sub>2</sub>O → 4HNO<sub>3</sub>',
      '(5) 2HNO<sub>3</sub> + Ca(OH)<sub>2</sub> → Ca(NO<sub>3</sub>)<sub>2</sub> + 2H<sub>2</sub>O',
    ],
  },
  {
    id: 'chain-s',
    title: 'Chuỗi 2 — Hợp chất Sulfur',
    nodes: ['FeS<sub>2</sub>', 'SO<sub>2</sub>', 'SO<sub>3</sub>', 'H<sub>2</sub>SO<sub>4</sub>', 'CuSO<sub>4</sub>', 'BaSO<sub>4</sub>'],
    eqs: [
      '(1) 4FeS<sub>2</sub> + 11O<sub>2</sub> —(t°)→ 2Fe<sub>2</sub>O<sub>3</sub> + 8SO<sub>2</sub>↑',
      '(2) 2SO<sub>2</sub> + O<sub>2</sub> ⇌ 2SO<sub>3</sub> (450°C, xt V<sub>2</sub>O<sub>5</sub>)',
      '(3) SO<sub>3</sub> + H<sub>2</sub>O → H<sub>2</sub>SO<sub>4</sub> (trong công nghiệp hấp thụ bằng H<sub>2</sub>SO<sub>4</sub> 98% tạo oleum rồi pha loãng)',
      '(4) Cu + 2H<sub>2</sub>SO<sub>4</sub> (đặc) —(t°)→ CuSO<sub>4</sub> + SO<sub>2</sub>↑ + 2H<sub>2</sub>O (hoặc CuO + H<sub>2</sub>SO<sub>4</sub> → CuSO<sub>4</sub> + H<sub>2</sub>O)',
      '(5) CuSO<sub>4</sub> + BaCl<sub>2</sub> → BaSO<sub>4</sub>↓ + CuCl<sub>2</sub>',
    ],
  },
];

export const HOA11_EQUATION_GROUPS: ChemEquationGroup[] = [
  {
    id: 'hno3',
    title: 'A. Phản ứng của HNO<sub>3</sub> (Câu 2 & Câu 6)',
    eqs: [
      ['Cu + 4HNO<sub>3</sub> (đặc) →', 'Cu(NO<sub>3</sub>)<sub>2</sub> + 2NO<sub>2</sub>↑ + 2H<sub>2</sub>O'],
      ['3Cu + 8HNO<sub>3</sub> (loãng) →', '3Cu(NO<sub>3</sub>)<sub>2</sub> + 2NO↑ + 4H<sub>2</sub>O'],
      ['CuO + 2HNO<sub>3</sub> →', 'Cu(NO<sub>3</sub>)<sub>2</sub> + H<sub>2</sub>O'],
      ['Fe<sub>2</sub>O<sub>3</sub> + 6HNO<sub>3</sub> →', '2Fe(NO<sub>3</sub>)<sub>3</sub> + 3H<sub>2</sub>O'],
      ['NaHCO<sub>3</sub> + HNO<sub>3</sub> →', 'NaNO<sub>3</sub> + CO<sub>2</sub>↑ + H<sub>2</sub>O'],
      ['MgCO<sub>3</sub> + 2HNO<sub>3</sub> →', 'Mg(NO<sub>3</sub>)<sub>2</sub> + CO<sub>2</sub>↑ + H<sub>2</sub>O'],
      ['Ca(OH)<sub>2</sub> + 2HNO<sub>3</sub> →', 'Ca(NO<sub>3</sub>)<sub>2</sub> + 2H<sub>2</sub>O'],
      ['KOH + HNO<sub>3</sub> →', 'KNO<sub>3</sub> + H<sub>2</sub>O'],
    ],
  },
  {
    id: 'h2so4',
    title: 'B. Phản ứng của H<sub>2</sub>SO<sub>4</sub> loãng & đặc (Câu 2 & Câu 7)',
    eqs: [
      ['Fe + H<sub>2</sub>SO<sub>4</sub> (loãng) →', 'FeSO<sub>4</sub> + H<sub>2</sub>↑'],
      ['Mg + H<sub>2</sub>SO<sub>4</sub> (loãng) →', 'MgSO<sub>4</sub> + H<sub>2</sub>↑'],
      ['Zn + H<sub>2</sub>SO<sub>4</sub> (loãng) →', 'ZnSO<sub>4</sub> + H<sub>2</sub>↑'],
      ['2Al + 3H<sub>2</sub>SO<sub>4</sub> (loãng) →', 'Al<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub> + 3H<sub>2</sub>↑'],
      ['Cu + 2H<sub>2</sub>SO<sub>4</sub> (đặc, t°) →', 'CuSO<sub>4</sub> + SO<sub>2</sub>↑ + 2H<sub>2</sub>O'],
      ['CuO + H<sub>2</sub>SO<sub>4</sub> →', 'CuSO<sub>4</sub> + H<sub>2</sub>O'],
      ['K<sub>2</sub>O + H<sub>2</sub>SO<sub>4</sub> →', 'K<sub>2</sub>SO<sub>4</sub> + H<sub>2</sub>O'],
      ['Al<sub>2</sub>O<sub>3</sub> + 3H<sub>2</sub>SO<sub>4</sub> →', 'Al<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub> + 3H<sub>2</sub>O'],
      ['Ca(OH)<sub>2</sub> + H<sub>2</sub>SO<sub>4</sub> →', 'CaSO<sub>4</sub>↓ + 2H<sub>2</sub>O'],
      ['2NaOH + H<sub>2</sub>SO<sub>4</sub> →', 'Na<sub>2</sub>SO<sub>4</sub> + 2H<sub>2</sub>O'],
      ['2Fe(OH)<sub>3</sub> + 3H<sub>2</sub>SO<sub>4</sub> →', 'Fe<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub> + 6H<sub>2</sub>O'],
      ['Ba(OH)<sub>2</sub> + H<sub>2</sub>SO<sub>4</sub> →', 'BaSO<sub>4</sub>↓ + 2H<sub>2</sub>O'],
      ['CaCO<sub>3</sub> + H<sub>2</sub>SO<sub>4</sub> →', 'CaSO<sub>4</sub> + CO<sub>2</sub>↑ + H<sub>2</sub>O'],
      ['ZnO + H<sub>2</sub>SO<sub>4</sub> →', 'ZnSO<sub>4</sub> + H<sub>2</sub>O'],
      ['Na<sub>2</sub>SO<sub>3</sub> + H<sub>2</sub>SO<sub>4</sub> →', 'Na<sub>2</sub>SO<sub>4</sub> + SO<sub>2</sub>↑ + H<sub>2</sub>O'],
      ['BaCl<sub>2</sub> + H<sub>2</sub>SO<sub>4</sub> →', 'BaSO<sub>4</sub>↓ + 2HCl'],
    ],
  },
];

export const HOA11_ESSAY_SOLUTIONS: ChemEssaySolution[] = [
  {
    id: 'cau-3',
    badge: 'Câu 3 — Bài toán hỗn hợp kim loại',
    prompt:
      'Hòa tan hoàn toàn 21,4 gam hỗn hợp X gồm Zn, Fe trong dung dịch H<sub>2</sub>SO<sub>4</sub> loãng (dư 10%) thu được dung dịch Y và 8,6765 lít khí H<sub>2</sub> (đkc). a) Tính phần trăm khối lượng trong X. b) Tính khối lượng muối trong Y. c) Tính thể tích (mL) KOH 2M cần để phản ứng vừa đủ với dung dịch Y.',
    steps: [
      '<b>Bước 1: Tính số mol H<sub>2</sub> và lập hệ phương trình.</b> n<sub>H2</sub> = 8,6765 / 24,79 = <b>0,35 mol</b>. Phương trình: Zn + H<sub>2</sub>SO<sub>4</sub> → ZnSO<sub>4</sub> + H<sub>2</sub>↑ | Fe + H<sub>2</sub>SO<sub>4</sub> → FeSO<sub>4</sub> + H<sub>2</sub>↑. Gọi n<sub>Zn</sub> = x (mol), n<sub>Fe</sub> = y (mol): (1) 65x + 56y = 21,4 và (2) x + y = 0,35 ⇒ <b>x = 0,2 mol (Zn)</b>, <b>y = 0,15 mol (Fe)</b>.',
      '<b>a) Phần trăm khối lượng mỗi kim loại trong X:</b> %m<sub>Zn</sub> = (0,2 × 65 / 21,4) × 100% ≈ <b>60,75%</b>; %m<sub>Fe</sub> = 100% − 60,75% = <b>39,25%</b>.',
      '<b>b) Khối lượng muối trong dung dịch Y:</b> m<sub>muối</sub> = m<sub>ZnSO4</sub> + m<sub>FeSO4</sub> = (0,2 × 161) + (0,15 × 152) = 32,2 + 22,8 = <b>55 gam</b> <i>(tính nhanh: 21,4 + 96 × 0,35 = 55 gam)</i>.',
      '<b>c) Thể tích dung dịch KOH 2M cần dùng:</b> n<sub>H2SO4 phản ứng</sub> = n<sub>H2</sub> = 0,35 mol ⇒ n<sub>H2SO4 dư (10%)</sub> = 0,35 × 10% = <b>0,035 mol</b>. <i>Trường hợp 1 (chỉ trung hòa acid dư):</i> n<sub>KOH</sub> = 2 × 0,035 = 0,07 mol ⇒ V<sub>KOH</sub> = 0,07 / 2 = 0,035 L = <b>35 mL</b>. <i>Trường hợp 2 (phản ứng vừa đủ với cả dd Y tạo kết tủa tối đa Zn(OH)<sub>2</sub>, Fe(OH)<sub>2</sub>):</i> n<sub>KOH</sub> = 2(0,035) + 2(0,2) + 2(0,15) = <b>0,77 mol</b> ⇒ V<sub>KOH</sub> = 0,77 / 2 = 0,385 L = <b>385 mL</b>.',
    ],
  },
  {
    id: 'cau-4',
    badge: 'Câu 4 — Tính kết tủa BaSO<sub>4</sub>',
    prompt:
      'Cho dung dịch BaCl<sub>2</sub> đến dư vào 300 mL dung dịch Na<sub>2</sub>SO<sub>4</sub> 1M, sau phản ứng thu được m gam kết tủa. Giá trị của m là bao nhiêu?',
    steps: [
      'n<sub>Na2SO4</sub> = 0,3 × 1 = <b>0,3 mol</b>.',
      'Phương trình: BaCl<sub>2</sub> + Na<sub>2</sub>SO<sub>4</sub> → BaSO<sub>4</sub>↓ + 2NaCl.',
      'Theo PT: n<sub>BaSO4</sub> = n<sub>Na2SO4</sub> = 0,3 mol.',
      'Khối lượng kết tủa: m = 0,3 × 233 = <b>69,9 gam</b>.',
    ],
  },
  {
    id: 'cau-5',
    badge: 'Câu 5 — Bài toán Oleum',
    prompt:
      'Hòa tan hết 1,69 gam oleum có công thức H<sub>2</sub>SO<sub>4</sub>·3SO<sub>3</sub> vào nước dư. Trung hòa dung dịch thu được cần V mL dung dịch KOH 1M. Giá trị của V là bao nhiêu?',
    steps: [
      'M<sub>H2SO4·3SO3</sub> = 98 + 3 × 80 = <b>338 g/mol</b>.',
      'n<sub>oleum</sub> = 1,69 / 338 = <b>0,005 mol</b>.',
      'PT hòa tan: H<sub>2</sub>SO<sub>4</sub>·3SO<sub>3</sub> + 3H<sub>2</sub>O → 4H<sub>2</sub>SO<sub>4</sub> ⇒ n<sub>H2SO4</sub> = 4 × 0,005 = <b>0,02 mol</b>.',
      'PT trung hòa: H<sub>2</sub>SO<sub>4</sub> + 2KOH → K<sub>2</sub>SO<sub>4</sub> + 2H<sub>2</sub>O ⇒ n<sub>KOH</sub> = 2 × 0,02 = <b>0,04 mol</b>.',
      'Thể tích dd KOH 1M: V = 0,04 / 1 = 0,04 L = <b>40 mL</b>.',
    ],
  },
];

export function calcChemistryTfPoints(correctCount: number): number {
  if (correctCount === 4) return 1.0;
  if (correctCount === 3) return 0.5;
  if (correctCount === 2) return 0.25;
  if (correctCount === 1) return 0.1;
  return 0;
}

export function normalizeChemNumber(value: string): string {
  return String(value || '').trim().replace(',', '.');
}
