// @ts-expect-error no @types/node in repo
import fs from 'node:fs';
// @ts-expect-error no @types/node in repo
import path from 'node:path';
// @ts-expect-error no @types/node in repo
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';

// @ts-expect-error no @types/node in repo
const ROOT = path.resolve(__dirname, '..');

function makeStorage() {
  const store = new Map<string, string>();
  return {
    get length() { return store.size; },
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, String(v)); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); }
  };
}

function loadHub() {
  const localStorage = makeStorage();
  const ctx: Record<string, any> = {
    console, Math, Date, Object, Array, Number, String, Boolean, RegExp, JSON,
    localStorage, isFinite, parseInt, setTimeout, clearTimeout, setInterval, clearInterval
  };
  ctx.globalThis = ctx;
  ctx.window = undefined;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'public', 'shared', 'hub.js'), 'utf8'), ctx, { filename: 'hub.js' });
  return { H: ctx.HUB11, localStorage };
}

describe('Hệ Sinh Thái Lớp 11 — HUB11 & Portal Hub', () => {
  it('contains zero decorative AI emojis across shared/ and portal/', () => {
    const files = [
      'public/shared/hub.js',
      'public/shared/print.css',
      'public/portal/index.html',
      'public/portal/style.css',
      'public/portal/app.js'
    ];
    for (const rel of files) {
      const text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      expect(text, rel).not.toMatch(/[🚀✨🔥💡🎉🤖⚠️✏️🚩]/u);
    }
  });

  it('has exact SGK syllabus counts for all 4 subjects', () => {
    const { H } = loadHub();
    expect(H.SYLLABUS.toan11.length).toBe(33);
    expect(H.SYLLABUS.vatli11.length).toBe(26);
    expect(H.SYLLABUS.hoahoc11.length).toBe(25);
    expect(H.SYLLABUS.tienganh11.length).toBe(14);
    expect(H.SUBJECTS.length).toBe(4);
    expect(H.COMBOS.length).toBe(5);
  });

  it('syncs global streak, targetExamDate, theme and fontScale cleanly', () => {
    const { H, localStorage } = loadHub();
    const s1 = H.touchGlobalStreak();
    expect(s1.count).toBe(1);
    const s2 = H.touchGlobalStreak();
    expect(s2.count).toBe(1);

    H.setTargetExamDate('2027-05-15');
    expect(H.getTargetExamDate()).toBe('2027-05-15');
    expect(localStorage.getItem('math11_kntt_exam_date')).toBe('"2027-05-15"');
    expect(localStorage.getItem('phys11_kntt_exam_date')).toBe('"2027-05-15"');
    expect(localStorage.getItem('chem11_kntt_exam_date')).toBe('"2027-05-15"');
    expect(localStorage.getItem('eng11_gs_exam_date')).toBe('"2027-05-15"');

    H.applyTheme('dark');
    expect(localStorage.getItem('hub11_global_theme')).toBe('dark');
    expect(localStorage.getItem('vatli11_theme')).toBe('dark');

    H.setFontScale('1.125');
    expect(localStorage.getItem('hub11_global_fontScale')).toBe('1.125');
    expect(localStorage.getItem('vatli11_font_scale')).toBe('1.125');
  });

  it('exports and restores all 5 ecosystem prefixes via a single JSON file', () => {
    const { H, localStorage } = loadHub();
    localStorage.setItem('hub11_global_streak', JSON.stringify({ count: 5, lastDate: '2026-12-31' }));
    localStorage.setItem('math11_kntt_done_lessons', JSON.stringify({ ch1_l1: true, ch1_l2: true }));
    localStorage.setItem('phys11_kntt_done_lessons', JSON.stringify({ p_ch1_b1: true }));
    localStorage.setItem('chem11_kntt_mistakes', JSON.stringify({ q1: { count: 1 } }));
    localStorage.setItem('eng11_gs_exam_history', JSON.stringify([{ score: 8.5 }]));
    localStorage.setItem('unrelated_key', 'should_not_export');

    const json = H.exportEcosystemJson();
    const parsed = JSON.parse(json);
    expect(parsed.app).toBe('hoc11_ecosystem');
    expect(parsed.keys.unrelated_key).toBeUndefined();
    expect(Object.keys(parsed.keys).length).toBe(5);

    // Check snapshots before clearing
    const snaps = H.getAllSnapshots();
    const math = snaps.find((s: any) => s.id === 'toan11');
    expect(math.doneLessons).toBe(2);
    expect(math.totalLessons).toBe(33);
    const eng = snaps.find((s: any) => s.id === 'tienganh11');
    expect(eng.latestScore).toBe(8.5);
    const chem = snaps.find((s: any) => s.id === 'hoahoc11');
    expect(chem.mistakeCount).toBe(1);

    // Restore into clean storage
    localStorage.clear();
    const res = H.importEcosystemJson(json);
    expect(res.ok).toBe(true);
    expect(res.count).toBe(5);
    expect(H.getGlobalStreak().count).toBe(5);
    expect(H.getSubjectSnapshot('toan11').doneLessons).toBe(2);
  });

  it('generates interleaved combo study schedules excluding completed lessons', () => {
    const { H, localStorage } = loadHub();
    localStorage.setItem('math11_kntt_done_lessons', JSON.stringify({ ch1_l1: true }));
    const plan = H.buildComboSchedule('A00', '');
    expect(plan.combo.id).toBe('A00');
    // 32 math + 26 phys + 25 chem = 83
    expect(plan.totalItems).toBe(83);
    expect(plan.days.length).toBeGreaterThan(0);
    // First day interleaves Toán, Lí, Hóa
    const firstSubjects = plan.days[0].items.slice(0, 3).map((x: any) => x.subjectId);
    expect(firstSubjects).toEqual(['toan11', 'vatli11', 'hoahoc11']);
    // Completed lesson ch1_l1 is excluded
    expect(plan.days.flatMap((d: any) => d.items).some((x: any) => x.id === 'ch1_l1')).toBe(false);
  });
});
