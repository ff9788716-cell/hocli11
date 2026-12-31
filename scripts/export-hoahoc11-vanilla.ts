/**
 * Xuất 100% dữ liệu thực Hóa Học 11 · Kết nối tri thức (IUPAC, 6 chương · 25 bài)
 * từ src/subjects/hoa11/data/ sang public/hoahoc11/data.js
 * Chạy: npx.cmd tsx scripts/export-hoahoc11-vanilla.ts
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HOA11_CHAPTERS, HOA11_ALL_LESSONS, type ChemLesson } from '../src/subjects/hoa11/data/syllabus-hk2';
import {
  HOA11_MCQS,
  HOA11_TF_QUESTIONS,
  HOA11_SHORT_QUESTIONS,
  HOA11_EQUATION_GROUPS,
  HOA11_CHAINS,
  HOA11_FLASHCARDS,
  HOA11_OXIDATION_SCALES,
} from '../src/subjects/hoa11/data/chemistry';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_FILE = path.join(ROOT, 'public', 'hoahoc11', 'data.js');

const LAB_MAP: Record<string, string> = {
  b1: 'lechatelier',
  b2: 'titration',
  b3: 'lechatelier',
  b4: 'molecule',
  b5: 'molecule',
  b6: 'lechatelier',
  b7: 'testtube',
  b8: 'testtube',
  b10: 'molecule',
  b15: 'molecule',
  b16: 'testtube',
  b17: 'molecule',
  b20: 'testtube',
  b21: 'testtube',
  b23: 'testtube',
  b24: 'titration',
  b25: 'testtube',
};

function stripEmojis(s: string): string {
  return String(s || '').replace(/[\u{1F680}\u{2728}\u{1F525}\u{1F4A1}\u{1F389}\u{1F916}\u{26A0}\u{FE0F}\u{270F}\u{1F6A9}\u{1F3AF}\u{1F441}\u{1F4F8}\u{26A1}\u{1F4C8}]/gu, '');
}

function cleanText(s: string): string {
  return stripEmojis(String(s || ''))
    .replace(/&amp;/g, '&')
    .trim();
}

function mapTopicToLesson(topic: string): { ch: string; ls: string } {
  if (topic === 'Nitrogen') return { ch: 'ch2', ls: 'b4' };
  if (topic === 'NH3 & HNO3') return { ch: 'ch2', ls: 'b5' };
  if (topic === 'Sulfur & SO2') return { ch: 'ch2', ls: 'b7' };
  return { ch: 'ch2', ls: 'b8' };
}

function buildLessonHtml(l: ChemLesson) {
  const theoryParts: string[] = [];
  if (l.objectives && l.objectives.length) {
    theoryParts.push(
      '<p><strong>Mục tiêu trọng tâm:</strong></p><ul>' +
        l.objectives.map((o) => `<li>${cleanText(o)}</li>`).join('') +
        '</ul>',
    );
  }
  const methodParts: string[] = [];
  let trap = 'Đọc kỹ điều kiện phản ứng, trạng thái chất và đơn vị trước khi tính toán.';
  for (const sec of l.sections || []) {
    const rule = sec.keyRule ? `<div class="formula-block">${cleanText(sec.keyRule)}</div>` : '';
    const pts = sec.points?.length
      ? `<ul>${sec.points.map((p) => `<li>${cleanText(p)}</li>`).join('')}</ul>`
      : '';
    theoryParts.push(`<p><strong>${cleanText(sec.heading)}</strong></p>${rule}${pts}`);
    if (sec.trap) trap = cleanText(sec.trap);
  }
  if (l.equations && l.equations.length) {
    methodParts.push(
      '<p><strong>Phương trình trọng tâm cần nhớ:</strong></p><ul>' +
        l.equations.map((e) => `<li><strong>${cleanText(e.label)}:</strong> ${cleanText(e.eq)}</li>`).join('') +
        '</ul>',
    );
  }
  if (l.summaryTip) {
    methodParts.push(`<p><strong>Mẹo ghi nhớ nhanh:</strong> ${cleanText(l.summaryTip)}</p>`);
  }
  const casioParts: string[] = [
    '<p>Dùng <strong>Trạm Hóa Cụ</strong> trên góc phải màn hình để tra bảng tuần hoàn (M, Z, cấu hình e), tính nhanh phân tử khối <i>M</i> &amp; độ bất bão hòa <i>k</i>, tự cân bằng PTHH và kiểm tra pH / K<sub>C</sub>.</p>',
  ];
  return {
    theoryHtml: theoryParts.join('') || `<p>${cleanText(l.subtitle)}</p>`,
    methodsHtml: methodParts.join('') || '<p>Viết đúng phương trình đã cân bằng và áp dụng bảo toàn nguyên tố / bảo toàn electron.</p>',
    casioTipsHtml: casioParts.join(''),
    trap,
    labId: LAB_MAP[l.id] || '',
  };
}

interface ExportQ {
  id: string;
  chapterId: string;
  lessonId: string;
  type: 'mcq' | 'true_false' | 'short_answer';
  difficulty: string;
  stem: string;
  hint?: string;
  explanation: string;
  trap?: string;
  options?: string[];
  answer?: number | string;
  unit?: string;
  tolerance?: number;
  statements?: Array<{ label: string; text: string; answer: boolean; explain: string }>;
}

const SUPPLEMENTAL_TF: ExportQ[] = [
  {
    id: 'hs_tf_c1_1',
    chapterId: 'ch1',
    lessonId: 'b1',
    type: 'true_false',
    difficulty: 'Thông hiểu',
    stem: 'Xét cân bằng hóa học sau trong bình kín: N<sub>2</sub>(g) + 3H<sub>2</sub>(g) ⇌ 2NH<sub>3</sub>(g), Δ<sub>r</sub>H°<sub>298</sub> = −91,8 kJ. Xét tính đúng sai:',
    statements: [
      { label: 'a', text: 'Phản ứng thuận là phản ứng tỏa nhiệt.', answer: true, explain: 'Vì Δ<sub>r</sub>H° &lt; 0 nên chiều thuận tỏa nhiệt.' },
      { label: 'b', text: 'Khi tăng áp suất chung của hệ, cân bằng chuyển dịch theo chiều thuận.', answer: true, explain: 'Chiều thuận giảm số mol khí (4 mol → 2 mol).' },
      { label: 'c', text: 'Khi thêm chất xúc tác Fe, cân bằng chuyển dịch theo chiều thuận.', answer: false, explain: 'Chất xúc tác KHÔNG làm chuyển dịch cân bằng, chỉ giúp hệ nhanh đạt cân bằng hơn.' },
      { label: 'd', text: 'Khi tăng nhiệt độ, hằng số cân bằng K<sub>C</sub> của phản ứng giảm.', answer: true, explain: 'Chiều thuận tỏa nhiệt → tăng t° cân bằng dịch chuyển nghịch → K<sub>C</sub> giảm.' },
    ],
    explanation: 'Áp dụng nguyên lý Le Chatelier cho cả nhiệt độ, áp suất và xúc tác.',
    trap: 'Nhầm lẫn rằng chất xúc tác làm tăng hiệu suất cân bằng.',
  },
  {
    id: 'hs_tf_c1_2',
    chapterId: 'ch1',
    lessonId: 'b2',
    type: 'true_false',
    difficulty: 'Thông hiểu',
    stem: 'Cho 100 mL dung dịch HCl 0,1 M trộn với 100 mL dung dịch NaOH 0,08 M thu được dung dịch X (bỏ qua sự thay đổi thể tích).',
    statements: [
      { label: 'a', text: 'Sau phản ứng, HCl còn dư.', answer: true, explain: 'n<sub>H+</sub> = 0,01 mol &gt; n<sub>OH−</sub> = 0,008 mol ⇒ H<sup>+</sup> dư 0,002 mol.' },
      { label: 'b', text: 'Nồng độ ion H<sup>+</sup> dư trong dung dịch X là 0,01 M.', answer: true, explain: '[H<sup>+</sup>] = 0,002 / 0,2 = 0,01 M.' },
      { label: 'c', text: 'Dung dịch X có pH = 2.', answer: true, explain: 'pH = −lg(0,01) = 2.' },
      { label: 'd', text: 'Nhỏ phenolphthalein vào dung dịch X sẽ xuất hiện màu hồng.', answer: false, explain: 'Môi trường acid (pH = 2) làm phenolphthalein không màu.' },
    ],
    explanation: 'Tính số mol H<sup>+</sup>, OH<sup>−</sup>, chia tổng thể tích 0,2 L để tính pH.',
    trap: 'Quên cộng tổng thể tích 0,1 + 0,1 = 0,2 L khi tính nồng độ dư.',
  },
  {
    id: 'hs_tf_c3_1',
    chapterId: 'ch3',
    lessonId: 'b12',
    type: 'true_false',
    difficulty: 'Thông hiểu',
    stem: 'Hợp chất hữu cơ X có công thức đơn giản nhất là CH<sub>2</sub>O. Phổ khối lượng (MS) của X cho peak ion phân tử [M<sup>+</sup>] ở m/z = 60.',
    statements: [
      { label: 'a', text: 'Phân tử khối của X bằng 60.', answer: true, explain: 'Peak ion phân tử lớn nhất thường ứng với giá trị M = 60.' },
      { label: 'b', text: 'Công thức phân tử của X là C<sub>2</sub>H<sub>4</sub>O<sub>2</sub>.', answer: true, explain: '(12 + 2 + 16)n = 60 ⇒ n = 2 ⇒ C<sub>2</sub>H<sub>4</sub>O<sub>2</sub>.' },
      { label: 'c', text: 'Độ bất bão hòa k của phân tử X bằng 2.', answer: false, explain: 'k = (2×2 + 2 − 4)/2 = 1.' },
      { label: 'd', text: 'Nếu phổ IR có dải hấp thụ rộng ở 2500–3300 cm<sup>−1</sup> và peak nhọn ở ~1710 cm<sup>−1</sup> thì X là acetic acid.', answer: true, explain: 'Đúng đặc trưng nhóm chức −COOH.' },
    ],
    explanation: 'Kết hợp CTĐGN, phổ MS và phổ IR để xác định cấu tạo hợp chất hữu cơ.',
    trap: 'Quên nhân đôi chỉ số nguyên tử khi suy ra CTPT từ CTĐGN.',
  },
  {
    id: 'hs_tf_c4_1',
    chapterId: 'ch4',
    lessonId: 'b16',
    type: 'true_false',
    difficulty: 'Thông hiểu',
    stem: 'Xét hai hydrocarbon mạch hở: propene (CH<sub>3</sub>−CH=CH<sub>2</sub>) và propyne (CH<sub>3</sub>−C≡CH).',
    statements: [
      { label: 'a', text: 'Cả hai chất đều làm mất màu dung dịch Br<sub>2</sub> ở điều kiện thường.', answer: true, explain: 'Đều có liên kết bội kém bền dễ cộng Br<sub>2</sub>.' },
      { label: 'b', text: 'Propene có đồng phân hình học cis–trans.', answer: false, explain: 'Đầu =CH<sub>2</sub> gắn 2 nguyên tử H giống nhau nên không có cis–trans.' },
      { label: 'c', text: 'Cộng HBr vào propene theo quy tắc Markovnikov cho sản phẩm chính là 2-bromopropane.', answer: true, explain: 'H ưu tiên cộng vào C có nhiều H hơn (=CH<sub>2</sub>).' },
      { label: 'd', text: 'Chỉ propyne tạo kết tủa vàng nhạt với dung dịch AgNO<sub>3</sub>/NH<sub>3</sub>.', answer: true, explain: 'Propyne là alk-1-yne có liên kết ba đầu mạch ≡CH.' },
    ],
    explanation: 'So sánh cấu tạo và phản ứng đặc trưng của alkene và alk-1-yne.',
    trap: 'Nhầm propene hoặc but-1-ene có đồng phân cis–trans.',
  },
  {
    id: 'hs_tf_c4_2',
    chapterId: 'ch4',
    lessonId: 'b17',
    type: 'true_false',
    difficulty: 'Vận dụng',
    stem: 'Cho các arene quen thuộc: benzene (C<sub>6</sub>H<sub>6</sub>), toluene (C<sub>6</sub>H<sub>5</sub>CH<sub>3</sub>) và styrene (C<sub>6</sub>H<sub>5</sub>−CH=CH<sub>2</sub>).',
    statements: [
      { label: 'a', text: 'Benzene làm mất màu dung dịch KMnO<sub>4</sub> ở nhiệt độ thường.', answer: false, explain: 'Benzene không phản ứng với dd KMnO<sub>4</sub> cả khi đun nóng.' },
      { label: 'b', text: 'Toluene làm mất màu dung dịch KMnO<sub>4</sub> khi đun nóng.', answer: true, explain: 'Nhánh −CH<sub>3</sub> bị oxi hóa tạo muối benzoate.' },
      { label: 'c', text: 'Styrene làm mất màu dung dịch Br<sub>2</sub> ở nhiệt độ thường.', answer: true, explain: 'Nhánh vinyl −CH=CH<sub>2</sub> tham gia phản ứng cộng Br<sub>2</sub>.' },
      { label: 'd', text: 'Phản ứng thế của toluene với HNO<sub>3</sub>/H<sub>2</sub>SO<sub>4</sub> đặc ưu tiên vào vị trí meta.', answer: false, explain: 'Nhóm −CH<sub>3</sub> là nhóm đẩy e, định hướng thế vào vị trí ortho và para.' },
    ],
    explanation: 'Phân biệt rõ phản ứng ở vòng benzene và nhánh hydrocarbon.',
    trap: 'Nhầm quy tắc định hướng thế ortho/para của nhánh alkyl.',
  },
  {
    id: 'hs_tf_c5_1',
    chapterId: 'ch5',
    lessonId: 'b20',
    type: 'true_false',
    difficulty: 'Thông hiểu',
    stem: 'So sánh hai hợp chất thơm/hữu cơ: ethanol (C<sub>2</sub>H<sub>5</sub>OH), glycerol (C<sub>3</sub>H<sub>5</sub>(OH)<sub>3</sub>) và phenol (C<sub>6</sub>H<sub>5</sub>OH).',
    statements: [
      { label: 'a', text: 'Cả ba chất đều phản ứng với kim loại Na giải phóng khí H<sub>2</sub>.', answer: true, explain: 'Đều có nhóm −OH chứa H linh động.' },
      { label: 'b', text: 'Phenol làm quỳ tím chuyển sang màu đỏ rõ rệt.', answer: false, explain: 'Phenol có tính acid rất yếu, không làm đổi màu quỳ tím.' },
      { label: 'c', text: 'Glycerol hòa tan được Cu(OH)<sub>2</sub> ở nhiệt độ thường tạo dung dịch xanh lam đậm.', answer: true, explain: 'Tính chất đặc trưng của polyalcohol có các nhóm −OH liền kề.' },
      { label: 'd', text: 'Phenol tác dụng với nước bromine tạo kết tủa trắng 2,4,6-tribromophenol.', answer: true, explain: 'Phản ứng nhận biết đặc trưng của phenol.' },
    ],
    explanation: 'Ghi nhớ nhóm −OH alcohol, polyalcohol liền kề và −OH gắn trực tiếp vòng benzene.',
    trap: 'Cho rằng phenol có tính acid mạnh nên làm đỏ quỳ tím.',
  },
  {
    id: 'hs_tf_c6_1',
    chapterId: 'ch6',
    lessonId: 'b23',
    type: 'true_false',
    difficulty: 'Vận dụng',
    stem: 'Xét hai hợp chất carbonyl có cùng công thức phân tử C<sub>3</sub>H<sub>6</sub>O là propanal (CH<sub>3</sub>CH<sub>2</sub>CHO) và propanone / acetone (CH<sub>3</sub>COCH<sub>3</sub>).',
    statements: [
      { label: 'a', text: 'Cả hai chất đều bị khử bởi NaBH<sub>4</sub> tạo thành alcohol.', answer: true, explain: 'Aldehyde → alcohol bậc I; ketone → alcohol bậc II.' },
      { label: 'b', text: 'Chỉ propanal tham gia phản ứng tráng bạc với thuốc thử Tollens.', answer: true, explain: 'Ketone không bị oxi hóa bởi Tollens.' },
      { label: 'c', text: 'Chỉ propanone tham gia phản ứng iodoform với I<sub>2</sub>/NaOH tạo kết tủa vàng CHI<sub>3</sub>.', answer: true, explain: 'Propanone có nhóm CH<sub>3</sub>CO−; propanal không có.' },
      { label: 'd', text: 'Propanal phản ứng với Cu(OH)<sub>2</sub>/OH<sup>−</sup> đun nóng tạo kết tủa xanh lam.', answer: false, explain: 'Tạo kết tủa đỏ gạch Cu<sub>2</sub>O.' },
    ],
    explanation: 'Phân biệt nhanh aldehyde và methyl ketone bằng Tollens và iodoform.',
    trap: 'Nhầm kết tủa Cu<sub>2</sub>O màu đỏ gạch với phức xanh lam của glycerol.',
  },
  {
    id: 'hs_tf_c6_2',
    chapterId: 'ch6',
    lessonId: 'b24',
    type: 'true_false',
    difficulty: 'Thông hiểu',
    stem: 'Thực hiện phản ứng ester hóa: CH<sub>3</sub>COOH + C<sub>2</sub>H<sub>5</sub>OH ⇌ CH<sub>3</sub>COOC<sub>2</sub>H<sub>5</sub> + H<sub>2</sub>O (xt H<sub>2</sub>SO<sub>4</sub> đặc, t°).',
    statements: [
      { label: 'a', text: 'Đây là phản ứng thuận nghịch, cần H<sub>2</sub>SO<sub>4</sub> đặc làm xúc tác và hút nước.', answer: true, explain: 'Hút nước giúp cân bằng dịch chuyển sang phải tạo nhiều ester hơn.' },
      { label: 'b', text: 'Sản phẩm chính có tên gọi IUPAC là ethyl ethanoate (ethyl acetate).', answer: true, explain: 'Gốc C<sub>2</sub>H<sub>5</sub>− (ethyl) + CH<sub>3</sub>COO− (ethanoate).' },
      { label: 'c', text: 'Dùng dung dịch NaHCO<sub>3</sub> có thể phân biệt acetic acid với ethyl acetate.', answer: true, explain: 'Acid sủi bọt khí CO<sub>2</sub>; ester không phản ứng và tách lớp.' },
      { label: 'd', text: 'Tăng gấp đôi nhiệt độ luôn làm hiệu suất phản ứng ester hóa đạt 100%.', answer: false, explain: 'Phản ứng thuận nghịch không bao giờ đạt 100% và ester dễ bay hơi.' },
    ],
    explanation: 'Nắm vững bản chất thuận nghịch và cách nhận biết carboxylic acid.',
    trap: 'Nhầm tên ester đọc gốc acid trước thay vì gốc alcohol trước.',
  },
];

const SUPPLEMENTAL_SA: ExportQ[] = [
  {
    id: 'hs_sa_c1_1', chapterId: 'ch1', lessonId: 'b2', type: 'short_answer', difficulty: 'Thông hiểu',
    stem: 'Tính pH của dung dịch HNO<sub>3</sub> 0,001 M.', unit: '', answer: 3, tolerance: 0.01,
    hint: 'pH = −lg[H<sup>+</sup>].', explanation: 'HNO<sub>3</sub> điện li hoàn toàn ⇒ [H<sup>+</sup>] = 10<sup>−3</sup> M ⇒ pH = 3.',
  },
  {
    id: 'hs_sa_c1_2', chapterId: 'ch1', lessonId: 'b2', type: 'short_answer', difficulty: 'Thông hiểu',
    stem: 'Tính pH của dung dịch Ba(OH)<sub>2</sub> 0,005 M.', unit: '', answer: 12, tolerance: 0.01,
    hint: 'Chú ý 1 phân tử Ba(OH)<sub>2</sub> phân li ra 2 OH<sup>−</sup>.', explanation: '[OH<sup>−</sup>] = 2 × 0,005 = 0,01 = 10<sup>−2</sup> M ⇒ pOH = 2 ⇒ pH = 12.',
  },
  {
    id: 'hs_sa_c1_3', chapterId: 'ch1', lessonId: 'b1', type: 'short_answer', difficulty: 'Vận dụng',
    stem: 'Cho cân bằng H<sub>2</sub>(g) + I<sub>2</sub>(g) ⇌ 2HI(g). Tại cân bằng [H<sub>2</sub>] = 0,2 M; [I<sub>2</sub>] = 0,2 M; [HI] = 1,2 M. Tính hằng số K<sub>C</sub>.', unit: '', answer: 36, tolerance: 0.01,
    hint: 'K<sub>C</sub> = [HI]<sup>2</sup> / ([H<sub>2</sub>][I<sub>2</sub>]).', explanation: 'K<sub>C</sub> = 1,2<sup>2</sup> / (0,2 × 0,2) = 1,44 / 0,04 = 36.',
  },
  {
    id: 'hs_sa_c3_1', chapterId: 'ch3', lessonId: 'b12', type: 'short_answer', difficulty: 'Thông hiểu',
    stem: 'Tính độ bất bão hòa k của phân tử benzene C<sub>6</sub>H<sub>6</sub>.', unit: '', answer: 4, tolerance: 0.01,
    hint: 'k = (2C + 2 − H) / 2.', explanation: 'k = (12 + 2 − 6) / 2 = 4 (gồm 1 vòng + 3 liên kết π).',
  },
  {
    id: 'hs_sa_c3_2', chapterId: 'ch3', lessonId: 'b12', type: 'short_answer', difficulty: 'Vận dụng',
    stem: 'Hợp chất hữu cơ X có CTĐGN là CH<sub>2</sub>O và đỉnh [M<sup>+</sup>] trên phổ MS ở m/z = 90. X có bao nhiêu nguyên tử C trong phân tử?', unit: '', answer: 3, tolerance: 0.01,
    hint: 'M(CH<sub>2</sub>O) = 30.', explanation: '30n = 90 ⇒ n = 3 ⇒ CTPT C<sub>3</sub>H<sub>6</sub>O<sub>3</sub> có 3 nguyên tử C.',
  },
  {
    id: 'hs_sa_c3_3', chapterId: 'ch3', lessonId: 'b13', type: 'short_answer', difficulty: 'Thông hiểu',
    stem: 'Alkane C<sub>5</sub>H<sub>12</sub> có bao nhiêu đồng phân cấu tạo mạch hở?', unit: '', answer: 3, tolerance: 0.01,
    hint: 'Pentane, 2-methylbutane, 2,2-dimethylpropane.', explanation: 'C<sub>5</sub>H<sub>12</sub> có đúng 3 đồng phân cấu tạo.',
  },
  {
    id: 'hs_sa_c4_1', chapterId: 'ch4', lessonId: 'b15', type: 'short_answer', difficulty: 'Vận dụng',
    stem: 'Đốt cháy hoàn toàn một alkane thu được 0,3 mol CO<sub>2</sub> và 0,4 mol H<sub>2</sub>O. Số nguyên tử C của alkane đó là bao nhiêu?', unit: '', answer: 3, tolerance: 0.01,
    hint: 'n<sub>alkane</sub> = n<sub>H2O</sub> − n<sub>CO2</sub>.', explanation: 'n<sub>alkane</sub> = 0,4 − 0,3 = 0,1 mol ⇒ số C = 0,3 / 0,1 = 3 (propane).',
  },
  {
    id: 'hs_sa_c4_2', chapterId: 'ch4', lessonId: 'b16', type: 'short_answer', difficulty: 'Vận dụng',
    stem: 'Cho 0,2 mol ethylene (C<sub>2</sub>H<sub>4</sub>) phản ứng hết với dung dịch Br<sub>2</sub> dư. Khối lượng Br<sub>2</sub> đã phản ứng là bao nhiêu gam?', unit: 'g', answer: 32, tolerance: 0.01,
    hint: 'M(Br<sub>2</sub>) = 160.', explanation: 'Tỉ lệ 1:1 ⇒ m<sub>Br2</sub> = 0,2 × 160 = 32 g.',
  },
  {
    id: 'hs_sa_c5_1', chapterId: 'ch5', lessonId: 'b20', type: 'short_answer', difficulty: 'Thông hiểu',
    stem: 'Cho 9,2 g ethanol (C<sub>2</sub>H<sub>5</sub>OH) tác dụng hết với Na dư thu được bao nhiêu lít khí H<sub>2</sub> ở đkc (25°C, 1 bar)? (làm tròn 2 chữ số)', unit: 'L', answer: 2.48, tolerance: 0.02,
    hint: 'n<sub>H2</sub> = 0,5 n<sub>alcohol</sub>, V = n × 24,79.', explanation: 'n<sub>C2H5OH</sub> = 9,2 / 46 = 0,2 ⇒ n<sub>H2</sub> = 0,1 ⇒ V = 2,479 ≈ 2,48 L.',
  },
  {
    id: 'hs_sa_c5_2', chapterId: 'ch5', lessonId: 'b21', type: 'short_answer', difficulty: 'Vận dụng',
    stem: 'Cho 9,4 g phenol (C<sub>6</sub>H<sub>5</sub>OH) tác dụng hoàn toàn với nước Br<sub>2</sub> dư thu được bao nhiêu gam kết tủa 2,4,6-tribromophenol (M = 331)?', unit: 'g', answer: 33.1, tolerance: 0.1,
    hint: 'M(phenol) = 94.', explanation: 'n = 9,4 / 94 = 0,1 mol ⇒ m = 0,1 × 331 = 33,1 g.',
  },
  {
    id: 'hs_sa_c6_1', chapterId: 'ch6', lessonId: 'b23', type: 'short_answer', difficulty: 'Vận dụng',
    stem: 'Cho 0,1 mol ethanal (CH<sub>3</sub>CHO) phản ứng hoàn toàn với thuốc thử Tollens dư. Tính khối lượng Ag (g) kết tủa.', unit: 'g', answer: 21.6, tolerance: 0.1,
    hint: '1 CH<sub>3</sub>CHO → 2 Ag.', explanation: 'n<sub>Ag</sub> = 0,2 mol ⇒ m<sub>Ag</sub> = 0,2 × 108 = 21,6 g.',
  },
  {
    id: 'hs_sa_c6_2', chapterId: 'ch6', lessonId: 'b24', type: 'short_answer', difficulty: 'Vận dụng',
    stem: 'Ester hóa 6 g CH<sub>3</sub>COOH với C<sub>2</sub>H<sub>5</sub>OH dư (hiệu suất 80%). Thu được bao nhiêu gam ethyl acetate (M = 88)?', unit: 'g', answer: 7.04, tolerance: 0.05,
    hint: 'n<sub>acid</sub> = 6 / 60 = 0,1 mol.', explanation: 'm = 0,1 × 88 × 0,8 = 7,04 g.',
  },
];

// Build 6 SGK chapters · 25 lessons
const sgkChapters = HOA11_CHAPTERS.filter((c) => c.id !== 'ch0');
const lessonPracticeMap = new Map<string, ExportQ[]>();
const addPractice = (lessonId: string, q: ExportQ) => {
  if (!lessonPracticeMap.has(lessonId)) lessonPracticeMap.set(lessonId, []);
  lessonPracticeMap.get(lessonId)!.push(q);
};

// Map lesson warmups & quickChecks
for (const l of HOA11_ALL_LESSONS) {
  const targetCh = l.chapterId === 'ch0' ? 'ch1' : l.chapterId;
  const targetLs = l.chapterId === 'ch0' ? 'b1' : l.id;
  if (l.warmup) {
    addPractice(targetLs, {
      id: `hl_${l.warmup.id}`,
      chapterId: targetCh,
      lessonId: targetLs,
      type: 'mcq',
      difficulty: 'Nhận biết',
      stem: cleanText(l.warmup.q),
      options: l.warmup.opts.map(cleanText),
      answer: l.warmup.ans,
      explanation: cleanText(l.warmup.exp),
    });
  }
  for (const qc of l.quickChecks || []) {
    addPractice(targetLs, {
      id: `hl_${qc.id}`,
      chapterId: targetCh,
      lessonId: targetLs,
      type: 'mcq',
      difficulty: 'Thông hiểu',
      stem: cleanText(qc.q),
      options: qc.opts.map(cleanText),
      answer: qc.ans,
      explanation: cleanText(qc.exp),
    });
  }
}

// Map HOA11_MCQS, TF, SHORT (ch2)
for (const m of HOA11_MCQS) {
  const { ch, ls } = mapTopicToLesson(m.topic);
  addPractice(ls, {
    id: `hm_${m.id}`,
    chapterId: ch,
    lessonId: ls,
    type: 'mcq',
    difficulty: 'Thông hiểu',
    stem: cleanText(m.q),
    options: m.opts.map(cleanText),
    answer: m.ans,
    explanation: cleanText(m.exp),
  });
}
for (const t of HOA11_TF_QUESTIONS) {
  addPractice('b5', {
    id: `htf_${t.id}`,
    chapterId: 'ch2',
    lessonId: 'b5',
    type: 'true_false',
    difficulty: 'Vận dụng',
    stem: cleanText(t.stem),
    statements: t.items.map((it) => ({
      label: it.k,
      text: cleanText(it.text),
      answer: it.ans,
      explain: cleanText(it.exp),
    })),
    explanation: 'Áp dụng kiến thức chuẩn SGK Hóa Học 11 (Kết nối tri thức).',
  });
}
for (const s of HOA11_SHORT_QUESTIONS) {
  const numVal = Number(String(s.ans).replace(',', '.'));
  addPractice('b8', {
    id: `hsa_${s.id}`,
    chapterId: 'ch2',
    lessonId: 'b8',
    type: 'short_answer',
    difficulty: 'Vận dụng',
    stem: cleanText(s.q),
    unit: '',
    answer: isFinite(numVal) ? numVal : 0,
    tolerance: 0.02,
    explanation: cleanText(s.exp),
  });
}
for (const q of [...SUPPLEMENTAL_TF, ...SUPPLEMENTAL_SA]) {
  addPractice(q.lessonId, q);
}

// Extra curated MCQs for HK1/HK2 chapters so every chapter is rich
const EXTRA_MCQS: ExportQ[] = [
  { id: 'hxm_c1_1', chapterId: 'ch1', lessonId: 'b1', type: 'mcq', difficulty: 'Nhận biết', stem: 'Biểu thức hằng số cân bằng K<sub>C</sub> của phản ứng N<sub>2</sub>(g) + 3H<sub>2</sub>(g) ⇌ 2NH<sub>3</sub>(g) là', options: ['[NH<sub>3</sub>]<sup>2</sup> / ([N<sub>2</sub>][H<sub>2</sub>]<sup>3</sup>).', '[N<sub>2</sub>][H<sub>2</sub>]<sup>3</sup> / [NH<sub>3</sub>]<sup>2</sup>.', '2[NH<sub>3</sub>] / ([N<sub>2</sub>] + 3[H<sub>2</sub>]).', '[NH<sub>3</sub>] / ([N<sub>2</sub>][H<sub>2</sub>]).'], answer: 0, explanation: 'K<sub>C</sub> = tích nồng độ sản phẩm mũ hệ số / tích nồng độ chất đầu mũ hệ số.' },
  { id: 'hxm_c1_2', chapterId: 'ch1', lessonId: 'b1', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Trong biểu thức K<sub>C</sub>, nồng độ của chất nào được quy ước bằng 1 (không đưa vào biểu thức)?', options: ['Chất khí (g).', 'Chất tan trong dung dịch (aq).', 'Chất rắn nguyên chất (s).', 'Cả khí và chất tan.'], answer: 2, explanation: 'Chất rắn nguyên chất (s) và chất lỏng nguyên chất không có mặt trong biểu thức K<sub>C</sub>.' },
  { id: 'hxm_c1_3', chapterId: 'ch1', lessonId: 'b2', type: 'mcq', difficulty: 'Nhận biết', stem: 'Theo thuyết Brønsted–Lowry, base là chất', options: ['cho proton H<sup>+</sup>.', 'nhận proton H<sup>+</sup>.', 'phân li ra H<sup>+</sup>.', 'chứa nhóm −OH.'], answer: 1, explanation: 'Acid cho H<sup>+</sup>; Base nhận H<sup>+</sup>.' },
  { id: 'hxm_c1_4', chapterId: 'ch1', lessonId: 'b2', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Chất nào sau đây là chất điện li yếu?', options: ['HCl.', 'NaOH.', 'CH<sub>3</sub>COOH.', 'NaCl.'], answer: 2, explanation: 'CH<sub>3</sub>COOH là acid yếu nên điện li không hoàn toàn.' },
  { id: 'hxm_c3_1', chapterId: 'ch3', lessonId: 'b10', type: 'mcq', difficulty: 'Nhận biết', stem: 'Peak đặc trưng mạnh ở vùng 1700–1750 cm<sup>−1</sup> trên phổ hồng ngoại (IR) cho biết phân tử có nhóm', options: ['−OH (alcohol).', 'C=O (carbonyl/carboxyl).', 'C≡C.', '−NH<sub>2</sub>.'], answer: 1, explanation: 'Liên kết C=O hấp thụ mạnh quanh 1700 cm<sup>−1</sup>.' },
  { id: 'hxm_c3_2', chapterId: 'ch3', lessonId: 'b11', type: 'mcq', difficulty: 'Nhận biết', stem: 'Phương pháp dùng để tách riêng hai chất lỏng không tan vào nhau (như dầu ăn và nước) là', options: ['chưng cất.', 'chiết lỏng – lỏng.', 'kết tinh.', 'sắc ký cột.'], answer: 1, explanation: 'Hai chất lỏng phân lớp tách nhau bằng phễu chiết.' },
  { id: 'hxm_c3_3', chapterId: 'ch3', lessonId: 'b12', type: 'mcq', difficulty: 'Nhận biết', stem: 'Trên phổ khối lượng (MS), giá trị m/z của peak ion phân tử [M<sup>+</sup>] cho biết', options: ['số nguyên tử carbon.', 'phân tử khối của chất.', 'nhóm chức chính.', 'nhiệt độ sôi.'], answer: 1, explanation: 'Peak [M<sup>+</sup>] giúp xác định trực tiếp phân tử khối M.' },
  { id: 'hxm_c4_1', chapterId: 'ch4', lessonId: 'b15', type: 'mcq', difficulty: 'Nhận biết', stem: 'Tên gọi IUPAC của (CH<sub>3</sub>)<sub>2</sub>CH−CH<sub>2</sub>−CH<sub>3</sub> là', options: ['2-methylbutane.', '3-methylbutane.', 'pentane.', '2,2-dimethylpropane.'], answer: 0, explanation: 'Mạch chính 4 C đánh số từ đầu gần nhánh hơn → 2-methylbutane.' },
  { id: 'hxm_c4_2', chapterId: 'ch4', lessonId: 'b17', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Phản ứng thế Br<sub>2</sub> của benzene cần xúc tác nào?', options: ['Ánh sáng khuếch tán.', 'Bột Fe / FeBr<sub>3</sub>, t°.', 'Dung dịch NaOH.', 'Ni, t°.'], answer: 1, explanation: 'Thế vòng thơm cần xúc tác Lewis (FeBr<sub>3</sub>).' },
  { id: 'hxm_c5_1', chapterId: 'ch5', lessonId: 'b19', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Theo quy tắc Zaitsev, phản ứng tách HX khỏi dẫn xuất halogen ưu tiên tạo ra', options: ['alkene có nối đôi ở đầu mạch.', 'alkene có bậc carbon nối đôi cao hơn (bền hơn).', 'alkane.', 'alcohol bậc I.'], answer: 1, explanation: 'H ưu tiên tách cùng X từ C bậc cao hơn (ít H hơn).' },
  { id: 'hxm_c5_2', chapterId: 'ch5', lessonId: 'b20', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Oxi hóa nhẹ alcohol bậc I bởi CuO, t° thu được', options: ['ketone.', 'aldehyde.', 'carboxylic acid.', 'ester.'], answer: 1, explanation: 'Alcohol bậc I → aldehyde; bậc II → ketone.' },
  { id: 'hxm_c6_1', chapterId: 'ch6', lessonId: 'b23', type: 'mcq', difficulty: 'Nhận biết', stem: 'Phản ứng tạo kết tủa vàng CHI<sub>3</sub> (iodoform) đặc trưng cho nhóm', options: ['−CH<sub>2</sub>OH.', '−COOH.', 'CH<sub>3</sub>CO−.', '−C<sub>6</sub>H<sub>5</sub>.'], answer: 2, explanation: 'I<sub>2</sub>/NaOH nhận biết nhóm CH<sub>3</sub>CO− (hoặc CH<sub>3</sub>CH(OH)−).' },
  { id: 'hxm_c6_2', chapterId: 'ch6', lessonId: 'b24', type: 'mcq', difficulty: 'Nhận biết', stem: 'Tên gọi IUPAC của HCOOH là', options: ['ethanoic acid.', 'methanoic acid.', 'propanoic acid.', 'butanoic acid.'], answer: 1, explanation: '1 carbon: methanoic acid (formic acid).' },
];
for (const q of EXTRA_MCQS) addPractice(q.lessonId, q);

const CHEM11_DATA = sgkChapters.map((c) => {
  const ls = HOA11_ALL_LESSONS.filter((l) => l.chapterId === c.id);
  return {
    id: c.id,
    number: `Chương ${c.order}`,
    title: c.title.replace(/^Chương\s*\d+\s*·\s*/i, ''),
    subtitle: `${ls.length} bài · ${c.semester === 1 ? 'HK I' : 'HK II'}`,
    semester: c.semester === 1 ? 'HK I' : 'HK II',
    lessons: ls.map((l) => {
      const blocks = buildLessonHtml(l);
      return {
        id: l.id,
        title: l.isReview ? l.title : `${l.code}: ${l.title}`,
        subtitle: cleanText(l.subtitle),
        ...blocks,
        practice: lessonPracticeMap.get(l.id) || [],
      };
    }),
  };
});

