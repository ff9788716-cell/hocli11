import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Clock,
  Flame,
  Layers,
  RefreshCw,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { Card } from '@/components/Card';
import { EnvWarningBanner } from '@/components/EnvWarningBanner';
import { Formula } from '@/components/Formula';
import { FULL_CURRICULUM } from '@/content/curriculum';
import { useProgress } from '@/hooks/useProgress';
import { computeDaysUntilExam } from '@/lib/env-detect';
import { MOCK_DASHBOARD } from '@/lib/mock-dashboard';

const EXAM_DATE_KEY = 'vatli11_exam_date';

const ERROR_REASON_LABELS: Record<string, string> = {
  'doi-don-vi': 'Đổi đơn vị',
  'chon-cong-thuc': 'Chọn công thức',
  'bien-doi': 'Biến đổi đại số',
  'bam-may': 'Bấm máy tính',
  'doc-de': 'Đọc sót đề',
};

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
  const { dueIds, streakDays, overallMastery, chapterMastery, topErrorReasons, attempts } = useProgress();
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
    <div className="space-y-5">
      <EnvWarningBanner />

      {/* Live IndexedDB status */}
      <div className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-base text-[var(--text-secondary)]">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-success)]" aria-hidden="true" />
        <span>
          <strong>Đủ HK1 &amp; HK2 (4 chương · 26 bài):</strong> Dữ liệu tiến độ, câu sai, Bookmark và ghi chú lưu trực tiếp trong IndexedDB trên máy.
        </span>
      </div>

      {/* Primary focus card */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold leading-tight text-[var(--text-primary)]">
              Hôm nay học gì?
            </h1>
            <p className="text-base text-[var(--text-secondary)]">
              {firstAttemptTotal > 0
                ? `Đã làm ${firstAttemptTotal} câu lần đầu · ${overallMastery.percent === null ? overallMastery.label : `${overallMastery.percent}% chính xác (${overallMastery.label})`}.`
                : MOCK_DASHBOARD.todayGoal}
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-warn)] bg-[var(--color-warn-soft)] px-3 py-1.5 text-base font-bold text-[var(--color-warn)]"
            aria-label={`Chuỗi ${streakDays} ngày học liên tiếp`}
          >
            <Flame className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{streakDays} ngày</span>
          </div>
        </div>

        {/* Countdown row */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-5 w-5 shrink-0 text-[var(--accent-ch1)]" aria-hidden="true" />
            <div>
              <label htmlFor="exam-date-input" className="block text-sm font-semibold text-[var(--text-secondary)]">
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

        {/* Single primary CTA (wraps cleanly on 360px, no truncation) */}
        <Link
          to="/luyen"
          className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl bg-[var(--accent-ch1)] px-5 py-3.5 text-left font-bold text-[var(--accent-ch1-ink)] transition-opacity hover:opacity-90"
        >
          <span className="min-w-0">
            <span className="block text-sm font-medium opacity-90">Luyện ngay · Cụm 5 câu đủ 4 dạng</span>
            <span className="block text-lg leading-snug">Bắt đầu luyện tập chống mất gốc</span>
          </span>
          <ArrowRight className="h-6 w-6 shrink-0" aria-hidden="true" />
        </Link>
      </Card>

      {/* Due review card */}
      <Card className="space-y-3 border-[var(--color-error)]/50">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-base font-bold text-[var(--color-error)]">
            <RefreshCw className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Câu đến hạn ôn hôm nay</span>
          </div>
          <p className="text-base text-[var(--text-primary)]">
            {dueIds.length > 0
              ? `Em có ${dueIds.length} câu từng sai cần ôn lại ngay hôm nay.`
              : attempts.length > 0
                ? 'Hôm nay chưa có câu sai đến hạn ôn. Em tiếp tục luyện thêm câu mới nhé!'
                : 'Chưa có câu đến hạn ôn. Bắt đầu làm 1 cụm 5 câu để hệ thống theo dõi điểm yếu.'}
          </p>
          {weakest && (
            <p className="text-base text-[var(--text-secondary)]">
              Lỗi gặp nhiều nhất (30 ngày): <strong>{ERROR_REASON_LABELS[weakest.reason] ?? weakest.reason}</strong> ({weakest.count} lần).
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to={dueIds.length > 0 ? '/luyen?status=due' : '/luyen'}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--color-error)] bg-[var(--color-error-soft)] px-4 text-base font-semibold text-[var(--color-error)] hover:opacity-90"
          >
            <Target className="h-5 w-5" aria-hidden="true" />
            <span>{dueIds.length > 0 ? `Ôn ${dueIds.length} câu ngay` : 'Mở luyện tập'}</span>
          </Link>
          <Link
            to="/chan-doan"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-4 text-base font-semibold text-[var(--text-primary)] hover:opacity-90"
          >
            <span>Làm chẩn đoán đầu vào</span>
          </Link>
          <Link
            to="/cap-toc-7-ngay"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] px-4 text-base font-semibold text-[var(--accent-ch1)] hover:opacity-90"
          >
            <span>Cấp tốc 7 ngày</span>
          </Link>
        </div>
      </Card>

      {/* Mock Exam Entry */}
      <Card className="space-y-3">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 shrink-0 text-[var(--accent-ch2)]" aria-hidden="true" />
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Thi thử 45 phút (Ma trận 2026–2027)</h2>
        </div>
        <p className="text-base text-[var(--text-secondary)]">
          Chấm Đúng/Sai <strong>bậc thang (0,1 / 0,25 / 0,5 / 1,0)</strong> · 40% Biết · 30% Hiểu · 30% Vận dụng · Tách điểm máy (7,0) và tự chấm (3,0).
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <Link
            to="/thi?config=giua-ki-1-2026"
            className="flex min-h-[56px] items-center justify-between rounded-xl border border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] px-4 py-3 text-[var(--accent-ch1)] hover:opacity-90"
          >
            <span>
              <span className="block text-base font-bold">Giữa kì I (45p)</span>
              <span className="block text-sm text-[var(--text-secondary)]">100% Chủ đề 1: Dao động</span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
          </Link>
          <Link
            to="/thi?config=cuoi-ki-1-2026"
            className="flex min-h-[56px] items-center justify-between rounded-xl border border-[var(--accent-ch2)] bg-[var(--accent-ch2-soft)] px-4 py-3 text-[var(--accent-ch2)] hover:opacity-90"
          >
            <span>
              <span className="block text-base font-bold">Cuối kì I (45p)</span>
              <span className="block text-sm text-[var(--text-secondary)]">100% Chủ đề 2: Sóng</span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
          </Link>
          <Link
            to="/thi?config=giua-ki-2-2026"
            className="flex min-h-[56px] items-center justify-between rounded-xl border border-[var(--accent-ch3)] bg-[var(--accent-ch3-soft)] px-4 py-3 text-[var(--accent-ch3)] hover:opacity-90"
          >
            <span>
              <span className="block text-base font-bold">Giữa kì II (45p)</span>
              <span className="block text-sm text-[var(--text-secondary)]">100% Chủ đề 3: Điện trường</span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
          </Link>
          <Link
            to="/thi?config=cuoi-ki-2-2026"
            className="flex min-h-[56px] items-center justify-between rounded-xl border border-[var(--accent-ch4)] bg-[var(--accent-ch4-soft)] px-4 py-3 text-[var(--accent-ch4)] hover:opacity-90"
          >
            <span>
              <span className="block text-base font-bold">Cuối kì II (45p)</span>
              <span className="block text-sm text-[var(--text-secondary)]">100% Chủ đề 4: Dòng điện</span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </Card>

      {/* Full-year Roadmap (Chặng 0 + ALL 4 Chapters · 26 lessons) */}
      <section aria-label="Toàn bộ chương trình Vật lí 11" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-[var(--text-primary)]">
            Chương trình cả năm (4 chương · 26 bài)
          </h2>
          <Link to="/hoc" className="inline-flex min-h-[44px] shrink-0 items-center text-base font-semibold text-[var(--accent-ch1)]">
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
                className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-4 transition-colors hover:bg-[var(--bg-subtle)]"
              >
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span
                      className="rounded-lg px-2.5 py-0.5 text-sm font-bold"
                      style={{ backgroundColor: ch.softBgVar, color: ch.accentVar }}
                    >
                      {ch.shortLabel}
                    </span>
                    <span className="text-sm font-semibold text-[var(--text-secondary)]">
                      {ch.semester}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[var(--text-primary)]">{ch.title}</h3>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{ch.subtitle}</p>
                </div>
                <div className="mt-4">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]" aria-hidden="true">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, backgroundColor: ch.accentVar }}
                    />
                  </div>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                    {ch.lessons.length} bài · {m?.percent === null || !m ? 'Chưa đủ dữ liệu' : `${m.percent}% (${m.label})`}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* KaTeX & Flashcard quick preview */}
      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 shrink-0 text-[var(--accent-ch1)]" aria-hidden="true" />
            <h2 className="text-xl font-bold text-[var(--text-primary)]">Công thức hay dùng</h2>
          </div>
          <Link
            to="/flashcard"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3.5 text-base font-semibold text-[var(--text-primary)]"
          >
            Mở Flashcard 3D
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {MOCK_DASHBOARD.quickFormulas.slice(0, 2).map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3.5"
            >
              <div className="text-base font-semibold text-[var(--text-primary)]">{item.label}</div>
              <Formula latex={item.latex} block />
              <p className="text-sm text-[var(--text-secondary)]">{item.note}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
