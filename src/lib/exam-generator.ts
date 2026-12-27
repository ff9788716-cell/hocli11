import type { ChapterId, MatrixSlot, MockExamConfig, Question, QuestionType } from '@/content/schemas';
import { FULL_CURRICULUM } from '@/content/curriculum';
import { roundToDecimals } from './number-parse';
import { generateParametricPoolForChapters } from './parametric-engine';

export type QuestionCompletionState = 'empty' | 'partial' | 'done';
export type CustomExamPreset = 'standard_45' | 'thpt_50' | 'quick_15';

export interface GeneratedExam {
  configId: string;
  title: string;
  durationMinutes: number;
  questions: Question[];
  totalPoints: number;
  levelBreakdown: { biet: number; hieu: number; van_dung: number };
  warnings: string[];
  shortAnswerPoints?: number;
  shortAnswerMaxChars?: number;
}

const SECTION_ORDER: Record<QuestionType, number> = {
  multiple_choice: 0,
  true_false: 1,
  short_answer: 2,
  essay: 3,
};

function sortByPriority(candidates: Question[], configId: string): Question[] {
  return [...candidates].sort((a, b) => {
    const aMatchesExam = a.examPoolOnly && a.id.includes(configId) ? 2 : a.examPoolOnly ? 1 : 0;
    const bMatchesExam = b.examPoolOnly && b.id.includes(configId) ? 2 : b.examPoolOnly ? 1 : 0;
    if (bMatchesExam !== aMatchesExam) return bMatchesExam - aMatchesExam;
    return a.id.localeCompare(b.id);
  });
}

function slotLevelPoints(slot: MatrixSlot): { biet: number; hieu: number; van_dung: number } {
  const out = { biet: 0, hieu: 0, van_dung: 0 };
  const total = slot.count * slot.pointsPerItem;

  if (slot.type === 'true_false' && slot.statementLevels) {
    const perSt = slot.pointsPerItem / 4;
    for (let i = 0; i < slot.count; i++) {
      for (const lvl of slot.statementLevels) {
        out[lvl] += perSt;
      }
    }
    return out;
  }

  if (slot.type === 'essay' && slot.partLevels && slot.partLevels.length > 0) {
    const perPart = slot.pointsPerItem / slot.partLevels.length;
    for (let i = 0; i < slot.count; i++) {
      for (const lvl of slot.partLevels) {
        out[lvl] += perPart;
      }
    }
    return out;
  }

  out[slot.difficulty] += total;
  return out;
}

