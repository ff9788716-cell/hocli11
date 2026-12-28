import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  FileEdit,
  ImagePlus,
  PenTool,
  RefreshCw,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import { Card } from '@/components/Card';
import { ChemText } from '@/subjects/hoa11/components/ChemText';
import {
  HOA11_FLASHCARDS,
  HOA11_MCQS,
  HOA11_OXIDATION_SCALES,
  HOA11_SHORT_QUESTIONS,
  type OxidationStep,
} from '@/subjects/hoa11/data/chemistry';
import { TOTAL_HOA11_LESSONS_COUNT } from '@/subjects/hoa11/data/syllabus-hk2';
import { useChemistryProgress } from '@/subjects/hoa11/store';

function stepToneClass(tone: OxidationStep['tone']): string {
  if (tone === 'reductor') {
    return 'border-[var(--color-success-border)] bg-[var(--color-success-soft)] text-[var(--color-success)]';
  }
  if (tone === 'both') {
    return 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]';
  }
  if (tone === 'oxidizer') {
    return 'border-[var(--color-error-border)] bg-[var(--color-error-soft)] text-[var(--color-error)]';
  }
  return 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]';
}

const QUICK_LINKS = [
  {
    to: '/hoa/hoc',
    label: `Lộ trình SGK (${TOTAL_HOA11_LESSONS_COUNT} bài)`,
    sub: '5 bài bù gốc + 6 chương HK I & HK II',
    Icon: BookOpen,
  },
  {
    to: '/hoa/ly-thuyet',
    label: 'Bẫy & 16 Flashcard 3D',
    sub: 'Ôn nhanh trọng tâm Nitrogen & Sulfur',
    Icon: RefreshCw,
  },
  {
    to: '/hoa/luyen?tab=mcq',
    label: 'Luyện 50 câu Trắc nghiệm',
    sub: '4 chủ đề, Đúng–Sai (4), TLN (8)',
    Icon: PenTool,
  },
  {
    to: '/hoa/tu-luan',
    label: 'Tự luận & Phương trình',
    sub: '2 chuỗi phản ứng, 24 PT, giải Câu 3–5',
    Icon: FileEdit,
  },
] as const;

