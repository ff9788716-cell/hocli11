import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Clock, Layers } from 'lucide-react';
import { Card } from '@/components/Card';
import { ChemText } from '@/subjects/hoa11/components/ChemText';
import {
  HOA11_CHAPTERS,
  TOTAL_HOA11_LESSONS_COUNT,
  getChemLessonsByChapter,
} from '@/subjects/hoa11/data/syllabus-hk2';
import { useChemistryProgress } from '@/subjects/hoa11/store';

type FilterTab = 'all' | 'base' | 'hk1' | 'hk2';

const TABS: Array<{ id: FilterTab; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'base', label: 'Bù gốc' },
  { id: 'hk1', label: 'HK I' },
  { id: 'hk2', label: 'HK II' },
];

export function ChemistryRoadmapPage() {
  const [tab, setTab] = useState<FilterTab>('all');
  const { progress } = useChemistryProgress();
  const doneSet = new Set(progress.completedLessons);

  const visibleChapters = HOA11_CHAPTERS.filter((ch) => {
    if (tab === 'base') return ch.semester === 0;
    if (tab === 'hk1') return ch.semester === 1;
    if (tab === 'hk2') return ch.semester === 2;
    return true;
  });

  const overallPct = Math.round((doneSet.size / TOTAL_HOA11_LESSONS_COUNT) * 100);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
            Lộ trình SGK Hóa Học 11 ({TOTAL_HOA11_LESSONS_COUNT} bài)
          </h1>
          <span className="rounded-md bg-[var(--accent-ch1-soft)] px-2.5 py-1 text-xs font-semibold tabular-nums text-[var(--accent-ch1)]">
            Hoàn thành {doneSet.size}/{TOTAL_HOA11_LESSONS_COUNT} ({overallPct}%)
          </span>
        </div>
        <p className="text-[15px] text-[var(--text-secondary)]">
          Đầy đủ Chặng 0 bù gốc (5 bài) và trọn bộ 6 chương · 25 bài SGK Hóa Học 11 Kết nối tri thức (HK I &amp; HK II).
        </p>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
          <div
            className="h-full rounded-full bg-[var(--accent-ch1)] transition-all"
            style={{ width: `${overallPct}%` }}
          />
        </div>
      </div>

      <Link
        to="/hoa/ly-thuyet"
        className="flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3 shadow-xs transition-colors hover:border-[var(--accent-ch1)]"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]">
            <Layers className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-[var(--text-primary)]">
              16 Flashcard 3D &amp; Bẫy đề cương Chương 2
            </span>
            <span className="block truncate text-xs text-[var(--text-secondary)]">
              Thẻ lật nhanh Nitrogen – Sulfur (HK I)
            </span>
          </span>
        </span>
        <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" strokeWidth={1.75} aria-hidden="true" />
      </Link>

      <div
        className="grid grid-cols-4 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1"
        role="tablist"
        aria-label="Lọc lộ trình Hóa Học 11"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`min-h-[44px] rounded-lg px-2 text-xs font-semibold transition-colors sm:text-sm ${
              tab === t.id
                ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {visibleChapters.map((ch) => {
          const lessons = getChemLessonsByChapter(ch.id);
          const chDone = lessons.filter((l) => doneSet.has(l.id)).length;
          return (
            <Card key={ch.id} className="space-y-3.5">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[var(--accent-ch1-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-ch1)]">
                      {ch.semester === 0 ? 'Nền tảng' : ch.semester === 1 ? 'HK I' : 'HK II'}
                    </span>
                    <h2 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
                      {ch.title}
                    </h2>
                  </div>
                  <span className="text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
                    {chDone}/{lessons.length} bài
                  </span>
                </div>
                <p className="text-sm text-[var(--text-secondary)]">
                  <ChemText text={ch.subtitle} />
                </p>
              </div>

              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {lessons.map((lesson) => {
                  const done = doneSet.has(lesson.id);
                  return (
                    <li key={lesson.id}>
                      <Link
                        to={`/hoa/hoc/${lesson.id}`}
                        className="flex min-h-[68px] items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 transition-colors hover:border-[var(--accent-ch1)]"
                      >
                        <span className="min-w-0 space-y-0.5">
                          <span className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
                            {done ? (
                              <CheckCircle2
                                className="h-4 w-4 shrink-0 text-[var(--color-success)]"
                                strokeWidth={1.75}
                                aria-label="Đã hoàn thành"
                              />
                            ) : (
                              <BookOpen
                                className="h-4 w-4 shrink-0 text-[var(--accent-ch1)]"
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
                            )}
                            <span className="truncate">
                              {lesson.code}: {lesson.title}
                            </span>
                            {lesson.isReview && (
                              <span className="shrink-0 rounded-md bg-[var(--color-warn-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--color-warn)]">
                                Ôn tập
                              </span>
                            )}
                          </span>
                          <span className="block truncate pl-5 text-xs text-[var(--text-secondary)]">
                            <ChemText text={lesson.subtitle} />
                          </span>
                          <span className="flex items-center gap-1 pl-5 text-[11px] tabular-nums text-[var(--text-secondary)]">
                            <Clock className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                            {lesson.estimatedMinutes} phút
                          </span>
                        </span>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-[var(--text-secondary)]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
