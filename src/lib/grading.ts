import type { Question, TfScoringMode } from '@/content/schemas';
import { parseNumberInput, roundToDecimals } from './number-parse';

export const TF_LADDER_RATIO = [0, 0.1, 0.25, 0.5, 1.0] as const;

export interface GradeQuestionResult {
  isCorrect: boolean;
  earned: number;
  maxPoints: number;
  correctCount?: number;
  statementResults?: [boolean, boolean, boolean, boolean];
  exceedsMaxChars?: boolean;
  parseError?: string;
}

export function getDefaultQuestionPoints(type: Question['type']): number {
  switch (type) {
    case 'multiple_choice':
      return 0.25;
    case 'true_false':
      return 1.0;
    case 'short_answer':
      return 0.5;
    case 'essay':
      return 1.5;
  }
}

export function computeTrueFalsePoints(
  correctCount: number,
  maxPoints = 1.0,
  tfScoring: TfScoringMode = 'bac_thang',
): number {
  const clamped = Math.max(0, Math.min(4, correctCount));
  if (tfScoring === 'deu') {
    return roundToDecimals((clamped / 4) * maxPoints, 4);
  }
  return roundToDecimals(TF_LADDER_RATIO[clamped] * maxPoints, 4);
}

export function gradeQuestion(
  question: Question,
  userAnswer: unknown,
  options?: { tfScoring?: TfScoringMode; points?: number; maxChars?: number },
): GradeQuestionResult {
  const tfScoring = options?.tfScoring ?? 'bac_thang';
  const maxPoints = options?.points ?? getDefaultQuestionPoints(question.type);

  if (question.type === 'multiple_choice') {
    const isCorrect = typeof userAnswer === 'string' && userAnswer === question.correctAnswer;
    return { isCorrect, earned: isCorrect ? maxPoints : 0, maxPoints };
  }

  if (question.type === 'true_false') {
    const expected = question.correctAnswer as [boolean, boolean, boolean, boolean];
    const actual = Array.isArray(userAnswer) ? userAnswer : [null, null, null, null];
    const statementResults: [boolean, boolean, boolean, boolean] = [
      actual[0] === expected[0],
      actual[1] === expected[1],
      actual[2] === expected[2],
      actual[3] === expected[3],
    ];
    const correctCount = statementResults.filter(Boolean).length;
    const earned = computeTrueFalsePoints(correctCount, maxPoints, tfScoring);
    return {
      isCorrect: correctCount === 4,
      earned,
      maxPoints,
      correctCount,
      statementResults,
    };
  }

  if (question.type === 'short_answer') {
    const expected = question.correctAnswer as number;
    const maxChars = options?.maxChars ?? question.rounding?.maxChars;
    const parsed = parseNumberInput(String(userAnswer ?? ''), maxChars);
    if (!parsed.ok) {
      return {
        isCorrect: false,
        earned: 0,
        maxPoints,
        exceedsMaxChars: parsed.exceedsMaxChars,
        parseError: parsed.error,
      };
    }

    let isCorrect = false;
    if (question.rounding) {
      const roundedUser = roundToDecimals(parsed.value, question.rounding.decimals);
      const roundedExp = roundToDecimals(expected, question.rounding.decimals);
      const tol = question.rounding.tolerance ?? 1e-9;
      isCorrect = Math.abs(roundedUser - roundedExp) <= tol || Math.abs(parsed.value - expected) <= tol;
    } else {
      isCorrect = Math.abs(parsed.value - expected) <= 0.01;
    }

    return {
      isCorrect,
      earned: isCorrect ? maxPoints : 0,
      maxPoints,
      exceedsMaxChars: parsed.exceedsMaxChars,
    };
  }

  // essay: user self-grades using rubric checkboxes ({ [label]: boolean })
  const rubric = question.rubric ?? [];
  const totalRubricMax = rubric.reduce((sum, r) => sum + r.points, 0) || maxPoints;
  const checkedMap =
    userAnswer && typeof userAnswer === 'object' && !Array.isArray(userAnswer)
      ? (userAnswer as Record<string, boolean>)
      : {};
  let earned = 0;
  for (const item of rubric) {
    if (checkedMap[item.label]) earned += item.points;
  }
  earned = roundToDecimals(earned, 2);
  return {
    isCorrect: earned >= totalRubricMax - 1e-9,
    earned,
    maxPoints: roundToDecimals(totalRubricMax, 2),
  };
}

export interface GradeExamResult {
  machineScore: number;
  selfGradedScore: number;
  totalScore: number;
  maxMachineScore: number;
  maxSelfGradedScore: number;
  maxTotalScore: number;
  byTopic: Record<string, { earned: number; max: number }>;
  details: Record<string, GradeQuestionResult>;
}

export function gradeExam(
  questions: Question[],
  answers: Record<string, unknown>,
  options?: { tfScoring?: TfScoringMode; shortAnswerMaxChars?: number; shortAnswerPoints?: number },
): GradeExamResult {
  let machineScore = 0;
  let selfGradedScore = 0;
  let maxMachineScore = 0;
  let maxSelfGradedScore = 0;
  const byTopic: Record<string, { earned: number; max: number }> = {};
  const details: Record<string, GradeQuestionResult> = {};

  for (const q of questions) {
    const res = gradeQuestion(q, answers[q.id], {
      tfScoring: options?.tfScoring ?? 'bac_thang',
      maxChars: options?.shortAnswerMaxChars,
      points:
        q.type === 'short_answer' && options?.shortAnswerPoints !== undefined
          ? options.shortAnswerPoints
          : undefined,
    });
    details[q.id] = res;

    if (q.type === 'essay') {
      selfGradedScore += res.earned;
      maxSelfGradedScore += res.maxPoints;
    } else {
      machineScore += res.earned;
      maxMachineScore += res.maxPoints;
    }

    if (!byTopic[q.topicId]) byTopic[q.topicId] = { earned: 0, max: 0 };
    byTopic[q.topicId].earned = roundToDecimals(byTopic[q.topicId].earned + res.earned, 2);
    byTopic[q.topicId].max = roundToDecimals(byTopic[q.topicId].max + res.maxPoints, 2);
  }

  machineScore = roundToDecimals(machineScore, 2);
  selfGradedScore = roundToDecimals(selfGradedScore, 2);
  maxMachineScore = roundToDecimals(maxMachineScore, 2);
  maxSelfGradedScore = roundToDecimals(maxSelfGradedScore, 2);

  return {
    machineScore,
    selfGradedScore,
    totalScore: roundToDecimals(machineScore + selfGradedScore, 2),
    maxMachineScore,
    maxSelfGradedScore,
    maxTotalScore: roundToDecimals(maxMachineScore + maxSelfGradedScore, 2),
    byTopic,
    details,
  };
}
