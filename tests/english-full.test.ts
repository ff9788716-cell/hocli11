import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import {
  cleanTextForSpeech,
  scoreVoice,
} from '@/subjects/anh11/audio';
import { PERIODIC_EXAMS } from '@/subjects/anh11/data/exams';
import {
  GRAMMAR_TOPICS,
  MINI_READINGS,
  SAMPLE_ASEAN_ESSAY,
} from '@/subjects/anh11/data/grammar-phonetics';
import {
  ENGLISH_EXAM_SCOPES,
  ENGLISH_FOUNDATION_LESSONS,
  ENGLISH_UNITS,
} from '@/subjects/anh11/data/lessons';
import {
  ENGLISH_MCQ_QUESTIONS,
  ENGLISH_REWRITE_QUESTIONS,
} from '@/subjects/anh11/data/questions';
import {
  PHRASAL_VERBS,
  TEN_TABLES_VOCAB,
  TOTAL_ENGLISH_VOCAB_COUNT,
  UNIT10_VOCAB,
} from '@/subjects/anh11/data/vocab';
import {
  English11DB,
  computeEnglishStreak,
  markEnglishLessonCompleted,
  rateEnglishVocab,
  recordEnglishAttempt,
  saveEnglishExamResult,
  saveEnglishNote,
  toggleEnglishBookmark,
} from '@/subjects/anh11/db';
import {
  checkEnglishRewrite,
  countEnglishWords,
  normalizeEnglishSentence,
} from '@/subjects/anh11/grading';
import { getSubjectFromPath, resolveActiveSubject } from '@/subjects/registry';

