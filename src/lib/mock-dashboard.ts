export interface ChapterProgressMock {
  id: 'ch0' | 'ch1' | 'ch2';
  shortLabel: string;
  title: string;
  subtitle: string;
  completedLessons: number;
  totalLessons: number;
  percent: number;
  accentVar: string;
  softBgVar: string;
  nextLessonPath: string;
}

export const MOCK_DASHBOARD = {
  streakDays: 4,
  dueReviewCount: 6,
  answeredFirstAttempt: 24,
  accuracyPercent: 67,
  weakestSkillLabel: 'Đổi đơn vị (doi-don-vi)',
  weakestSkillNote: 'Thường quên đổi cm → m, g → kg, μm → m trước khi thay số.',
  todayGoal: 'Hoàn thành 1 bài ngắn (Bài 1 · Dao động điều hòa) và ôn 6 câu đến hạn.',
  continueLesson: {
    chapterId: 'ch1',
    lessonId: 'c1-b01',
    title: 'Bài 1 · Dao động điều hòa',
    meta: 'Chương 1 · Còn ~15 phút',
  },
  chapters: [
    {
      id: 'ch0',
      shortLabel: 'Chặng 0',
      title: 'Bù gốc Toán & Lý',
      subtitle: 'Đổi đơn vị, biến đổi công thức, lượng giác, đồ thị',
      completedLessons: 2,
      totalLessons: 7,
      percent: 29,
      accentVar: 'var(--color-warn)',
      softBgVar: 'var(--color-warn-soft)',
      nextLessonPath: '/hoc/ch0/c0-b01',
    },
    {
      id: 'ch1',
      shortLabel: 'Ch.1',
      title: 'Dao động',
      subtitle: 'Trọng tâm Giữa kì I · 100% ma trận GKI',
      completedLessons: 1,
      totalLessons: 7,
      percent: 14,
      accentVar: 'var(--accent-ch1)',
      softBgVar: 'var(--accent-ch1-soft)',
      nextLessonPath: '/hoc/ch1/c1-b01',
    },
    {
      id: 'ch2',
      shortLabel: 'Ch.2',
      title: 'Sóng',
      subtitle: 'Trọng tâm Cuối kì I · 100% ma trận CKI',
      completedLessons: 0,
      totalLessons: 8,
      percent: 0,
      accentVar: 'var(--accent-ch2)',
      softBgVar: 'var(--accent-ch2-soft)',
      nextLessonPath: '/hoc/ch2/c2-b08',
    },
  ] as ChapterProgressMock[],
  quickFormulas: [
    {
      id: 'f-dddh',
      label: 'Dao động điều hòa',
      latex: 'x = A\\cos(\\omega t + \\varphi)',
      note: 'A: biên độ (cm/m) · ω: rad/s · φ: rad',
    },
    {
      id: 'f-young',
      label: 'Khoảng vân khe Young',
      latex: 'i = \\frac{\\lambda D}{a}',
      note: 'Mẹo: λ(μm), a(mm), D(m) ⇒ i(mm)',
    },
    {
      id: 'f-wave',
      label: 'Phương trình truyền sóng',
      latex: 'u_M = A\\cos\\left(\\omega t - \\frac{2\\pi d}{\\lambda}\\right)',
      note: 'Sóng truyền từ O đến M cách đoạn d',
    },
  ],
};
