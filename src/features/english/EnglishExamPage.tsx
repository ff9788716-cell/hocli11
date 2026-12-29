import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Clock, Gauge, Lightbulb, Volume2 } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { UnderlinedPrompt } from './EnglishLessonPage';
import { EnglishSchoolExamView } from './EnglishSchoolExamView';
import { speakEnglish } from '@/subjects/anh11/audio';
import { PERIODIC_EXAMS } from '@/subjects/anh11/data/exams';
import {
  ENGLISH_MCQ_QUESTIONS,
  type EnglishMcqQuestion,
} from '@/subjects/anh11/data/questions';
import {
  generateEnglishStructuredExam,
  type EnglishExamSection,
} from '@/subjects/anh11/data/generator';
import {
  recordEnglishAttempt,
  saveEnglishExamResult,
  useEnglishProgress,
} from '@/subjects/anh11/db';
import { checkEnglishRewrite, countEnglishWords } from '@/subjects/anh11/grading';

interface ShuffledMcq extends EnglishMcqQuestion {
  shuffledOpts: string[];
  shuffledAns: number;
}

function shuffleQuestion(q: EnglishMcqQuestion): ShuffledMcq {
  const pairs = q.opts
    .map((text, idx) => ({ text, isAns: idx === q.ans }))
    .sort(() => Math.random() - 0.5);
  return {
    ...q,
    shuffledOpts: pairs.map((p) => p.text),
    shuffledAns: pairs.findIndex((p) => p.isAns),
  };
}