export function buildExamFromConfig(config: MockExamConfig, pool: Question[]): GeneratedExam {
  const usedIds = new Set<string>();
  const picked: Question[] = [];
  const warnings: string[] = [];
  let totalPoints = 0;
  const levelBreakdown = { biet: 0, hieu: 0, van_dung: 0 };

  for (const slot of config.matrixSlots) {
    totalPoints += slot.count * slot.pointsPerItem;
    const lv = slotLevelPoints(slot);
    levelBreakdown.biet += lv.biet;
    levelBreakdown.hieu += lv.hieu;
    levelBreakdown.van_dung += lv.van_dung;

    // 1. Exact match: topicId + type + difficulty (prefer examPoolOnly matching configId)
    let available = sortByPriority(
      pool.filter(
        (q) =>
          !usedIds.has(q.id) &&
          q.topicId === slot.topicId &&
          q.type === slot.type &&
          q.difficulty === slot.difficulty,
      ),
      config.id,
    );

    const chosen: Question[] = available.slice(0, slot.count);

    // 2. Fallback: same topicId + type, any difficulty
    if (chosen.length < slot.count) {
      const missing = slot.count - chosen.length;
      const pickedSet = new Set(chosen.map((q) => q.id));
      const fallbackTopic = sortByPriority(
        pool.filter(
          (q) =>
            !usedIds.has(q.id) &&
            !pickedSet.has(q.id) &&
            q.topicId === slot.topicId &&
            q.type === slot.type,
        ),
        config.id,
      ).slice(0, missing);
      if (fallbackTopic.length > 0) {
        warnings.push(
          `Ô [${slot.topicId} · ${slot.type} · ${slot.difficulty}] thiếu ${missing} câu đúng mức độ, đã lấy tạm ${fallbackTopic.length} câu cùng chủ đề.`,
        );
        chosen.push(...fallbackTopic);
      }
    }

    // 3. Fallback: same type anywhere in pool
    if (chosen.length < slot.count) {
      const missing = slot.count - chosen.length;
      const pickedSet = new Set(chosen.map((q) => q.id));
      const fallbackType = sortByPriority(
        pool.filter(
          (q) => !usedIds.has(q.id) && !pickedSet.has(q.id) && q.type === slot.type,
        ),
        config.id,
      ).slice(0, missing);
      if (fallbackType.length > 0) {
        warnings.push(
          `Ô [${slot.topicId} · ${slot.type} · ${slot.difficulty}] thiếu ${missing} câu cùng chủ đề, đã lấy tạm ${fallbackType.length} câu cùng dạng bài.`,
        );
        chosen.push(...fallbackType);
      }
    }

    if (chosen.length < slot.count) {
      warnings.push(
        `Không đủ câu hỏi cho ô [${slot.topicId} · ${slot.type} · ${slot.difficulty}]: cần ${slot.count}, lấy được ${chosen.length}.`,
      );
    }

    for (const q of chosen) {
      usedIds.add(q.id);
      picked.push(q);
    }
  }

  // Order by exam section: Multiple Choice -> True/False -> Short Answer -> Essay
  picked.sort((a, b) => SECTION_ORDER[a.type] - SECTION_ORDER[b.type]);

  return {
    configId: config.id,
    title: config.title,
    durationMinutes: config.durationMinutes,
    questions: picked,
    totalPoints: roundToDecimals(totalPoints, 2),
    levelBreakdown: {
      biet: roundToDecimals(levelBreakdown.biet, 2),
      hieu: roundToDecimals(levelBreakdown.hieu, 2),
      van_dung: roundToDecimals(levelBreakdown.van_dung, 2),
    },
    warnings,
  };
}

/**
 * Determine completion state of a question for the 4-state Mock Exam Question Palette.
 * `true_false` with 1..3 answered statements returns `'partial'` ("Làm dở").
 */
export function getQuestionCompletionState(
  question: Question,
  answer: unknown,
): QuestionCompletionState {
  if (answer === undefined || answer === null) return 'empty';

  if (question.type === 'multiple_choice') {
    return typeof answer === 'string' && ['A', 'B', 'C', 'D'].includes(answer) ? 'done' : 'empty';
  }

  if (question.type === 'true_false') {
    if (!Array.isArray(answer)) return 'empty';
    const answeredCount = answer.slice(0, 4).filter((v) => v === true || v === false).length;
    if (answeredCount === 0) return 'empty';
    if (answeredCount < 4) return 'partial';
    return 'done';
  }

  if (question.type === 'short_answer') {
    return String(answer).trim().length > 0 ? 'done' : 'empty';
  }

  // essay: stored as draft text string or rubric checkbox map
  if (typeof answer === 'string') {
    return answer.trim().length > 0 ? 'done' : 'empty';
  }
  if (answer && typeof answer === 'object' && !Array.isArray(answer)) {
    const vals = Object.values(answer as Record<string, boolean>);
    const checked = vals.filter(Boolean).length;
    if (checked === 0) return 'empty';
    const total = question.rubric?.length ?? vals.length;
    return checked >= total ? 'done' : 'partial';
  }

  return 'empty';
}

