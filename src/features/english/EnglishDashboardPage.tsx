import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  BookText,
  Calendar,
  Clock,
  Compass,
  Flame,
  ImagePlus,
  PenTool,
  RefreshCw,
  Trophy,
} from 'lucide-react';
import { Card } from '@/components/Card';
import { computeDaysUntilExam } from '@/lib/env-detect';
import {
  ENGLISH_EXAM_SCOPES,
  ENGLISH_UNITS,
  TOTAL_ENGLISH_LESSONS_COUNT,
} from '@/subjects/anh11/data/lessons';
import {
  ENGLISH_MCQ_QUESTIONS,
  ENGLISH_REWRITE_QUESTIONS,
  TOTAL_ENGLISH_QUESTIONS_COUNT,
} from '@/subjects/anh11/data/questions';
import { TOTAL_ENGLISH_VOCAB_COUNT } from '@/subjects/anh11/data/vocab';
import { setEnglishExamDate, useEnglishProgress } from '@/subjects/anh11/db';

const QUICK_LINKS = [
  { to: '/anh/hoc', label: 'Bù gốc & 10 Units', sub: 'Chặng 0 + HK I & HK II', Icon: Compass },
  { to: '/anh/tu-vung', label: 'Từ vựng & Essay', sub: `${TOTAL_ENGLISH_VOCAB_COUNT} từ, Flashcard 3D, Game`, Icon: BookText },
  {
    to: '/anh/luyen',
    label: `Luyện ${TOTAL_ENGLISH_QUESTIONS_COUNT} câu`,
    sub: `${ENGLISH_MCQ_QUESTIONS.length} TN + ${ENGLISH_REWRITE_QUESTIONS.length} viết lại câu`,
    Icon: PenTool,
  },
  { to: '/anh/thi?tab=school', label: 'Đề thi ở trường (6 bộ)', sub: 'Nhóm 1 & 2: Cloze, Nối từ, Phrasal, Essay', Icon: Clock },
] as const;

