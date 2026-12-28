import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, PenTool } from 'lucide-react';
import { Card } from '@/components/Card';
import { GRAMMAR_TOPICS } from '@/subjects/anh11/data/grammar-phonetics';
import {
  ENGLISH_FOUNDATION_LESSONS,
  ENGLISH_UNITS,
  TOTAL_ENGLISH_LESSONS_COUNT,
} from '@/subjects/anh11/data/lessons';
import { useEnglishProgress } from '@/subjects/anh11/db';

type FilterTab = 'all' | 'base' | 'hk1' | 'hk2';

const TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'base', label: 'Bù gốc' },
  { id: 'hk1', label: 'HK I' },
  { id: 'hk2', label: 'HK II' },
];

export function EnglishRoadmapPage() {
  const [tab, setTab] = useState<FilterTab>('all');
  const { completedLessons } = useEnglishProgress();

  const showBase = tab === 'all' || tab === 'base';
  const showHk1 = tab === 'all' || tab === 'hk1';
  const showHk2 = tab === 'all' || tab === 'hk2';

  const hk1Units = ENGLISH_UNITS.filter((u) => u.semester === 1);
  const hk2Units = ENGLISH_UNITS.filter((u) => u.semester === 2);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Lộ trình cả năm ({TOTAL_ENGLISH_LESSONS_COUNT} bài)
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Chặng 0 bù gốc (5 bài) + trọn bộ 10 Units Tiếng Anh 11 Global Success (HK I &amp; HK II). Đã xong{' '}
          <strong>{completedLessons.size}/{TOTAL_ENGLISH_LESSONS_COUNT}</strong> bài.
        </p>
      </div>

      {/* Segmented Filter */}
      <div
        className="grid grid-cols-4 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1"
        role="tablist"
        aria-label="Lọc lộ trình Tiếng Anh 11"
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

      {/* Chặng 0: Bù gốc */}
      {showBase && (
        <Card className="space-y-3">
          <div>
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-bold text-[var(--text-secondary)]">
                Chặng 0
              </span>
              <span className="rounded-lg border border-[var(--border-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                Nền tảng chống mất gốc
              </span>
            </div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">Bù gốc Tiếng Anh 11</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              5 bài ngắn giúp nhận diện từ loại, thì, chủ động/bị động, phát âm và từ nối trước khi vào Units.
            </p>
          </div>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {ENGLISH_FOUNDATION_LESSONS.map((lesson) => {
              const done = completedLessons.has(lesson.id);
              return (
                <li key={lesson.id}>
                  <Link
                    to={`/anh/hoc/${lesson.id}`}
                    className="flex min-h-[60px] items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 transition-colors hover:border-[var(--accent-ch1)]"
                  >
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--color-success)]" aria-label="Đã xong" />
                        ) : (
                          <BookOpen className="h-4 w-4 shrink-0 text-[var(--accent-ch1)]" aria-hidden="true" />
                        )}
                        <span className="truncate">
                          0.{lesson.order}: {lesson.title}
                        </span>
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
      )}

      {/* HK I */}
      {showHk1 && (
        <UnitSection
          badge="HK I"
          title="Học kì I · Units 1–5"
          subtitle="Sống khỏe, Khoảng cách thế hệ, Thành phố tương lai, ASEAN & Nóng lên toàn cầu."
          units={hk1Units}
          completedLessons={completedLessons}
        />
      )}

      {/* HK II */}
      {showHk2 && (
        <UnitSection
          badge="HK II"
          title="Học kì II · Units 6–10"
          subtitle="Bảo tồn di sản, Lựa chọn sau THPT, Tự lập, Vấn đề xã hội & Hệ sinh thái."
          units={hk2Units}
          completedLessons={completedLessons}
        />
      )}
    </div>
  );
}

function UnitSection({
  badge,
  title,
  subtitle,
  units,
  completedLessons,
}: {
  badge: string;
  title: string;
  subtitle: string;
  units: typeof ENGLISH_UNITS;
  completedLessons: Set<string>;
}) {
  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="rounded-lg bg-[var(--accent-ch1-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent-ch1)]">
            {badge}
          </span>
          <h2 className="mt-1 text-lg font-bold text-[var(--text-primary)]">{title}</h2>
          <p className="text-xs text-[var(--text-secondary)]">{subtitle}</p>
        </div>
        <Link
          to="/anh/luyen"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent-ch1)]"
        >
          <PenTool className="h-4 w-4 text-[var(--accent-ch1)]" aria-hidden="true" />
          <span>Luyện tập</span>
        </Link>
      </div>

      <ul className="space-y-2.5">
        {units.map((u) => {
          const done = completedLessons.has(u.id);
          const grammarNames = u.grammarTopicIds
            .map((gid) => GRAMMAR_TOPICS.find((g) => g.id === gid)?.short)
            .filter(Boolean);
          return (
            <li key={u.id}>
              <Link
                to={`/anh/hoc/${u.id}`}
                className="flex min-h-[68px] items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5 transition-colors hover:border-[var(--accent-ch1)]"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--color-success)]" aria-label="Đã xong" />
                    ) : (
                      <span className="rounded-md bg-[var(--accent-ch1-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent-ch1)]">
                        Unit {u.order}
                      </span>
                    )}
                    <span lang="en" className="text-sm font-bold text-[var(--text-primary)]">
                      {u.title}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)]">({u.titleVi})</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {grammarNames.map((gn) => (
                      <span
                        key={gn}
                        className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]"
                      >
                        {gn}
                      </span>
                    ))}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
