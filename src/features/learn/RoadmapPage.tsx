import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, PenTool } from 'lucide-react';
import { Card } from '@/components/Card';
import { FULL_CURRICULUM } from '@/content/curriculum';
import { SAMPLE_LESSONS } from '@/content/sample-lessons';
import { useProgress } from '@/hooks/useProgress';
import { db, getCompletedLessons } from '@/lib/db';

const FULL_LESSON_IDS = new Set(SAMPLE_LESSONS.map((l) => l.id));

export function RoadmapPage() {
  const { chapterMastery } = useProgress();
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    void getCompletedLessons(db).then((list) => setCompletedIds(new Set(list)));
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Lộ trình cả năm Vật lí 11 (26 bài)
        </h1>
        <p className="mt-1 text-base text-[var(--text-secondary)]">
          Đầy đủ <strong>Chặng 0 (bù gốc)</strong> và cả <strong>4 chương năm học (HK1 + HK2)</strong> bám sát SGK Kết nối tri thức. Mọi chương đều <strong>mở tự do</strong> để em nhảy thẳng tới phần sắp kiểm tra.
        </p>
      </div>

      <div className="space-y-4">
        {FULL_CURRICULUM.map((ch) => {
          const mastery = chapterMastery[ch.id];
          return (
            <Card key={ch.id} className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="rounded-lg px-2.5 py-0.5 text-sm font-bold"
                      style={{ backgroundColor: ch.softBgVar, color: ch.accentVar }}
                    >
                      {ch.shortLabel}
                    </span>
                    <span className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-0.5 text-sm font-medium text-[var(--text-secondary)]">
                      {ch.semester}
                    </span>
                    {mastery && (
                      <span className="text-sm font-semibold text-[var(--text-secondary)]">
                        {mastery.percent === null ? mastery.label : `${mastery.percent}% · ${mastery.label}`}
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-bold text-[var(--text-primary)]">{ch.title}</h2>
                  <p className="text-sm text-[var(--text-secondary)]">{ch.subtitle}</p>
                </div>
                {ch.id !== 'ch0' && (
                  <Link
                    to={`/luyen?chapter=${ch.id}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3.5 text-base font-semibold text-[var(--text-primary)] hover:opacity-90"
                  >
                    <PenTool className="h-4 w-4" aria-hidden="true" />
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
                        className="flex min-h-[60px] items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3.5 py-2.5 hover:bg-[var(--bg-subtle)]"
                      >
                        <span className="min-w-0">
                          <span className="flex flex-wrap items-center gap-1.5 text-base font-semibold text-[var(--text-primary)]">
                            {isDone ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--color-success)]" aria-label="Đã xong" />
                            ) : (
                              <BookOpen className="h-4 w-4 shrink-0" style={{ color: ch.accentVar }} aria-hidden="true" />
                            )}
                            <span className="truncate">
                              {lesson.label}: {lesson.title}
                            </span>
                            {has7Steps && (
                              <span className="rounded bg-[var(--color-success-soft)] px-1.5 py-0.5 text-xs font-bold text-[var(--color-success)]">
                                7 bước
                              </span>
                            )}
                          </span>
                          <span className="block truncate pl-5 text-sm text-[var(--text-secondary)]">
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
