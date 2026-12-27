export type CasioKeyZone = 'control' | 'dpad' | 'scientific' | 'numeric';

export type CasioKeyAction =
  | 'shift'
  | 'alpha'
  | 'optn'
  | 'calc'
  | 'solve'
  | 'menu'
  | 'setup'
  | 'on'
  | 'off'
  | 'del'
  | 'ins'
  | 'ac'
  | 'eq'
  | 'approx'
  | 'sd'
  | 'sto'
  | 'rcl'
  | 'eng'
  | 'eng_back'
  | 'dms'
  | 'fact'
  | 'mplus'
  | 'mminus'
  | 'const'
  | 'conv'
  | 'reset'
  | 'nav_up'
  | 'nav_down'
  | 'nav_left'
  | 'nav_right';

export interface CasioKeySpec {
  id: string;
  zone: CasioKeyZone;
  label: string;
  shiftLabel?: string;
  alphaLabel?: string;
  name: string;
  mainDesc: string;
  shiftDesc?: string;
  alphaDesc?: string;
  physicsTip?: string;
  token?: string;
  shiftToken?: string;
  alphaToken?: string;
  action?: CasioKeyAction;
  shiftAction?: CasioKeyAction;
  alphaAction?: CasioKeyAction;
  capTone: 'metallic' | 'shift' | 'alpha' | 'on' | 'sci' | 'num' | 'blue' | 'op' | 'eq';
}

export interface PhysicsConstantItem {
  symbol: string;
  name: string;
  valueText: string;
  insertToken: string;
  unit: string;
}

export interface PhysicsConversionItem {
  id: string;
  label: string;
  factor: number;
  formulaNote: string;
}

export const PHYSICS_CONSTANTS: PhysicsConstantItem[] = [
  { symbol: 'c', name: 'Tốc độ ánh sáng chân không', valueText: '3 × 10⁸', insertToken: '3×10^8', unit: 'm/s' },
  { symbol: 'e', name: 'Điện tích nguyên tố |e|', valueText: '1,6 × 10⁻¹⁹', insertToken: '1.6×10^-19', unit: 'C' },
  { symbol: 'k', name: 'Hằng số Coulomb (1/4πε₀)', valueText: '9 × 10⁹', insertToken: '9×10^9', unit: 'N·m²/C²' },
  { symbol: 'g', name: 'Gia tốc rơi tự do chuẩn', valueText: '9,8', insertToken: '9.8', unit: 'm/s²' },
  { symbol: 'mₑ', name: 'Khối lượng electron', valueText: '9,1 × 10⁻³¹', insertToken: '9.1×10^-31', unit: 'kg' },
  { symbol: 'mₚ', name: 'Khối lượng proton', valueText: '1,67 × 10⁻²⁷', insertToken: '1.67×10^-27', unit: 'kg' },
  { symbol: 'h', name: 'Hằng số Planck', valueText: '6,625 × 10⁻³⁴', insertToken: '6.625×10^-34', unit: 'J·s' },
  { symbol: 'ε₀', name: 'Hằng số điện môi chân không', valueText: '8,85 × 10⁻¹²', insertToken: '8.85×10^-12', unit: 'F/m' },
];

export const PHYSICS_CONVERSIONS: PhysicsConversionItem[] = [
  { id: 'kmh-ms', label: 'km/h → m/s', factor: 1 / 3.6, formulaNote: '÷ 3,6' },
  { id: 'ms-kmh', label: 'm/s → km/h', factor: 3.6, formulaNote: '× 3,6' },
  { id: 'ev-j', label: 'eV → J', factor: 1.6e-19, formulaNote: '× 1,6·10⁻¹⁹' },
  { id: 'j-ev', label: 'J → eV', factor: 1 / 1.6e-19, formulaNote: '÷ 1,6·10⁻¹⁹' },
  { id: 'deg-rad', label: '° → rad', factor: Math.PI / 180, formulaNote: '× π/180' },
  { id: 'rad-deg', label: 'rad → °', factor: 180 / Math.PI, formulaNote: '× 180/π' },
];

