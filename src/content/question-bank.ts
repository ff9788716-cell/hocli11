import { MockExamConfigSchema, QuestionSchema, type MockExamConfig, type Question } from './schemas';
import { SEED_QUESTIONS } from './seed-questions';
import { GENERATED_EXAM_ONLY_QUESTIONS, GENERATED_PRACTICE_QUESTIONS } from './question-factory';
import {
  GENERATED_HK2_EXAM_ONLY_QUESTIONS,
  GENERATED_HK2_PRACTICE_QUESTIONS,
} from './question-factory-hk2';
import {
  generateStaticParametricQuestions,
  resolveParametricQuestionById,
} from '@/lib/parametric-engine';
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

export const PARAMETRIC_STATIC_QUESTIONS: Question[] = generateStaticParametricQuestions(4);

export const ALL_BUILTIN_QUESTIONS: Question[] = dedupeQuestions([
  ...SEED_QUESTIONS,
  ...GENERATED_PRACTICE_QUESTIONS,
  ...GENERATED_EXAM_ONLY_QUESTIONS,
  ...GENERATED_HK2_PRACTICE_QUESTIONS,
  ...GENERATED_HK2_EXAM_ONLY_QUESTIONS,
  ...PARAMETRIC_STATIC_QUESTIONS,
]);

export const PRACTICE_QUESTIONS: Question[] = ALL_BUILTIN_QUESTIONS.filter((q) => !q.examPoolOnly);
export const EXAM_ONLY_QUESTIONS: Question[] = ALL_BUILTIN_QUESTIONS.filter((q) => Boolean(q.examPoolOnly));

const BUILTIN_MAP = new Map<string, Question>(ALL_BUILTIN_QUESTIONS.map((q) => [q.id, q]));

export function resolveQuestionById(id: string, extra?: Question[]): Question | undefined {
  const builtin = BUILTIN_MAP.get(id);
  if (builtin) return builtin;
  const fromExtra = extra?.find((q) => q.id === id);
  if (fromExtra) return fromExtra;
  return resolveParametricQuestionById(id) ?? undefined;
}

// 4 Official School Exam Matrices (kept untouched to preserve 1:1 spec & test compatibility)
export const MOCK_EXAM_CONFIGS: MockExamConfig[] = (rawConfigs as unknown[]).map((cfg) =>
  MockExamConfigSchema.parse(cfg),
);

