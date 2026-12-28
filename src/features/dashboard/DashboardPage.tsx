import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CalendarCheck,
  Clock,
  Compass,
  Flame,
  ImagePlus,
  Layers,
  RefreshCw,
  Trophy,
} from 'lucide-react';
import { Card } from '@/components/Card';
import { EnvWarningBanner } from '@/components/EnvWarningBanner';
import { FULL_CURRICULUM } from '@/content/curriculum';
import { useProgress } from '@/hooks/useProgress';
import { computeDaysUntilExam } from '@/lib/env-detect';

const EXAM_DATE_KEY = 'vatli11_exam_date';

const ERROR_REASON_LABELS: Record<string, string> = {
  'doi-don-vi': 'Đổi đơn vị',
  'chon-cong-thuc': 'Chọn công thức',
  'bien-doi': 'Biến đổi đại số',
  'bam-may': 'Bấm máy tính',
  'doc-de': 'Đọc sót đề',
};

const QUICK_LINKS = [
  { to: '/thi', label: 'Đề ôn tập 45p', sub: 'Đề chuẩn GDPT 2018 & tự tạo đề', Icon: Clock },
  { to: '/cap-toc-7-ngay', label: 'Lộ trình 7 ngày', sub: 'Phân bổ bài theo ngày thi', Icon: CalendarCheck },
  { to: '/flashcard', label: 'Thẻ ghi nhớ', sub: 'Công thức & bài tập tự đổi số', Icon: Layers },
  { to: '/chan-doan', label: 'Kiểm tra nền tảng', sub: 'Rà soát nhanh 18 câu cơ bản', Icon: Compass },
] as const;