// Zone 1: Top Control & D-Pad (12 keys)
export const TOP_LEFT_KEYS: CasioKeySpec[] = [
  {
    id: 'shift',
    zone: 'control',
    label: 'SHIFT',
    name: 'Phím SHIFT (vàng)',
    mainDesc: 'Kích hoạt các chức năng phụ màu VÀNG in phía trên từng phím. Khi bật, màn hình hiện ô vuông chữ S.',
    physicsTip: 'Dùng để gọi sin⁻¹/cos⁻¹, hằng số c (SHIFT + 7), đổi đơn vị (SHIFT + 8), SOLVE (SHIFT + CALC) và π (SHIFT + ×10ˣ).',
    action: 'shift',
    capTone: 'shift',
  },
  {
    id: 'alpha',
    zone: 'control',
    label: 'ALPHA',
    name: 'Phím ALPHA (hồng/đỏ)',
    mainDesc: 'Gọi các biến nhớ và ký hiệu màu HỒNG/ĐỎ in phía trên phím (A, B, C, D, E, F, x, y, M, dấu =, e, PreAns).',
    physicsTip: 'Gõ dấu "=" khi giải phương trình (ALPHA + CALC) hoặc gọi biến A, B đã lưu để thế vào công thức.',
    action: 'alpha',
    capTone: 'alpha',
  },
  {
    id: 'optn',
    zone: 'control',
    label: 'OPTN',
    name: 'Phím OPTN (Tùy chọn)',
    mainDesc: 'Mở danh sách lệnh mở rộng theo chế độ đang dùng: Hằng số Vật lí, Đổi đơn vị nhanh, Đạo hàm d/dx, Tích phân ∫, Abs.',
    physicsTip: 'Truy cập nhanh giá trị tuyệt đối |q₁q₂| hoặc d/dx khi kiểm tra vận tốc v = x′(t).',
    action: 'optn',
    capTone: 'metallic',
  },
  {
    id: 'calc',
    zone: 'control',
    label: 'CALC',
    shiftLabel: 'SOLVE',
    alphaLabel: '=',
    name: 'Phím CALC / SOLVE / =',
    mainDesc: 'Nhập biểu thức chứa biến x rồi bấm CALC để máy hỏi x = ? và tính ngay giá trị biểu thức.',
    shiftDesc: 'SOLVE: Dò nghiệm phương trình f(x) = g(x) bằng thuật toán Newton-Raphson.',
    alphaDesc: 'Chèn dấu "=" vào giữa hai vế khi nhập phương trình cần giải bằng SHIFT + CALC.',
    physicsTip: 'Rất mạnh khi tìm biên độ hoặc điện trở R trong bài định luật Ôm: gõ 2x - 10 = 0 rồi SHIFT + CALC → x = 5.',
    action: 'calc',
    shiftAction: 'solve',
    alphaToken: '=',
    capTone: 'metallic',
  },
];

export const DPAD_KEYS: CasioKeySpec[] = [
  {
    id: 'up',
    zone: 'dpad',
    label: '▲',
    name: 'Mũi tên Lên (▲)',
    mainDesc: 'Xem lại biểu thức đã tính trước đó trong lịch sử hoặc cuộn lên trong menu.',
    action: 'nav_up',
    capTone: 'metallic',
  },
  {
    id: 'down',
    zone: 'dpad',
    label: '▼',
    name: 'Mũi tên Xuống (▼)',
    mainDesc: 'Quay xuống biểu thức mới hơn trong lịch sử hoặc cuộn xuống trong menu.',
    action: 'nav_down',
    capTone: 'metallic',
  },
  {
    id: 'left',
    zone: 'dpad',
    label: '◄',
    name: 'Mũi tên Trái (◄)',
    mainDesc: 'Di chuyển con trỏ | sang trái theo từng cụm ký hiệu để sửa số sai mà không cần xóa hết.',
    action: 'nav_left',
    capTone: 'metallic',
  },
  {
    id: 'right',
    zone: 'dpad',
    label: '►',
    name: 'Mũi tên Phải (►)',
    mainDesc: 'Di chuyển con trỏ | sang phải để điền tiếp phép tính sau khi sửa.',
    action: 'nav_right',
    capTone: 'metallic',
  },
];

