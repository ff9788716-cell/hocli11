import type { ChapterId } from './schemas';

export interface CurriculumLessonMeta {
  id: string;
  chapter: ChapterId;
  topicId: string;
  label: string;
  title: string;
  subtitle: string;
}

export interface CurriculumChapterMeta {
  id: ChapterId;
  shortLabel: string;
  title: string;
  semester: 'Nền tảng' | 'Học kì I' | 'Học kì II';
  subtitle: string;
  accentVar: string;
  softBgVar: string;
  lessons: CurriculumLessonMeta[];
}

export const FULL_CURRICULUM: CurriculumChapterMeta[] = [
  {
    id: 'ch0',
    shortLabel: 'Chặng 0',
    title: 'Bù gốc Toán & Lý',
    semester: 'Nền tảng',
    subtitle: '7 mô-đun nền dùng cho cả năm lớp 11',
    accentVar: 'var(--color-warn)',
    softBgVar: 'var(--color-warn-soft)',
    lessons: [
      { id: 'c0-b01', chapter: 'ch0', topicId: 'c0-don-vi', label: '0.1', title: 'Đổi đơn vị & lũy thừa 10', subtitle: 'cm, mm, μm, nm, g, phút, ms, kHz, MHz, μC, nF, mA' },
      { id: 'c0-b02', chapter: 'ch0', topicId: 'c0-bien-doi', label: '0.2', title: 'Biến đổi công thức', subtitle: 'Rút đại lượng, tỉ lệ thuận và tỉ lệ nghịch' },
      { id: 'c0-b03', chapter: 'ch0', topicId: 'c0-luong-giac', label: '0.3', title: 'Lượng giác cơ bản', subtitle: 'Đường tròn lượng giác, sin/cos, radian' },
      { id: 'c0-b04', chapter: 'ch0', topicId: 'c0-do-thi', label: '0.4', title: 'Đọc đồ thị', subtitle: 'Đơn vị trục, cực đại, chu kì, độ dốc' },
      { id: 'c0-b05', chapter: 'ch0', topicId: 'c0-vecto', label: '0.5', title: 'Vectơ', subtitle: 'Cộng vectơ cùng phương, vuông góc, bất kì' },
      { id: 'c0-b06', chapter: 'ch0', topicId: 'c0-co-hoc-10', label: '0.6', title: 'Cơ học lớp 10', subtitle: 'Vận tốc, gia tốc, F=ma, động năng, thế năng' },
      { id: 'c0-b07', chapter: 'ch0', topicId: 'c0-dien-thcs', label: '0.7', title: 'Điện cơ bản THCS', subtitle: 'Mạch nối tiếp, song song, vôn kế, ampe kế' },
    ],
  },
  {
    id: 'ch1',
    shortLabel: 'Ch.1',
    title: 'Dao động',
    semester: 'Học kì I',
    subtitle: '7 bài · 100% ma trận Giữa kì I',
    accentVar: 'var(--accent-ch1)',
    softBgVar: 'var(--accent-ch1-soft)',
    lessons: [
      { id: 'c1-b01', chapter: 'ch1', topicId: 'c1-dddh', label: 'Bài 1', title: 'Dao động điều hoà', subtitle: 'x = Acos(ωt + φ), quỹ đạo L = 2A' },
      { id: 'c1-b02', chapter: 'ch1', topicId: 'c1-mo-ta', label: 'Bài 2', title: 'Mô tả dao động điều hoà', subtitle: 'T, f, ω, độ lệch pha Δφ' },
      { id: 'c1-b03', chapter: 'ch1', topicId: 'c1-van-toc-gia-toc', label: 'Bài 3', title: 'Vận tốc, gia tốc trong DĐĐH', subtitle: 'v = −ωAsin(...), a = −ω²x' },
      { id: 'c1-b04', chapter: 'ch1', topicId: 'c1-van-toc-gia-toc', label: 'Bài 4', title: 'Bài tập về dao động điều hoà', subtitle: 'Đồ thị x–t, hệ thức độc lập' },
      { id: 'c1-b05', chapter: 'ch1', topicId: 'c1-nang-luong', label: 'Bài 5', title: 'Động năng, thế năng & Con lắc', subtitle: 'W = ½mω²A², CLLX, con lắc đơn' },
      { id: 'c1-b06', chapter: 'ch1', topicId: 'c1-tat-dan-cong-huong', label: 'Bài 6', title: 'Dao động tắt dần, cưỡng bức, cộng hưởng', subtitle: 'Điều kiện cộng hưởng f = f₀' },
      { id: 'c1-b07', chapter: 'ch1', topicId: 'c1-nang-luong', label: 'Bài 7', title: 'Bài tập chuyển hoá năng lượng', subtitle: 'W = Wđ + Wt, chu kì Wđ là T/2' },
    ],
  },
  {
    id: 'ch2',
    shortLabel: 'Ch.2',
    title: 'Sóng',
    semester: 'Học kì I',
    subtitle: '8 bài (+12b khe Young) · 100% ma trận Cuối kì I',
    accentVar: 'var(--accent-ch2)',
    softBgVar: 'var(--accent-ch2-soft)',
    lessons: [
      { id: 'c2-b08', chapter: 'ch2', topicId: 'c2-mo-ta-song', label: 'Bài 8', title: 'Mô tả sóng & PT truyền sóng', subtitle: 'λ = vT = v/f, I = P/S, u_M' },
      { id: 'c2-b09', chapter: 'ch2', topicId: 'c2-song-ngang-doc', label: 'Bài 9', title: 'Sóng ngang, sóng dọc, năng lượng', subtitle: 'Phương dao động vs phương truyền' },
      { id: 'c2-b10', chapter: 'ch2', topicId: 'c2-mo-ta-song', label: 'Bài 10', title: 'Thực hành: Đo tần số sóng âm', subtitle: 'Đọc chu kì T trên dao động kí' },
      { id: 'c2-b11', chapter: 'ch2', topicId: 'c2-song-dien-tu', label: 'Bài 11', title: 'Sóng điện từ', subtitle: 'c = 3·10⁸ m/s, thang sóng điện từ' },
      { id: 'c2-b12', chapter: 'ch2', topicId: 'c2-giao-thoa', label: 'Bài 12', title: 'Giao thoa sóng cơ (2 nguồn cùng pha)', subtitle: 'CĐ: kλ, CT: (k+0,5)λ' },
      { id: 'c2-b12b', chapter: 'ch2', topicId: 'c2-giao-thoa', label: 'Bài 12b', title: 'Giao thoa ánh sáng khe Young', subtitle: 'i = λD/a, vân tối thứ n: (n−0,5)i' },
      { id: 'c2-b13', chapter: 'ch2', topicId: 'c2-song-dung', label: 'Bài 13', title: 'Sóng dừng', subtitle: '2 đầu cố định & 1 đầu tự do' },
      { id: 'c2-b14', chapter: 'ch2', topicId: 'c2-mo-ta-song', label: 'Bài 14', title: 'Bài tập về sóng', subtitle: 'Tổng hợp đồ thị, kẹp khoảng f' },
      { id: 'c2-b15', chapter: 'ch2', topicId: 'c2-song-dung', label: 'Bài 15', title: 'Thực hành: Đo tốc độ truyền âm', subtitle: 'Sóng dừng trong ống khí' },
    ],
  },
  {
    id: 'ch3',
    shortLabel: 'Ch.3',
    title: 'Điện trường',
    semester: 'Học kì II',
    subtitle: '6 bài (Bài 16–21) · Lực Coulomb, điện thế, tụ điện',
    accentVar: 'var(--accent-ch3)',
    softBgVar: 'var(--accent-ch3-soft)',
    lessons: [
      { id: 'c3-b16', chapter: 'ch3', topicId: 'c3-coulomb', label: 'Bài 16', title: 'Lực tương tác giữa hai điện tích', subtitle: 'F = k·|q₁q₂|/(εr²)' },
      { id: 'c3-b17', chapter: 'ch3', topicId: 'c3-dien-truong', label: 'Bài 17', title: 'Khái niệm điện trường', subtitle: 'E = F/|q| = k|Q|/(εr²)' },
      { id: 'c3-b18', chapter: 'ch3', topicId: 'c3-dien-truong-deu', label: 'Bài 18', title: 'Điện trường đều', subtitle: 'E = U/d, chuyển động điện tích' },
      { id: 'c3-b19', chapter: 'ch3', topicId: 'c3-the-nang-dien', label: 'Bài 19', title: 'Thế năng điện', subtitle: 'A = qEd, chú ý dấu q và d' },
      { id: 'c3-b20', chapter: 'ch3', topicId: 'c3-dien-the', label: 'Bài 20', title: 'Điện thế', subtitle: 'V = W/q, U = V_M − V_N' },
      { id: 'c3-b21', chapter: 'ch3', topicId: 'c3-tu-dien', label: 'Bài 21', title: 'Tụ điện', subtitle: 'C = Q/U, W = ½CU², ghép tụ' },
    ],
  },
  {
    id: 'ch4',
    shortLabel: 'Ch.4',
    title: 'Dòng điện, mạch điện',
    semester: 'Học kì II',
    subtitle: '5 bài (Bài 22–26) · Định luật Ôm, nguồn điện, công suất',
    accentVar: 'var(--accent-ch4)',
    softBgVar: 'var(--accent-ch4-soft)',
    lessons: [
      { id: 'c4-b22', chapter: 'ch4', topicId: 'c4-cuong-do', label: 'Bài 22', title: 'Cường độ dòng điện', subtitle: 'I = Δq/Δt = Snve' },
      { id: 'c4-b23', chapter: 'ch4', topicId: 'c4-dien-tro', label: 'Bài 23', title: 'Điện trở & Định luật Ôm', subtitle: 'I = U/R, R = ρl/S, đặc tuyến V–A' },
      { id: 'c4-b24', chapter: 'ch4', topicId: 'c4-nguon-dien', label: 'Bài 24', title: 'Nguồn điện', subtitle: 'I = ξ/(R + r), U = ξ − Ir' },
      { id: 'c4-b25', chapter: 'ch4', topicId: 'c4-cong-suat', label: 'Bài 25', title: 'Năng lượng và công suất điện', subtitle: 'A = UIt, P = UI, Q = RI²t' },
      { id: 'c4-b26', chapter: 'ch4', topicId: 'c4-nguon-dien', label: 'Bài 26', title: 'Thực hành: Đo ξ và r của nguồn', subtitle: 'Đọc đồ thị U theo I' },
    ],
  },
];

export const MAIN_CHAPTERS = FULL_CURRICULUM.filter((ch) => ch.id !== 'ch0');

export const TOPIC_LABELS: Record<string, string> = Object.fromEntries(
  FULL_CURRICULUM.flatMap((ch) => ch.lessons.map((l) => [l.topicId, l.title])),
);