function readExamDate(): string {
  try {
    const val = localStorage.getItem(EXAM_DATE_KEY);
    if (val && /^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
  } catch {
    // ignore
  }
  return '';
}

export function DashboardPage() {
  const [examDate, setExamDate] = useState<string>(readExamDate);
  const { dueIds, streakDays, overallMastery, chapterMastery, topErrorReasons } = useProgress();
  const daysLeft = examDate ? computeDaysUntilExam(examDate) : null;

  const handleDateChange = (next: string) => {
    setExamDate(next);
    try {
      if (next) localStorage.setItem(EXAM_DATE_KEY, next);
      else localStorage.removeItem(EXAM_DATE_KEY);
    } catch {
      // ignore
    }
  };

  const firstAttemptTotal = overallMastery.attemptsCount;
  const weakest = topErrorReasons[0];

  return (
    <div className="space-y-6">
      <EnvWarningBanner />

      {/* Hero Focus Card */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
              Vật lí 11 · Kết nối tri thức
            </h1>
            <p className="text-[15px] leading-relaxed text-[var(--text-secondary)]">
              {firstAttemptTotal > 0
                ? `Đã làm ${firstAttemptTotal} câu lần đầu · ${overallMastery.percent === null ? overallMastery.label : `${overallMastery.percent}% chính xác (${overallMastery.label})`}.`
                : 'Chọn một chuyên đề hoặc cụm 5 câu bài tập tự luyện để bắt đầu.'}
            </p>
          </div>

          <div
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[var(--bg-subtle)] px-2.5 py-1.5 text-sm font-medium tabular-nums text-[var(--text-primary)]"
            aria-label={`Chuỗi ${streakDays} ngày học liên tiếp`}
          >
            <Flame className="h-4 w-4 shrink-0 text-[var(--accent-ch1)]" strokeWidth={1.75} aria-hidden="true" />
            <span>{streakDays} ngày</span>
          </div>
        </div>

        {/* Countdown row */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--bg-subtle)]/70 px-3.5 py-2.5">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-5 w-5 shrink-0 text-[var(--accent-ch1)]" aria-hidden="true" />
            <div>
              <label htmlFor="exam-date-input" className="block text-xs font-semibold text-[var(--text-secondary)]">
                Ngày thi mục tiêu
              </label>
              <span className="text-base font-bold text-[var(--text-primary)]">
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
            id="exam-date-input"
            type="date"
            value={examDate}
            onChange={(e) => handleDateChange(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-base font-medium text-[var(--text-primary)]"
          />
        </div>

        <Link
          to="/luyen"
          className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl bg-[var(--accent-ch1)] px-5 py-3.5 text-left font-bold text-[var(--accent-ch1-ink)] transition-opacity hover:opacity-90"
        >
          <span className="min-w-0">
            <span className="block text-xs font-medium opacity-90">Cụm 5 câu · Đủ 4 dạng bài</span>
            <span className="block text-lg leading-snug">Bắt đầu luyện tập</span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
        </Link>

        {dueIds.length === 0 && weakest && (
          <p className="text-sm text-[var(--text-secondary)]">
            Lỗi hay gặp (30 ngày): <strong>{ERROR_REASON_LABELS[weakest.reason] ?? weakest.reason}</strong> ({weakest.count} lần).
          </p>
        )}
      </Card>

      {/* Due review banner (shown only when there are due questions) */}
      {dueIds.length > 0 && (
        <Card className="flex flex-col gap-3 border-l-4 border-l-[var(--color-error)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-0.5">
            <div className="inline-flex items-center gap-2 text-base font-bold text-[var(--text-primary)]">
              <RefreshCw className="h-4 w-4 shrink-0 text-[var(--color-error)]" aria-hidden="true" />
              <span>Có {dueIds.length} câu từng sai đến hạn ôn</span>
            </div>
            {weakest && (
              <p className="text-sm text-[var(--text-secondary)]">
                Lỗi gặp nhiều nhất: <strong>{ERROR_REASON_LABELS[weakest.reason] ?? weakest.reason}</strong> ({weakest.count} lần).
              </p>
            )}
          </div>
          <Link
            to="/luyen?status=due"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--color-error)] bg-[var(--color-error-soft)] px-4 text-sm font-bold text-[var(--color-error)] transition-opacity hover:opacity-90"
          >
            <span>Ôn {dueIds.length} câu ngay</span>
          </Link>
        </Card>
      )}

      {/* 2x2 Quick Entry Grid */}
      <section aria-label="Công cụ ôn tập nhanh" className="grid grid-cols-2 gap-3">
        {QUICK_LINKS.map(({ to, label, sub, Icon }) => (
          <Link
            key={to}
            to={to}
            className="flex min-h-[84px] flex-col justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-xs transition-colors hover:bg-[var(--bg-subtle)]"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-base font-bold text-[var(--text-primary)]">{label}</div>
              <div className="text-xs text-[var(--text-secondary)]">{sub}</div>
            </div>
          </Link>
        ))}
      </section>

      {/* Compact Study Guide Image Shortcut */}
      <Link
        to="/de-cuong"
        className="flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3 shadow-xs transition-colors hover:bg-[var(--bg-subtle)]"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]">
            <ImagePlus className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-bold text-[var(--text-primary)]">
              Dán ảnh đề cương của lớp để học ngay
            </span>
            <span className="block text-xs text-[var(--text-secondary)]">
              Chụp/dán nhiều trang · Phiếu trả lời &amp; tự chấm offline
            </span>
          </span>
        </span>
        <ArrowRight className="h-4 w-4 shrink-0 text-[var(--accent-ch1)]" aria-hidden="true" />
      </Link>

      {/* Full-year Roadmap */}
      <section aria-label="Toàn bộ chương trình Vật lí 11" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            Chương trình cả năm (4 chương · 26 bài)
          </h2>
          <Link
            to="/hoc"
            className="inline-flex min-h-[44px] shrink-0 items-center text-sm font-semibold text-[var(--accent-ch1)]"
          >
            Xem 26 bài
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FULL_CURRICULUM.map((ch) => {
            const m = chapterMastery[ch.id];
            const pct = m?.percent ?? 0;
            return (
              <Link
                key={ch.id}
                to={ch.id === 'ch0' ? '/hoc' : `/luyen?chapter=${ch.id}`}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-xs transition-colors hover:bg-[var(--bg-subtle)]"
              >
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-bold text-[var(--text-secondary)]">
                      {ch.shortLabel}
                    </span>
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">
                      {ch.semester}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[var(--text-primary)]">{ch.title}</h3>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{ch.subtitle}</p>
                </div>
                <div className="mt-4">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]" aria-hidden="true">
                    <div
                      className="h-full rounded-full bg-[var(--accent-ch1)]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-[var(--text-secondary)]">
                    {ch.lessons.length} bài · {m?.percent === null || !m ? 'Chưa đủ dữ liệu' : `${m.percent}% (${m.label})`}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <Link
        to="/vui"
        className="flex min-h-[60px] items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3 shadow-xs transition-colors hover:bg-[var(--bg-subtle)]"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-warn-soft)] text-[var(--color-warn)]" aria-hidden="true">
            <Trophy className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-[var(--text-primary)]">Luyện nhanh 5p &amp; Bảng xếp hạng</span>
            <span className="block text-xs text-[var(--text-secondary)]">Ôn 10 câu ngẫu nhiên và theo dõi tiến độ nhóm học</span>
          </span>
        </span>
        <span className="text-sm font-bold text-[var(--accent-ch1)]" aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