export function EnglishExamPage() {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const [modeTab, setModeTab] = useState<'periodic' | 'school' | 'mixed'>(
    initialTab === 'school' ? 'school' : initialTab === 'mixed' ? 'mixed' : 'periodic',
  );
  const progress = useEnglishProgress();

  // Periodic exam state
  const [periodicId, setPeriodicId] = useState(1);
  const [listenPlays, setListenPlays] = useState(0);
  const [listenAns, setListenAns] = useState<Record<number, string>>({});
  const [langAns, setLangAns] = useState<Record<number, number>>({});
  const [rewAns, setRewAns] = useState<Record<number, string>>({});
  const [writingDraft, setWritingDraft] = useState('');
  const [readSelfScore, setReadSelfScore] = useState(0);
  const [writeSelfScore, setWriteSelfScore] = useState(0);
  const [periodicGraded, setPeriodicGraded] = useState(false);
  const [periodicAutoScore, setPeriodicAutoScore] = useState(0);

  // Mixed mock exam state
  const [examSize, setExamSize] = useState(20);
  const [examKind, setExamKind] = useState<'practice' | 'real'>('practice');
  const [mixedQs, setMixedQs] = useState<ShuffledMcq[]>([]);
  const [mixedSections, setMixedSections] = useState<Array<Omit<EnglishExamSection, 'questions'> & { questions: ShuffledMcq[] }> | null>(null);
  const [mixedAns, setMixedAns] = useState<Record<string, number>>({});
  const [mixedSubmitted, setMixedSubmitted] = useState(false);
  const [mixedOpenHints, setMixedOpenHints] = useState<Record<string, boolean>>({});
  const [secsLeft, setSecsLeft] = useState(0);

  const activeExam = PERIODIC_EXAMS.find((e) => e.id === periodicId) ?? PERIODIC_EXAMS[0];

  useEffect(() => {
    if (modeTab !== 'mixed' || examKind !== 'real' || mixedSubmitted || mixedQs.length === 0) return;
    if (secsLeft <= 0) {
      void submitMixedExam();
      return;
    }
    const timer = window.setInterval(() => setSecsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modeTab, examKind, mixedSubmitted, mixedQs.length, secsLeft]);

  const switchPeriodic = (id: number) => {
    setPeriodicId(id);
    setListenPlays(0);
    setListenAns({});
    setLangAns({});
    setRewAns({});
    setWritingDraft('');
    setReadSelfScore(0);
    setWriteSelfScore(0);
    setPeriodicGraded(false);
    setPeriodicAutoScore(0);
  };

  const handleGradePeriodic = async () => {
    let pts = 0;
    let correctCount = 0;
    activeExam.listenQs.forEach((q, i) => {
      const val = (listenAns[i] ?? '').trim().toLowerCase();
      if (val === q.ans.toLowerCase()) {
        pts += 0.5;
        correctCount++;
      }
    });
    activeExam.langQs.forEach((q, i) => {
      if (langAns[i] === q.ans) {
        pts += 0.25;
        correctCount++;
      }
    });
    activeExam.rewriteQs.forEach((q, i) => {
      if (checkEnglishRewrite(rewAns[i] ?? '', q.ans).ok) {
        pts += 0.5;
        correctCount++;
      }
    });
    const totalAutoItems =
      activeExam.listenQs.length + activeExam.langQs.length + activeExam.rewriteQs.length;
    const rounded = Math.round(pts * 100) / 100;
    setPeriodicAutoScore(rounded);
    setPeriodicGraded(true);
    await saveEnglishExamResult({
      examId: `periodic-${activeExam.id}`,
      title: activeExam.name,
      mode: 'periodic',
      score: Math.round((rounded + readSelfScore + writeSelfScore) * 100) / 100,
      maxScore: 10,
      correct: correctCount,
      total: totalAutoItems,
    });
    await progress.refresh();
  };

  const startMixed = (kind: 'practice' | 'real', customList?: ShuffledMcq[], autoGenerate = false) => {
    const mins = examSize === 20 ? 15 : examSize === 40 ? 30 : 45;
    if (autoGenerate && !customList) {
      const normalizedSize: 20 | 40 | 50 = examSize <= 20 ? 20 : examSize <= 40 ? 40 : 50;
      const secs = generateEnglishStructuredExam(normalizedSize).map((sec) => ({
        ...sec,
        questions: sec.questions.map(shuffleQuestion),
      }));
      setMixedSections(secs);
      setMixedQs(secs.flatMap((s) => s.questions));
    } else {
      const pool =
        customList ??
        [...ENGLISH_MCQ_QUESTIONS]
          .sort(() => Math.random() - 0.5)
          .slice(0, Math.min(examSize, ENGLISH_MCQ_QUESTIONS.length))
          .map(shuffleQuestion);
      setMixedSections(null);
      setMixedQs(pool);
    }
    setExamKind(kind);
    setMixedAns({});
    setMixedSubmitted(false);
    setMixedOpenHints({});
    setSecsLeft(mins * 60);
  };

  const submitMixedExam = async () => {
    if (mixedSubmitted || mixedQs.length === 0) return;
    setMixedSubmitted(true);
    let correct = 0;
    for (const q of mixedQs) {
      const ok = mixedAns[q.id] === q.shuffledAns;
      if (ok) correct++;
      if (!q.id.startsWith('en-gen-')) {
        await recordEnglishAttempt({
          questionId: q.id,
          unitId: q.unitId,
          category: q.category,
          isCorrect: ok,
        });
      }
    }
    const score10 = Math.round((correct / mixedQs.length) * 100) / 10;
    await saveEnglishExamResult({
      examId: `mixed-${Date.now()}`,
      title: `Trộn đề Tiếng Anh (${mixedQs.length} câu)`,
      mode: 'mixed',
      score: score10,
      maxScore: 10,
      correct,
      total: mixedQs.length,
    });
    await progress.refresh();
  };

  const retryWrongMixed = () => {
    const wrongs = mixedQs.filter((q) => mixedAns[q.id] !== q.shuffledAns);
    if (wrongs.length > 0) startMixed('practice', wrongs);
  };

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const mixedCorrectCount = mixedQs.filter((q) => mixedAns[q.id] === q.shuffledAns).length;
  const mixedBreakdown = mixedSubmitted
    ? Object.entries(
        mixedQs.reduce<Record<string, { ok: number; total: number }>>((acc, q) => {
          if (!acc[q.category]) acc[q.category] = { ok: 0, total: 0 };
          acc[q.category].total++;
          if (mixedAns[q.id] === q.shuffledAns) acc[q.category].ok++;
          return acc;
        }, {}),
      )
    : [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Phòng Thi Thử Tiếng Anh 11</h1>
        <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
          4 Đề định kỳ (có Listening), 6 bộ Đề trường Nhóm 1 &amp; Nhóm 2 (Cloze + Đọc hiểu + Nối từ + Phrasal + Viết) hoặc Trộn đề.
        </p>
      </div>

      {/* Mode Switch */}
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1">
        <button
          type="button"
          onClick={() => setModeTab('periodic')}
          className={`min-h-[44px] rounded-lg px-1.5 text-xs font-bold sm:text-sm ${
            modeTab === 'periodic'
              ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          Đề Định Kỳ (4)
        </button>
        <button
          type="button"
          onClick={() => setModeTab('school')}
          className={`min-h-[44px] rounded-lg px-1.5 text-xs font-bold sm:text-sm ${
            modeTab === 'school'
              ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          Đề Trường (6)
        </button>
        <button
          type="button"
          onClick={() => setModeTab('mixed')}
          className={`min-h-[44px] rounded-lg px-1.5 text-xs font-bold sm:text-sm ${
            modeTab === 'mixed'
              ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          Trộn Đề ({ENGLISH_MCQ_QUESTIONS.length})
        </button>
      </div>

      {/* ==================== SCHOOL EXAMS (NHÓM 2) ==================== */}
      {modeTab === 'school' && <EnglishSchoolExamView onGraded={progress.refresh} />}

      {/* ==================== PERIODIC EXAMS ==================== */}
      {modeTab === 'periodic' && (
        <div className="space-y-4">
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {PERIODIC_EXAMS.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => switchPeriodic(ex.id)}
                className={`min-h-[44px] shrink-0 rounded-xl px-3 text-xs font-bold ${
                  periodicId === ex.id
                    ? 'bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
                }`}
              >
                {ex.name}
              </button>
            ))}
          </div>

          {/* I. Listening */}
          <Card className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                I. Listening (2,0đ · {activeExam.listenType === 'tf' ? 'True / False' : 'Điền 1 từ'})
              </h2>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-[var(--text-secondary)]">Nghe: {listenPlays} lần</span>
                <button
                  type="button"
                  onClick={() => {
                    setListenPlays((c) => c + 1);
                    speakEnglish(activeExam.script, false);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--accent-ch1)] px-3 text-xs font-semibold text-[var(--accent-ch1-ink)]"
                >
                  <Volume2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Nghe chuẩn</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setListenPlays((c) => c + 1);
                    speakEnglish(activeExam.script, true);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--color-success-border)] bg-[var(--color-success-soft)] px-3 text-xs font-semibold text-[var(--color-success)]"
                >
                  <Gauge className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Đọc chậm</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {activeExam.listenQs.map((q, i) => {
                const val = (listenAns[i] ?? '').trim().toLowerCase();
                const ok = val === q.ans.toLowerCase();
                return (
                  <div key={q.q} className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs">
                    <p className="font-bold text-[var(--text-primary)]">{q.q}</p>
                    {activeExam.listenType === 'tf' ? (
                      <div className="flex gap-2">
                        {(['T', 'F'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setListenAns((p) => ({ ...p, [i]: opt }))}
                            className={`min-h-[44px] flex-1 rounded-lg border font-bold ${
                              listenAns[i] === opt
                                ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                                : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                            }`}
                          >
                            {opt === 'T' ? 'True' : 'False'}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={listenAns[i] ?? ''}
                        onChange={(e) => setListenAns((p) => ({ ...p, [i]: e.target.value }))}
                        placeholder="Nhập 1 từ..."
                        className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-2.5 text-sm text-[var(--text-primary)]"
                      />
                    )}
                    {periodicGraded && (
                      <p className={`font-bold ${ok ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'}`}>
                        {ok ? '✓ Đúng (+0,5đ)' : `✕ Đáp án: ${q.ans}`}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {periodicGraded && (
              <div className="rounded-xl bg-[var(--accent-ch1-soft)] p-3 text-xs text-[var(--text-primary)]">
                <strong>Script bài nghe:</strong> <em lang="en">{activeExam.script}</em>
              </div>
            )}
          </Card>

          {/* II. Language */}
          <Card className="space-y-3">
            <h2 className="text-base font-bold text-[var(--text-primary)]">II. Language (2,0đ · 8 câu)</h2>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {activeExam.langQs.map((q, i) => {
                const chosen = langAns[i];
                const ok = chosen === q.ans;
                return (
                  <div key={q.q} className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs">
                    <p className="font-bold text-[var(--text-primary)]">{q.q}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {q.opts.map((opt, oi) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setLangAns((p) => ({ ...p, [i]: oi }))}
                          className={`min-h-[44px] rounded-lg border px-2.5 font-semibold ${
                            chosen === oi
                              ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                              : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                          }`}
                        >
                          {String.fromCharCode(65 + oi)}. {opt}
                        </button>
                      ))}
                    </div>
                    {periodicGraded && (
                      <p className={`font-bold ${ok ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'}`}>
                        {ok ? '✓ Đúng (+0,25đ)' : `✕ Đáp án: ${String.fromCharCode(65 + q.ans)}. ${q.opts[q.ans]}`}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          {/* III. Reading */}
          <Card className="space-y-3">
            <h2 className="text-base font-bold text-[var(--text-primary)]">III. Reading (2,0đ · Tự kiểm tra)</h2>
            <p lang="en" className="rounded-xl bg-[var(--bg-page)] p-3 text-sm leading-relaxed text-[var(--text-primary)]">
              {activeExam.readText}
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {activeExam.readQs.map((q) => (
                <div key={q.q} className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs">
                  <p className="font-bold text-[var(--text-primary)]">{q.q}</p>
                  <input
                    type="text"
                    placeholder="Ghi câu trả lời..."
                    className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-2.5 text-sm text-[var(--text-primary)]"
                  />
                  {periodicGraded && (
                    <p className="font-bold text-[var(--color-success)]">Đáp án: {q.ans}</p>
                  )}
                </div>
              ))}
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
              Tự chấm Reading (0–2,0đ):
              <input
                type="number"
                min={0}
                max={2}
                step={0.5}
                value={readSelfScore}
                onChange={(e) => setReadSelfScore(Math.max(0, Math.min(2, Number(e.target.value) || 0)))}
                className="min-h-[44px] w-20 rounded-lg border border-[var(--border)] bg-[var(--bg-page)] px-2 text-sm text-[var(--text-primary)]"
              />
            </label>
          </Card>

          {/* IV. Rewrite */}
          <Card className="space-y-3">
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              IV. Sentence Transformation (2,0đ · Chấm tự động)
            </h2>
            <div className="space-y-2.5">
              {activeExam.rewriteQs.map((q, i) => {
                const ok = checkEnglishRewrite(rewAns[i] ?? '', q.ans).ok;
                return (
                  <div key={q.q} className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs">
                    <p className="font-bold text-[var(--text-primary)]">{q.q}</p>
                    <input
                      type="text"
                      value={rewAns[i] ?? ''}
                      onChange={(e) => setRewAns((p) => ({ ...p, [i]: e.target.value }))}
                      placeholder="Nhập câu hoàn chỉnh..."
                      className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-primary)]"
                    />
                    {periodicGraded && (
                      <p className={`font-bold ${ok ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'}`}>
                        {ok ? '✓ Chính xác (+0,5đ)' : `✕ Đáp án chuẩn: ${q.ans[0]}`}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          {/* V. Writing */}
          <Card className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[var(--text-primary)]">V. Writing (2,0đ)</h2>
              <span className="rounded-lg bg-[var(--accent-ch1-soft)] px-2.5 py-1 text-xs font-bold text-[var(--accent-ch1)]">
                {countEnglishWords(writingDraft)} từ · mục tiêu {activeExam.wordTarget}
              </span>
            </div>
            <p className="text-sm font-medium text-[var(--text-primary)]">{activeExam.writingPrompt}</p>
            <textarea
              rows={4}
              value={writingDraft}
              onChange={(e) => setWritingDraft(e.target.value)}
              placeholder="Viết đoạn văn tiếng Anh tại đây..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3 text-sm text-[var(--text-primary)]"
            />
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
              Tự chấm Writing (0–2,0đ):
              <input
                type="number"
                min={0}
                max={2}
                step={0.5}
                value={writeSelfScore}
                onChange={(e) => setWriteSelfScore(Math.max(0, Math.min(2, Number(e.target.value) || 0)))}
                className="min-h-[44px] w-20 rounded-lg border border-[var(--border)] bg-[var(--bg-page)] px-2 text-sm text-[var(--text-primary)]"
              />
            </label>
          </Card>

          <Card className="space-y-3 border-[var(--accent-ch1)]">
            {periodicGraded ? (
              <div className="space-y-1 text-sm">
                <div className="font-bold text-[var(--color-success)]">
                  Điểm tự động (Listening + Language + Rewrite): {periodicAutoScore.toFixed(2)} / 6,00đ
                </div>
                <div className="font-bold text-[var(--text-primary)]">
                  Tổng điểm (gồm tự chấm Reading + Writing): {(periodicAutoScore + readSelfScore + writeSelfScore).toFixed(2)} / 10,00đ
                </div>
              </div>
            ) : (
              <p className="text-xs text-[var(--text-secondary)]">
                Bấm nộp bài để chấm tự động Listening, Language &amp; Rewrite (6,0đ) và hiện đáp án Reading.
              </p>
            )}
            <Button fullWidth onClick={() => void handleGradePeriodic()}>
              {periodicGraded ? 'Chấm lại & Cập nhật lịch sử' : 'Nộp bài & Chấm điểm'}
            </Button>
          </Card>
        </div>
      )}

      {/* ==================== MIXED MOCK EXAM ==================== */}
      {modeTab === 'mixed' && (
        <div className="space-y-4">
          <Card className="space-y-3">
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Trộn đề ngẫu nhiên từ {ENGLISH_MCQ_QUESTIONS.length} câu cả năm
            </h2>
            <div className="flex flex-wrap gap-2">
              <select
                value={examSize}
                onChange={(e) => setExamSize(Number(e.target.value))}
                aria-label="Chọn số câu"
                className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-sm font-bold text-[var(--text-primary)]"
              >
                <option value={20}>Đề nhanh: 20 câu (15 phút)</option>
                <option value={40}>Đề chuẩn: 40 câu (30 phút)</option>
                <option value={ENGLISH_MCQ_QUESTIONS.length}>Full {ENGLISH_MCQ_QUESTIONS.length} câu (45 phút)</option>
              </select>
              <Button variant="secondary" onClick={() => startMixed('practice')}>
                Luyện tập
              </Button>
              <Button variant="secondary" onClick={() => startMixed('practice', undefined, true)}>
                Tự sinh đề tổng hợp
              </Button>
              <Button onClick={() => startMixed('real', undefined, true)}>
                Thi thật (Tự sinh · Bấm giờ)
              </Button>
            </div>
          </Card>

          {mixedQs.length > 0 && (
            <>
              <div className="sticky top-[64px] z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] px-4 py-2.5 shadow-xs">
                <div className="flex items-center gap-3 text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                  <span>
                    Đã làm: {Object.keys(mixedAns).length}/{mixedQs.length}
                  </span>
                  {examKind === 'real' && !mixedSubmitted && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--color-error-soft)] px-2.5 py-0.5 text-xs text-[var(--color-error)]">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatTime(secsLeft)}
                    </span>
                  )}
                </div>
                {!mixedSubmitted && (
                  <Button onClick={() => void submitMixedExam()}>Nộp bài</Button>
                )}
              </div>

              {mixedSubmitted && (
                <Card className="space-y-3 border-[var(--accent-ch1)]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold uppercase text-[var(--accent-ch1)]">Kết quả</div>
                      <div className="text-3xl font-bold text-[var(--text-primary)]">
                        {((mixedCorrectCount / mixedQs.length) * 10).toFixed(1)}
                        <span className="text-base text-[var(--text-secondary)]">/10</span>
                      </div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        Đúng {mixedCorrectCount}/{mixedQs.length} câu
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {mixedCorrectCount < mixedQs.length && (
                        <Button variant="secondary" onClick={retryWrongMixed}>
                          Làm lại câu sai
                        </Button>
                      )}
                      <Button onClick={() => startMixed('real')}>Thi đề mới</Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {mixedBreakdown.map(([cat, st]) => {
                      const pct = Math.round((st.ok / st.total) * 100);
                      const barCls =
                        pct >= 80
                          ? 'bg-[var(--color-success)]'
                          : pct >= 50
                            ? 'bg-[var(--color-warn)]'
                            : 'bg-[var(--color-error)]';
                      return (
                        <div key={cat} className="space-y-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-2.5 text-xs">
                          <div className="flex justify-between font-bold text-[var(--text-primary)]">
                            <span>{cat}</span>
                            <span>
                              {st.ok}/{st.total} ({pct}%)
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                            <div className={`h-full rounded-full ${barCls}`} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              )}

              <div className="space-y-4">
                {(mixedSections ?? [{ id: 'flat', title: '', subtitle: '', questions: mixedQs }]).map((sec) => (
                  <div key={sec.id} className="space-y-3">
                    {sec.title && (
                      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--accent-ch1-soft)] px-4 py-2.5">
                        <h3 className="text-sm font-semibold text-[var(--accent-ch1)]">
                          {sec.title} ({sec.questions.length} câu)
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)]">{sec.subtitle}</p>
                      </div>
                    )}
                    {sec.questions.map((q) => {
                      const idx = mixedQs.findIndex((m) => m.id === q.id);
                      const chosen = mixedAns[q.id];
                      const showRes = mixedSubmitted || (examKind === 'practice' && chosen !== undefined);
                      const ok = chosen === q.shuffledAns;
                      return (
                    <Card key={q.id} className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs font-bold">
                        <span className="rounded-lg bg-[var(--accent-ch1-soft)] px-2 py-0.5 text-[var(--accent-ch1)]">
                          Câu {idx + 1}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[var(--text-secondary)]">{q.category}</span>
                          {examKind === 'practice' && !mixedSubmitted && (
                            <button
                              type="button"
                              onClick={() =>
                                setMixedOpenHints((p) => ({ ...p, [q.id]: !p[q.id] }))
                              }
                              aria-expanded={!!mixedOpenHints[q.id]}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] px-2 text-xs font-semibold text-[var(--color-warn)]"
                            >
                              <Lightbulb className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                              <span>Gợi ý</span>
                            </button>
                          )}
                        </div>
                      </div>
                      {examKind === 'practice' && !mixedSubmitted && mixedOpenHints[q.id] && (
                        <div className="rounded-xl border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] px-3 py-2 text-xs text-[var(--color-warn)]">
                          <strong>Gợi ý: </strong>
                          {q.hint}
                        </div>
                      )}
                      <p className="text-sm font-bold text-[var(--text-primary)]">
                        <UnderlinedPrompt text={q.q} />
                      </p>
                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {q.shuffledOpts.map((opt, oi) => {
                          const letter = String.fromCharCode(65 + oi);
                          let cls = 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent-ch1)]';
                          let keyCls = 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]';
                          if (showRes) {
                            if (oi === q.shuffledAns) {
                              cls = 'border-[var(--color-success-border)] bg-[var(--color-success-soft)] text-[var(--color-success)] font-medium';
                              keyCls = 'border-[var(--color-success)] bg-[var(--color-success)] text-white';
                            } else if (oi === chosen) {
                              cls = 'border-[var(--color-error-border)] bg-[var(--color-error-soft)] text-[var(--color-error)] font-medium';
                              keyCls = 'border-[var(--color-error)] bg-[var(--color-error)] text-white';
                            } else {
                              cls = 'border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)] opacity-60';
                            }
                          } else if (oi === chosen) {
                            cls = 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)] font-medium';
                            keyCls = 'border-[var(--accent-ch1)] bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]';
                          }
                          return (
                            <button
                              key={oi}
                              type="button"
                              disabled={showRes}
                              onClick={() => setMixedAns((p) => ({ ...p, [q.id]: oi }))}
                              className={`flex min-h-12 items-center gap-3 rounded-xl border px-3 py-2 text-left text-[15px] transition-all duration-150 active:scale-[0.99] ${cls}`}
                            >
                              <span className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-xs font-semibold ${keyCls}`}>
                                {letter}
                              </span>
                              <span className="min-w-0 leading-snug">
                                <UnderlinedPrompt text={opt} />
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      {showRes && (
                        <p className="rounded-xl bg-[var(--bg-page)] p-2.5 text-xs text-[var(--text-primary)]">
                          <strong className={ok ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'}>
                            {ok ? '✓ Đúng!' : '✕ Chưa đúng!'}
                          </strong>{' '}
                          {q.solution.rule}
                        </p>
                      )}
                    </Card>
                      );
                    })}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Recent history */}
      {progress.examHistory.length > 0 && (
        <Card className="space-y-2.5">
          <h2 className="text-base font-bold text-[var(--text-primary)]">Lịch sử thi gần đây</h2>
          <div className="space-y-1.5 text-xs">
            {progress.examHistory.slice(0, 5).map((h, i) => (
              <div
                key={h.id ?? i}
                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2"
              >
                <span className="truncate font-semibold text-[var(--text-primary)]">{h.title}</span>
                <span className="shrink-0 font-bold text-[var(--accent-ch1)]">
                  {h.score.toFixed(1)}/{h.maxScore}đ
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