// Gather full pools by type for exams & diagnostic
const ALL_Q: ExportQ[] = [];
for (const ch of CHEM11_DATA) {
  for (const l of ch.lessons) {
    for (const q of l.practice) ALL_Q.push(q);
  }
}

const ALL_MCQ = ALL_Q.filter((q) => q.type === 'mcq');
const ALL_TF = ALL_Q.filter((q) => q.type === 'true_false');
const ALL_SA = ALL_Q.filter((q) => q.type === 'short_answer');

function pickExact(pool: ExportQ[], chapters: string[], count: number, prefix: string): ExportQ[] {
  const filtered = pool.filter((q) => chapters.includes(q.chapterId));
  const src = filtered.length ? filtered : pool;
  const chosen: ExportQ[] = [];
  for (let i = 0; i < count; i++) {
    const q = src[i % src.length];
    chosen.push({ ...q, id: `${prefix}_${i}` });
  }
  return chosen;
}

// 18 diagnostic Qs (exact 3 per chapter across ch1..ch6)
const CHEM11_DIAGNOSTIC: ExportQ[] = [];
let diagIdx = 0;
for (const cid of ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6']) {
  const chMcq = ALL_MCQ.filter((q) => q.chapterId === cid);
  for (let i = 0; i < 3; i++) {
    const q = chMcq[i % chMcq.length];
    CHEM11_DIAGNOSTIC.push({ ...q, id: `hdiag_${diagIdx++}` });
  }
}

