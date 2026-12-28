import type { ChemMcq } from './chemistry';

const MCQ_SPECIFIC_HINTS: Record<number, string> = {
  1: 'Viết cấu hình electron với Z = 7 → đếm số lớp (chu kì) và số e ngoài cùng (nhóm A).',
  2: 'Nguyên tử N có 5e lớp ngoài cùng, cần góp chung thêm 3e để đạt bát tử.',
  3: 'Đọc kỹ cụm từ "TRONG HỢP CHẤT" — loại số oxi hóa của đơn chất.',
  4: 'Xét độ bền năng lượng liên kết trong phân tử N₂.',
  5: 'Kiểm tra từng ý: N₂ có độc không? Số oxi hóa N trong N₂O là bao nhiêu?',
  6: 'Phương pháp dời nước áp dụng cho các khí ít tan trong nước.',
  7: 'Sấm chớp cung cấp nhiệt độ cao/tia lửa điện cho N₂ tác dụng O₂ trong không khí.',
  8: 'Tìm phản ứng mà số oxi hóa của N TĂNG (từ 0 lên dương).',
  9: 'Tính số oxi hóa của N ở sản phẩm của cả hai phản ứng rồi so với 0.',
  10: 'Kiểm tra kỹ ý (a) có mức 0 không và ý (d) nitrogen có trong đạm/muối nitrate không.',
  13: 'Liên tưởng đến mùi đặc trưng khi mở lọ dung dịch ammonia trong phòng thí nghiệm.',
  14: 'Theo Brønsted–Lowry, base là chất có khả năng nhận proton H⁺.',
  17: 'NH₃ tan rất mạnh gây giảm áp suất; dung dịch thu được có môi trường base.',
  21: 'Nhớ ngoại lệ nhiệt phân muối ammonium gốc nitrate và nitrite.',
  23: 'Nhớ 2 kim loại quý bền nhất không tan trong HNO₃ đặc nóng.',
  24: 'Phản ứng thể hiện tính acid KHÔNG có sự thay đổi số oxi hóa của N.',
  25: 'Phản ứng oxi hóa–khử có số oxi hóa của N giảm từ +5 xuống mức thấp hơn.',
  27: 'Viết cấu hình 3p⁴ theo quy tắc Hund (3 orbital) rồi đếm số orbital chỉ có 1e.',
  32: 'Lưu ý tính tan của lưu huỳnh trong nước so với dung môi hữu cơ không phân cực CS₂.',
  33: 'Chất khử có số oxi hóa TĂNG sau phản ứng (0 → dương).',
  35: 'Chất giảm số oxi hóa là chất oxi hóa (tức là chất bị khử).',
  38: 'Chất oxi hóa có S trong SO₂ giảm số oxi hóa từ +4 xuống thấp hơn (như 0).',
  40: 'Chọn chất hút ẩm không có tính base để không phản ứng với oxide acid SO₂.',
  44: 'Tìm hoạt động làm TĂNG lượng khí thải SO₂ vào không khí.',
  47: 'Dùng dãy hoạt động hóa học: kim loại đứng sau H không tác dụng H₂SO₄ loãng.',
  48: 'Tìm kim loại đứng sau H (không tan trong loãng) nhưng không phải Au, Pt.',
  50: 'H₂SO₄ đặc tỏa nhiệt rất lớn khi gặp nước — phải rót chậm chất nặng hơn vào chất nhẹ hơn.',
};

const TF_HINTS: Record<number, string> = {
  1: 'Xác định số oxi hóa N thay đổi (0 → -3), nhớ điều kiện xúc tác Fe (Haber–Bosch) và tính base của NH₃.',
  2: 'NH₃ có 3 liên kết N–H và 1 cặp e tự do trên N (chóp tam giác, nhận H⁺, tạo liên kết hydrogen với H₂O).',
  3: 'Nhớ phương pháp tiếp xúc hấp thụ SO₃ bằng H₂SO₄ 98%. Câu (d): đổi sang tấn theo bảo toàn S: n(FeS₂) = n(H₂SO₄)/2 rồi chia hiệu suất 0,9 và hàm lượng 0,96.',
  4: 'Câu (c): m(dd H₂SO₄) = V·d = 10×1,84 = 18,4 g; m(ct) = 18,4×0,98; m(dd sau) = 18,4 + 60 = 78,4 g rồi tính C%.',
};

const SHORT_HINTS: Record<number, string> = {
  1: 'Tính số oxi hóa của N ở vế trái và vế phải cho từng phương trình — chỉ đếm câu GIẢM.',
  2: 'Ghi số oxi hóa của N qua từng chất: NH₃(-3) → NO(+2) → NO₂(+4) → HNO₃(+5) → Cu(NO₃)₂(+5) → NO₂(+4). Đếm các bước TĂNG.',
  3: 'Áp dụng K_C = [NH₃]² / ([N₂]·[H₂]³). Chú ý lũy thừa đúng theo hệ số cân bằng.',
  4: 'Bảo toàn N: n(NH₃) = n(HNO₃) / H = (10 × 0,68 / 63) / 0,9 → nhân 17 để ra tấn NH₃.',
  5: 'Kiểm tra kỹ phát biểu (5) về an toàn pha loãng acid đặc.',
  6: 'Loại kim loại đứng sau H (Cu) và muối không tạo kết tủa/khí/điện li yếu (NaCl).',
  7: 'H₂SO₄ đặc nóng hòa tan cả phi kim (C), than hóa đường, oxi hóa KBr — chỉ loại kim loại quý Au, Pt.',
  8: 'Nhớ công thức phân tử dạng vòng khép kín của sulfur đơn chất ở nhiệt độ phòng.',
};