const RAW_EXTRA_CONFIGS: MockExamConfig[] = [
  {
    id: 'tong-hop-hk1-2026',
    title: 'Đề tổng hợp Học kì I · Dao động & Sóng (45 phút)',
    durationMinutes: 45,
    tfScoring: 'bac_thang',
    matrixSlots: [
      { topicId: 'c1-dddh', type: 'multiple_choice', difficulty: 'biet', count: 2, pointsPerItem: 0.25 },
      { topicId: 'c1-mo-ta', type: 'multiple_choice', difficulty: 'biet', count: 2, pointsPerItem: 0.25 },
      { topicId: 'c1-van-toc-gia-toc', type: 'multiple_choice', difficulty: 'hieu', count: 1, pointsPerItem: 0.25 },
      { topicId: 'c1-nang-luong', type: 'multiple_choice', difficulty: 'van_dung', count: 1, pointsPerItem: 0.25 },
      { topicId: 'c2-mo-ta-song', type: 'multiple_choice', difficulty: 'biet', count: 2, pointsPerItem: 0.25 },
      { topicId: 'c2-song-dien-tu', type: 'multiple_choice', difficulty: 'biet', count: 2, pointsPerItem: 0.25 },
      { topicId: 'c2-giao-thoa', type: 'multiple_choice', difficulty: 'hieu', count: 1, pointsPerItem: 0.25 },
      { topicId: 'c2-song-dung', type: 'multiple_choice', difficulty: 'van_dung', count: 1, pointsPerItem: 0.25 },
      { topicId: 'c1-nang-luong', type: 'true_false', difficulty: 'hieu', count: 1, pointsPerItem: 1.0, statementLevels: ['biet', 'hieu', 'hieu', 'van_dung'] },
      { topicId: 'c2-giao-thoa', type: 'true_false', difficulty: 'hieu', count: 1, pointsPerItem: 1.0, statementLevels: ['biet', 'hieu', 'hieu', 'van_dung'] },
      { topicId: 'c1-mo-ta', type: 'short_answer', difficulty: 'hieu', count: 1, pointsPerItem: 0.5 },
      { topicId: 'c1-nang-luong', type: 'short_answer', difficulty: 'van_dung', count: 1, pointsPerItem: 0.5 },
      { topicId: 'c2-mo-ta-song', type: 'short_answer', difficulty: 'hieu', count: 1, pointsPerItem: 0.5 },
      { topicId: 'c2-giao-thoa', type: 'short_answer', difficulty: 'van_dung', count: 1, pointsPerItem: 0.5 },
      { topicId: 'c1-nang-luong', type: 'essay', difficulty: 'hieu', count: 1, pointsPerItem: 1.5, partLabels: ['1a', '1b', '1c'], partLevels: ['biet', 'hieu', 'van_dung'] },
      { topicId: 'c2-giao-thoa', type: 'essay', difficulty: 'hieu', count: 1, pointsPerItem: 1.5, partLabels: ['2a', '2b', '2c'], partLevels: ['biet', 'hieu', 'van_dung'] },
    ],
  },
  {
    id: 'tong-hop-hk2-2026',
    title: 'Đề tổng hợp Học kì II · Điện trường & Dòng điện (45 phút)',
    durationMinutes: 45,
    tfScoring: 'bac_thang',
    matrixSlots: [
      { topicId: 'c3-coulomb', type: 'multiple_choice', difficulty: 'hieu', count: 2, pointsPerItem: 0.25 },
      { topicId: 'c3-dien-truong', type: 'multiple_choice', difficulty: 'biet', count: 2, pointsPerItem: 0.25 },
      { topicId: 'c3-tu-dien', type: 'multiple_choice', difficulty: 'biet', count: 2, pointsPerItem: 0.25 },
      { topicId: 'c4-dien-tro', type: 'multiple_choice', difficulty: 'biet', count: 2, pointsPerItem: 0.25 },
      { topicId: 'c4-nguon-dien', type: 'multiple_choice', difficulty: 'hieu', count: 2, pointsPerItem: 0.25 },
      { topicId: 'c4-cong-suat', type: 'multiple_choice', difficulty: 'biet', count: 2, pointsPerItem: 0.25 },
      { topicId: 'c3-tu-dien', type: 'true_false', difficulty: 'hieu', count: 1, pointsPerItem: 1.0, statementLevels: ['biet', 'hieu', 'hieu', 'van_dung'] },
      { topicId: 'c4-nguon-dien', type: 'true_false', difficulty: 'hieu', count: 1, pointsPerItem: 1.0, statementLevels: ['biet', 'hieu', 'hieu', 'van_dung'] },
      { topicId: 'c3-coulomb', type: 'short_answer', difficulty: 'hieu', count: 1, pointsPerItem: 0.5 },
      { topicId: 'c3-the-nang-dien', type: 'short_answer', difficulty: 'van_dung', count: 1, pointsPerItem: 0.5 },
      { topicId: 'c4-nguon-dien', type: 'short_answer', difficulty: 'van_dung', count: 1, pointsPerItem: 0.5 },
      { topicId: 'c4-cong-suat', type: 'short_answer', difficulty: 'van_dung', count: 1, pointsPerItem: 0.5 },
      { topicId: 'c3-tu-dien', type: 'essay', difficulty: 'hieu', count: 1, pointsPerItem: 1.5, partLabels: ['1a', '1b', '1c'], partLevels: ['biet', 'hieu', 'van_dung'] },
      { topicId: 'c4-nguon-dien', type: 'essay', difficulty: 'hieu', count: 1, pointsPerItem: 1.5, partLabels: ['2a', '2b', '2c'], partLevels: ['biet', 'hieu', 'van_dung'] },
    ],
  },
  {
    id: 'thpt-chuan-2026',
    title: 'Đề thử Kiểu Tốt nghiệp THPT (Cả năm · 50 phút)',
    durationMinutes: 50,
    tfScoring: 'bac_thang',
    shortAnswerMaxChars: 4,
    shortAnswerPoints: 0.25,
    matrixSlots: [
      { topicId: 'c1-dddh', type: 'multiple_choice', difficulty: 'biet', count: 2, pointsPerItem: 0.25 },
      { topicId: 'c1-mo-ta', type: 'multiple_choice', difficulty: 'biet', count: 2, pointsPerItem: 0.25 },
      { topicId: 'c1-van-toc-gia-toc', type: 'multiple_choice', difficulty: 'hieu', count: 1, pointsPerItem: 0.25 },
      { topicId: 'c1-nang-luong', type: 'multiple_choice', difficulty: 'van_dung', count: 2, pointsPerItem: 0.25 },
      { topicId: 'c2-mo-ta-song', type: 'multiple_choice', difficulty: 'biet', count: 2, pointsPerItem: 0.25 },
      { topicId: 'c2-song-dien-tu', type: 'multiple_choice', difficulty: 'biet', count: 1, pointsPerItem: 0.25 },
      { topicId: 'c2-giao-thoa', type: 'multiple_choice', difficulty: 'hieu', count: 2, pointsPerItem: 0.25 },
      { topicId: 'c2-song-dung', type: 'multiple_choice', difficulty: 'van_dung', count: 1, pointsPerItem: 0.25 },
      { topicId: 'c3-coulomb', type: 'multiple_choice', difficulty: 'hieu', count: 2, pointsPerItem: 0.25 },
      { topicId: 'c3-tu-dien', type: 'multiple_choice', difficulty: 'biet', count: 1, pointsPerItem: 0.25 },
      { topicId: 'c4-nguon-dien', type: 'multiple_choice', difficulty: 'hieu', count: 2, pointsPerItem: 0.25 },
      { topicId: 'c1-dddh', type: 'true_false', difficulty: 'hieu', count: 1, pointsPerItem: 1.0, statementLevels: ['biet', 'hieu', 'hieu', 'van_dung'] },
      { topicId: 'c2-wave-placeholder', type: 'true_false', difficulty: 'hieu', count: 1, pointsPerItem: 1.0, statementLevels: ['biet', 'hieu', 'hieu', 'van_dung'] },
      { topicId: 'c3-dien-truong', type: 'true_false', difficulty: 'hieu', count: 1, pointsPerItem: 1.0, statementLevels: ['biet', 'hieu', 'hieu', 'van_dung'] },
      { topicId: 'c4-cong-suat', type: 'true_false', difficulty: 'hieu', count: 1, pointsPerItem: 1.0, statementLevels: ['biet', 'hieu', 'hieu', 'van_dung'] },
      { topicId: 'c1-mo-ta', type: 'short_answer', difficulty: 'hieu', count: 1, pointsPerItem: 0.25 },
      { topicId: 'c1-nang-luong', type: 'short_answer', difficulty: 'van_dung', count: 1, pointsPerItem: 0.25 },
      { topicId: 'c2-mo-ta-song', type: 'short_answer', difficulty: 'hieu', count: 1, pointsPerItem: 0.25 },
      { topicId: 'c2-giao-thoa', type: 'short_answer', difficulty: 'van_dung', count: 1, pointsPerItem: 0.25 },
      { topicId: 'c3-coulomb', type: 'short_answer', difficulty: 'hieu', count: 1, pointsPerItem: 0.25 },
      { topicId: 'c4-nguon-dien', type: 'short_answer', difficulty: 'van_dung', count: 1, pointsPerItem: 0.25 },
    ],
  },
  {
    id: 'nhanh-15-phut',
    title: 'Đề kiểm tra nhanh 15 phút (Cả năm · 5,0 điểm)',
    durationMinutes: 15,
    tfScoring: 'bac_thang',
    matrixSlots: [
      { topicId: 'c1-dddh', type: 'multiple_choice', difficulty: 'biet', count: 2, pointsPerItem: 0.25 },
      { topicId: 'c2-mo-ta-song', type: 'multiple_choice', difficulty: 'biet', count: 2, pointsPerItem: 0.25 },
      { topicId: 'c3-tu-dien', type: 'multiple_choice', difficulty: 'biet', count: 2, pointsPerItem: 0.25 },
      { topicId: 'c4-nguon-dien', type: 'multiple_choice', difficulty: 'hieu', count: 2, pointsPerItem: 0.25 },
      { topicId: 'c2-giao-thoa', type: 'true_false', difficulty: 'hieu', count: 1, pointsPerItem: 1.0, statementLevels: ['biet', 'hieu', 'hieu', 'van_dung'] },
      { topicId: 'c1-mo-ta', type: 'short_answer', difficulty: 'hieu', count: 1, pointsPerItem: 0.5 },
      { topicId: 'c2-song-dien-tu', type: 'short_answer', difficulty: 'hieu', count: 1, pointsPerItem: 0.5 },
      { topicId: 'c3-the-nang-dien', type: 'short_answer', difficulty: 'van_dung', count: 1, pointsPerItem: 0.5 },
      { topicId: 'c4-cong-suat', type: 'short_answer', difficulty: 'van_dung', count: 1, pointsPerItem: 0.5 },
    ],
  },
];

// Fix placeholder topicId cleanly before parsing
RAW_EXTRA_CONFIGS[2].matrixSlots[12].topicId = 'c2-mo-ta-song';

export const EXTRA_EXAM_CONFIGS: MockExamConfig[] = RAW_EXTRA_CONFIGS.map((cfg) =>
  MockExamConfigSchema.parse(cfg),
);

export const ALL_EXAM_CONFIGS: MockExamConfig[] = [...MOCK_EXAM_CONFIGS, ...EXTRA_EXAM_CONFIGS];
