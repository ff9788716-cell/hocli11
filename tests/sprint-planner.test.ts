import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { VatLi11DB } from '@/lib/db';
import {
  buildSevenDaySprintPlan,
  loadSprintPlan,
  saveSprintPlan,
  toggleSprintTask,
  type SprintDailyMinutes,
  type SprintExamTarget,
} from '@/lib/sprint-planner';

describe('sprint-planner (7-day sprint)', () => {
  const targets: SprintExamTarget[] = [
    'giua-ki-1-2026',
    'cuoi-ki-1-2026',
    'giua-ki-2-2026',
    'cuoi-ki-2-2026',
  ];
  const minuteOpts: SprintDailyMinutes[] = [30, 45, 60];

  it('builds 7 days × 3 tasks with exact daily minute sums for all 4 exams', () => {
    for (const target of targets) {
      for (const mins of minuteOpts) {
        const plan = buildSevenDaySprintPlan({
          targetExamId: target,
          dailyMinutes: mins,
          startDateKey: '2026-12-26',
        });
        expect(plan.days).toHaveLength(7);
        expect(plan.days[0].dateKey).toBe('2026-12-26');
        expect(plan.days[6].dateKey).toBe('2027-01-01');
        for (const day of plan.days) {
          expect(day.tasks).toHaveLength(3);
          const sum = day.tasks.reduce((s, t) => s + t.minutes, 0);
          expect(sum).toBe(mins);
        }
      }
    }
  });

  it('injects top weak topic hint into Day 1 and Day 6 tasks', () => {
    const plan = buildSevenDaySprintPlan({
      targetExamId: 'cuoi-ki-1-2026',
      dailyMinutes: 45,
      weakTopicIds: ['c2-giao-thoa'],
    });
    expect(plan.days[0].tasks[2].subtitle).toContain('Ưu tiên bù');
    expect(plan.days[5].tasks[2].subtitle).toContain('Ưu tiên bù');
  });

  it('persists sprint plan and task toggles in IndexedDB', async () => {
    const testDb = new VatLi11DB(`sprint-test-${Math.random()}`);
    const plan = buildSevenDaySprintPlan({
      targetExamId: 'giua-ki-1-2026',
      dailyMinutes: 30,
    });
    await saveSprintPlan(testDb, plan);
    const loaded = await loadSprintPlan(testDb);
    expect(loaded?.targetExamId).toBe('giua-ki-1-2026');

    const afterCheck = await toggleSprintTask(testDb, 'd1-t1');
    expect(afterCheck?.completedTaskIds).toEqual(['d1-t1']);
    const afterUncheck = await toggleSprintTask(testDb, 'd1-t1');
    expect(afterUncheck?.completedTaskIds).toEqual([]);

    await testDb.delete();
  });
});