describe('English 11 Global Success full integration', () => {
  it('routes subject strictly by URL and keeps lastSubject on shared routes', () => {
    expect(getSubjectFromPath('/anh')).toBe('anh11');
    expect(getSubjectFromPath('/anh/hoc/u3')).toBe('anh11');
    expect(getSubjectFromPath('/anh/tu-vung')).toBe('anh11');
    expect(getSubjectFromPath('/')).toBe('vatli11');
    expect(getSubjectFromPath('/anhxyz')).toBe('vatli11');

    expect(resolveActiveSubject('/toi', 'anh11')).toBe('anh11');
    expect(resolveActiveSubject('/de-cuong', 'anh11')).toBe('anh11');
    expect(resolveActiveSubject('/quan-tri', 'anh11')).toBe('anh11');
    expect(resolveActiveSubject('/toi', 'invalid')).toBe('vatli11');
    expect(resolveActiveSubject('/luyen', 'anh11')).toBe('vatli11');
  });

  it('includes complete 242 vocab, 11 grammar, 10 readings, 5 base + 10 unit lessons, 125 questions, and 4 exams', () => {
    expect(PHRASAL_VERBS).toHaveLength(22);
    expect(UNIT10_VOCAB).toHaveLength(100);
    expect(TEN_TABLES_VOCAB).toHaveLength(120);
    expect(TOTAL_ENGLISH_VOCAB_COUNT).toBe(242);

    expect(GRAMMAR_TOPICS).toHaveLength(11);
    expect(MINI_READINGS).toHaveLength(10);

    const sampleEssayWords = countEnglishWords(
      SAMPLE_ASEAN_ESSAY.map((p) => p.tokens.map((t) => t.text).join('')).join(' '),
    );
    expect(sampleEssayWords).toBeGreaterThanOrEqual(170);
    expect(sampleEssayWords).toBeLessThanOrEqual(210);

    expect(ENGLISH_FOUNDATION_LESSONS).toHaveLength(5);
    expect(ENGLISH_UNITS).toHaveLength(10);
    const unitIds = new Set(ENGLISH_UNITS.map((u) => u.id));
    expect(unitIds.size).toBe(10);
    for (const sc of ENGLISH_EXAM_SCOPES) {
      for (const uid of sc.unitIds) expect(unitIds.has(uid)).toBe(true);
    }

    expect(ENGLISH_MCQ_QUESTIONS).toHaveLength(90);
    expect(ENGLISH_REWRITE_QUESTIONS).toHaveLength(35);
    const allIds = new Set([
      ...ENGLISH_MCQ_QUESTIONS.map((q) => q.id),
      ...ENGLISH_REWRITE_QUESTIONS.map((w) => w.id),
    ]);
    expect(allIds.size).toBe(125);

    for (const q of ENGLISH_MCQ_QUESTIONS) {
      expect(q.opts).toHaveLength(4);
      expect(q.ans).toBeGreaterThanOrEqual(0);
      expect(q.ans).toBeLessThanOrEqual(3);
      expect(q.solution.cue.length).toBeGreaterThan(0);
      expect(q.solution.rule.length).toBeGreaterThan(0);
      expect(q.solution.trap.length).toBeGreaterThan(0);
    }
    for (const w of ENGLISH_REWRITE_QUESTIONS) {
      expect(w.acceptedAnswers.length).toBeGreaterThanOrEqual(1);
      expect(checkEnglishRewrite(w.acceptedAnswers[0], w.acceptedAnswers).ok).toBe(true);
    }

    expect(PERIODIC_EXAMS).toHaveLength(4);
    for (const ex of PERIODIC_EXAMS) {
      expect(ex.listenQs).toHaveLength(4);
      expect(ex.langQs).toHaveLength(8);
      expect(ex.readQs).toHaveLength(4);
      expect(ex.rewriteQs).toHaveLength(4);
      expect(ex.script.length).toBeGreaterThan(20);
    }
  });

  it('normalizes contractions, curly apostrophes, punctuation, and case in rewrite checker', () => {
    expect(normalizeEnglishSentence("  You don’t have to   bring a laptop. ")).toBe(
      'you do not have to bring a laptop',
    );
    expect(
      checkEnglishRewrite("You do not have to bring a laptop.", ["You don't have to bring a laptop"]).ok,
    ).toBe(true);
    expect(
      checkEnglishRewrite("It isn’t cold", ["It is not cold"]).ok,
    ).toBe(true);
    expect(
      checkEnglishRewrite("I haven't visited my grandparents for three months!", [
        'I have not visited my grandparents for three months',
      ]).ok,
    ).toBe(true);
    expect(checkEnglishRewrite('wrong sentence', ['correct sentence']).ok).toBe(false);
  });

  it('cleans speech text and blacklists novelty robot voices', () => {
    expect(cleanTextForSpeech('h[e]ritage / test (note) + V-ing')).toBe('heritage');
    const bad = { name: 'Zarvox', lang: 'en-US' } as SpeechSynthesisVoice;
    const good = { name: 'Microsoft Aria Online (Natural)', lang: 'en-US' } as SpeechSynthesisVoice;
    expect(scoreVoice(bad, 'en-US')).toBe(-1000);
    expect(scoreVoice(good, 'en-US')).toBeGreaterThan(500);
  });

  it('persists English vocab SRS, wrong attempts, bookmarks, notes, lessons, and exams in isolated DB', async () => {
    const testDb = new English11DB(`anh11_test_${Date.now()}`);
    await rateEnglishVocab('pv', 1, 'good', testDb);
    await recordEnglishAttempt(
      { questionId: 'p1_1', unitId: 'u6', category: 'Ngữ âm', isCorrect: false },
      testDb,
    );
    expect(await toggleEnglishBookmark('p1_1', testDb)).toBe(true);
    await saveEnglishNote('p1_1', 'Nhớ âm /ɪ/ trong preserve', testDb);
    await markEnglishLessonCompleted('e0-1', testDb);
    await saveEnglishExamResult(
      { examId: 'periodic-1', title: 'Đề 1', mode: 'periodic', score: 8.5, maxScore: 10, correct: 14, total: 16 },
      testDb,
    );

    expect((await testDb.vocabSrs.get('pv:1'))?.rating).toBe('good');
    expect((await testDb.questionProgress.get('p1_1'))?.isCorrect).toBe(false);
    expect((await testDb.bookmarks.get('p1_1'))?.questionId).toBe('p1_1');
    expect((await testDb.notes.get('p1_1'))?.text).toContain('preserve');
    expect(await computeEnglishStreak(testDb)).toBeGreaterThanOrEqual(1);
    expect((await testDb.examHistory.toArray())[0]?.score).toBe(8.5);
    await testDb.delete();
  });
});
