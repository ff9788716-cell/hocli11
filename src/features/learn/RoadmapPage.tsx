import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, PenTool } from 'lucide-react';
import { Card } from '@/components/Card';
import { FULL_CURRICULUM } from '@/content/curriculum';
import { SAMPLE_LESSONS } from '@/content/sample-lessons';
import { useProgress } from '@/hooks/useProgress';
import { db, getCompletedLessons } from '@/lib/db';

const FULL_LESSON_IDS = new Set(SAMPLE_LESSONS.map((l) => l.id));

type SemesterFilter = 'all' | 'Nền tảng' | 'Học kì I' | 'Học kì II';

const SEMESTER_TABS: { id: SemesterFilter; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'Nền tảng', label: 'Nền tảng' },
  { id: 'Học kì I', label: 'HK I' },
  { id: 'Học kì II', label: 'HK II' },
];

export function RoadmapPage() {
  const { chapterMastery } = useProgress();
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [semester, setSemester] = useState<SemesterFilter>('all');

  useEffect(() => {
    void getCompletedLessons(db).then((list) => setCompletedIds(new Set(list)));
  }, []);

  const visibleChapters =
    semester === 'all'
      ? FULL_CURRICULUM
      : FULL_CURRICULUM.filter((ch) => ch.semester === semester);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Lộ trình cả năm (26 bài)
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Mở tự do toàn bộ Chặng 0 bù gốc và 4 chương SGK Kết nối tri thức (HK1 &amp; HK2).
        </p>
      </div>

      {/* Semester filter segmented control */}
      <div
        className="grid grid-cols-4 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1"
        role="tablist"
        aria-label="Lọc theo học kì"
      >
        {SEMESTER_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={semester === tab.id}
            onClick={() => setSemester(tab.id)}
            className={`min-h-[44px] rounded-lg px-2 text-sm font-semibold transition-colors ${
              semester === tab.id
                ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {visibleChapters.map((ch) => {
          const mastery = chapterMastery[ch.id];
          return (
            <Card key={ch.id} className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-bold text-[var(--text-secondary)]">
                      {ch.shortLabel}
                    </span>
                    <span className="rounded-lg border border-[var(--border-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                      {ch.semester}
                    </span>
                    {mastery && (
                      <span className="text-xs font-semibold text-[var(--text-secondary)]">
                        {mastery.percent === null ? mastery.label : `${mastery.percent}% · ${mastery.label}`}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-[var(--text-primary)]">{ch.title}</h2>
                  <p className="text-sm text-[var(--text-secondary)]">{ch.subtitle}</p>
                </div>
                {ch.id !== 'ch0' && (
                  <Link
                    to={`/luyen?chapter=${ch.id}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-ch1)]"
                  >
                    <PenTool className="h-4 w-4 text-[var(--accent-ch1)]" aria-hidden="true" />
                    <span>Luyện chương</span>
                  </Link>
                )}
              </div>

              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {ch.lessons.map((lesson) => {
                  const has7Steps = FULL_LESSON_IDS.has(lesson.id);
                  const isDone = completedIds.has(lesson.id);
                  return (
                    <li key={lesson.id}>
                      <Link
                        to={`/hoc/${ch.id}/${lesson.id}`}
                        className="flex min-h-[60px] items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 transition-colors hover:bg-[var(--bg-subtle)]"
                      >
                        <span className="min-w-0">
                          <span className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
                            {isDone ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--color-success)]" aria-label="Đã xong" />
                            ) : (
                              <BookOpen className="h-4 w-4 shrink-0 text-[var(--accent-ch1)]" aria-hidden="true" />
                            )}
                            <span className="truncate">
                              {lesson.label}: {lesson.title}
                            </span>
                            {has7Steps && (
                              <span className="rounded bg-[var(--accent-ch1-soft)] px-1.5 py-0.5 text-xs font-semibold text-[var(--accent-ch1)]">
                                7 bước
                              </span>
                            )}
                          </span>
                          <span className="block truncate pl-5 text-xs text-[var(--text-secondary)]">
                            {lesson.subtitle}
                          </span>
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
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
