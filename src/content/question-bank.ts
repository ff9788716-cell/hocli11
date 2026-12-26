import { MockExamConfigSchema, QuestionSchema, type MockExamConfig, type Question } from './schemas';
import { SEED_QUESTIONS } from './seed-questions';
import { GENERATED_EXAM_ONLY_QUESTIONS, GENERATED_PRACTICE_QUESTIONS } from './question-factory';
import {
  GENERATED_HK2_EXAM_ONLY_QUESTIONS,
  GENERATED_HK2_PRACTICE_QUESTIONS,
} from './question-factory-hk2';
import rawConfigs from './mock-exams/configs.json';

function dedupeQuestions(list: Question[]): Question[] {
  const seen = new Set<string>();
  const out: Question[] = [];
  for (const q of list) {
    if (seen.has(q.id)) {
      throw new Error(`Trùng ID câu hỏi trong question-bank: ${q.id}`);
    }
    seen.add(q.id);
    out.push(QuestionSchema.parse(q));
  }
  return out;
}

export const ALL_BUILTIN_QUESTIONS: Question[] = dedupeQuestions([
  ...SEED_QUESTIONS,
  ...GENERATED_PRACTICE_QUESTIONS,
  ...GENERATED_EXAM_ONLY_QUESTIONS,
  ...GENERATED_HK2_PRACTICE_QUESTIONS,
  ...GENERATED_HK2_EXAM_ONLY_QUESTIONS,
]);

export const PRACTICE_QUESTIONS: Question[] = ALL_BUILTIN_QUESTIONS.filter((q) => !q.examPoolOnly);
export const EXAM_ONLY_QUESTIONS: Question[] = ALL_BUILTIN_QUESTIONS.filter((q) => Boolean(q.examPoolOnly));

export const MOCK_EXAM_CONFIGS: MockExamConfig[] = (rawConfigs as unknown[]).map((cfg) =>
  MockExamConfigSchema.parse(cfg),
);
