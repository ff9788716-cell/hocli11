import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Grid2X2,
  Send,
  Shuffle,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { EssayEditor } from '@/components/EssayEditor';
import { FigureSvg } from '@/components/FigureSvg';
import { NumberInput } from '@/components/NumberInput';
import { RichText } from '@/components/RichText';
import { TOPIC_LABELS } from '@/content/curriculum';
import { ALL_BUILTIN_QUESTIONS, ALL_EXAM_CONFIGS, resolveQuestionById } from '@/content/question-bank';
import type { ExamResult, ExamSession, Question, TfScoringMode } from '@/content/schemas';
import { db, getTfScoringMode } from '@/lib/db';
import {
  checkEssayAgainstAnswer,
  combineEssayDrafts,
  normalizePhysicsNotation,
} from '@/lib/essay-checker';
import { buildCustomRandomExam, buildFreshRandomExam, getQuestionCompletionState } from '@/lib/exam-generator';
import { gradeExam } from '@/lib/grading';
import { formatNumberVN } from '@/lib/number-parse';

function formatClock(ms: number): string {
  const sec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function sectionLabel(type: Question['type'], saPoints = 0.5): string {
  switch (type) {
    case 'multiple_choice':
      return 'Phần I · Nhiều lựa chọn (0,25đ/câu)';
    case 'true_false':
      return 'Phần II · Đúng / Sai (1,0đ/câu · bậc thang)';
    case 'short_answer':
      return `Phần III · Trả lời ngắn (${formatNumberVN(saPoints, 2)}đ/câu)`;
    case 'essay':
      return 'Phần IV · Tự luận (1,5đ/bài · tự chấm)';
  }
}

export function ExamSessionPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState<ExamSession | null>(null);
  const [result, setResult] = useState<ExamResult | null>(null);
  const [tfScoring, setTfScoring] = useState<TfScoringMode>('bac_thang');
  const [loading, setLoading] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const autoSubmittedRef = useRef(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!sessionId) {
        setLoading(false);
        return;
      }
      const [sess, res, mode] = await Promise.all([
        db.examSessions.get(sessionId),
        db.examResults.get(sessionId),
        getTfScoringMode(db),
      ]);
      if (!active) return;
      setSession(sess ?? null);
      setResult(res ?? null);
      setTfScoring(mode);
      setLoading(false);
    };
    void load();
    return () => {
      active = false;
    };
  }, [sessionId]);

  const questions = useMemo(() => {
    if (!session) return [];
    return session.questionIds
      .map((id) => resolveQuestionById(id, session.generatedQuestions))
      .filter((q): q is Question => Boolean(q));
  }, [session]);

  const persistSession = useCallback(async (next: ExamSession) => {
    setSession(next);
    await db.examSessions.put(next);
  }, []);

  const submitExam = useCallback(
    async (isAuto = false) => {
      if (!session || session.submittedAt) return;
      if (!isAuto && !window.confirm('Em chắc chắn muốn nộp bài thi ngay bây giờ?')) return;

      const submittedAt = Date.now();
      // Preserve written essay drafts and seed smart rubric suggestions before grading
      const nextAnswers: ExamSession['answers'] = { ...session.answers };
      const nextDrafts: Record<string, Record<string, string>> = { ...(session.essayDrafts ?? {}) };
      for (const q of questions) {
        if (q.type === 'essay') {
          const drafts = nextDrafts[q.id] ?? {};
          nextDrafts[q.id] = drafts;
          const check = checkEssayAgainstAnswer(q, drafts);
          nextAnswers[q.id] = check.suggestedRubric;
        }
      }

      const graded = gradeExam(questions, nextAnswers, {
        tfScoring,
        shortAnswerPoints: session.shortAnswerPoints,
        shortAnswerMaxChars: session.shortAnswerMaxChars,
      });
      const durationSeconds = Math.max(0, Math.round((submittedAt - session.startedAt) / 1000));

      const nextSession: ExamSession = {
        ...session,
        answers: nextAnswers,
        essayDrafts: nextDrafts,
        submittedAt,
      };
      const examRes: ExamResult = {
        sessionId: session.id,
        configId: session.configId,
        machineScore: graded.machineScore,
        selfGradedScore: graded.selfGradedScore,
        totalScore: graded.totalScore,
        durationSeconds,
        byTopic: graded.byTopic,
        submittedAt,
      };

      await Promise.all([db.examSessions.put(nextSession), db.examResults.put(examRes)]);
      setSession(nextSession);
      setResult(examRes);
    },
    [session, questions, tfScoring],
  );

  // Timer based strictly on endTime - Date.now()
  useEffect(() => {
    if (!session || session.submittedAt) return;
    const tick = window.setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      if (now >= session.endTime && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        void submitExam(true);
      }
    }, 1000);
    return () => window.clearInterval(tick);
  }, [session, submitExam]);

  const updateAnswer = async (questionId: string, val: ExamSession['answers'][string]) => {
    if (!session) return;
    const next: ExamSession = {
      ...session,
      answers: { ...session.answers, [questionId]: val },
    };
    await persistSession(next);

    // If already submitted (post-submit essay rubric self-grading), recalculate live!
    if (session.submittedAt && result) {
      const graded = gradeExam(questions, next.answers, {
        tfScoring,
        shortAnswerPoints: next.shortAnswerPoints,
        shortAnswerMaxChars: next.shortAnswerMaxChars,
      });
      const updatedRes: ExamResult = {
        ...result,
        machineScore: graded.machineScore,
        selfGradedScore: graded.selfGradedScore,
        totalScore: graded.totalScore,
        byTopic: graded.byTopic,
      };
      setResult(updatedRes);
      await db.examResults.put(updatedRes);
    }
  };

  const updateEssayPart = async (q: Question, label: string, nextValue: string) => {
    if (!session || session.submittedAt) return;
    const prevDrafts = session.essayDrafts?.[q.id] ?? {};
    const updatedPartDrafts = { ...prevDrafts, [label]: nextValue };
    const labels = q.rubric?.map((r) => r.label) ?? ['Bài làm'];
    const combined = combineEssayDrafts(updatedPartDrafts, labels);
    const next: ExamSession = {
      ...session,
      essayDrafts: { ...(session.essayDrafts ?? {}), [q.id]: updatedPartDrafts },
      answers: { ...session.answers, [q.id]: combined },
    };
    await persistSession(next);
  };

  const normalizeEssayQuestion = async (q: Question) => {
    if (!session || session.submittedAt) return;
    const prevDrafts = session.essayDrafts?.[q.id] ?? {};
    const normDrafts: Record<string, string> = {};
    for (const [k, v] of Object.entries(prevDrafts)) {
      normDrafts[k] = normalizePhysicsNotation(v);
    }
    const labels = q.rubric?.map((r) => r.label) ?? ['Bài làm'];
    const combined = combineEssayDrafts(normDrafts, labels);
    const next: ExamSession = {
      ...session,
      essayDrafts: { ...(session.essayDrafts ?? {}), [q.id]: normDrafts },
      answers: { ...session.answers, [q.id]: combined },
    };
    await persistSession(next);
  };

  const toggleFlag = async (questionId: string) => {
    if (!session || session.submittedAt) return;
    const exists = session.flaggedIds.includes(questionId);
    const flaggedIds = exists
      ? session.flaggedIds.filter((id) => id !== questionId)
      : [...session.flaggedIds, questionId];
    await persistSession({ ...session, flaggedIds });
  };

  const gradedDetails = useMemo(() => {
    if (!session || !session.submittedAt) return null;
    return gradeExam(questions, session.answers, {
      tfScoring,
      shortAnswerPoints: session.shortAnswerPoints,
      shortAnswerMaxChars: session.shortAnswerMaxChars,
    });
  }, [session, questions, tfScoring]);

  const handleGenerateSimilarExam = async () => {
    if (!session) return;
    const matchedCfg = ALL_EXAM_CONFIGS.find((c) => c.id === session.configId);
    const seed = Date.now();
    const built = matchedCfg
      ? buildFreshRandomExam(matchedCfg, ALL_BUILTIN_QUESTIONS, seed)
      : buildCustomRandomExam({
          chapters: Array.from(new Set(questions.map((q) => q.chapter).filter((c) => c !== 'ch0'))),
          preset: session.configId.includes('thpt')
            ? 'thpt_50'
            : session.configId.includes('15p')
              ? 'quick_15'
              : 'standard_45',
          basePool: ALL_BUILTIN_QUESTIONS,
          seed,
        });
    const newSessionId = `${built.configId}-${seed}`;
    const nextSession: ExamSession = {
      id: newSessionId,
      configId: built.configId,
      questionIds: built.questions.map((q) => q.id),
      startedAt: seed,
      endTime: seed + built.durationMinutes * 60_000,
      answers: {},
      flaggedIds: [],
      customTitle: built.title,
      generatedQuestions: built.questions.filter((q) => q.id.startsWith('gen-')),
      shortAnswerPoints: built.shortAnswerPoints,
      shortAnswerMaxChars: built.shortAnswerMaxChars,
    };
    await db.examSessions.put(nextSession);
    navigate(`/thi/${newSessionId}`);
  };

  if (loading) {
    return (
      <Card>
        <p className="text-base text-[var(--text-secondary)]">Đang tải phòng thi...</p>
      </Card>
    );
  }

  if (!session || questions.length === 0) {
    return (
      <Card className="space-y-3">
        <p className="text-lg font-bold text-[var(--text-primary)]">Không tìm thấy phiên thi</p>
        <Link
          to="/thi"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent-ch1)] px-4 text-base font-semibold text-[var(--accent-ch1-ink)]"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>Quay lại danh sách đề</span>
        </Link>
      </Card>
    );
  }

  const configTitle =
    session.customTitle ??
    ALL_EXAM_CONFIGS.find((c) => c.id === session.configId)?.title ??
    'Đề thi thử';
  const remainingMs = session.endTime - nowMs;
  const isLowTime = remainingMs < 5 * 60_000;
  const currentQ = questions[currentIdx] ?? questions[0];

  // ==================== POST-SUBMIT RESULT VIEW ====================
  if (session.submittedAt && result && gradedDetails) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            to="/thi"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-base font-semibold text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            <span>Danh sách đề</span>
          </Link>
          <span className="text-sm font-semibold text-[var(--text-secondary)]">
            Thời gian làm: {Math.floor(result.durationSeconds / 60)}p {result.durationSeconds % 60}s
          </span>
        </div>

        {/* Separated 7,0 + 3,0 Score Card */}
        <Card className="space-y-4">
          <div>
            <div className="text-sm font-bold text-[var(--accent-ch1)]">{configTitle}</div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">
              Kết quả bài thi thử
            </h1>
          </div>

          <div className={`grid grid-cols-1 gap-3 ${gradedDetails.maxSelfGradedScore > 0 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
            <div className="rounded-2xl border border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] p-4 text-center">
              <div className="text-sm font-semibold text-[var(--text-secondary)]">Điểm máy chấm</div>
              <div className="mt-1 text-2xl font-bold text-[var(--accent-ch1)]">
                {formatNumberVN(result.machineScore, 2)} / {formatNumberVN(gradedDetails.maxMachineScore, 2)}
              </div>
            </div>
            {gradedDetails.maxSelfGradedScore > 0 && (
              <div className="rounded-2xl border border-[var(--color-warn)] bg-[var(--color-warn-soft)] p-4 text-center">
                <div className="text-sm font-semibold text-[var(--text-secondary)]">Điểm tự chấm</div>
                <div className="mt-1 text-2xl font-bold text-[var(--color-warn)]">
                  {formatNumberVN(result.selfGradedScore, 2)} / {formatNumberVN(gradedDetails.maxSelfGradedScore, 2)}
                </div>
              </div>
            )}
            <div className="rounded-2xl border border-[var(--color-success)] bg-[var(--color-success-soft)] p-4 text-center">
              <div className="text-sm font-semibold text-[var(--text-secondary)]">Tổng điểm</div>
              <div className="mt-1 text-3xl font-bold text-[var(--color-success)]">
                {formatNumberVN(result.totalScore, 2)} / {formatNumberVN(gradedDetails.maxTotalScore, 2)}
              </div>
            </div>
          </div>

          <p className="text-sm text-[var(--text-secondary)]">
            Chấm Đúng/Sai theo chế độ <strong>{tfScoring === 'bac_thang' ? 'bậc thang (0,1 / 0,25 / 0,5 / 1,0)' : 'đều (0,25đ/ý)'}</strong>.
            {gradedDetails.maxSelfGradedScore > 0 && (
              <> Kéo xuống bài Tự luận để tích thang điểm và cập nhật <strong>Điểm tự chấm</strong> trực tiếp!</>
            )}
          </p>

          <Button fullWidth onClick={() => void handleGenerateSimilarExam()}>
            <Shuffle className="h-4 w-4" aria-hidden="true" />
            <span>Tạo đề mới tương tự (đổi số liệu)</span>
          </Button>
        </Card>

        {/* Per-topic Breakdown */}
        <Card className="space-y-3">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Phân tích theo chuyên đề</h2>
          <div className="space-y-2.5">
            {Object.entries(result.byTopic).map(([topicId, stat]) => {
              const pct = stat.max > 0 ? Math.round((stat.earned / stat.max) * 100) : 0;
              return (
                <div key={topicId} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {TOPIC_LABELS[topicId] ?? topicId}
                    </span>
                    <span className="font-bold text-[var(--text-secondary)]">
                      {formatNumberVN(stat.earned, 2)} / {formatNumberVN(stat.max, 2)}đ ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: pct >= 70 ? 'var(--color-success)' : pct >= 40 ? 'var(--color-warn)' : 'var(--color-error)',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Full Solution & Essay Self-Grading Review */}
        <div className="space-y-3">
          <h2 className="text-xl font-bold text-[var(--text-primary)]">
            Xem lại chi tiết toàn bộ {questions.length} câu
          </h2>
          {questions.map((q, idx) => {
            const det = gradedDetails.details[q.id];
            const ans = session.answers[q.id];
            const rubricMap =
              q.type === 'essay' && ans && typeof ans === 'object' && !Array.isArray(ans)
                ? (ans as Record<string, boolean>)
                : {};

            return (
              <Card key={q.id} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--accent-ch1)]">
                    Câu {idx + 1} · {sectionLabel(q.type, session.shortAnswerPoints)}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-0.5 text-sm font-bold ${
                      det.isCorrect
                        ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                        : 'bg-[var(--color-error-soft)] text-[var(--color-error)]'
                    }`}
                  >
                    {det.isCorrect ? (
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                    )}
                    {formatNumberVN(det.earned, 2)}/{formatNumberVN(det.maxPoints, 2)}đ
                  </span>
                </div>

                <div className="text-base text-[var(--text-primary)]">
                  <RichText text={q.prompt} />
                </div>
                {q.figure && <FigureSvg figure={q.figure} />}

                {q.type === 'multiple_choice' && (
                  <p className="text-sm text-[var(--text-secondary)]">
                    Em chọn: <strong>{String(ans ?? 'Chưa chọn')}</strong> · Đáp án đúng:{' '}
                    <strong className="text-[var(--color-success)]">{String(q.correctAnswer)}</strong>
                  </p>
                )}

                {q.type === 'true_false' && q.statements && (
                  <div className="space-y-1.5 text-sm">
                    {q.statements.map((st, sIdx) => {
                      const arr = Array.isArray(ans) ? ans : [null, null, null, null];
                      const ok = det.statementResults?.[sIdx];
                      return (
                        <div
                          key={st.key}
                          className={`rounded-lg border p-2 ${
                            ok
                              ? 'border-[var(--color-success)] bg-[var(--color-success-soft)]'
                              : 'border-[var(--color-error)] bg-[var(--color-error-soft)]'
                          }`}
                        >
                          <strong>{st.key})</strong> <RichText text={st.text} /> —{' '}
                          <strong>
                            Em chọn: {arr[sIdx] === true ? 'Đ' : arr[sIdx] === false ? 'S' : 'Trống'} · Đáp án:{' '}
                            {st.answer ? 'Đ' : 'S'}
                          </strong>
                        </div>
                      );
                    })}
                  </div>
                )}

                {q.type === 'short_answer' && (
                  <p className="text-sm text-[var(--text-secondary)]">
                    Em nhập: <strong>{String(ans ?? 'Chưa nhập')}</strong> · Đáp số đúng:{' '}
                    <strong className="text-[var(--color-success)]">
                      {formatNumberVN(Number(q.correctAnswer), 3)} {q.unit}
                    </strong>
                  </p>
                )}

                {q.type === 'essay' && q.rubric && (() => {
                  const savedDrafts = session.essayDrafts?.[q.id] ?? {};
                  const essayCheck = checkEssayAgainstAnswer(q, savedDrafts);
                  return (
                    <div className="space-y-3">
                      <EssayEditor
                        questionId={q.id}
                        rubric={q.rubric}
                        partDrafts={savedDrafts}
                        readOnly
                        checkSummary={essayCheck}
                        onChangePart={() => {}}
                      />
                      <div className="space-y-2 rounded-xl border border-dashed border-[var(--color-warn)] bg-[var(--color-warn-soft)] p-3">
                        <div className="text-sm font-bold text-[var(--text-primary)]">
                          Tự chấm từng ý (đã gợi ý tự động theo bài làm, em có thể chỉnh lại):
                        </div>
                        {q.rubric.map((r) => (
                          <label key={r.label} className="flex min-h-[44px] items-start gap-2.5 text-sm">
                            <input
                              type="checkbox"
                              className="mt-1 h-5 w-5 accent-[var(--accent-ch1)]"
                              checked={Boolean(rubricMap[r.label])}
                              onChange={(e) =>
                                void updateAnswer(q.id, { ...rubricMap, [r.label]: e.target.checked })
                              }
                            />
                            <span>
                              <strong>{r.label} (+{formatNumberVN(r.points, 2)}đ):</strong>{' '}
                              <RichText text={r.criterion} />
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                <div className="space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3 text-sm">
                  <p>
                    <strong>Bước 1:</strong> <RichText text={q.solution.formulaAndUnits} />
                  </p>
                  {q.solution.summaryAndConversion && (
                    <p>
                      <strong>Bước 2:</strong> <RichText text={q.solution.summaryAndConversion} />
                    </p>
                  )}
                  {q.solution.calculation && (
                    <p>
                      <strong>Bước 3:</strong> <RichText text={q.solution.calculation} />
                    </p>
                  )}
                  <p>
                    <strong>Bước 4:</strong> <RichText text={q.solution.finalAnswerAndTrap} />
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // ==================== ACTIVE EXAM VIEW ====================
  const isFlagged = session.flaggedIds.includes(currentQ.id);
  const completedCount = questions.filter(
    (q) => getQuestionCompletionState(q, session.answers[q.id]) === 'done',
  ).length;
  const partialCount = questions.filter(
    (q) => getQuestionCompletionState(q, session.answers[q.id]) === 'partial',
  ).length;

  return (
    <div className="space-y-4">
      {/* Top sticky exam bar */}
      <div className="sticky top-[61px] z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)]/95 p-3 backdrop-blur-sm">
        <div
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-lg font-bold tabular-nums ${
            isLowTime
              ? 'border border-[var(--color-error)] bg-[var(--color-error-soft)] text-[var(--color-error)]'
              : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
          }`}
          role="timer"
          aria-live="off"
        >
          {isLowTime ? (
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Clock className="h-5 w-5" aria-hidden="true" />
          )}
          <span>{formatClock(remainingMs)}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaletteOpen((v) => !v)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3 text-sm font-bold text-[var(--text-primary)]"
          >
            <Grid2X2 className="h-4 w-4" aria-hidden="true" />
            <span>
              {completedCount}/{questions.length}
              {partialCount > 0 ? ` (+${partialCount} dở)` : ''}
            </span>
          </button>

          <Button onClick={() => void submitExam(false)} className="px-3.5 text-sm">
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Nộp bài</span>
          </Button>
        </div>
      </div>

      {/* 4-state Question Palette */}
      {paletteOpen && (
        <Card className="space-y-3 p-3.5">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1">
              <span className="h-3.5 w-3.5 rounded border border-[var(--border)] bg-[var(--bg-page)]" />
              Chưa làm
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3.5 w-3.5 rounded border border-[var(--color-warn)] bg-[var(--color-warn-soft)]" />
              Làm dở
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3.5 w-3.5 rounded bg-[var(--color-success)]" />
              Đã làm
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3.5 w-3.5 rounded border-2 border-[var(--color-error)]" />
              Xem lại
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
            {questions.map((q, i) => {
              const state = getQuestionCompletionState(q, session.answers[q.id]);
              const flagged = session.flaggedIds.includes(q.id);
              let cls = 'border-[var(--border)] bg-[var(--bg-page)] text-[var(--text-primary)]';
              if (state === 'done') {
                cls = 'border-[var(--color-success)] bg-[var(--color-success)] text-white dark:text-[#020617]';
              } else if (state === 'partial') {
                cls = 'border-[var(--color-warn)] bg-[var(--color-warn-soft)] text-[var(--color-warn)]';
              }
              if (flagged) cls += ' ring-2 ring-[var(--color-error)]';
              if (i === currentIdx) cls += ' outline outline-2 outline-[var(--accent-ch1)] outline-offset-1';

              const labelState =
                state === 'done' ? 'Đã làm' : state === 'partial' ? 'Làm dở' : 'Chưa làm';

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setCurrentIdx(i);
                    setPaletteOpen(false);
                  }}
                  aria-label={`Câu ${i + 1}: ${labelState}${flagged ? ', đã cắm cờ xem lại' : ''}`}
                  data-state={state}
                  className={`relative flex min-h-[44px] items-center justify-center rounded-xl border text-sm font-bold ${cls}`}
                >
                  {i + 1}
                  {flagged && (
                    <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-[var(--color-error)]" />
                  )}
                </button>
              );
            })}
          </div>
        </Card>
      )}

      {/* Active Question Card */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-sm font-bold text-[var(--accent-ch1)]">
              Câu {currentIdx + 1}/{questions.length} · {sectionLabel(currentQ.type, session.shortAnswerPoints)}
            </div>
            <div className="text-xs text-[var(--text-secondary)]">{currentQ.topic}</div>
          </div>
          <button
            type="button"
            onClick={() => void toggleFlag(currentQ.id)}
            aria-pressed={isFlagged}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-sm font-semibold ${
              isFlagged
                ? 'border-[var(--color-error)] bg-[var(--color-error-soft)] text-[var(--color-error)]'
                : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            <Flag className="h-4 w-4" aria-hidden="true" />
            <span>{isFlagged ? 'Bỏ cờ' : 'Xem lại'}</span>
          </button>
        </div>

        <div className="text-base leading-relaxed text-[var(--text-primary)]">
          <RichText text={currentQ.prompt} />
        </div>
        {currentQ.figure && <FigureSvg figure={currentQ.figure} />}

        {/* Multiple choice */}
        {currentQ.type === 'multiple_choice' && currentQ.options && (
          <div className="space-y-2.5">
            {currentQ.options.map((opt) => {
              const selected = session.answers[currentQ.id] === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => void updateAnswer(currentQ.id, opt.key)}
                  className={`flex min-h-[52px] w-full items-start gap-2.5 rounded-xl border p-3 text-left text-base font-medium transition-colors ${
                    selected
                      ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--text-primary)]'
                      : 'border-[var(--border)] bg-[var(--bg-page)] text-[var(--text-primary)]'
                  }`}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current text-sm font-bold">
                    {opt.key}
                  </span>
                  <span className="flex-1">
                    <RichText text={opt.text} />
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* True / False (4 statements) */}
        {currentQ.type === 'true_false' && currentQ.statements && (
          <div className="space-y-2.5">
            {currentQ.statements.map((st, sIdx) => {
              const arr = (Array.isArray(session.answers[currentQ.id])
                ? session.answers[currentQ.id]
                : [null, null, null, null]) as [boolean | null, boolean | null, boolean | null, boolean | null];
              const val = arr[sIdx];
              const setChoice = (b: boolean) => {
                const next = [...arr] as [boolean | null, boolean | null, boolean | null, boolean | null];
                next[sIdx] = b;
                void updateAnswer(currentQ.id, next);
              };
              return (
                <div
                  key={st.key}
                  className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3"
                >
                  <div className="text-base text-[var(--text-primary)]">
                    <strong>{st.key})</strong> <RichText text={st.text} />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setChoice(true)}
                      aria-pressed={val === true}
                      className={`min-h-[44px] min-w-[84px] rounded-xl border px-3 text-base font-semibold ${
                        val === true
                          ? 'border-[var(--color-success)] bg-[var(--color-success)] text-white dark:text-[#020617]'
                          : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                      }`}
                    >
                      Đúng
                    </button>
                    <button
                      type="button"
                      onClick={() => setChoice(false)}
                      aria-pressed={val === false}
                      className={`min-h-[44px] min-w-[84px] rounded-xl border px-3 text-base font-semibold ${
                        val === false
                          ? 'border-[var(--color-error)] bg-[var(--color-error)] text-white dark:text-[#020617]'
                          : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                      }`}
                    >
                      Sai
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Short answer */}
        {currentQ.type === 'short_answer' && (
          <NumberInput
            id={`exam-sa-${currentQ.id}`}
            label="Đáp số của em"
            value={String(session.answers[currentQ.id] ?? '')}
            onChange={(v) => void updateAnswer(currentQ.id, v)}
            unit={currentQ.unit}
            maxChars={session.shortAnswerMaxChars}
            helperText={
              session.shortAnswerMaxChars
                ? `Nhập số (chấp nhận dấu phẩy/chấm, tối đa ${session.shortAnswerMaxChars} ký tự).`
                : 'Nhập số (chấp nhận cả dấu phẩy và dấu chấm).'
            }
          />
        )}

        {/* Essay */}
        {currentQ.type === 'essay' && (
          <div className="space-y-2">
            <div className="text-sm font-semibold text-[var(--text-secondary)]">
              Trình bày tự luận theo từng ý (dùng thanh ký hiệu &amp; đơn vị để ghi chuẩn — sau khi nộp bài sẽ tự kiểm tra số, đơn vị và gợi ý chấm điểm):
            </div>
            <EssayEditor
              questionId={currentQ.id}
              rubric={currentQ.rubric}
              partDrafts={session.essayDrafts?.[currentQ.id] ?? {}}
              hideCriteria
              onChangePart={(label, val) => void updateEssayPart(currentQ, label, val)}
              onNormalizeAll={() => void normalizeEssayQuestion(currentQ)}
            />
          </div>
        )}

        <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-4">
          <Button
            variant="secondary"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            <span>Câu trước</span>
          </Button>
          {currentIdx < questions.length - 1 ? (
            <Button onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}>
              <span>Câu tiếp</span>
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </Button>
          ) : (
            <Button onClick={() => void submitExam(false)}>
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Nộp bài</span>
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
