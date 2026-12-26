import { TOPIC_LABELS } from '@/content/curriculum';
import { getSetting, getVnDateKey, setSetting, type VatLi11DB } from './db';

export type SprintExamTarget =
  | 'giua-ki-1-2026'
  | 'cuoi-ki-1-2026'
  | 'giua-ki-2-2026'
  | 'cuoi-ki-2-2026';

export type SprintDailyMinutes = 30 | 45 | 60;

export interface SprintTask {
  id: string;
  title: string;
  subtitle: string;
  minutes: number;
  to: string;
  kind: 'lesson' | 'practice' | 'flashcard' | 'exam';
}

export interface SprintDay {
  dayNumber: number;
  dateKey: string;
  focusTitle: string;
  tasks: SprintTask[];
}

export interface SprintPlan {
  targetExamId: SprintExamTarget;
  dailyMinutes: SprintDailyMinutes;
  startDateKey: string;
  weakTopicIds: string[];
  days: SprintDay[];
  completedTaskIds: string[];
  createdAt: number;
}

const SPRINT_STORAGE_KEY = 'sprint7Plan';

interface DayTemplate {
  focusTitle: string;
  tasks: [Omit<SprintTask, 'id' | 'minutes'>, Omit<SprintTask, 'id' | 'minutes'>, Omit<SprintTask, 'id' | 'minutes'>];
}

function addDaysToKey(dateKey: string, offsetDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + offsetDays);
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function splitMinutes(total: SprintDailyMinutes): [number, number, number] {
  if (total === 30) return [10, 10, 10];
  if (total === 45) return [15, 15, 15];
  return [20, 20, 20];
}

