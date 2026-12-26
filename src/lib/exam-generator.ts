import type { MatrixSlot, MockExamConfig, Question, QuestionType } from '@/content/schemas';
import { roundToDecimals } from './number-parse';

export type QuestionCompletionState = 'empty' | 'partial' | 'done';

export interface GeneratedExam {
  configId: string;
  title: string;
  durationMinutes: number;
  questions: Question[];
  totalPoints: number;
  levelBreakdown: { biet: number; hieu: number; van_dung: number };
  warnings: string[];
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