export const TOP_RIGHT_KEYS: CasioKeySpec[] = [
  {
    id: 'menu',
    zone: 'control',
    label: 'MENU',
    shiftLabel: 'SETUP',
    name: 'Phím MENU / SETUP',
    mainDesc: 'Chọn chế độ làm việc: 1 Tính thường · 2 Bảng giá trị f(x) · 3 Giải PT bậc 2 · 4 Hằng số Vật lí.',
    shiftDesc: 'SETUP: Cài đặt đơn vị góc (DEG / RAD / GRAD) và kiểu hiển thị số (Norm / Fix 2 / Sci 3).',
    physicsTip: 'Luôn kiểm tra góc trên màn hình: chữ R (RAD) cho x = Acos(ωt + φ) có π; chữ D (DEG) cho góc độ.',
    action: 'menu',
    shiftAction: 'setup',
    capTone: 'metallic',
  },
  {
    id: 'on',
    zone: 'control',
    label: 'ON',
    name: 'Phím ON (Bật máy)',
    mainDesc: 'Bật nguồn máy khi đang tắt (sau SHIFT + AC) và thoát menu về màn hình tính chính.',
    physicsTip: 'Nếu đang lạc trong menu hoặc bảng kết quả, bấm ON để trở về ngay màn hình tính toán.',
    action: 'on',
    capTone: 'on',
  },
  {
    id: 'intg',
    zone: 'control',
    label: '∫',
    shiftLabel: 'd/dx',
    name: 'Phím ∫ / d/dx (Giải tích)',
    mainDesc: 'Tính tích phân xác định theo biến x bằng cú pháp ∫(biểu_thức; cận_dưới; cận_trên).',
    shiftDesc: 'Tính đạo hàm số tại điểm x₀ bằng cú pháp d/dx(biểu_thức; x₀).',
    physicsTip: 'Kiểm tra nhanh vận tốc tức thời: v(t) = d/dx(4cos(2πx); 0.25) ở chế độ RAD.',
    token: '∫(',
    shiftToken: 'd/dx(',
    capTone: 'metallic',
  },
  {
    id: 'varx',
    zone: 'control',
    label: 'x',
    name: 'Phím biến x',
    mainDesc: 'Nhập nhanh ẩn số x trực tiếp bằng 1 lần bấm (điểm mới nổi bật của ClassWiz fx-580VN X).',
    physicsTip: 'Dùng khi lập bảng giá trị TABLE, giải phương trình SOLVE, đạo hàm d/dx hoặc tích phân ∫.',
    token: 'x',
    capTone: 'metallic',
  },
];

