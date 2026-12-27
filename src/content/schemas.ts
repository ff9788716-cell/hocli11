import { z } from 'zod';

export const ChapterIdSchema = z.enum(['ch0', 'ch1', 'ch2', 'ch3', 'ch4']);
export const DifficultySchema = z.enum(['biet', 'hieu', 'van_dung']);
export const QuestionTypeSchema = z.enum(['multiple_choice', 'true_false', 'short_answer', 'essay']);
export const TfScoringModeSchema = z.enum(['bac_thang', 'deu']);
export const ErrorReasonSchema = z.enum([
  'doi-don-vi',
  'chon-cong-thuc',
  'bien-doi',
  'bam-may',
  'doc-de',
]);
export const SkillTagSchema = z.enum([
  'doi-don-vi',
  'chon-cong-thuc',
  'bien-doi',
  'bam-may',
  'doc-de',
  'doc-do-thi',
  'ly-thuyet',
]);

export const QuestionFigureSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('xt'),
    A: z.number().positive(),
    T: z.number().positive(),
    phiRad: z.number(),
    unitX: z.enum(['cm', 'm']),
    cycles: z.number().positive().optional(),
    caption: z.string().optional(),
  }),
  z.object({
    kind: z.literal('vx'),
    A: z.number().positive(),
    omega: z.number().positive(),
    unitX: z.enum(['cm', 'm']),
    unitV: z.enum(['cm/s', 'm/s']),
    caption: z.string().optional(),
  }),
  z.object({
    kind: z.literal('ux'),
    A: z.number().positive(),
    lambda: z.number().positive(),
    unitU: z.enum(['cm', 'mm']),
    unitX: z.enum(['cm', 'm']),
    cycles: z.number().positive().optional(),
    caption: z.string().optional(),
  }),
  z.object({
    kind: z.literal('song-dung'),
    L: z.number().positive(),
    lambda: z.number().positive(),
    ends: z.enum(['two_fixed', 'one_free']),
    unit: z.enum(['cm', 'm']),
    caption: z.string().optional(),
  }),
  z.object({
    kind: z.literal('giao-thoa'),
    S1S2: z.number().positive(),
    lambda: z.number().positive(),
    unit: z.enum(['cm', 'm']),
    caption: z.string().optional(),
  }),
  z.object({
    kind: z.literal('young'),
    lambdaUm: z.number().positive(),
    aMm: z.number().positive(),
    Dm: z.number().positive(),
    caption: z.string().optional(),
  }),
  z.object({
    kind: z.literal('mach-dien'),
    emf: z.number().positive(),
    r: z.number().nonnegative(),
    R: z.number().positive(),
    topology: z.enum(['series', 'parallel']),
    caption: z.string().optional(),
  }),
]);

export const QuestionOptionSchema = z.object({
  key: z.enum(['A', 'B', 'C', 'D']),
  text: z.string().min(1),
  explanation: z.string().min(1),
});

export const TrueFalseStatementSchema = z.object({
  key: z.enum(['a', 'b', 'c', 'd']),
  text: z.string().min(1),
  answer: z.boolean(),
  level: DifficultySchema,
  explanation: z.string().min(1),
});

export const QuestionSolutionSchema = z.object({
  formulaAndUnits: z.string().min(1),
  summaryAndConversion: z.string().optional(),
  calculation: z.string().optional(),
  finalAnswerAndTrap: z.string().min(1),
});

export const RubricItemSchema = z.object({
  label: z.string().min(1),
  topicId: z.string().optional(),
  level: DifficultySchema,
  criterion: z.string().min(1),
  points: z.number().positive(),
});

export const CorrectAnswerSchema = z.union([
  z.enum(['A', 'B', 'C', 'D']),
  z.tuple([z.boolean(), z.boolean(), z.boolean(), z.boolean()]),
  z.number(),
  z.string().min(1),
]);