// 4 fixed 50-min exams, exact 28 Qs each (18 MCQ + 4 TF + 6 SA = 10.0 pts)
function makeExam(id: string, title: string, subtitle: string, chapters: string[]) {
  const mcqs = pickExact(ALL_MCQ, chapters, 18, `${id}_m`);
  const tfs = pickExact(ALL_TF, chapters, 4, `${id}_t`);
  const sas = pickExact(ALL_SA, chapters, 6, `${id}_s`);
  return {
    id,
    title,
    subtitle,
    minutes: 50,
    questions: [...mcqs, ...tfs, ...sas],
  };
}

const CHEM11_EXAMS = [
  makeExam('hexam_gk1', 'Đề 50 phút · Giữa kì I', 'Trọng tâm Ch.1–2 (28 câu chuẩn mới)', ['ch1', 'ch2']),
  makeExam('hexam_ck1', 'Đề 50 phút · Cuối kì I', 'Trọng tâm Ch.1–3 (28 câu chuẩn mới)', ['ch1', 'ch2', 'ch3']),
  makeExam('hexam_gk2', 'Đề 50 phút · Giữa kì II', 'Trọng tâm Ch.4–5 (28 câu chuẩn mới)', ['ch4', 'ch5']),
  makeExam('hexam_ck2', 'Đề 50 phút · Cuối kì II', 'Tổng ôn Ch.1–6 (28 câu chuẩn mới)', ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6']),
];

// Sổ PTHH, Chuỗi phản ứng, Thuốc thử, Đồng phân IUPAC
const CHEM11_EQUATIONS = {
  oxidationScales: HOA11_OXIDATION_SCALES,
  groups: [
    ...HOA11_EQUATION_GROUPS.map((g) => ({
      id: g.id,
      chapterId: 'ch2',
      title: cleanText(g.title),
      items: g.eqs.map(([lhs, rhs]) => ({ eq: `${cleanText(lhs)} ${cleanText(rhs)}`, note: 'Vô cơ trọng tâm Ch.2' })),
    })),
    {
      id: 'ch1_eq',
      chapterId: 'ch1',
      title: 'C. Cân bằng hóa học & Dung dịch (Ch.1)',
      items: [
        { eq: 'N<sub>2</sub>(g) + 3H<sub>2</sub>(g) ⇌ 2NH<sub>3</sub>(g)', note: 't°, p, xt Fe · Δ<sub>r</sub>H° = −91,8 kJ' },
        { eq: '2NO<sub>2</sub>(g) (nâu đỏ) ⇌ N<sub>2</sub>O<sub>4</sub>(g) (không màu)', note: 'Δ<sub>r</sub>H° &lt; 0 · Tăng p dịch chuyển phải' },
        { eq: 'CH<sub>3</sub>COOH ⇌ CH<sub>3</sub>COO<sup>−</sup> + H<sup>+</sup>', note: 'Acid yếu, điện li không hoàn toàn' },
        { eq: 'NH<sub>3</sub> + H<sub>2</sub>O ⇌ NH<sub>4</sub><sup>+</sup> + OH<sup>−</sup>', note: 'Base yếu, làm xanh quỳ tím ẩm' },
        { eq: 'HCl + NaOH → NaCl + H<sub>2</sub>O', note: 'Chuẩn độ acid mạnh – base mạnh' },
      ],
    },
    {
      id: 'ch4_eq',
      chapterId: 'ch4',
      title: 'D. Hydrocarbon (Ch.4)',
      items: [
        { eq: 'CH<sub>4</sub> + Cl<sub>2</sub> —(as)→ CH<sub>3</sub>Cl + HCl', note: 'Thế halogen vào alkane' },
        { eq: 'CH<sub>3</sub>−CH=CH<sub>2</sub> + HBr → CH<sub>3</sub>−CHBr−CH<sub>3</sub>', note: 'Cộng theo quy tắc Markovnikov' },
        { eq: 'HC≡CH + 2[Ag(NH<sub>3</sub>)<sub>2</sub>]OH → AgC≡CAg↓ + 4NH<sub>3</sub> + 2H<sub>2</sub>O', note: 'Kết tủa vàng nhạt nhận biết alk-1-yne' },
        { eq: 'C<sub>6</sub>H<sub>6</sub> + Br<sub>2</sub> —(FeBr<sub>3</sub>, t°)→ C<sub>6</sub>H<sub>5</sub>Br + HBr', note: 'Thế vòng benzene' },
        { eq: 'C<sub>6</sub>H<sub>5</sub>CH<sub>3</sub> + 2KMnO<sub>4</sub> —(t°)→ C<sub>6</sub>H<sub>5</sub>COOK + 2MnO<sub>2</sub>↓ + KOH + H<sub>2</sub>O', note: 'Oxi hóa nhánh alkyl của toluene' },
      ],
    },
    {
      id: 'ch5_eq',
      chapterId: 'ch5',
      title: 'E. Dẫn xuất halogen – Alcohol – Phenol (Ch.5)',
      items: [
        { eq: 'CH<sub>3</sub>CH<sub>2</sub>Br + NaOH —(t°)→ CH<sub>3</sub>CH<sub>2</sub>OH + NaBr', note: 'Thủy phân dẫn xuất halogen' },
        { eq: '2C<sub>2</sub>H<sub>5</sub>OH + 2Na → 2C<sub>2</sub>H<sub>5</sub>ONa + H<sub>2</sub>↑', note: 'Sủi bọt khí H<sub>2</sub>' },
        { eq: 'C<sub>2</sub>H<sub>5</sub>OH —(H<sub>2</sub>SO<sub>4</sub> đặc, 170°C)→ CH<sub>2</sub>=CH<sub>2</sub>↑ + H<sub>2</sub>O', note: 'Tách nước tạo alkene' },
        { eq: 'C<sub>2</sub>H<sub>5</sub>OH + CuO —(t°)→ CH<sub>3</sub>CHO + Cu + H<sub>2</sub>O', note: 'Oxi hóa alcohol bậc I' },
        { eq: 'C<sub>6</sub>H<sub>5</sub>OH + 3Br<sub>2</sub> → C<sub>6</sub>H<sub>2</sub>Br<sub>3</sub>OH↓ (trắng) + 3HBr', note: 'Kết tủa trắng 2,4,6-tribromophenol' },
      ],
    },
    {
      id: 'ch6_eq',
      chapterId: 'ch6',
      title: 'F. Carbonyl – Carboxylic acid (Ch.6)',
      items: [
        { eq: 'CH<sub>3</sub>CHO + 2[Ag(NH<sub>3</sub>)<sub>2</sub>]OH —(t°)→ CH<sub>3</sub>COONH<sub>4</sub> + 2Ag↓ + 3NH<sub>3</sub> + H<sub>2</sub>O', note: 'Tráng bạc (1 −CHO → 2 Ag)' },
        { eq: 'CH<sub>3</sub>CHO + 2Cu(OH)<sub>2</sub> + NaOH —(t°)→ CH<sub>3</sub>COONa + Cu<sub>2</sub>O↓ (đỏ gạch) + 3H<sub>2</sub>O', note: 'Kết tủa đỏ gạch' },
        { eq: 'CH<sub>3</sub>COCH<sub>3</sub> + 3I<sub>2</sub> + 4NaOH → CHI<sub>3</sub>↓ (vàng) + CH<sub>3</sub>COONa + 3NaI + 3H<sub>2</sub>O', note: 'Phản ứng iodoform' },
        { eq: 'CH<sub>3</sub>COOH + C<sub>2</sub>H<sub>5</sub>OH ⇌ CH<sub>3</sub>COOC<sub>2</sub>H<sub>5</sub> + H<sub>2</sub>O', note: 'xt H<sub>2</sub>SO<sub>4</sub> đặc, t° (ester hóa)' },
        { eq: '2CH<sub>3</sub>COOH + Na<sub>2</sub>CO<sub>3</sub> → 2CH<sub>3</sub>COONa + CO<sub>2</sub>↑ + H<sub>2</sub>O', note: 'Sủi bọt khí CO<sub>2</sub>' },
      ],
    },
  ],
  chains: [
    ...HOA11_CHAINS.map((ch) => ({
      id: ch.id,
      title: cleanText(ch.title),
      nodes: ch.nodes.map(cleanText),
      eqs: ch.eqs.map(cleanText),
    })),
    {
      id: 'chain-org',
      title: 'Chuỗi Hữu cơ cả năm (Ch.4–6)',
      nodes: ['C<sub>2</sub>H<sub>6</sub>', 'C<sub>2</sub>H<sub>4</sub>', 'C<sub>2</sub>H<sub>5</sub>OH', 'CH<sub>3</sub>CHO', 'CH<sub>3</sub>COOH', 'CH<sub>3</sub>COOC<sub>2</sub>H<sub>5</sub>'],
      eqs: [
        '(1) C<sub>2</sub>H<sub>6</sub> —(xt, t°)→ C<sub>2</sub>H<sub>4</sub> + H<sub>2</sub>',
        '(2) C<sub>2</sub>H<sub>4</sub> + H<sub>2</sub>O —(H<sup>+</sup>, t°)→ C<sub>2</sub>H<sub>5</sub>OH',
        '(3) C<sub>2</sub>H<sub>5</sub>OH + CuO —(t°)→ CH<sub>3</sub>CHO + Cu + H<sub>2</sub>O',
        '(4) CH<sub>3</sub>CHO + ½O<sub>2</sub> —(xt, t°)→ CH<sub>3</sub>COOH',
        '(5) CH<sub>3</sub>COOH + C<sub>2</sub>H<sub>5</sub>OH ⇌ CH<sub>3</sub>COOC<sub>2</sub>H<sub>5</sub> + H<sub>2</sub>O (H<sub>2</sub>SO<sub>4</sub> đặc, t°)',
      ],
    },
  ],
  reagents: [
    { reagent: 'Quỳ tím', targets: 'Acid (đỏ), Base / NH<sub>3</sub> (xanh), Phenol / Ester (không đổi)' },
    { reagent: 'Dd BaCl<sub>2</sub>', targets: 'Ion SO<sub>4</sub><sup>2−</sup> → kết tủa trắng BaSO<sub>4</sub> không tan trong acid' },
    { reagent: 'Dd NaOH (t°)', targets: 'Ion NH<sub>4</sub><sup>+</sup> → khí NH<sub>3</sub>↑ mùi khai làm xanh quỳ tím ẩm' },
    { reagent: 'Nước Br<sub>2</sub>', targets: 'SO<sub>2</sub>, alkene, alkyne, styrene (mất màu); Phenol (kết tủa trắng)' },
    { reagent: 'AgNO<sub>3</sub>/NH<sub>3</sub>', targets: 'Alk-1-yne (kết tủa vàng nhạt); Aldehyde (tráng bạc Ag↓)' },
    { reagent: 'Cu(OH)<sub>2</sub>/OH<sup>−</sup>', targets: 'Glycerol (xanh lam đậm ở t° thường); Aldehyde (Cu<sub>2</sub>O↓ đỏ gạch khi t°)' },
    { reagent: 'I<sub>2</sub>/NaOH', targets: 'Hợp chất có nhóm CH<sub>3</sub>CO− (acetone, ethanal...) → kết tủa vàng CHI<sub>3</sub>' },
    { reagent: 'Kim loại Na', targets: 'Alcohol và phenol → sủi bọt khí H<sub>2</sub>↑' },
    { reagent: 'Dd NaHCO<sub>3</sub>', targets: 'Carboxylic acid → sủi bọt khí CO<sub>2</sub>↑ (phenol không phản ứng)' },
    { reagent: 'Dd FeCl<sub>3</sub>', targets: 'Phenol → tạo phức màu tím đặc trưng' },
  ],
  isomers: [
    { formula: 'C<sub>4</sub>H<sub>10</sub>', count: 2, list: 'butane; 2-methylpropane (isobutane)' },
    { formula: 'C<sub>5</sub>H<sub>12</sub>', count: 3, list: 'pentane; 2-methylbutane; 2,2-dimethylpropane' },
    { formula: 'C<sub>4</sub>H<sub>8</sub> (alkene)', count: 4, list: 'but-1-ene; cis-but-2-ene; trans-but-2-ene; 2-methylpropene' },
    { formula: 'C<sub>4</sub>H<sub>6</sub> (alkyne)', count: 2, list: 'but-1-yne (tạo ↓ vàng với AgNO<sub>3</sub>/NH<sub>3</sub>); but-2-yne' },
    { formula: 'C<sub>3</sub>H<sub>8</sub>O (alcohol)', count: 2, list: 'propan-1-ol; propan-2-ol' },
    { formula: 'C<sub>4</sub>H<sub>10</sub>O (alcohol)', count: 4, list: 'butan-1-ol; butan-2-ol; 2-methylpropan-1-ol; 2-methylpropan-2-ol' },
    { formula: 'C<sub>3</sub>H<sub>6</sub>O (carbonyl)', count: 2, list: 'propanal (CH<sub>3</sub>CH<sub>2</sub>CHO); propanone (CH<sub>3</sub>COCH<sub>3</sub>)' },
    { formula: 'C<sub>4</sub>H<sub>8</sub>O<sub>2</sub> (acid)', count: 2, list: 'butanoic acid; 2-methylpropanoic acid' },
  ],
};

// Flashcards (>= 36 cards across all 6 chapters)
const EXTRA_FLASHCARDS = [
  { id: 'hfc_x1', ch: 'ch1', tag: 'Cân bằng', front: 'Công thức hằng số cân bằng K<sub>C</sub> cho aA + bB ⇌ cC + dD?', back: 'K<sub>C</sub> = ([C]<sup>c</sup>[D]<sup>d</sup>) / ([A]<sup>a</sup>[B]<sup>b</sup>) (bỏ qua chất rắn nguyên chất).' },
  { id: 'hfc_x2', ch: 'ch1', tag: 'Le Chatelier', front: 'Tăng nhiệt độ làm cân bằng dịch chuyển theo chiều nào?', back: 'Chiều thu nhiệt (Δ<sub>r</sub>H° &gt; 0). Chất xúc tác KHÔNG làm dịch chuyển cân bằng.' },
  { id: 'hfc_x3', ch: 'ch1', tag: 'pH', front: 'Công thức tính pH và tích số ion của nước ở 25°C?', back: 'pH = −lg[H<sup>+</sup>]; [H<sup>+</sup>]·[OH<sup>−</sup>] = 10<sup>−14</sup> ⇒ pH + pOH = 14.' },
  { id: 'hfc_x4', ch: 'ch1', tag: 'Brønsted–Lowry', front: 'Định nghĩa acid và base theo Brønsted–Lowry?', back: 'Acid là chất cho proton H<sup>+</sup>; Base là chất nhận proton H<sup>+</sup>.' },
  { id: 'hfc_x5', ch: 'ch3', tag: 'Phổ IR', front: 'Peak đặc trưng nhóm −OH (alcohol), −OH (acid) và C=O trên phổ IR?', back: '−OH alcohol: ~3300 cm<sup>−1</sup>; −OH acid: rộng 2500–3300 cm<sup>−1</sup>; C=O: ~1700 cm<sup>−1</sup>.' },
  { id: 'hfc_x6', ch: 'ch3', tag: 'Phổ MS', front: 'Ý nghĩa đỉnh [M<sup>+</sup>] (m/z lớn nhất) trên phổ khối lượng MS?', back: 'Cho biết phân tử khối M của hợp chất hữu cơ.' },
  { id: 'hfc_x7', ch: 'ch3', tag: 'Bất bão hòa', front: 'Công thức tính độ bất bão hòa k của C<sub>x</sub>H<sub>y</sub>O<sub>z</sub>N<sub>t</sub>X<sub>v</sub>?', back: 'k = (2x + 2 + t − y − v) / 2 (số vòng + số liên kết π).' },
  { id: 'hfc_x8', ch: 'ch3', tag: 'Tinh chế', front: 'Kể tên 4 phương pháp tách biệt & tinh chế hợp chất hữu cơ?', back: 'Chưng cất (khác t° sôi), Chiết (lỏng–lỏng/lỏng–rắn), Kết tinh (khác độ tan), Sắc ký cột.' },
  { id: 'hfc_x9', ch: 'ch4', tag: 'Alkane', front: 'Dấu hiệu nhận biết alkane khi đốt cháy hoàn toàn?', back: 'n<sub>H2O</sub> &gt; n<sub>CO2</sub> và n<sub>alkane</sub> = n<sub>H2O</sub> − n<sub>CO2</sub>.' },
  { id: 'hfc_x10', ch: 'ch4', tag: 'Alkene', front: 'Quy tắc Markovnikov khi cộng HX vào alkene bất đối xứng?', back: 'H cộng vào C nối đôi có nhiều H hơn; X (hoặc OH) vào C ít H hơn.' },
  { id: 'hfc_x11', ch: 'ch4', tag: 'Alkene', front: 'Điều kiện để alkene có đồng phân hình học cis–trans?', back: 'Mỗi C của nối đôi C=C phải gắn với 2 nguyên tử/nhóm nguyên tử khác nhau.' },
  { id: 'hfc_x12', ch: 'ch4', tag: 'Alkyne', front: 'Thuốc thử phân biệt alk-1-yne với alkene và alk-2-yne?', back: 'Dung dịch AgNO<sub>3</sub>/NH<sub>3</sub> → tạo kết tủa vàng nhạt.' },
  { id: 'hfc_x13', ch: 'ch4', tag: 'Arene', front: 'So sánh phản ứng với KMnO<sub>4</sub> của benzene, toluene và styrene?', back: 'Benzene: không. Toluene: mất màu khi đun nóng. Styrene: mất màu ở t° thường.' },
  { id: 'hfc_x14', ch: 'ch5', tag: 'Zaitsev', front: 'Quy tắc Zaitsev khi tách HX khỏi dẫn xuất halogen?', back: 'Ưu tiên tách H ở C bậc cao hơn (ít H hơn) tạo alkene bền hơn.' },
  { id: 'hfc_x15', ch: 'ch5', tag: 'Alcohol', front: 'Sản phẩm oxi hóa nhẹ alcohol bậc I, II, III bởi CuO, t°?', back: 'Bậc I → aldehyde; Bậc II → ketone; Bậc III → không bị oxi hóa nhẹ.' },
  { id: 'hfc_x16', ch: 'ch5', tag: 'Polyalcohol', front: 'Thuốc thử đặc trưng nhận biết glycerol (có −OH liền kề)?', back: 'Cu(OH)<sub>2</sub> ở nhiệt độ thường → dung dịch xanh lam đậm.' },
  { id: 'hfc_x17', ch: 'ch5', tag: 'Phenol', front: 'Hai phản ứng nhận biết nhanh phenol (C<sub>6</sub>H<sub>5</sub>OH)?', back: 'Nước Br<sub>2</sub> (↓ trắng 2,4,6-tribromophenol) và dd FeCl<sub>3</sub> (màu tím).' },
  { id: 'hfc_x18', ch: 'ch6', tag: 'Tollens', front: 'Tỉ lệ Ag tạo thành khi tráng bạc 1 mol aldehyde đơn chức và HCHO?', back: 'Aldehyde đơn chức (RCHO): 2 Ag. Riêng HCHO (methanal): 4 Ag.' },
  { id: 'hfc_x19', ch: 'ch6', tag: 'Iodoform', front: 'Nhóm chức cho phản ứng iodoform (I<sub>2</sub>/NaOH → ↓ vàng CHI<sub>3</sub>)?', back: 'Nhóm methyl carbonyl CH<sub>3</sub>CO− (hoặc alcohol CH<sub>3</sub>CH(OH)−).' },
  { id: 'hfc_x20', ch: 'ch6', tag: 'Carboxylic acid', front: 'Dãy so sánh nhiệt độ sôi (xấp xỉ cùng M)?', back: 'Hydrocarbon &lt; Aldehyde/Ketone &lt; Alcohol &lt; Carboxylic acid.' },
  { id: 'hfc_x21', ch: 'ch6', tag: 'Ester hóa', front: 'Vai trò của H<sub>2</sub>SO<sub>4</sub> đặc trong phản ứng ester hóa?', back: 'Vừa làm xúc tác, vừa hút nước để cân bằng chuyển dịch theo chiều thuận.' },
];

const CHEM11_FLASHCARDS = [
  ...HOA11_FLASHCARDS.map((f) => ({
    id: `hfc_${f.id}`,
    ch: 'ch2',
    tag: cleanText(f.tag),
    front: cleanText(f.front),
    back: cleanText(f.back),
  })),
  ...EXTRA_FLASHCARDS,
];

const header = `/*
 * Hóa Học 11 · Kết nối tri thức (IUPAC, GDPT 2018) — Dữ liệu xuất tự động
 * Sinh bởi scripts/export-hoahoc11-vanilla.ts — không sửa tay.
 */
(function (global) {
  'use strict';
`;

const footer = `
})(typeof window !== 'undefined' ? window : globalThis);
`;

const body =
  `  global.CHEM11_DATA = ${JSON.stringify(CHEM11_DATA)};\n` +
  `  global.CHEM11_EQUATIONS = ${JSON.stringify(CHEM11_EQUATIONS)};\n` +
  `  global.CHEM11_FLASHCARDS = ${JSON.stringify(CHEM11_FLASHCARDS)};\n` +
  `  global.CHEM11_DIAGNOSTIC = ${JSON.stringify(CHEM11_DIAGNOSTIC)};\n` +
  `  global.CHEM11_EXAMS = ${JSON.stringify(CHEM11_EXAMS)};\n`;

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, header + body + footer, 'utf8');

const totalLessons = CHEM11_DATA.reduce((s, c) => s + c.lessons.length, 0);
const kb = (fs.statSync(OUT_FILE).size / 1024).toFixed(1);
console.log(
  `EXPORT_CHEM11_OK: ${CHEM11_DATA.length} chapters, ${totalLessons} lessons, ${ALL_Q.length} practice Qs, ${CHEM11_FLASHCARDS.length} flashcards, ${CHEM11_DIAGNOSTIC.length} diag, ${CHEM11_EXAMS.length} exams (${CHEM11_EXAMS.map((e) => e.questions.length).join('/')}) -> ${kb} KB`,
);