function getTemplatesForExam(target: SprintExamTarget): DayTemplate[] {
  if (target === 'giua-ki-1-2026') {
    return [
      {
        focusTitle: 'Khởi động Dao động điều hoà & Năng lượng (37,5%)',
        tasks: [
          { title: 'Học Bài 1: Dao động điều hoà', subtitle: 'Quỹ đạo L = 2A, mô phỏng x–t', to: '/hoc/ch1/c1-b01', kind: 'lesson' },
          { title: 'Đổi đơn vị g→kg, cm→m', subtitle: 'Chống mất điểm năng lượng (J)', to: '/hoc/ch0/c0-b01', kind: 'lesson' },
          { title: 'Luyện cụm 5 câu Ch.1', subtitle: 'Ưu tiên câu Biết & Hiểu', to: '/luyen?chapter=ch1', kind: 'practice' },
        ],
      },
      {
        focusTitle: 'Chu kì, tần số & Cơ năng con lắc lò xo',
        tasks: [
          { title: 'Học Bài 2: Mô tả dao động', subtitle: 'T = Δt/N, phút → giây', to: '/hoc/ch1/c1-b02', kind: 'lesson' },
          { title: 'Tra Sổ CT Ch.1 (Năng lượng)', subtitle: 'W = ½kA², chu kì Wđ = T/2', to: '/cong-thuc', kind: 'flashcard' },
          { title: 'Luyện 2 cụm câu Ch.1', subtitle: 'Tập trung dạng trả lời ngắn', to: '/luyen?chapter=ch1', kind: 'practice' },
        ],
      },
      {
        focusTitle: 'Vận tốc, gia tốc & đồ thị x–t (25%)',
        tasks: [
          { title: 'Ôn công thức v, a & độc lập', subtitle: 'v_max = ωA, a = −ω²x', to: '/cong-thuc', kind: 'flashcard' },
          { title: 'Luyện câu Đúng/Sai Ch.1', subtitle: 'Tập đọc đồ thị x–t không nhầm trục', to: '/luyen?chapter=ch1', kind: 'practice' },
          { title: 'Flashcard 3D Ch.1', subtitle: 'Ôn lại 9 công thức cốt lõi', to: '/flashcard', kind: 'flashcard' },
        ],
      },
      {
        focusTitle: 'Bứt tốc bài tập vận tốc, gia tốc & năng lượng',
        tasks: [
          { title: 'Làm lại câu đã sai Ch.1', subtitle: 'Tập trung bẫy đổi đơn vị', to: '/luyen?chapter=ch1&status=wrong', kind: 'practice' },
          { title: 'Thực hành mô phỏng dao động', subtitle: 'Bật thêm v–t để thấy pha lệch π/2', to: '/hoc/ch1/c1-b01', kind: 'lesson' },
          { title: 'Luyện câu Vận dụng Ch.1', subtitle: 'Rèn bấm máy chế độ RAD', to: '/luyen?chapter=ch1', kind: 'practice' },
        ],
      },
      {
        focusTitle: 'Dao động tắt dần, cưỡng bức & Cộng hưởng',
        tasks: [
          { title: 'Ôn lý thuyết Bài 6', subtitle: 'Điều kiện cộng hưởng f = f₀', to: '/hoc/ch1/c1-b06', kind: 'lesson' },
          { title: 'Flashcard 3D toàn bộ Ch.1', subtitle: 'Phấn đấu đánh dấu "Đã thuộc"', to: '/flashcard', kind: 'flashcard' },
          { title: 'Luyện câu đến hạn ôn', subtitle: 'Giữ nhịp trí nhớ SRS', to: '/luyen?status=due', kind: 'practice' },
        ],
      },
      {
        focusTitle: 'Thi thử 45 phút Giữa kì I & sửa lỗi',
        tasks: [
          { title: 'Thi thử Giữa kì I (45p)', subtitle: 'Đúng ma trận 40/30/30, bậc thang', to: '/thi?config=giua-ki-1-2026', kind: 'exam' },
          { title: 'Tự chấm 2 bài tự luận', subtitle: 'Tích rubric 3 ý × 0,5đ', to: '/thi', kind: 'exam' },
          { title: 'Ghi chú lỗi sai hay mắc', subtitle: 'Đánh dấu sao câu hay nhầm', to: '/luyen?status=wrong', kind: 'practice' },
        ],
      },
      {
        focusTitle: 'Tổng ôn nhẹ & giữ phong độ trước ngày thi',
        tasks: [
          { title: 'Ôn hết câu đến hạn SRS', subtitle: 'Dọn sạch danh sách câu yếu', to: '/luyen?status=due', kind: 'practice' },
          { title: 'Đọc nhanh Sổ CT Ch.1', subtitle: 'Nhắc lại bẫy L=2A, cm→m, g→kg', to: '/cong-thuc', kind: 'flashcard' },
          { title: 'Quét lại Flashcard "Chưa nhớ"', subtitle: 'Giữ tinh thần tự tin vào phòng thi', to: '/flashcard', kind: 'flashcard' },
        ],
      },
    ];
  }

  if (target === 'cuoi-ki-1-2026') {
    return [
      {
        focusTitle: 'Mô tả sóng & PT truyền sóng (37,5%)',
        tasks: [
          { title: 'Học Bài 8: Mô tả sóng', subtitle: 'λ = vT = v/f, mẹo v = ω/a', to: '/hoc/ch2/c2-b08', kind: 'lesson' },
          { title: 'Đổi đơn vị cm→m, nm→μm', subtitle: 'Nắm chắc bẫy đếm đỉnh (n−1)λ', to: '/hoc/ch0/c0-b01', kind: 'lesson' },
          { title: 'Luyện cụm 5 câu Ch.2', subtitle: 'Tập trung mô tả sóng cơ', to: '/luyen?chapter=ch2', kind: 'practice' },
        ],
      },
      {
        focusTitle: 'Củng cố đồ thị u–x & phương trình sóng',
        tasks: [
          { title: 'Ôn Sổ CT Chương 2', subtitle: 'I = P/S, độ lệch pha 2πd/λ', to: '/cong-thuc', kind: 'flashcard' },
          { title: 'Luyện câu Đúng/Sai Ch.2', subtitle: 'Đọc kỹ đơn vị trục u và x', to: '/luyen?chapter=ch2', kind: 'practice' },
          { title: 'Flashcard 3D Ch.2', subtitle: 'Thuộc nhanh 9 công thức Sóng', to: '/flashcard', kind: 'flashcard' },
        ],
      },
      {
        focusTitle: 'Giao thoa sóng cơ & khe Young (35%)',
        tasks: [
          { title: 'Học Bài 12b: Khe Young', subtitle: 'Mô phỏng vân sáng tối i = λD/a', to: '/hoc/ch2/c2-b12b', kind: 'lesson' },
          { title: 'Thực hành mẹo μm · m ÷ mm', subtitle: 'Vân tối thứ n là (n − 0,5)i', to: '/cong-thuc', kind: 'flashcard' },
          { title: 'Luyện bài tập giao thoa', subtitle: 'Cùng phía trừ, khác phía cộng', to: '/luyen?chapter=ch2', kind: 'practice' },
        ],
      },
      {
        focusTitle: 'Giao thoa 2 nguồn cùng pha & đếm cực đại',
        tasks: [
          { title: 'Luyện kẹp khoảng −AB/λ < k < AB/λ', subtitle: 'Không quên cực đại trung tâm k = 0', to: '/luyen?chapter=ch2', kind: 'practice' },
          { title: 'Ôn lại câu sai Ch.2', subtitle: 'Sửa ngay lỗi nhầm vân tối thứ n', to: '/luyen?chapter=ch2&status=wrong', kind: 'practice' },
          { title: 'Flashcard 3D Giao thoa', subtitle: 'Đọc to bằng nút TTS', to: '/flashcard', kind: 'flashcard' },
        ],
      },
      {
        focusTitle: 'Sóng ngang/dọc, Sóng điện từ & Sóng dừng',
        tasks: [
          { title: 'Học Bài 13: Sóng dừng', subtitle: 'Mô phỏng 2 đầu cố định & 1 đầu tự do', to: '/hoc/ch2/c2-b13', kind: 'lesson' },
          { title: 'Thuộc thang sóng điện từ', subtitle: 'kHz (×10³), MHz (×10⁶), c = 3·10⁸', to: '/cong-thuc', kind: 'flashcard' },
          { title: 'Luyện cụm câu lý thuyết Ch.2', subtitle: 'Cẩn thận từ khóa "không"', to: '/luyen?chapter=ch2', kind: 'practice' },
        ],
      },
      {
        focusTitle: 'Thi thử 45 phút Cuối kì I & tự chấm',
        tasks: [
          { title: 'Thi thử Cuối kì I (45p)', subtitle: 'Đủ 20 câu, 10,0đ bậc thang', to: '/thi?config=cuoi-ki-1-2026', kind: 'exam' },
          { title: 'Tự chấm 2 bài tự luận', subtitle: 'Đối chiếu rubric 1a–1c & 2a–2c', to: '/thi', kind: 'exam' },
          { title: 'Ôn lại câu làm sai trong đề', subtitle: 'Đánh dấu sao câu cần nhắc lại', to: '/luyen?status=wrong', kind: 'practice' },
        ],
      },
      {
        focusTitle: 'Tổng ôn nhẹ & hoàn thiện kỹ năng',
        tasks: [
          { title: 'Ôn hết câu đến hạn SRS', subtitle: 'Khóa chắc các bẫy hay sai', to: '/luyen?status=due', kind: 'practice' },
          { title: 'Đọc lại thẻ chốt Bài 8, 12b, 13', subtitle: 'Giữ nhịp nhẹ nhàng', to: '/hoc/ch2/c2-b12b', kind: 'lesson' },
          { title: 'Lướt Flashcard 3D Ch.2', subtitle: 'Sẵn sàng bước vào kì thi CKI', to: '/flashcard', kind: 'flashcard' },
        ],
      },
    ];
  }

  if (target === 'giua-ki-2-2026') {
    return [
      {
        focusTitle: 'Lực Coulomb & đổi đơn vị điện tích',
        tasks: [
          { title: 'Học Bài 16: Định luật Coulomb', subtitle: 'F = k|q₁q₂|/(εr²), μC → C', to: '/hoc/ch3/c3-b16', kind: 'lesson' },
          { title: 'Đổi thử μC, nC, cm → m', subtitle: 'Dùng Unit Converter nhóm Điện', to: '/cong-thuc', kind: 'flashcard' },
          { title: 'Luyện cụm 5 câu Ch.3', subtitle: 'Chú ý bình phương r²', to: '/luyen?chapter=ch3', kind: 'practice' },
        ],
      },
      {
        focusTitle: 'Điện trường & đường sức điện',
        tasks: [
          { title: 'Học Bài 17: Điện trường', subtitle: 'Mô phỏng 1 và 2 điện tích điểm', to: '/hoc/ch3/c3-b17', kind: 'lesson' },
          { title: 'Ôn chồng chất điện trường', subtitle: 'Cùng chiều cộng, vuông Pythagoras', to: '/cong-thuc', kind: 'flashcard' },
          { title: 'Luyện câu Đúng/Sai Ch.3', subtitle: 'Chú ý kV/m ↔ V/m', to: '/luyen?chapter=ch3', kind: 'practice' },
        ],
      },
      {
        focusTitle: 'Điện trường đều (U = E·d)',
        tasks: [
          { title: 'Xem tóm tắt Bài 18', subtitle: 'Đường sức song song, cách đều', to: '/hoc/ch3/c3-b18', kind: 'lesson' },
          { title: 'Luyện bài tính E = U/d', subtitle: 'Nhớ đổi d từ cm sang m', to: '/luyen?chapter=ch3', kind: 'practice' },
          { title: 'Flashcard 3D Ch.3', subtitle: 'Ôn 8 công thức Điện trường', to: '/flashcard', kind: 'flashcard' },
        ],
      },
      {
        focusTitle: 'Thế năng điện, công A = qEd & điện thế',
        tasks: [
          { title: 'Xem tóm tắt Bài 19–20', subtitle: 'Giữ dấu của q và d, U_MN = V_M − V_N', to: '/hoc/ch3/c3-b19', kind: 'lesson' },
          { title: 'Ôn câu đã sai Ch.3', subtitle: 'Tránh bẫy quên dấu âm', to: '/luyen?chapter=ch3&status=wrong', kind: 'practice' },
          { title: 'Luyện bài đổi J ↔ mJ', subtitle: 'Rèn kỹ năng trả lời ngắn', to: '/luyen?chapter=ch3', kind: 'practice' },
        ],
      },
      {
        focusTitle: 'Tụ điện & ghép tụ song song / nối tiếp',
        tasks: [
          { title: 'Học Bài 21: Tụ điện', subtitle: 'Q = CU, W = ½CU², ghép tụ ngược R', to: '/hoc/ch3/c3-b21', kind: 'lesson' },
          { title: 'Đổi đơn vị nF, μF, pF → F', subtitle: 'Dùng Unit Converter HK2', to: '/cong-thuc', kind: 'flashcard' },
          { title: 'Luyện cụm câu Tụ điện', subtitle: 'Phân biệt nối tiếp vs song song', to: '/luyen?chapter=ch3', kind: 'practice' },
        ],
      },
      {
        focusTitle: 'Thi thử 45 phút Giữa kì II',
        tasks: [
          { title: 'Thi thử Giữa kì II (45p)', subtitle: '100% Ch.3, ma trận 40/30/30', to: '/thi?config=giua-ki-2-2026', kind: 'exam' },
          { title: 'Tự chấm 2 bài tự luận', subtitle: 'Cộng điểm rubric trực tiếp', to: '/thi', kind: 'exam' },
          { title: 'Ôn lại câu sai trong đề', subtitle: 'Lưu ghi chú cá nhân', to: '/luyen?status=wrong', kind: 'practice' },
        ],
      },
      {
        focusTitle: 'Tổng ôn nhẹ & khóa chắc kiến thức',
        tasks: [
          { title: 'Ôn hết câu đến hạn SRS', subtitle: 'Sửa triệt để lỗi hay gặp', to: '/luyen?status=due', kind: 'practice' },
          { title: 'Lướt nhanh Sổ CT Ch.3', subtitle: 'Chắc k, ε, dấu q, ghép tụ', to: '/cong-thuc', kind: 'flashcard' },
          { title: 'Flashcard "Chưa nhớ" Ch.3', subtitle: 'Tự tin bước vào kiểm tra GKII', to: '/flashcard', kind: 'flashcard' },
        ],
      },
    ];
  }

  return [
    {
      focusTitle: 'Cường độ dòng điện & Điện trở dây dẫn',
      tasks: [
        { title: 'Xem tóm tắt Bài 22–23', subtitle: 'I = Δq/Δt, I = U/R, R = ρl/S', to: '/hoc/ch4/c4-b23', kind: 'lesson' },
        { title: 'Đổi đơn vị mA→A, mm²→m²', subtitle: '1 mm² = 10⁻⁶ m²', to: '/cong-thuc', kind: 'flashcard' },
        { title: 'Luyện cụm 5 câu Ch.4', subtitle: 'Nắm chắc công thức gốc', to: '/luyen?chapter=ch4', kind: 'practice' },
      ],
    },
    {
      focusTitle: 'Ghép điện trở & đặc tuyến V–A',
      tasks: [
        { title: 'Ôn ghép R nối tiếp/song song', subtitle: 'Không nhầm với ghép tụ', to: '/cong-thuc', kind: 'flashcard' },
        { title: 'Luyện bài tính R tương đương', subtitle: 'Tập trung dạng trả lời ngắn', to: '/luyen?chapter=ch4', kind: 'practice' },
        { title: 'Flashcard 3D Ch.4', subtitle: 'Thuộc 8 công thức Dòng điện', to: '/flashcard', kind: 'flashcard' },
      ],
    },
    {
      focusTitle: 'Nguồn điện & định luật Ôm toàn mạch',
      tasks: [
        { title: 'Học Bài 24: Nguồn điện', subtitle: 'Mô phỏng ξ, r, R₁, R₂ trực quan', to: '/hoc/ch4/c4-b24', kind: 'lesson' },
        { title: 'Luyện bài tính I, U, H', subtitle: 'Không bao giờ quên cộng r', to: '/luyen?chapter=ch4', kind: 'practice' },
        { title: 'Ôn đọc đồ thị U–I', subtitle: 'I=0 → ξ; độ dốc → r', to: '/cong-thuc', kind: 'flashcard' },
      ],
    },
    {
      focusTitle: 'Thực hành mạch kín & câu Đúng/Sai',
      tasks: [
        { title: 'Luyện câu Đúng/Sai Ch.4', subtitle: 'Đọc sơ đồ mạch điện SVG', to: '/luyen?chapter=ch4', kind: 'practice' },
        { title: 'Ôn câu đã sai Ch.4', subtitle: 'Sửa bẫy nhầm P_ng và UI', to: '/luyen?chapter=ch4&status=wrong', kind: 'practice' },
        { title: 'Chỉnh thử chế độ Song song', subtitle: 'Quan sát đoản mạch trong mô phỏng', to: '/hoc/ch4/c4-b24', kind: 'lesson' },
      ],
    },
    {
      focusTitle: 'Công, công suất, Jun–Len-xơ & kWh',
      tasks: [
        { title: 'Xem tóm tắt Bài 25', subtitle: 'A = UIt, Q = RI²t, 1 kWh = 3,6·10⁶ J', to: '/hoc/ch4/c4-b25', kind: 'lesson' },
        { title: 'Luyện bài tiền điện & kWh', subtitle: 'Đổi phút → giờ, W → kW', to: '/luyen?chapter=ch4', kind: 'practice' },
        { title: 'Flashcard 3D toàn bộ Ch.4', subtitle: 'Đọc to công thức dễ quên', to: '/flashcard', kind: 'flashcard' },
      ],
    },
    {
      focusTitle: 'Thi thử 45 phút Cuối kì II',
      tasks: [
        { title: 'Thi thử Cuối kì II (45p)', subtitle: '100% Ch.4, ma trận 40/30/30', to: '/thi?config=cuoi-ki-2-2026', kind: 'exam' },
        { title: 'Tự chấm 2 bài tự luận', subtitle: 'Tích rubric từng ý × 0,5đ', to: '/thi', kind: 'exam' },
        { title: 'Sửa ngay câu làm sai', subtitle: 'Ghi chú nhắc nhở riêng', to: '/luyen?status=wrong', kind: 'practice' },
      ],
    },
    {
      focusTitle: 'Tổng ôn nhẹ & tự tin vào thi CKII',
      tasks: [
        { title: 'Ôn sạch câu đến hạn SRS', subtitle: 'Rà lại điểm yếu nhất', to: '/luyen?status=due', kind: 'practice' },
        { title: 'Đọc nhanh Sổ CT Ch.4', subtitle: 'I = ξ/(R+r), Q = RI²t, H = R/(R+r)', to: '/cong-thuc', kind: 'flashcard' },
        { title: 'Lướt Flashcard "Chưa nhớ"', subtitle: 'Giữ tâm lý vững vàng', to: '/flashcard', kind: 'flashcard' },
      ],
    },
  ];
}