export const QuestionSchema = z
  .object({
    id: z.string().min(1),
    lessonId: z.string().min(1),
    chapter: ChapterIdSchema,
    topicId: z.string().min(1),
    topic: z.string().min(1),
    difficulty: DifficultySchema,
    type: QuestionTypeSchema,
    skills: z.array(SkillTagSchema).min(1),
    prompt: z.string().min(1),
    figure: QuestionFigureSchema.optional(),
    options: z.array(QuestionOptionSchema).optional(),
    statements: z.array(TrueFalseStatementSchema).optional(),
    correctAnswer: CorrectAnswerSchema,
    unit: z.string().optional(),
    rounding: z
      .object({
        decimals: z.number().int().min(0).max(6),
        tolerance: z.number().nonnegative().optional(),
        maxChars: z.number().int().positive().optional(),
      })
      .optional(),
    rubric: z.array(RubricItemSchema).optional(),
    hints: z.tuple([z.string().min(1), z.string().min(1), z.string().min(1)]),
    solution: QuestionSolutionSchema,
    reviewed: z.boolean(),
    version: z.number().int().positive(),
    source: z.enum(['builtin', 'parametric', 'custom_import']),
    examPoolOnly: z.boolean().optional(),
  })
  .superRefine((q, ctx) => {
    if (q.type === 'multiple_choice') {
      if (!q.options || q.options.length !== 4) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'multiple_choice phải có đúng 4 options' });
      } else {
        const keys = new Set(q.options.map((o) => o.key));
        if (keys.size !== 4) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: '4 options phải có khóa A, B, C, D không trùng' });
        }
      }
      if (typeof q.correctAnswer !== 'string' || !['A', 'B', 'C', 'D'].includes(q.correctAnswer)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'correctAnswer của multiple_choice phải là A/B/C/D' });
      }
    }

    if (q.type === 'true_false') {
      if (!q.statements || q.statements.length !== 4) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'true_false phải có đúng 4 statements (a, b, c, d)' });
      }
      if (!Array.isArray(q.correctAnswer) || q.correctAnswer.length !== 4) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'correctAnswer của true_false phải là mảng 4 boolean' });
      }
    }

    if (q.type === 'short_answer') {
      if (typeof q.correctAnswer !== 'number' || !Number.isFinite(q.correctAnswer)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'correctAnswer của short_answer phải là số hữu hạn' });
      }
      if (!q.unit) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'short_answer phải khai báo unit' });
      }
    }

    if (q.type === 'essay') {
      if (!q.rubric || q.rubric.length === 0) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'essay phải có rubric chấm điểm' });
      }
    }
  });

export const FormulaItemSchema = z.object({
  id: z.string().min(1),
  chapter: ChapterIdSchema,
  topicId: z.string().min(1),
  title: z.string().min(1),
  latex: z.string().min(1),
  derived: z.array(z.string()).optional(),
  symbols: z.array(
    z.object({
      symbol: z.string().min(1),
      meaning: z.string().min(1),
      unitSI: z.string().min(1),
    }),
  ),
  condition: z.string().optional(),
  trap: z.string().optional(),
  flashcardPrompt: z.string().min(1),
  flashcardHint: z.string().min(1),
});

export const LessonSchema = z.object({
  id: z.string().min(1),
  chapter: ChapterIdSchema,
  topicId: z.string().min(1),
  order: z.number().int().positive(),
  title: z.string().min(1),
  estimatedMinutes: z.number().int().positive(),
  warmupIds: z.tuple([z.string(), z.string()]),
  phenomenon: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    simId: z.enum(['dao-dong', 'song-dung', 'khe-young', 'dien-truong', 'mach-dien']).optional(),
  }),
  cards: z.array(
    z.object({
      id: z.string().min(1),
      title: z.string().min(1),
      body: z.string().min(1),
      formulaId: z.string().optional(),
      figure: QuestionFigureSchema.optional(),
    }),
  ),
  formulaAnatomyIds: z.array(z.string()),
  workedExamples: z.array(
    z.object({
      id: z.string().min(1),
      title: z.string().min(1),
      prompt: z.string().min(1),
      lines: z.array(
        z.object({
          label: z.string().min(1),
          text: z.string().min(1),
          highlightUnit: z.boolean().optional(),
        }),
      ),
      trapNote: z.string().min(1),
    }),
  ),
  guidedFills: z.array(
    z.object({
      id: z.string().min(1),
      prompt: z.string().min(1),
      blankLabel: z.string().min(1),
      expectedAnswer: z.union([z.number(), z.string()]),
      unit: z.string().optional(),
      hint: z.string().min(1),
      explanation: z.string().min(1),
    }),
  ),
  practiceIds: z.array(z.string()),
  summaryCard: z.object({
    keyTakeaway: z.string().min(1),
    topTrap: z.string().min(1),
  }),
});