export function EnglishDashboardPage() {
  const {
    completedLessons,
    masteredPvIds,
    masteredU10Ids,
    masteredT10Ids,
    correctQuestionIds,
    wrongQuestionIds,
    bestScore10,
    streakDays,
    examDate,
    refresh,
  } = useEnglishProgress();

  const masteredVocabTotal = masteredPvIds.size + masteredU10Ids.size + masteredT10Ids.size;
  const daysLeft = examDate ? computeDaysUntilExam(examDate) : null;

  const handleDateChange = async (next: string) => {
    await setEnglishExamDate(next);
    await refresh();
  };

  return (
    <div className="space-y-6">
      {/* Hero Focus Card */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
              Tiếng Anh 11 · Global Success
            </h1>
            <p className="text-[15px] leading-relaxed text-[var(--text-secondary)]">
              Hệ thống 5 bài nền tảng, 10 chuyên đề HK I &amp; HK II, luyện nghe và bộ đề ôn tập trường.
            </p>
          </div>
          <div
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[var(--bg-subtle)] px-3 py-1.5 text-sm font-bold text-[var(--text-primary)]"
            aria-label={`Chuỗi ${streakDays} ngày học Tiếng Anh liên tiếp`}
          >
            <Flame className="h-4 w-4 shrink-0 text-[var(--accent-ch1)]" aria-hidden="true" />
            <span>{streakDays} ngày</span>
          </div>
        </div>

        {/* Countdown row */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--bg-subtle)]/70 px-3.5 py-2.5">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-5 w-5 shrink-0 text-[var(--accent-ch1)]" aria-hidden="true" />
            <div>
              <label htmlFor="en-exam-date" className="block text-xs font-semibold text-[var(--text-secondary)]">
                Ngày thi Tiếng Anh
              </label>
              <span className="text-sm font-bold text-[var(--text-primary)]">
                {daysLeft === null
                  ? 'Chưa đặt ngày thi'
                  : daysLeft > 0
                    ? `Còn ${daysLeft} ngày nữa`
                    : daysLeft === 0
                      ? 'Hôm nay là ngày thi!'
                      : `Đã qua ${Math.abs(daysLeft)} ngày`}
              </span>
            </div>
          </div>
          <input
            id="en-exam-date"
            type="date"
            value={examDate}
            onChange={(e) => void handleDateChange(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm font-medium text-[var(--text-primary)]"
          />
        </div>

        <Link
          to="/anh/hoc"
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-ch1)] px-4 text-sm font-bold text-[var(--accent-ch1-ink)] transition-opacity hover:opacity-95"
        >
          <BookOpen className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>Học ngay (Chặng 0 bù gốc &amp; 10 Units)</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </Card>

      {/* Wrong-question review callout */}
      {wrongQuestionIds.size > 0 && (
        <Link
          to="/anh/luyen?filter=wrong"
          className="flex min-h-[60px] items-center justify-between gap-3 rounded-2xl border border-[var(--color-warn)] bg-[var(--color-warn-soft)] px-4 py-3"
        >
          <span className="flex min-w-0 items-center gap-3">
            <RefreshCw className="h-5 w-5 shrink-0 text-[var(--color-warn)]" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-sm font-bold text-[var(--color-warn)]">
                Ôn lại {wrongQuestionIds.size} câu hay sai
              </span>
              <span className="block text-xs text-[var(--text-secondary)]">
                Luyện lại ngay để xóa khỏi danh sách cần ôn
              </span>
            </span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0 text-[var(--color-warn)]" aria-hidden="true" />
        </Link>
      )}

      {/* 4 Progress Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="space-y-1 p-3.5">
          <div className="text-xs font-semibold text-[var(--text-secondary)]">Bài học</div>
          <div className="text-xl font-bold text-[var(--text-primary)]">
            {completedLessons.size}
            <span className="text-sm font-medium text-[var(--text-secondary)]">/{TOTAL_ENGLISH_LESSONS_COUNT}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--accent-ch1)]"
              style={{ width: `${Math.round((completedLessons.size / TOTAL_ENGLISH_LESSONS_COUNT) * 100)}%` }}
            />
          </div>
        </Card>

        <Card className="space-y-1 p-3.5">
          <div className="text-xs font-semibold text-[var(--text-secondary)]">Từ vựng thuộc</div>
          <div className="text-xl font-bold text-[var(--text-primary)]">
            {masteredVocabTotal}
            <span className="text-sm font-medium text-[var(--text-secondary)]">/{TOTAL_ENGLISH_VOCAB_COUNT}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--color-success)]"
              style={{ width: `${Math.round((masteredVocabTotal / TOTAL_ENGLISH_VOCAB_COUNT) * 100)}%` }}
            />
          </div>
        </Card>

        <Card className="space-y-1 p-3.5">
          <div className="text-xs font-semibold text-[var(--text-secondary)]">Câu làm đúng</div>
          <div className="text-xl font-bold text-[var(--text-primary)]">
            {correctQuestionIds.size}
            <span className="text-sm font-medium text-[var(--text-secondary)]">/{TOTAL_ENGLISH_QUESTIONS_COUNT}</span>
          </div>
          <div className="text-xs text-[var(--text-secondary)]">TN &amp; viết lại câu</div>
        </Card>

        <Card className="space-y-1 p-3.5">
          <div className="text-xs font-semibold text-[var(--text-secondary)]">Điểm cao nhất</div>
          <div className="text-xl font-bold text-[var(--text-primary)]">
            {bestScore10 === null ? '--' : bestScore10.toFixed(1)}
            <span className="text-sm font-medium text-[var(--text-secondary)]">/10</span>
          </div>
          <div className="text-xs text-[var(--text-secondary)]">Lưu offline trên máy</div>
        </Card>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {QUICK_LINKS.map(({ to, label, sub, Icon }) => (
          <Link
            key={to}
            to={to}
            className="flex min-h-[64px] items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 transition-colors hover:border-[var(--accent-ch1)]"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold text-[var(--text-primary)]">{label}</span>
                <span className="block truncate text-xs text-[var(--text-secondary)]">{sub}</span>
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
          </Link>
        ))}
      </div>

      {/* 2 Study Modes */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Card className="space-y-2.5">
          <span className="inline-block rounded-lg bg-[var(--accent-ch1-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent-ch1)]">
            CẤP TỐC · CUỐI HK1
          </span>
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Trọng tâm Đề cương &amp; Units 4–6
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            22 Phrasal Verbs, 120 cụm mở rộng, 53 TN + 20 viết lại câu đề cương và khung Essay 180–200 từ.
          </p>
          <Link
            to="/anh/luyen"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[var(--accent-ch1)] hover:underline"
          >
            <span>Vào luyện đề cương</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Card>

        <Card className="space-y-2.5">
          <span className="inline-block rounded-lg bg-[var(--color-success-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-success)]">
            CẢ NĂM · 10 UNITS
          </span>
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Global Success HK I &amp; HK II
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            100 từ vựng cốt lõi, 11 chuyên đề ngữ pháp, 10 bài đọc hiểu có audio và 4 đề kiểm tra định kỳ.
          </p>
          <Link
            to="/anh/thi"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[var(--color-success)] hover:underline"
          >
            <span>Xem 4 đề định kỳ</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Card>
      </div>

      {/* Exam Scopes */}
      <Card className="space-y-3">
        <div>
          <h2 className="text-base font-bold text-[var(--text-primary)]">Phạm vi kiểm tra thường gặp</h2>
          <p className="text-xs text-[var(--text-secondary)]">Có thể khác theo từng trường</p>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {ENGLISH_EXAM_SCOPES.map((scope) => (
            <div
              key={scope.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3"
            >
              <div className="mb-2 text-xs font-bold text-[var(--text-primary)]">{scope.label}</div>
              <div className="flex flex-wrap gap-1.5">
                {scope.unitIds.map((uid) => {
                  const u = ENGLISH_UNITS.find((item) => item.id === uid);
                  if (!u) return null;
                  return (
                    <Link
                      key={uid}
                      to={`/anh/hoc/${u.id}`}
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-ch1)]"
                    >
                      Unit {u.order}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Fun Zone link */}
      <Card>
        <Link to="/vui" className="flex min-h-[52px] items-center justify-between gap-3">
          <span className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-warn-soft)] text-[var(--color-warn)]">
              <Trophy className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-[var(--text-primary)]">Luyện nhanh 5p &amp; Bảng xếp hạng</span>
              <span className="block text-xs text-[var(--text-secondary)]">
                Ôn 10 câu ngẫu nhiên và theo dõi tiến độ nhóm học
              </span>
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
        </Link>
      </Card>

      {/* Image Study Guide link */}
      <Card>
        <Link to="/de-cuong" className="flex min-h-[52px] items-center justify-between gap-3">
          <span className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]">
              <ImagePlus className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold text-[var(--text-primary)]">Dán ảnh đề cương</span>
              <span className="block text-xs text-[var(--text-secondary)]">
                Chụp/dán đề cương Tiếng Anh trên lớp · khóa ẩn đáp án offline
              </span>
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
        </Link>
      </Card>
    </div>
  );
}