const ESSAY_HINTS: Record<string, string> = {
  'cau-3':
    'Bước 1: n(H₂) = 8,6765 / 24,79 = 0,35 mol. Lập hệ 65x + 56y = 21,4 và x + y = 0,35. Câu c lưu ý xét đủ 2 trường hợp (chỉ trung hòa acid dư và tác dụng cả muối tạo kết tủa).',
  'cau-4':
    'Tính n(Na₂SO₄) = C_M · V_L (đổi 300 mL = 0,3 L). Theo bảo toàn SO₄²⁻: n(BaSO₄) = n(Na₂SO₄), M(BaSO₄) = 233.',
  'cau-5':
    'M(H₂SO₄·3SO₃) = 98 + 3×80 = 338 g/mol. 1 mol oleum này thủy phân cho 4 mol H₂SO₄; trung hòa cần 2 mol KOH cho mỗi mol H₂SO₄.',
};

const CHAIN_HINTS: Record<string, string[]> = {
  'chain-n': [
    'Nhiệt phân muối nitrite tạo khí N₂ và nước (nhớ có t°).',
    'Điều kiện sấm chớp (~3000°C) hoặc tia lửa điện, phản ứng thuận nghịch.',
    'Khí NO không màu tự oxi hóa ngay trong không khí thành NO₂ màu nâu đỏ.',
    'Cho NO₂ tác dụng O₂ và H₂O (sản xuất công nghiệp HNO₃).',
    'Phản ứng acid–base trung hòa với dung dịch Ca(OH)₂.',
  ],
  'chain-s': [
    'Đốt cháy quặng pyrite (FeS₂) trong oxygen dư ở nhiệt độ cao.',
    'Oxi hóa SO₂ thành SO₃ ở 450°C với xúc tác V₂O₅.',
    'Cho SO₃ hợp nước (thực tế công nghiệp hấp thụ vào H₂SO₄ 98% tạo oleum).',
    'Dùng Cu + H₂SO₄ đặc nóng (hoặc đơn giản hơn: CuO + H₂SO₄ loãng).',
    'Phản ứng trao đổi ion tạo kết tủa trắng BaSO₄ bằng dd BaCl₂.',
  ],
};

export function getChemMcqHint(q: ChemMcq): string {
  if (MCQ_SPECIFIC_HINTS[q.id]) return MCQ_SPECIFIC_HINTS[q.id];
  if (q.topic === 'Nitrogen') return 'Xét cấu tạo liên kết ba N≡N và sự thay đổi số oxi hóa của N (0, +2, -3).';
  if (q.topic === 'NH3 & HNO3') return 'Nhớ cặp e tự do trên N (NH₃ base yếu, khử mạnh) và N(+5) của HNO₃ (oxi hóa mạnh).';
  if (q.topic === 'Sulfur & SO2') return 'Xét số oxi hóa của S (-2, 0, +4, +6) và vai trò khử/oxi hóa trong phản ứng.';
  return 'Phân biệt H₂SO₄ loãng (acid thường) và H₂SO₄ đặc nóng (háo nước, oxi hóa mạnh).';
}

export function getChemTfHint(id: number): string {
  return TF_HINTS[id] ?? 'Đọc kỹ từng mệnh đề (a–d), kiểm tra điều kiện phản ứng và đơn vị trước khi chọn Đúng/Sai.';
}

export function getChemShortHint(id: number): string {
  return SHORT_HINTS[id] ?? 'Tóm tắt dữ kiện, đổi đúng đơn vị (mL → L, đkc = 24,79) rồi tính theo phương trình.';
}

export function getChemEssayHint(id: string): string {
  return ESSAY_HINTS[id] ?? 'Tính số mol dữ kiện đã cho, viết phương trình cân bằng rồi tính theo tỉ lệ mol.';
}

export function getChemChainHint(chainId: string, stepIdx: number): string {
  return CHAIN_HINTS[chainId]?.[stepIdx] ?? 'Xác định chất còn thiếu và điều kiện nhiệt độ/xúc tác rồi cân bằng nguyên tố.';
}

export function getGeneratedChemHint(chapterLabel: string): string {
  if (chapterLabel.includes('Nền tảng')) return 'Dùng đúng hằng số đkc GDPT 2018: V = n × 24,79 (L).';
  if (chapterLabel.includes('Cân bằng')) return 'Acid mạnh: pH = -lg[H⁺]; Base mạnh: pOH = -lg[OH⁻], pH = 14 - pOH; Chuẩn độ: C_a·V_a = C_b·V_b.';
  if (chapterLabel.includes('K_C')) return 'Viết đúng biểu thức K_C = [NH₃]² / ([N₂]·[H₂]³), chú ý lũy thừa.';
  if (chapterLabel.includes('Sulfur')) return 'Đổi V sang lít, tính n(Na₂SO₄) = C_M·V, suy ra m(BaSO₄) = n × 233.';
  if (chapterLabel.includes('H₂SO₄')) return '1 mol H₂SO₄·kSO₃ cho (k + 1) mol H₂SO₄; cần 2 mol KOH để trung hòa 1 mol H₂SO₄.';
  if (chapterLabel.includes('Hữu cơ')) return 'Tìm n = M (pic m/z lớn nhất trên MS) / M(CTĐGN), rồi nhân các chỉ số với n.';
  if (chapterLabel.includes('Hydrocarbon')) return 'Với alkane cháy: n(alkane) = n(H₂O) − n(CO₂), sau đó số C = n(CO₂) / n(alkane).';
  if (chapterLabel.includes('Carbonyl')) return '1 mol R-CHO tạo 2 mol Ag; riêng 1 mol HCHO tạo 4 mol Ag. M(Ag) = 108.';
  return 'Xác định dạng bài, tóm tắt dữ kiện và kiểm tra đơn vị trước khi tính.';
}