export const MatrixSlotSchema = z.object({
  topicId: z.string().min(1),
  type: QuestionTypeSchema,
  difficulty: DifficultySchema,
  count: z.number().int().positive(),
  pointsPerItem: z.number().positive(),
  statementLevels: z.tuple([DifficultySchema, DifficultySchema, DifficultySchema, DifficultySchema]).optional(),
  partLabels: z.array(z.string()).optional(),
  partTopics: z.array(z.string()).optional(),
  partLevels: z.array(DifficultySchema).optional(),
});

export const MockExamConfigSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  durationMinutes: z.number().int().positive(),
  tfScoring: TfScoringModeSchema,
  matrixSlots: z.array(MatrixSlotSchema).min(1),
  shortAnswerMaxChars: z.number().int().positive().optional(),
  shortAnswerPoints: z.number().positive().optional(),
});

export const AttemptRecordSchema = z.object({
  id: z.number().int().positive().optional(),
  questionId: z.string().min(1),
  questionVersion: z.number().int().positive(),
  topicId: z.string().min(1),
  chapter: ChapterIdSchema.optional(),
  answer: z.union([
    z.enum(['A', 'B', 'C', 'D']),
    z.tuple([z.boolean().nullable(), z.boolean().nullable(), z.boolean().nullable(), z.boolean().nullable()]),
    z.number(),
    z.string(),
    z.record(z.string(), z.boolean()),
  ]),
  isCorrect: z.boolean(),
  scoreEarned: z.number().nonnegative().optional(),
  isFirstAttempt: z.boolean(),
  usedFullHintOrReveal: z.boolean(),
  errorReason: ErrorReasonSchema.optional(),
  answeredAt: z.number().int().positive(),
});

export const SrsRecordSchema = z.object({
  questionId: z.string().min(1),
  questionVersion: z.number().int().positive(),
  intervalStep: z.number().int().nonnegative(),
  dueAt: z.number().int().positive(),
  lastResult: z.enum(['wrong', 'right']),
  updatedAt: z.number().int().positive(),
});

export const FlashcardSrsRecordSchema = z.object({
  formulaId: z.string().min(1),
  rating: z.enum(['again', 'hard', 'good']),
  dueAt: z.number().int().positive(),
  updatedAt: z.number().int().positive(),
});

export const NoteRecordSchema = z.object({
  questionId: z.string().min(1),
  text: z.string(),
  updatedAt: z.number().int().positive(),
});

export const BookmarkRecordSchema = z.object({
  questionId: z.string().min(1),
  createdAt: z.number().int().positive(),
});

export const ExamSessionSchema = z.object({
  id: z.string().min(1),
  configId: z.string().min(1),
  questionIds: z.array(z.string()),
  startedAt: z.number().int().positive(),
  endTime: z.number().int().positive(),
  answers: z.record(
    z.string(),
    z.union([
      z.string(),
      z.number(),
      z.tuple([z.boolean().nullable(), z.boolean().nullable(), z.boolean().nullable(), z.boolean().nullable()]),
      z.record(z.string(), z.boolean()),
    ]),
  ),
  flaggedIds: z.array(z.string()),
  essayDrafts: z.record(z.string(), z.record(z.string(), z.string())).optional(),
  submittedAt: z.number().int().positive().optional(),
  customTitle: z.string().optional(),
  generatedQuestions: z.array(QuestionSchema).optional(),
  shortAnswerPoints: z.number().positive().optional(),
  shortAnswerMaxChars: z.number().int().positive().optional(),
});

export const ExamResultSchema = z.object({
  sessionId: z.string().min(1),
  configId: z.string().min(1),
  machineScore: z.number().nonnegative(),
  selfGradedScore: z.number().nonnegative(),
  totalScore: z.number().nonnegative(),
  durationSeconds: z.number().nonnegative(),
  byTopic: z.record(z.string(), z.object({ earned: z.number().nonnegative(), max: z.number().nonnegative() })),
  submittedAt: z.number().int().positive(),
});