function seededShuffle<T>(items: T[], seed: number): T[] {
  const out = [...items];
  let s = (Math.abs(Math.floor(seed)) >>> 0) || 1;
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function chaptersForConfig(config: MockExamConfig): ChapterId[] {
  const topicToChapter = new Map<string, ChapterId>();
  for (const ch of FULL_CURRICULUM) {
    for (const l of ch.lessons) {
      topicToChapter.set(l.topicId, ch.id);
    }
  }
  const chapters = new Set<ChapterId>();
  for (const slot of config.matrixSlots) {
    chapters.add(topicToChapter.get(slot.topicId) ?? 'ch1');
  }
  return Array.from(chapters);
}

/**
 * Generates a brand-new randomized exam matching `config.matrixSlots`,
 * prioritizing freshly generated parametric questions (changed numbers) so
 * students can click "Tạo đề mới" infinitely without memorizing answers.
 */
export function buildFreshRandomExam(
  config: MockExamConfig,
  basePool: Question[],
  seed = Date.now(),
): GeneratedExam {
  const chapters = chaptersForConfig(config);
  const perTemplate = chapters.length === 1 ? 8 : chapters.length === 2 ? 4 : 3;
  const freshParametric = generateParametricPoolForChapters(chapters, seed, perTemplate);
  const shuffledFresh = seededShuffle(freshParametric, seed + 17);
  const shuffledBase = seededShuffle(
    basePool.filter((q) => !q.id.startsWith('gen-')),
    seed + 53,
  );
  // Deduplicate by ID (keep fresh parametric first)
  const usedIds = new Set<string>();
  const picked: Question[] = [];
  const warnings: string[] = [];
  let totalPoints = 0;
  const levelBreakdown = { biet: 0, hieu: 0, van_dung: 0 };

  const orderedPool = [...shuffledFresh, ...shuffledBase];

  const takeMatching = (
    count: number,
    predicate: (q: Question) => boolean,
    preferFresh = true,
  ): Question[] => {
    const out: Question[] = [];
    const primary = preferFresh ? shuffledFresh : orderedPool;
    const secondary = preferFresh ? orderedPool : shuffledBase;
    for (const src of [primary, secondary]) {
      for (const q of src) {
        if (out.length >= count) break;
        if (usedIds.has(q.id)) continue;
        if (predicate(q)) {
          usedIds.add(q.id);
          out.push(q);
        }
      }
    }
    return out;
  };

  for (const slot of config.matrixSlots) {
    const saPts =
      slot.type === 'short_answer' && config.shortAnswerPoints !== undefined
        ? config.shortAnswerPoints
        : slot.pointsPerItem;
    totalPoints += slot.count * saPts;
    const lv = slotLevelPoints({ ...slot, pointsPerItem: saPts });
    levelBreakdown.biet += lv.biet;
    levelBreakdown.hieu += lv.hieu;
    levelBreakdown.van_dung += lv.van_dung;

    const chosen: Question[] = [];

    // 1. Same topicId + type + difficulty (fresh parametric first)
    chosen.push(
      ...takeMatching(
        slot.count - chosen.length,
        (q) => q.topicId === slot.topicId && q.type === slot.type && q.difficulty === slot.difficulty,
        slot.type !== 'essay',
      ),
    );

    // 2. Same topicId + type, any difficulty
    if (chosen.length < slot.count) {
      chosen.push(
        ...takeMatching(
          slot.count - chosen.length,
          (q) => q.topicId === slot.topicId && q.type === slot.type,
          slot.type !== 'essay',
        ),
      );
    }

    // 3. Same chapter + type (keeps exam scoped to selected chapters!)
    if (chosen.length < slot.count) {
      const chSet = new Set(chapters);
      chosen.push(
        ...takeMatching(
          slot.count - chosen.length,
          (q) => chSet.has(q.chapter) && q.type === slot.type,
          slot.type !== 'essay',
        ),
      );
    }

    // 4. Same type anywhere
    if (chosen.length < slot.count) {
      chosen.push(
        ...takeMatching(slot.count - chosen.length, (q) => q.type === slot.type, false),
      );
    }

    if (chosen.length < slot.count) {
      warnings.push(
        `Không đủ câu hỏi cho ô [${slot.topicId} · ${slot.type}]: cần ${slot.count}, lấy được ${chosen.length}.`,
      );
    }

    picked.push(...chosen);
  }

  picked.sort((a, b) => SECTION_ORDER[a.type] - SECTION_ORDER[b.type]);

  return {
    configId: config.id,
    title: `${config.title} · Mã đề #${String(Math.abs(Math.floor(seed)) % 900 + 100)}`,
    durationMinutes: config.durationMinutes,
    questions: picked,
    totalPoints: roundToDecimals(totalPoints, 2),
    levelBreakdown: {
      biet: roundToDecimals(levelBreakdown.biet, 2),
      hieu: roundToDecimals(levelBreakdown.hieu, 2),
      van_dung: roundToDecimals(levelBreakdown.van_dung, 2),
    },
    warnings,
    shortAnswerPoints: config.shortAnswerPoints,
    shortAnswerMaxChars: config.shortAnswerMaxChars,
  };
}

export function buildCustomRandomExam(params: {
  chapters: ChapterId[];
  preset: CustomExamPreset;
  basePool: Question[];
  seed?: number;
}): GeneratedExam {
  const seed = params.seed ?? Date.now();
  const chapters: ChapterId[] = params.chapters.length ? params.chapters : ['ch1', 'ch2'];
  const chapterNames: Record<ChapterId, string> = {
    ch0: 'Chặng 0',
    ch1: 'Ch.1 Dao động',
    ch2: 'Ch.2 Sóng',
    ch3: 'Ch.3 Điện trường',
    ch4: 'Ch.4 Dòng điện',
  };
  const scopeLabel =
    chapters.length === 4 && ['ch1', 'ch2', 'ch3', 'ch4'].every((c) => chapters.includes(c as ChapterId))
      ? 'Cả năm'
      : chapters.map((c) => chapterNames[c]).join(' + ');

  const topicPool = FULL_CURRICULUM.filter((c) => chapters.includes(c.id)).flatMap((c) =>
    c.lessons.map((l) => l.topicId),
  );
  const pickTopic = (idx: number) => topicPool[idx % topicPool.length] ?? 'c1-dddh';

  const makeSlots = (
    type: QuestionType,
    total: number,
    pointsPerItem: number,
    difficulties: ('biet' | 'hieu' | 'van_dung')[],
  ): MatrixSlot[] =>
    Array.from({ length: total }, (_, i) => {
      const slot: MatrixSlot = {
        topicId: pickTopic(i),
        type,
        difficulty: difficulties[i % difficulties.length],
        count: 1,
        pointsPerItem,
      };
      if (type === 'true_false') {
        slot.statementLevels = ['biet', 'hieu', 'hieu', 'van_dung'];
      }
      if (type === 'essay') {
        slot.partLabels = [`${i + 1}a`, `${i + 1}b`, `${i + 1}c`];
        slot.partLevels = ['biet', 'hieu', 'van_dung'];
      }
      return slot;
    });

  let cfg: MockExamConfig;
  if (params.preset === 'thpt_50') {
    cfg = {
      id: `custom-thpt-${chapters.join('-')}`,
      title: `Đề Kiểu TN THPT (${scopeLabel} · 50p)`,
      durationMinutes: 50,
      tfScoring: 'bac_thang',
      shortAnswerMaxChars: 4,
      shortAnswerPoints: 0.25,
      matrixSlots: [
        ...makeSlots('multiple_choice', 18, 0.25, ['biet', 'biet', 'hieu', 'van_dung']),
        ...makeSlots('true_false', 4, 1.0, ['hieu']),
        ...makeSlots('short_answer', 6, 0.25, ['hieu', 'van_dung']),
      ],
    };
  } else if (params.preset === 'quick_15') {
    cfg = {
      id: `custom-15p-${chapters.join('-')}`,
      title: `Đề nhanh 15 phút (${scopeLabel})`,
      durationMinutes: 15,
      tfScoring: 'bac_thang',
      matrixSlots: [
        ...makeSlots('multiple_choice', 8, 0.25, ['biet', 'hieu']),
        ...makeSlots('true_false', 1, 1.0, ['hieu']),
        ...makeSlots('short_answer', 4, 0.5, ['hieu', 'van_dung']),
      ],
    };
  } else {
    cfg = {
      id: `custom-45p-${chapters.join('-')}`,
      title: `Đề 45 phút (${scopeLabel})`,
      durationMinutes: 45,
      tfScoring: 'bac_thang',
      matrixSlots: [
        ...makeSlots('multiple_choice', 12, 0.25, ['biet', 'biet', 'hieu', 'van_dung']),
        ...makeSlots('true_false', 2, 1.0, ['hieu']),
        ...makeSlots('short_answer', 4, 0.5, ['hieu', 'van_dung']),
        ...makeSlots('essay', 2, 1.5, ['hieu']),
      ],
    };
  }

  return buildFreshRandomExam(cfg, params.basePool, seed);
}
