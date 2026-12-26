import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { TOPIC_LABELS } from '@/content/curriculum';
import { db } from '@/lib/db';
import {
  buildSevenDaySprintPlan,
  loadSprintPlan,
  saveSprintPlan,
  toggleSprintTask,
  type SprintDailyMinutes,
  type SprintExamTarget,
  type SprintPlan,
} from '@/lib/sprint-planner';

const EXAM_OPTIONS: { id: SprintExamTarget; label: string; sub: string }[] = [
  { id: 'giua-ki-1-2026', label: 'Giữa kì I', sub: 'Ch.1 Dao động' },
  { id: 'cuoi-ki-1-2026', label: 'Cuối kì I', sub: 'Ch.2 Sóng' },
  { id: 'giua-ki-2-2026', label: 'Giữa kì II', sub: 'Ch.3 Điện trường' },
  { id: 'cuoi-ki-2-2026', label: 'Cuối kì II', sub: 'Ch.4 Dòng điện' },
];

const MINUTE_OPTIONS: SprintDailyMinutes[] = [30, 45, 60];

export function Sprint7DaysPage() {
  const [targetExamId, setTargetExamId] = useState<SprintExamTarget>('cuoi-ki-1-2026');
  const [dailyMinutes, setDailyMinutes] = useState<SprintDailyMinutes>(45);
  const [plan, setPlan] = useState<SprintPlan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void loadSprintPlan(db).then((saved) => {
      if (saved) {
        setPlan(saved);
        setTargetExamId(saved.targetExamId);
        setDailyMinutes(saved.dailyMinutes);
      }
      setLoading(false);
    });
  }, []);

  const handleGenerate = async () => {
    const attempts = await db.attempts.toArray();
    const wrongByTopic: Record<string, number> = {};
    for (const a of attempts) {
      if (!a.isCorrect) {
        wrongByTopic[a.topicId] = (wrongByTopic[a.topicId] ?? 0) + 1;
      }
    }
    const weakTopicIds = Object.entries(wrongByTopic)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([t]) => t);

    const created = buildSevenDaySprintPlan({
      targetExamId,
      dailyMinutes,
      weakTopicIds,
    });
    await saveSprintPlan(db, created);
    setPlan(created);
  };

  const handleToggle = async (taskId: string) => {
    const updated = await toggleSprintTask(db, taskId);
    if (updated) setPlan(updated);
  };

  const totalTasks = plan ? plan.days.reduce((sum, d) => sum + d.tasks.length, 0) : 21;
  const doneCount = plan ? plan.completedTaskIds.length : 0;
  const pct = totalTasks > 0 ? Math.round((doneCount / totalTasks) * 100) : 0;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Chế độ cấp tốc 7 ngày
        </h1>
        <p className="mt-1 text-base text-[var(--text-secondary)]">
          Tự lập lịch 7 ngày × 3 nhiệm vụ ngắn dựa trên kì thi mục tiêu, quỹ thời gian mỗi ngày và các chủ đề em hay sai (lưu offline trên máy).
        </p>
      </div>

      {/* Configurator */}
      <Card className="space-y-4">
        <div className="space-y-2">
          <div className="text-sm font-bold text-[var(--text-primary)]">1. Chọn kì thi sắp tới</div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {EXAM_OPTIONS.map((opt) => {
              const active = targetExamId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTargetExamId(opt.id)}
                  aria-pressed={active}
                  className={`min-h-[56px] rounded-xl border p-2.5 text-left ${
                    active
                      ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                      : 'border-[var(--border)] bg-[var(--bg-page)] text-[var(--text-primary)]'
                  }`}
                >
                  <span className="block text-base font-bold">{opt.label}</span>
                  <span className="block text-xs text-[var(--text-secondary)]">{opt.sub}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-sm font-bold text-[var(--text-primary)]">2. Thời gian học mỗi ngày</div>
          <div className="grid grid-cols-3 gap-2">
            {MINUTE_OPTIONS.map((m) => {
              const active = dailyMinutes === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setDailyMinutes(m)}
                  aria-pressed={active}
                  className={`min-h-[44px] rounded-xl border px-3 text-base font-bold ${
                    active
                      ? 'border-[var(--accent-ch2)] bg-[var(--accent-ch2-soft)] text-[var(--accent-ch2)]'
                      : 'border-[var(--border)] bg-[var(--bg-page)] text-[var(--text-primary)]'
                  }`}
                >
                  {m} phút
                </button>
              );
            })}
          </div>
        </div>

        <Button fullWidth onClick={() => void handleGenerate()}>
          <Sparkles className="h-5 w-5" aria-hidden="true" />
          <span>{plan ? 'Tạo lại lịch 7 ngày' : 'Tạo lịch 7 ngày'}</span>
        </Button>
      </Card>

      {loading ? (
        <Card>
          <p className="text-base text-[var(--text-secondary)]">Đang tải lịch học...</p>
        </Card>
      ) : !plan ? (
        <Card className="space-y-2 text-center">
          <CalendarCheck className="mx-auto h-9 w-9 text-[var(--accent-ch1)]" aria-hidden="true" />
          <p className="text-lg font-bold text-[var(--text-primary)]">Chưa có lịch cấp tốc nào</p>
          <p className="text-base text-[var(--text-secondary)]">
            Chọn kì thi và số phút mỗi ngày phía trên rồi bấm <strong>Tạo lịch 7 ngày</strong>.
          </p>
        </Card>
      ) : (
        <>
          {/* Progress Summary */}
          <Card className="space-y-3 border-[var(--accent-ch1)]/50">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-semibold text-[var(--text-secondary)]">
                  Tiến độ lịch {EXAM_OPTIONS.find((o) => o.id === plan.targetExamId)?.label} · {plan.dailyMinutes}p/ngày
                </div>
                <div className="text-xl font-bold text-[var(--text-primary)]">
                  Hoàn thành {doneCount}/{totalTasks} nhiệm vụ ({pct}%)
                </div>
              </div>
              <Button variant="secondary" onClick={() => void handleGenerate()}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Tạo lại</span>
              </Button>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]" aria-hidden="true">
              <div
                className="h-full rounded-full bg-[var(--color-success)] transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
            {plan.weakTopicIds.length > 0 && (
              <p className="text-sm text-[var(--text-secondary)]">
                Chủ đề yếu đang ưu tiên bù:{' '}
                <strong>{plan.weakTopicIds.map((id) => TOPIC_LABELS[id] ?? id).join(', ')}</strong>.
              </p>
            )}
          </Card>

          {/* 7 Days List */}
          <div className="space-y-3">
            {plan.days.map((day) => {
              const dayDone = day.tasks.filter((t) => plan.completedTaskIds.includes(t.id)).length;
              return (
                <Card key={day.dayNumber} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--accent-ch1)]">
                        {dayDone === day.tasks.length && (
                          <CheckCircle2 className="h-4 w-4 text-[var(--color-success)]" aria-hidden="true" />
                        )}
                        Ngày {day.dayNumber} · {day.dateKey}
                      </span>
                      <h2 className="text-lg font-bold text-[var(--text-primary)]">{day.focusTitle}</h2>
                    </div>
                    <span className="rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1 text-sm font-bold text-[var(--text-secondary)]">
                      {dayDone}/{day.tasks.length}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {day.tasks.map((task) => {
                      const checked = plan.completedTaskIds.includes(task.id);
                      return (
                        <div
                          key={task.id}
                          className={`flex items-start gap-2.5 rounded-xl border p-2.5 ${
                            checked
                              ? 'border-[var(--color-success)]/60 bg-[var(--color-success-soft)]'
                              : 'border-[var(--border)] bg-[var(--bg-page)]'
                          }`}
                        >
                          <label className="flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => void handleToggle(task.id)}
                              aria-label={`Đánh dấu xong: ${task.title}`}
                              className="h-5 w-5 accent-[var(--color-success)]"
                            />
                          </label>
                          <div className="min-w-0 flex-1 py-1">
                            <div className={`text-base font-bold ${checked ? 'line-through opacity-80' : ''} text-[var(--text-primary)]`}>
                              {task.title}
                            </div>
                            <div className="text-sm text-[var(--text-secondary)]">
                              <span className="mr-2 font-semibold text-[var(--accent-ch2)]">{task.minutes}p</span>
                              {task.subtitle}
                            </div>
                          </div>
                          <Link
                            to={task.to}
                            aria-label={`Mở ${task.title}`}
                            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-card)] text-[var(--accent-ch1)]"
                          >
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