export const BackupFileSchema = z.object({
  schemaVersion: z.literal(1),
  exportedAt: z.string(),
  appVersion: z.string(),
  settings: z.object({
    examDate: z.string().optional(),
    theme: z.enum(['system', 'light', 'dark']),
    fontScale: z.number(),
    tfScoring: TfScoringModeSchema,
  }),
  attempts: z.array(AttemptRecordSchema),
  srsQueue: z.array(SrsRecordSchema),
  flashcardSrs: z.array(FlashcardSrsRecordSchema),
  notes: z.array(NoteRecordSchema),
  bookmarks: z.array(BookmarkRecordSchema),
  examHistory: z.array(ExamResultSchema),
  customQuestions: z.array(QuestionSchema),
});

export type ChapterId = z.infer<typeof ChapterIdSchema>;
export type Difficulty = z.infer<typeof DifficultySchema>;
export type QuestionType = z.infer<typeof QuestionTypeSchema>;
export type TfScoringMode = z.infer<typeof TfScoringModeSchema>;
export type ErrorReason = z.infer<typeof ErrorReasonSchema>;
export type SkillTag = z.infer<typeof SkillTagSchema>;
export type QuestionFigure = z.infer<typeof QuestionFigureSchema>;
export type QuestionOption = z.infer<typeof QuestionOptionSchema>;
export type TrueFalseStatement = z.infer<typeof TrueFalseStatementSchema>;
export type QuestionSolution = z.infer<typeof QuestionSolutionSchema>;
export type RubricItem = z.infer<typeof RubricItemSchema>;
export type Question = z.infer<typeof QuestionSchema>;
export type FormulaItem = z.infer<typeof FormulaItemSchema>;
export type Lesson = z.infer<typeof LessonSchema>;
export type MatrixSlot = z.infer<typeof MatrixSlotSchema>;
export type MockExamConfig = z.infer<typeof MockExamConfigSchema>;
export type AttemptRecord = z.infer<typeof AttemptRecordSchema>;
export type SrsRecord = z.infer<typeof SrsRecordSchema>;
export type FlashcardSrsRecord = z.infer<typeof FlashcardSrsRecordSchema>;
export type NoteRecord = z.infer<typeof NoteRecordSchema>;
export type BookmarkRecord = z.infer<typeof BookmarkRecordSchema>;
export type ExamSession = z.infer<typeof ExamSessionSchema>;
export type ExamResult = z.infer<typeof ExamResultSchema>;
export type BackupFile = z.infer<typeof BackupFileSchema>;

export const StudyGuideItemKindSchema = z.enum(['mc', 'tf', 'sa', 'essay']);
export const StudyGuideItemSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  kind: StudyGuideItemKindSchema,
  userAnswer: z.string(),
  answerKey: z.string().optional(),
  note: z.string().optional(),
  bookmarked: z.boolean().optional(),
});

export const StudyGuidePageSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  dataUrl: z.string().min(1),
  note: z.string().optional(),
  mastered: z.boolean().optional(),
  items: z.array(StudyGuideItemSchema),
});

export const StudyGuideDeckSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  chapter: ChapterIdSchema,
  createdAt: z.number().int().positive(),
  updatedAt: z.number().int().positive(),
  pages: z.array(StudyGuidePageSchema),
});

export type StudyGuideItemKind = z.infer<typeof StudyGuideItemKindSchema>;
export type StudyGuideItem = z.infer<typeof StudyGuideItemSchema>;
export type StudyGuidePage = z.infer<typeof StudyGuidePageSchema>;
export type StudyGuideDeck = z.infer<typeof StudyGuideDeckSchema>;

export interface ParametricTemplate {
  id: string;
  topicId: string;
  type: Exclude<QuestionType, 'essay'>;
  difficulty: Difficulty;
  paramRanges: Record<string, { min: number; max: number; step: number }>;
  generate: (params: Record<string, number>) => Question;
  verify: (q: Question, params: Record<string, number>) => boolean;
}
