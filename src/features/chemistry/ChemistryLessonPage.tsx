import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lightbulb,
  Target,
} from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ChemText } from '@/subjects/hoa11/components/ChemText';
import type { ChemLessonMcq } from '@/subjects/hoa11/data/syllabus';
import {
  HOA11_ALL_LESSONS,
  HOA11_CHAPTERS,
  getChemLessonById,
} from '@/subjects/hoa11/data/syllabus-hk2';
import { useChemistryProgress } from '@/subjects/hoa11/store';

function LessonMcqBlock({
  item,
  label,
  hintText,
}: {
  item: ChemLessonMcq;
  label: string;
  hintText?: string;
}) {
  const [chosen, setChosen] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const answered = chosen !== null;
  const ok = chosen === item.ans;

  return (
    <div className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="text-[15px] font-medium leading-relaxed text-[var(--text-primary)]">
          <strong className="text-[var(--accent-ch1)]">{label}.</strong>{' '}
          <ChemText text={item.q} />
        </p>
        {hintText && (
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            aria-expanded={showHint}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] px-2.5 text-xs font-semibold text-[var(--color-warn)]"
          >
            <Lightbulb className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Gợi ý</span>
          </button>
        )}
      </div>
      {showHint && hintText && (
        <div className="rounded-xl border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] px-3 py-2 text-xs leading-relaxed text-[var(--color-warn)]">
          <strong>Gợi ý: </strong>
          <ChemText text={hintText} />
        </div>
      )}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {item.opts.map((opt, oi) => {
          const letter = String.fromCharCode(65 + oi);
          let btnCls =
            'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent-ch1)]';
          let keyCls =
            'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]';
          if (answered) {
            if (oi === item.ans) {
              btnCls =
                'border-[var(--color-success-border)] bg-[var(--color-success-soft)] text-[var(--color-success)] font-medium';
              keyCls = 'border-[var(--color-success)] bg-[var(--color-success)] text-white';
            } else if (oi === chosen) {
              btnCls =
                'border-[var(--color-error-border)] bg-[var(--color-error-soft)] text-[var(--color-error)] font-medium';
              keyCls = 'border-[var(--color-error)] bg-[var(--color-error)] text-white';
            } else {
              btnCls =
                'border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)] opacity-60';
            }
          }
          return (
            <button
              key={oi}
              type="button"
              disabled={answered}
              onClick={() => setChosen(oi)}
              className={`flex min-h-12 items-center gap-3 rounded-xl border px-3 py-2 text-left text-[15px] transition-all duration-150 active:scale-[0.99] ${btnCls}`}
            >
              <span
                className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-xs font-semibold ${keyCls}`}
              >
                {letter}
              </span>
              <span className="min-w-0 leading-snug">
                <ChemText text={opt} />
              </span>
            </button>
          );
        })}
      </div>
      {answered && (
        <div
          className={`rounded-xl border p-2.5 text-sm leading-relaxed ${
            ok
              ? 'border-[var(--color-success-border)] bg-[var(--color-success-soft)] text-[var(--color-success)]'
              : 'border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] text-[var(--color-warn)]'
          }`}
        >
          <strong>{ok ? 'Chính xác! ' : 'Chưa chính xác — xem lại nhé. '}</strong>
          <ChemText text={item.exp} />
        </div>
      )}
    </div>
  );
}

export function ChemistryLessonPage() {
  const { lessonId } = useParams();
  const lesson = getChemLessonById(lessonId);
  const { progress, markLessonCompleted } = useChemistryProgress();

  if (!lesson) {
    return <Navigate to="/hoa/hoc" replace />;
  }

  const chapter = HOA11_CHAPTERS.find((c) => c.id === lesson.chapterId);
  const idx = HOA11_ALL_LESSONS.findIndex((l) => l.id === lesson.id);
  const prevLesson = idx > 0 ? HOA11_ALL_LESSONS[idx - 1] : null;
  const nextLesson = idx >= 0 && idx < HOA11_ALL_LESSONS.length - 1 ? HOA11_ALL_LESSONS[idx + 1] : null;
  const isCompleted = progress.completedLessons.includes(lesson.id);

  return (
    <div key={lesson.id} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/hoa/hoc"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Quay lại lộ trình</span>
        </Link>
        <span className="inline-flex items-center gap-1 rounded-md bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium tabular-nums text-[var(--text-secondary)]">
          <Clock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          {lesson.estimatedMinutes} phút
        </span>
      </div>

      {/* Header & Objectives */}
      <Card className="space-y-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-[var(--accent-ch1-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-ch1)]">
              {lesson.code}
            </span>
            {chapter && (
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                {chapter.title}
              </span>
            )}
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
            {lesson.title}
          </h1>
          <p className="text-[15px] text-[var(--text-secondary)]">
            <ChemText text={lesson.subtitle} />
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5">
          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--accent-ch1)]">
            <Target className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Mục tiêu bài học (GDPT 2018)</span>
          </p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--text-primary)]">
            {lesson.objectives.map((obj, i) => (
              <li key={i}>
                <ChemText text={obj} />
              </li>
            ))}
          </ul>
        </div>
      </Card>

      {/* Warmup */}
      <Card className="space-y-3">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">
          1. Khởi động (1 câu kiểm tra nhanh)
        </h2>
        <LessonMcqBlock
          item={lesson.warmup}
          label="Khởi động"
          hintText={lesson.sections[0]?.keyRule ?? lesson.objectives[0]}
        />
      </Card>

      {/* Core Sections */}
      <div className="space-y-4">
        {lesson.sections.map((sec, i) => (
          <Card key={i} className="space-y-3">
            <h2 className="text-base font-semibold text-[var(--accent-ch1)]">
              <ChemText text={sec.heading} />
            </h2>
            {sec.keyRule && (
              <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)]">
                <ChemText text={sec.keyRule} />
              </div>
            )}
            <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-[var(--text-secondary)]">
              {sec.points.map((pt, pi) => (
                <li key={pi}>
                  <ChemText text={pt} />
                </li>
              ))}
            </ul>
            {sec.trap && (
              <div className="flex items-start gap-2 rounded-xl border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] p-3 text-sm text-[var(--color-warn)]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>
                  <strong>Lưu ý tránh sai: </strong>
                  <ChemText text={sec.trap} />
                </span>
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Key Equations */}
      {lesson.equations.length > 0 && (
        <Card className="space-y-3">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Phương trình &amp; quy tắc trọng tâm
          </h2>
          <div className="space-y-2">
            {lesson.equations.map((item, i) => (
              <div
                key={i}
                className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5"
              >
                <p className="mb-1 text-xs font-semibold text-[var(--text-secondary)]">
                  <ChemText text={item.label} />
                </p>
                <p className="text-[15px] font-semibold text-[var(--text-primary)]">
                  <ChemText text={item.eq} />
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Quick Checks */}
      <Card className="space-y-3">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">
          Luyện tập nhanh tại chỗ
        </h2>
        <div className="space-y-3">
          {lesson.quickChecks.map((qc, i) => (
            <LessonMcqBlock
              key={qc.id}
              item={qc}
              label={`Câu ${i + 1}`}
              hintText={lesson.sections[i % lesson.sections.length]?.keyRule ?? lesson.summaryTip}
            />
          ))}
        </div>
      </Card>

      {/* Summary & Completion */}
      <Card className="space-y-4">
        <div className="flex items-start gap-2 rounded-xl border border-[var(--color-success-border)] bg-[var(--color-success-soft)] p-3 text-sm text-[var(--color-success)]">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>
            <strong>Chốt bài: </strong>
            <ChemText text={lesson.summaryTip} />
          </span>
        </div>

        <Button
          fullWidth
          variant={isCompleted ? 'secondary' : 'primary'}
          onClick={() => markLessonCompleted(lesson.id, !isCompleted)}
        >
          <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>
            {isCompleted ? 'Đã hoàn thành bài học (bấm để bỏ đánh dấu)' : 'Đánh dấu hoàn thành bài học'}
          </span>
        </Button>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {prevLesson ? (
            <Link
              to={`/hoa/hoc/${prevLesson.id}`}
              className="flex min-h-[48px] items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span className="truncate">
                {prevLesson.code}: {prevLesson.title}
              </span>
            </Link>
          ) : (
            <div />
          )}
          {nextLesson && (
            <Link
              to={`/hoa/hoc/${nextLesson.id}`}
              className="flex min-h-[48px] items-center justify-end gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              <span className="truncate">
                {nextLesson.code}: {nextLesson.title}
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          )}
        </div>
      </Card>
    </div>
  );
}