// Zone 2: Scientific Block (3 rows × 6 columns = 18 keys)
export const SCI_ROWS: CasioKeySpec[][] = [
  [
    {
      id: 'frac',
      zone: 'scientific',
      label: '□/□',
      shiftLabel: 'd/c',
      name: 'Phím phân số (÷ /)',
      mainDesc: 'Chèn dấu chia "/" để lập nhanh phân số giữa tử và mẫu.',
      shiftDesc: 'Chuyển đổi hiển thị phân số / thập phân giống S⇔D.',
      physicsTip: 'Khi tính công thức có mẫu số phức như R₁R₂/(R₁+R₂), nên bọc ngoặc cả mẫu số.',
      token: '/',
      shiftAction: 'sd',
      capTone: 'sci',
    },
    {
      id: 'sqrt',
      zone: 'scientific',
      label: '√□',
      shiftLabel: '∛',
      name: 'Phím Căn bậc hai / Căn bậc ba',
      mainDesc: 'Tính căn bậc hai √(x). Nếu biểu thức âm sẽ báo Math ERROR.',
      shiftDesc: 'Tính căn bậc ba ∛(x), hỗ trợ cả số âm (VD: ∛(-8) = -2).',
      physicsTip: 'Tính tốc độ cực đại hoặc biên độ độc lập thời gian: A = √(x² + (v/ω)²).',
      token: '√(',
      shiftToken: '∛(',
      capTone: 'sci',
    },
    {
      id: 'sq',
      zone: 'scientific',
      label: 'x²',
      shiftLabel: 'x³',
      name: 'Phím Bình phương / Lập phương',
      mainDesc: 'Bình phương biểu thức đứng ngay trước (x²).',
      shiftDesc: 'Lập phương biểu thức đứng ngay trước (x³).',
      physicsTip: 'Tính cơ năng W = 0,5 × k × A² cực nhanh, tránh quên bình phương bán kính r² trong định luật Coulomb.',
      token: '²',
      shiftToken: '³',
      capTone: 'sci',
    },
    {
      id: 'pow',
      zone: 'scientific',
      label: 'x□',
      shiftLabel: 'ˣ√',
      name: 'Phím Lũy thừa / Căn bậc n',
      mainDesc: 'Tính lũy thừa x^n với số mũ bất kì.',
      shiftDesc: 'Tính căn bậc n (gõ n rồi SHIFT + x□ rồi x, VD: 3ˣ√27 = 3).',
      physicsTip: 'Rút đại lượng khi gặp công thức mũ hoặc cần tính căn bậc 3, bậc 4.',
      token: '^',
      shiftToken: 'ˣ√',
      capTone: 'sci',
    },
    {
      id: 'logb',
      zone: 'scientific',
      label: 'logₐ',
      shiftLabel: '10ˣ',
      name: 'Phím Lôgarit cơ số a / 10ˣ',
      mainDesc: 'Tính lôgarit cơ số bất kì theo cú pháp logₐ(cơ_số; số).',
      shiftDesc: 'Nhập nhanh 10^x (lũy thừa của 10).',
      physicsTip: 'Dùng trong bài mức cường độ âm L = 10·log(I/I₀) hoặc đổi tiền tố SI 10⁻⁶, 10⁻⁹.',
      token: 'logₐ(',
      shiftToken: '10^',
      capTone: 'sci',
    },
    {
      id: 'ln',
      zone: 'scientific',
      label: 'ln',
      shiftLabel: 'eˣ',
      name: 'Phím Lôgarit tự nhiên / eˣ',
      mainDesc: 'Tính lôgarit tự nhiên cơ số e ≈ 2,7182818.',
      shiftDesc: 'Tính hàm mũ tự nhiên e^x.',
      physicsTip: 'Phục vụ các bài dao động tắt dần theo hàm mũ hoặc mạch nạp/xả tụ.',
      token: 'ln(',
      shiftToken: 'e^',
      capTone: 'sci',
    },
  ],
  [
    {
      id: 'neg',
      zone: 'scientific',
      label: '(-)',
      alphaLabel: 'A',
      name: 'Phím Dấu âm / Biến A',
      mainDesc: 'Nhập dấu âm (−) cho số âm (khác phím phép trừ).',
      alphaDesc: 'Gọi biến nhớ A (đã lưu bằng STO → A).',
      physicsTip: 'Dùng khi nhập pha ban đầu âm φ = −π/3 hoặc điện tích âm q = −2×10⁻⁶ C.',
      token: '−',
      alphaToken: 'A',
      capTone: 'sci',
    },
    {
      id: 'dms',
      zone: 'scientific',
      label: '° \' "',
      shiftLabel: 'FACT',
      alphaLabel: 'B',
      name: 'Phím Độ-Phút-Giây / FACT / Biến B',
      mainDesc: 'Chuyển đổi kết quả góc thập phân sang dạng Độ°Phút′Giây″ (VD: 30,5 → 30°30′0″).',
      shiftDesc: 'FACT: Phân tích số nguyên ra thừa số nguyên tố (VD: 360 → 2³×3²×5).',
      alphaDesc: 'Gọi biến nhớ B.',
      physicsTip: 'Dùng khi cần đọc góc lệch pha chính xác theo độ/phút/giây hoặc phân tích tỉ số chu kì.',
      action: 'dms',
      shiftAction: 'fact',
      alphaToken: 'B',
      capTone: 'sci',
    },
    {
      id: 'inv',
      zone: 'scientific',
      label: 'x⁻¹',
      shiftLabel: 'x!',
      alphaLabel: 'C',
      name: 'Phím Nghịch đảo / Giai thừa / Biến C',
      mainDesc: 'Tính nghịch đảo 1/x của số hoặc ngoặc đứng trước.',
      shiftDesc: 'Tính giai thừa n! (số nguyên từ 0 đến 170).',
      alphaDesc: 'Gọi biến nhớ C.',
      physicsTip: 'Cực nhanh khi tính điện trở mắc song song: (4⁻¹ + 6⁻¹)⁻¹ = 2,4 Ω!',
      token: '⁻¹',
      shiftToken: '!',
      alphaToken: 'C',
      capTone: 'sci',
    },
    {
      id: 'sin',
      zone: 'scientific',
      label: 'sin',
      shiftLabel: 'sin⁻¹',
      alphaLabel: 'D',
      name: 'Phím sin / sin⁻¹ / Biến D',
      mainDesc: 'Hàm lượng giác sin (tuân theo chế độ D/R/G trên màn hình).',
      shiftDesc: 'Hàm ngược arcsin trả về góc khi biết giá trị sin (−1 đến 1).',
      alphaDesc: 'Gọi biến nhớ D.',
      physicsTip: 'Bật RAD khi bấm vận tốc v = −ωA·sin(ωt + φ).',
      token: 'sin(',
      shiftToken: 'sin⁻¹(',
      alphaToken: 'D',
      capTone: 'sci',
    },
    {
      id: 'cos',
      zone: 'scientific',
      label: 'cos',
      shiftLabel: 'cos⁻¹',
      alphaLabel: 'E',
      name: 'Phím cos / cos⁻¹ / Biến E',
      mainDesc: 'Hàm lượng giác cos (tuân theo chế độ D/R/G trên màn hình).',
      shiftDesc: 'Hàm ngược arccos tìm pha dao động φ từ li độ x/A.',
      alphaDesc: 'Gọi biến nhớ E.',
      physicsTip: 'Tìm pha ban đầu: cos⁻¹(x₀/A) ở chế độ RAD ra thẳng π/3 hoặc 2π/3 nhờ S⇔D!',
      token: 'cos(',
      shiftToken: 'cos⁻¹(',
      alphaToken: 'E',
      capTone: 'sci',
    },
    {
      id: 'tan',
      zone: 'scientific',
      label: 'tan',
      shiftLabel: 'tan⁻¹',
      alphaLabel: 'F',
      name: 'Phím tan / tan⁻¹ / Biến F',
      mainDesc: 'Hàm lượng giác tan (báo Math ERROR tại góc 90° / π/2).',
      shiftDesc: 'Hàm ngược arctan trả về góc.',
      alphaDesc: 'Gọi biến nhớ F.',
      physicsTip: 'Dùng khi tính góc lệch của dây treo con lắc hoặc tổng hợp lực vuông góc.',
      token: 'tan(',
      shiftToken: 'tan⁻¹(',
      alphaToken: 'F',
      capTone: 'sci',
    },
  ],
  [
    {
      id: 'sto',
      zone: 'scientific',
      label: 'STO',
      shiftLabel: 'RCL',
      name: 'Phím STO (Lưu biến) / RCL (Xem biến)',
      mainDesc: 'Bật chế độ lưu giá trị hiện tại vào 1 biến (A–F, x, y, M). Ví dụ: sau khi bấm =, nhấn STO rồi nhấn (−) để lưu vào A.',
      shiftDesc: 'RCL: Mở bảng xem nhanh toàn bộ 9 ô nhớ A–F, X, Y, M ngay trên LCD; chạm biến nào sẽ chèn biến đó.',
      physicsTip: 'Lưu hằng số trung gian như ω, λ hoặc bước sóng i vào A, B để tránh sai số làm tròn khi tính nhiều bước.',
      action: 'sto',
      shiftAction: 'rcl',
      capTone: 'sci',
    },
    {
      id: 'eng',
      zone: 'scientific',
      label: 'ENG',
      shiftLabel: '←',
      name: 'Phím ENG (Kĩ thuật) / ←',
      mainDesc: 'Chuyển kết quả sang lũy thừa bậc 3 của 10 (×10⁻³, ×10⁻⁶, ×10⁻⁹...) để đọc thẳng tiền tố m, μ, n.',
      shiftDesc: 'Dịch ngược mũ 10 sang trái 3 bậc (tăng số mũ +3).',
      physicsTip: 'Ví dụ tính điện dung ra 0,000047 F → bấm ENG ra ngay 47 × 10⁻⁶ F = 47 μF!',
      action: 'eng',
      shiftAction: 'eng_back',
      capTone: 'sci',
    },
    {
      id: 'lparen',
      zone: 'scientific',
      label: '(',
      shiftLabel: 'Abs',
      name: 'Phím Mở ngoặc ( / Trị tuyệt đối Abs',
      mainDesc: 'Mở ngoặc đơn để gom nhóm phép tính theo đúng thứ tự ưu tiên.',
      shiftDesc: 'Chèn hàm giá trị tuyệt đối abs(x).',
      physicsTip: 'Rất quan trọng trong định luật Coulomb F = k·|q₁q₂|/r² để lực luôn dương!',
      token: '(',
      shiftToken: 'abs(',
      capTone: 'sci',
    },
    {
      id: 'rparen',
      zone: 'scientific',
      label: ')',
      shiftLabel: ';',
      alphaLabel: 'x',
      name: 'Phím Đóng ngoặc ) / Dấu ; / Biến x',
      mainDesc: 'Đóng ngoặc đơn.',
      shiftDesc: 'Chèn dấu chấm phẩy ";" ngăn cách đối số cho Pol(x;y), Rec(r;θ), logₐ(a;b), ∫(f;a;b), d/dx(f;x₀).',
      alphaDesc: 'Gọi biến nhớ x.',
      physicsTip: 'Khi bấm tích phân hoặc Pol/Rec, dùng SHIFT + ) để gõ dấu ";".',
      token: ')',
      shiftToken: ';',
      alphaToken: 'x',
      capTone: 'sci',
    },
    {
      id: 'sd',
      zone: 'scientific',
      label: 'S⇔D',
      shiftLabel: 'a b/c',
      alphaLabel: 'y',
      name: 'Phím S⇔D (Đổi dạng hiển thị)',
      mainDesc: 'Đổi qua lại giữa dạng chuẩn xác (phân số, bội π, căn √2/2, √3/2) và số thập phân.',
      shiftDesc: 'Giống S⇔D — chuyển đổi dạng hiển thị số.',
      alphaDesc: 'Gọi biến nhớ y (chứa góc θ sau Pol hoặc tung độ Y sau Rec).',
      physicsTip: 'Bấm sin(45°) hiện √2/2 → bấm S⇔D đổi ra 0,7071067812 để điền trả lời ngắn.',
      action: 'sd',
      shiftAction: 'sd',
      alphaToken: 'y',
      capTone: 'sci',
    },
    {
      id: 'mplus',
      zone: 'scientific',
      label: 'M+',
      shiftLabel: 'M−',
      alphaLabel: 'M',
      name: 'Phím M+ / M− / Biến M',
      mainDesc: 'Cộng kết quả hiện tại vào bộ nhớ cộng dồn M.',
      shiftDesc: 'Trừ kết quả hiện tại khỏi bộ nhớ cộng dồn M.',
      alphaDesc: 'Gọi giá trị hiện tại trong bộ nhớ M.',
      physicsTip: 'Tiện khi cộng nhiều công suất hoặc điện trở nhánh song song từng phần.',
      action: 'mplus',
      shiftAction: 'mminus',
      alphaToken: 'M',
      capTone: 'sci',
    },
  ],
];