export function ChemistryDashboardPage() {
  const { progress, resetAll } = useChemistryProgress();
  const [confirmReset, setConfirmReset] = useState(false);

  const lessonPct = Math.round((progress.completedLessons.length / TOTAL_HOA11_LESSONS_COUNT) * 100);
  const mcqPct = Math.round((progress.mcqCorrect.length / HOA11_MCQS.length) * 100);
  const shortPct = Math.round((progress.shortCorrect.length / HOA11_SHORT_QUESTIONS.length) * 100);
  const fcPct = Math.round((progress.masteredFc.length / HOA11_FLASHCARDS.length) * 100);

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <span className="inline-block rounded-md bg-[var(--accent-ch1-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-ch1)]">
              Đề cương cuối HK I · 2026–2027
            </span>
            <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
              Hóa Học 11 · Kết nối tri thức
            </h1>
            <p className="text-[15px] leading-relaxed text-[var(--text-secondary)]">
              Trọn bộ <strong>{TOTAL_HOA11_LESSONS_COUNT} bài học SGK &amp; bù gốc</strong> (6 chương HK I &amp; HK II),
              kèm bộ đề cương ôn thi cuối HK I (50 TN, 4 Đ/S, 8 TLN, 2 chuỗi phản ứng, 24 PT &amp; thi thử 45 phút).
            </p>
          </div>
          {confirmReset ? (
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  resetAll();
                  setConfirmReset(false);
                }}
                className="min-h-[44px] rounded-xl border border-[var(--color-error-border)] bg-[var(--color-error-soft)] px-3 text-xs font-semibold text-[var(--color-error)]"
              >
                Xác nhận xóa
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-xs font-semibold text-[var(--text-secondary)]"
              >
                Hủy
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--border)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Đặt lại</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/hoa/hoc"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[var(--accent-ch1)] px-4 text-sm font-semibold text-[var(--accent-ch1-ink)] transition-opacity hover:opacity-90"
          >
            <BookOpen className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Học lộ trình SGK ({progress.completedLessons.length}/{TOTAL_HOA11_LESSONS_COUNT})</span>
            <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          </Link>
          <Link
            to="/hoa/thi"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-4 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
          >
            <ClipboardCheck className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Phòng thi thử 45 phút</span>
          </Link>
        </div>
      </Card>

      {progress.mcqWrong.length > 0 && (
        <Link
          to="/hoa/luyen?tab=mcq&wrong=1"
          className="flex min-h-[60px] items-center justify-between gap-3 rounded-2xl border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] px-4 py-3"
        >
          <span className="flex min-w-0 items-center gap-3">
            <RefreshCw className="h-5 w-5 shrink-0 text-[var(--color-warn)]" strokeWidth={1.75} aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-[var(--color-warn)]">
                Ôn lại {progress.mcqWrong.length} câu trắc nghiệm từng làm sai
              </span>
              <span className="block text-xs text-[var(--text-secondary)]">
                Luyện đúng lại để gỡ khỏi danh sách cần ôn
              </span>
            </span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0 text-[var(--color-warn)]" strokeWidth={1.75} aria-hidden="true" />
        </Link>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="space-y-1.5 p-4">
          <p className="text-xs font-medium text-[var(--text-secondary)]">Bài học SGK đã xong</p>
          <p className="text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
            {progress.completedLessons.length}
            <span className="text-sm font-normal text-[var(--text-secondary)]">/{TOTAL_HOA11_LESSONS_COUNT}</span>
          </p>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--accent-ch1)] transition-all"
              style={{ width: `${lessonPct}%` }}
            />
          </div>
        </Card>

        <Card className="space-y-1.5 p-4">
          <p className="text-xs font-medium text-[var(--text-secondary)]">Trắc nghiệm đã đúng</p>
          <p className="text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
            {progress.mcqCorrect.length}
            <span className="text-sm font-normal text-[var(--text-secondary)]">/{HOA11_MCQS.length}</span>
          </p>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--accent-ch1)] transition-all"
              style={{ width: `${mcqPct}%` }}
            />
          </div>
          <p className="text-[11px] tabular-nums text-[var(--text-secondary)]">
            TLN: {progress.shortCorrect.length}/{HOA11_SHORT_QUESTIONS.length} ({shortPct}%)
          </p>
        </Card>

        <Card className="space-y-1.5 p-4">
          <p className="text-xs font-medium text-[var(--text-secondary)]">Flashcard đã thuộc</p>
          <p className="text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
            {progress.masteredFc.length}
            <span className="text-sm font-normal text-[var(--text-secondary)]">/{HOA11_FLASHCARDS.length}</span>
          </p>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--color-success)] transition-all"
              style={{ width: `${fcPct}%` }}
            />
          </div>
        </Card>

        <Card className="space-y-1.5 p-4">
          <p className="text-xs font-medium text-[var(--text-secondary)]">Điểm thi thử cao nhất</p>
          <p className="text-2xl font-semibold tabular-nums text-[var(--accent-ch1)]">
            {progress.bestScore === null ? '--' : progress.bestScore.toFixed(2)}
            <span className="text-sm font-normal text-[var(--text-secondary)]">/10</span>
          </p>
          <p className="text-xs text-[var(--text-secondary)]">Lưu ngoại tuyến trên máy</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {HOA11_OXIDATION_SCALES.map((scale) => (
          <Card key={scale.id} className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
                {scale.title}
              </h2>
              <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                {scale.meta}
              </span>
            </div>
            <div className="flex items-stretch gap-1.5 overflow-x-auto pb-1">
              {scale.steps.map((step, i) => (
                <div key={step.value} className="flex shrink-0 items-center gap-1.5">
                  <div
                    className={`flex min-w-[66px] flex-col items-center justify-center rounded-xl border px-2 py-2 text-center ${stepToneClass(step.tone)}`}
                  >
                    <span className="text-sm font-semibold tabular-nums">{step.value}</span>
                    <span className="text-[11px] font-medium text-[var(--text-primary)]">
                      <ChemText text={step.species} />
                    </span>
                    {step.role && (
                      <span className="mt-0.5 text-[10px] leading-tight opacity-90">{step.role}</span>
                    )}
                  </div>
                  {i < scale.steps.length - 1 && (
                    <span className="text-xs font-semibold text-[var(--text-secondary)]" aria-hidden="true">
                      →
                    </span>
                  )}
                </div>
              ))}
            </div>
            <p className="rounded-xl border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] px-3 py-2 text-xs leading-relaxed text-[var(--color-warn)]">
              <ChemText text={scale.tip} />
            </p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {QUICK_LINKS.map(({ to, label, sub, Icon }) => (
          <Link
            key={to}
            to={to}
            className="flex min-h-[64px] items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-xs transition-colors hover:border-[var(--accent-ch1)]"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-[var(--text-primary)]">
                  {label}
                </span>
                <span className="block truncate text-xs text-[var(--text-secondary)]">{sub}</span>
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Card className="p-4">
          <Link to="/vui" className="flex min-h-[48px] items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-warn-soft)] text-[var(--color-warn)]">
                <Trophy className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[var(--text-primary)]">
                  Luyện nhanh 5p &amp; Xếp hạng
                </span>
                <span className="block text-xs text-[var(--text-secondary)]">
                  Ôn nhanh 10 câu Hóa, Vật Lí hoặc Tiếng Anh
                </span>
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </Card>

        <Card className="p-4">
          <Link to="/de-cuong" className="flex min-h-[48px] items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]">
                <ImagePlus className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[var(--text-primary)]">
                  Dán ảnh đề cương
                </span>
                <span className="block text-xs text-[var(--text-secondary)]">
                  Lưu ảnh đề cương Hóa trên lớp và ẩn đáp án
                </span>
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </Card>
      </div>
    </div>
  );
}