export function buildSevenDaySprintPlan(input: {
  targetExamId: SprintExamTarget;
  dailyMinutes: SprintDailyMinutes;
  startDateKey?: string;
  weakTopicIds?: string[];
}): SprintPlan {
  const startDateKey = input.startDateKey ?? getVnDateKey();
  const weakTopicIds = (input.weakTopicIds ?? []).slice(0, 3);
  const topWeakLabel = weakTopicIds[0] ? (TOPIC_LABELS[weakTopicIds[0]] ?? weakTopicIds[0]) : null;
  const mins = splitMinutes(input.dailyMinutes);
  const templates = getTemplatesForExam(input.targetExamId);

  const days: SprintDay[] = templates.map((tpl, idx) => {
    const dayNumber = idx + 1;
    const tasks: SprintTask[] = tpl.tasks.map((t, tIdx) => {
      const injectWeak =
        topWeakLabel && ((dayNumber === 1 && tIdx === 2) || (dayNumber === 6 && tIdx === 2));
      return {
        ...t,
        id: `d${dayNumber}-t${tIdx + 1}`,
        minutes: mins[tIdx],
        subtitle: injectWeak ? `${t.subtitle} · Ưu tiên bù: ${topWeakLabel}` : t.subtitle,
      };
    });
    return {
      dayNumber,
      dateKey: addDaysToKey(startDateKey, idx),
      focusTitle: tpl.focusTitle,
      tasks,
    };
  });

  return {
    targetExamId: input.targetExamId,
    dailyMinutes: input.dailyMinutes,
    startDateKey,
    weakTopicIds,
    days,
    completedTaskIds: [],
    createdAt: Date.now(),
  };
}

export async function loadSprintPlan(database: VatLi11DB): Promise<SprintPlan | null> {
  const raw = await getSetting(database, SPRINT_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as SprintPlan;
    if (!parsed || !Array.isArray(parsed.days) || parsed.days.length !== 7) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function saveSprintPlan(database: VatLi11DB, plan: SprintPlan): Promise<void> {
  await setSetting(database, SPRINT_STORAGE_KEY, JSON.stringify(plan));
}

export async function toggleSprintTask(
  database: VatLi11DB,
  taskId: string,
): Promise<SprintPlan | null> {
  const cur = await loadSprintPlan(database);
  if (!cur) return null;
  const set = new Set(cur.completedTaskIds);
  if (set.has(taskId)) set.delete(taskId);
  else set.add(taskId);
  const next: SprintPlan = { ...cur, completedTaskIds: Array.from(set) };
  await saveSprintPlan(database, next);
  return next;
}