// Zone 3: Numeric & Operator Block (4 rows × 5 columns = 20 keys)
export const NUM_ROWS: CasioKeySpec[][] = [
  [
    {
      id: 'n7',
      zone: 'numeric',
      label: '7',
      shiftLabel: 'CONST',
      name: 'Số 7 / Hằng số CONST',
      mainDesc: 'Nhập chữ số 7.',
      shiftDesc: 'Mở bảng 8 hằng số Vật lí 11 (c, e, k, g, mₑ, mₚ, h, ε₀) để chèn nhanh.',
      physicsTip: 'SHIFT + 7 chọn c để nhập ngay 3×10⁸ m/s khi tính bước sóng sóng điện từ λ = c/f.',
      token: '7',
      shiftAction: 'const',
      capTone: 'num',
    },
    {
      id: 'n8',
      zone: 'numeric',
      label: '8',
      shiftLabel: 'CONV',
      name: 'Số 8 / Đổi đơn vị CONV',
      mainDesc: 'Nhập chữ số 8.',
      shiftDesc: 'Mở bảng đổi đơn vị nhanh (km/h↔m/s, eV↔J, °↔rad) nhân thẳng vào kết quả.',
      physicsTip: 'Đang có 36 trên màn hình, SHIFT + 8 chọn km/h→m/s sẽ ra ngay 10 m/s.',
      token: '8',
      shiftAction: 'conv',
      capTone: 'num',
    },
    {
      id: 'n9',
      zone: 'numeric',
      label: '9',
      shiftLabel: 'RESET',
      name: 'Số 9 / Đặt lại RESET',
      mainDesc: 'Nhập chữ số 9.',
      shiftDesc: 'Mở menu Reset: 1 Cài đặt · 2 Bộ nhớ biến · 3 Tất cả.',
      physicsTip: 'Dùng trước khi vào đề mới nếu muốn xóa sạch các biến nhớ A–F, M cũ.',
      token: '9',
      shiftAction: 'reset',
      capTone: 'num',
    },
    {
      id: 'del',
      zone: 'numeric',
      label: 'DEL',
      shiftLabel: 'INS',
      name: 'Phím DEL (Xóa lùi) / INS',
      mainDesc: 'Xóa 1 ký tự hoặc trọn 1 cụm hàm (như sin⁻¹(, ×10^, Ans) đứng ngay trước con trỏ.',
      shiftDesc: 'Giữ chế độ chèn tại con trỏ (mặc định đang bật).',
      physicsTip: 'Sửa nhầm số mũ nhanh mà không phải gõ lại cả công thức dài.',
      action: 'del',
      shiftAction: 'ins',
      capTone: 'blue',
    },
    {
      id: 'ac',
      zone: 'numeric',
      label: 'AC',
      shiftLabel: 'OFF',
      name: 'Phím AC (Xóa hết) / OFF (Tắt)',
      mainDesc: 'Xóa toàn bộ biểu thức hiện tại trên màn hình (KHÔNG mất Ans và các biến nhớ A–F, M).',
      shiftDesc: 'Tắt nguồn màn hình LCD; nhấn ON để bật lại.',
      physicsTip: 'Sau khi tính xong 1 câu, bấm AC rồi bấm Ans để tiếp tục dùng kết quả cũ.',
      action: 'ac',
      shiftAction: 'off',
      capTone: 'blue',
    },
  ],
  [
    { id: 'n4', zone: 'numeric', label: '4', name: 'Số 4', mainDesc: 'Nhập chữ số 4.', token: '4', capTone: 'num' },
    { id: 'n5', zone: 'numeric', label: '5', name: 'Số 5', mainDesc: 'Nhập chữ số 5.', token: '5', capTone: 'num' },
    { id: 'n6', zone: 'numeric', label: '6', name: 'Số 6', mainDesc: 'Nhập chữ số 6.', token: '6', capTone: 'num' },
    {
      id: 'mul',
      zone: 'numeric',
      label: '×',
      shiftLabel: 'nPr',
      name: 'Phép nhân (×) / Chỉnh hợp nPr',
      mainDesc: 'Phép nhân hai số hoặc biểu thức.',
      shiftDesc: 'Tính chỉnh hợp nPr (VD: 5nPr2 = 20).',
      token: '×',
      shiftToken: 'nPr',
      capTone: 'op',
    },
    {
      id: 'div',
      zone: 'numeric',
      label: '÷',
      shiftLabel: 'nCr',
      name: 'Phép chia (÷) / Tổ hợp nCr',
      mainDesc: 'Phép chia (kết hợp ×10ˣ gắn chặt như Casio thật: 3×10^8 ÷ 150×10^6 = 2).',
      shiftDesc: 'Tính tổ hợp nCr (VD: 5nCr2 = 10).',
      token: '÷',
      shiftToken: 'nCr',
      capTone: 'op',
    },
  ],
  [
    { id: 'n1', zone: 'numeric', label: '1', name: 'Số 1', mainDesc: 'Nhập chữ số 1.', token: '1', capTone: 'num' },
    { id: 'n2', zone: 'numeric', label: '2', name: 'Số 2', mainDesc: 'Nhập chữ số 2.', token: '2', capTone: 'num' },
    { id: 'n3', zone: 'numeric', label: '3', name: 'Số 3', mainDesc: 'Nhập chữ số 3.', token: '3', capTone: 'num' },
    {
      id: 'add',
      zone: 'numeric',
      label: '+',
      shiftLabel: 'Pol(',
      name: 'Phép cộng (+) / Chuyển cực Pol(',
      mainDesc: 'Phép cộng.',
      shiftDesc: 'Pol(x; y): Đổi tọa độ vuông góc sang cực (r, θ); lưu r vào X và θ vào Y.',
      physicsTip: 'Tìm độ lớn & góc hợp lực vuông góc F₁=3, F₂=4: gõ Pol(3;4) = ra r=5, θ=53,13°!',
      token: '+',
      shiftToken: 'Pol(',
      capTone: 'op',
    },
    {
      id: 'sub',
      zone: 'numeric',
      label: '−',
      shiftLabel: 'Rec(',
      name: 'Phép trừ (−) / Vuông góc Rec(',
      mainDesc: 'Phép trừ.',
      shiftDesc: 'Rec(r; θ): Đổi tọa độ cực sang vuông góc (X, Y); lưu X và Y vào bộ nhớ.',
      physicsTip: 'Phân tích vectơ lực hoặc tìm li độ + vận tốc từ bán kính và pha.',
      token: '−',
      shiftToken: 'Rec(',
      capTone: 'op',
    },
  ],
  [
    {
      id: 'n0',
      zone: 'numeric',
      label: '0',
      shiftLabel: 'Rnd(',
      name: 'Số 0 / Làm tròn Rnd(',
      mainDesc: 'Nhập chữ số 0.',
      shiftDesc: 'Làm tròn nội bộ biểu thức về 10 chữ số có nghĩa.',
      token: '0',
      shiftToken: 'Rnd(',
      capTone: 'num',
    },
    {
      id: 'dot',
      zone: 'numeric',
      label: '.',
      shiftLabel: 'Ran#',
      alphaLabel: 'RanInt',
      name: 'Dấu thập phân (.) / Số ngẫu nhiên',
      mainDesc: 'Nhập dấu chấm thập phân (máy cũng hỗ trợ gõ dấu phẩy kiểu Việt từ bàn phím).',
      shiftDesc: 'Ran#: Sinh số thập phân ngẫu nhiên từ 0,000 đến 0,999.',
      alphaDesc: 'RanInt(a; b): Sinh số nguyên ngẫu nhiên trong đoạn [a; b].',
      token: '.',
      shiftToken: 'Ran#',
      alphaToken: 'RanInt(',
      capTone: 'num',
    },
    {
      id: 'exp10',
      zone: 'numeric',
      label: '×10ˣ',
      shiftLabel: 'π',
      alphaLabel: 'e',
      name: 'Phím ×10ˣ / Hằng số π / Hằng số e',
      mainDesc: 'Nhập lũy thừa khoa học gắn chặt với số đứng trước (VD: 1,6 ×10ˣ −19).',
      shiftDesc: 'Chèn hằng số π ≈ 3,141592654.',
      alphaDesc: 'Chèn hằng số Euler e ≈ 2,718281828.',
      physicsTip: 'Phím quan trọng nhất Vật lí 11: 3×10^8 ÷ 150×10^6 = ra thẳng 2, không cần ngoặc!',
      token: '×10^',
      shiftToken: 'π',
      alphaToken: 'e',
      capTone: 'num',
    },
    {
      id: 'ans',
      zone: 'numeric',
      label: 'Ans',
      shiftLabel: '%',
      alphaLabel: 'PreAns',
      name: 'Phím Ans / Phần trăm (%) / PreAns',
      mainDesc: 'Gọi lại kết quả của phép tính ngay trước đó.',
      shiftDesc: 'Chia 100 (phần trăm, VD: 50% = 0,5).',
      alphaDesc: 'Gọi kết quả trước Ans (lùi 2 bước tính).',
      physicsTip: 'Hiệu suất nguồn điện H = (U / ξ) × 100% hoặc lấy nối tiếp bước trước bằng Ans.',
      token: 'Ans',
      shiftToken: '%',
      alphaToken: 'PreAns',
      capTone: 'num',
    },
    {
      id: 'eq',
      zone: 'numeric',
      label: '=',
      shiftLabel: '≈',
      name: 'Phím Bằng (=) / Xấp xỉ (≈)',
      mainDesc: 'Thực hiện phép tính hiện tại; tự lưu kết quả vào Ans (và đẩy Ans cũ sang PreAns).',
      shiftDesc: '≈: Tính và hiển thị thẳng kết quả dưới dạng số thập phân xấp xỉ.',
      physicsTip: 'Bấm SHIFT + = khi muốn ra luôn số thập phân để điền vào câu trả lời ngắn.',
      action: 'eq',
      shiftAction: 'approx',
      capTone: 'eq',
    },
  ],
];

export const ALL_CASIO_KEYS: CasioKeySpec[] = [
  ...TOP_LEFT_KEYS,
  ...DPAD_KEYS,
  ...TOP_RIGHT_KEYS,
  ...SCI_ROWS.flat(),
  ...NUM_ROWS.flat(),
];

export const ATOMIC_TOKENS = [
  'sin⁻¹(',
  'cos⁻¹(',
  'tan⁻¹(',
  'RanInt(',
  'PreAns',
  'd/dx(',
  'logₐ(',
  '×10^',
  'sqrt(',
  'cbrt(',
  'abs(',
  'Rnd(',
  'Pol(',
  'Rec(',
  'Ran#',
  'sin(',
  'cos(',
  'tan(',
  'log(',
  'Ans',
  'nPr',
  'nCr',
  'ln(',
  '10^',
  'e^',
  'ˣ√',
  '∫(',
  '√(',
  '∛(',
  '⁻¹',
] as const;
