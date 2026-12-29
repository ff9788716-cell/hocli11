import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, Lightbulb, PenLine, RotateCcw, X } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ChemEssayPad } from '@/subjects/hoa11/components/ChemEssayPad';
import { ChemText } from '@/subjects/hoa11/components/ChemText';
import {
  HOA11_MCQS,
  HOA11_SHORT_QUESTIONS,
  HOA11_TF_QUESTIONS,
  HOA11_TOPICS,
  calcChemistryTfPoints,
  normalizeChemNumber,
  type ChemTopic,
} from '@/subjects/hoa11/data/chemistry';
import {
  CHEM_GEN_CHAPTERS,
  generateChemMcqBatch,
  type ChemGenChapter,
  type GeneratedChemMcq,
} from '@/subjects/hoa11/data/generator';
import {
  getChemMcqHint,
  getChemShortHint,
  getChemTfHint,
  getGeneratedChemHint,
} from '@/subjects/hoa11/data/hints';
import { useChemDrafts, useChemistryProgress } from '@/subjects/hoa11/store';

type PracticeTab = 'mcq' | 'tf' | 'short';

export function ChemistryPracticePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const [tab, setTab] = useState<PracticeTab>(
    initialTab === 'tf' || initialTab === 'short' ? initialTab : 'mcq',
  );
  const [topic, setTopic] = useState<'ALL' | ChemTopic>('ALL');
  const [wrongOnly, setWrongOnly] = useState(searchParams.get('wrong') === '1');

  const { progress, recordMcq, recordShort } = useChemistryProgress();
  const { drafts, setDraft } = useChemDrafts();
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [openScratch, setOpenScratch] = useState<Record<string, boolean>>({});

  const toggleHint = (key: string) =>
    setOpenHints((prev) => ({ ...prev, [key]: !prev[key] }));
  const toggleScratch = (key: string) =>
    setOpenScratch((prev) => ({ ...prev, [key]: !prev[key] }));

  // Session answers (resettable without wiping saved history)
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, number>>({});
  const [genBatch, setGenBatch] = useState<GeneratedChemMcq[] | null>(null);
  const [genChapter, setGenChapter] = useState<ChemGenChapter>('all');
  const [genAnswers, setGenAnswers] = useState<Record<string, number>>({});
  const [tfAnswers, setTfAnswers] = useState<Record<string, boolean>>({});
  const [tfGraded, setTfGraded] = useState(false);
  const [shortInputs, setShortInputs] = useState<Record<number, string>>({});
  const [shortChecked, setShortChecked] = useState<Record<number, boolean>>({});

  const triggerGenerateBatch = (targetChapter: ChemGenChapter = genChapter) => {
    setGenBatch(
      generateChemMcqBatch(
        10,
        targetChapter === 'ch2' && !wrongOnly && topic !== 'ALL' ? topic : undefined,
        targetChapter,
      ),
    );
    setGenAnswers({});
  };

  const filteredMcqs = useMemo(() => {
    if (wrongOnly) return HOA11_MCQS.filter((q) => progress.mcqWrong.includes(q.id));
    if (topic === 'ALL') return HOA11_MCQS;
    return HOA11_MCQS.filter((q) => q.topic === topic);
  }, [topic, wrongOnly, progress.mcqWrong]);

  const switchTab = (next: PracticeTab) => {
    setTab(next);
    const params = new URLSearchParams(searchParams);
    params.set('tab', next);
    if (next !== 'mcq') params.delete('wrong');
    setSearchParams(params, { replace: true });
  };

  const handleAnswerMcq = (qid: number, oi: number, ans: number) => {
    setMcqAnswers((prev) => ({ ...prev, [qid]: oi }));
    recordMcq(qid, oi === ans);
  };

  const tfTotalScore = useMemo(() => {
    if (!tfGraded) return 0;
    return HOA11_TF_QUESTIONS.reduce((sum, q) => {
      const ok = q.items.filter((it) => tfAnswers[`${q.id}-${it.k}`] === it.ans).length;
      return sum + calcChemistryTfPoints(ok);
    }, 0);
  }, [tfGraded, tfAnswers]);

  const handleCheckShort = (qid: number, expected: string) => {
    const val = normalizeChemNumber(shortInputs[qid] ?? '');
    if (!val) return;
    setShortChecked((prev) => ({ ...prev, [qid]: true }));
    if (val === expected) recordShort(qid);
  };

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
          Bài tập tự luyện · Nitrogen &amp; Sulfur
        </h1>
        <p className="text-[15px] text-[var(--text-secondary)]">
          Đầy đủ 3 dạng bài trắc nghiệm theo cấu trúc GDPT 2018 (50 câu nhiều lựa chọn, 4 câu Đúng–Sai, 8 câu trả lời ngắn).
        </p>
      </div>

      <div className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1">
        {(
          [
            ['mcq', 'Phần I · 50 TN'],
            ['tf', 'Phần II · Đ/S (4)'],
            ['short', 'Phần III · TLN (8)'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => switchTab(id)}
            aria-pressed={tab === id}
            className={`min-h-[44px] rounded-lg px-2 text-xs font-semibold transition-colors sm:text-sm ${
              tab === id
                ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'mcq' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => {
                  setTopic('ALL');
                  setWrongOnly(false);
                }}
                className={`min-h-[44px] shrink-0 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                  topic === 'ALL' && !wrongOnly
                    ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
                }`}
              >
                Tất cả (50)
              </button>
              {HOA11_TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setTopic(t);
                    setWrongOnly(false);
                  }}
                  className={`min-h-[44px] shrink-0 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                    topic === t && !wrongOnly
                      ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={genChapter}
                onChange={(e) => setGenChapter(e.target.value as ChemGenChapter)}
                aria-label="Chọn chương Hóa muốn tự sinh"
                className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-xs font-semibold text-[var(--text-primary)]"
              >
                {CHEM_GEN_CHAPTERS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => triggerGenerateBatch(genChapter)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--accent-ch1)] bg-[var(--accent-ch1)] px-3 text-xs font-semibold text-[var(--accent-ch1-ink)] transition-opacity hover:opacity-90"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>{genBatch ? 'Sinh 10 câu khác' : 'Sinh đúng chương này'}</span>
              </button>
              {genBatch && (
                <button
                  type="button"
                  onClick={() => setGenBatch(null)}
                  className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  Về 50 câu gốc
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setGenBatch(null);
                  setWrongOnly((v) => !v);
                }}
                className={`min-h-[44px] rounded-xl border px-3 text-xs font-semibold tabular-nums transition-colors ${
                  wrongOnly && !genBatch
                    ? 'border-[var(--color-warn)] bg-[var(--color-warn-soft)] text-[var(--color-warn)]'
                    : 'border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] text-[var(--color-warn)]'
                }`}
              >
                {wrongOnly && !genBatch ? 'Đang lọc câu sai' : 'Chỉ câu sai'} ({progress.mcqWrong.length})
              </button>
              {!genBatch && (
                <button
                  type="button"
                  onClick={() => setMcqAnswers({})}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Làm lại lượt</span>
                </button>
              )}
            </div>
          </div>

          {genBatch ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--accent-ch1-soft)] px-4 py-2.5 text-xs text-[var(--text-primary)]">
                Đang hiển thị <strong>{genBatch.length} câu tự sinh</strong> (gồm bài tính toán ngẫu nhiên đổi số liệu và câu hỏi từ cả 6 chương SGK).
              </div>
              {genBatch.map((q, idx) => {
                const chosen = genAnswers[q.id];
                const answered = chosen !== undefined;
                const isCorrect = chosen === q.ans;
                return (
                  <Card key={q.id} className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-[var(--accent-ch1-soft)] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[var(--accent-ch1)]">
                        Câu {idx + 1} {q.isGenerated ? '· Tính toán tự sinh' : ''}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                          {q.chapterLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleHint(`gen-${q.id}`)}
                          aria-expanded={!!openHints[`gen-${q.id}`]}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] px-2.5 text-xs font-semibold text-[var(--color-warn)]"
                        >
                          <Lightbulb className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                          <span>Gợi ý</span>
                        </button>
                      </div>
                    </div>
                    {openHints[`gen-${q.id}`] && (
                      <div className="rounded-xl border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] px-3 py-2 text-xs leading-relaxed text-[var(--color-warn)]">
                        <strong>Gợi ý: </strong>
                        {getGeneratedChemHint(q.chapterLabel)}
                      </div>
                    )}
                    <p className="text-[15px] font-medium leading-relaxed text-[var(--text-primary)]">
                      <ChemText text={q.q} />
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.opts.map((opt, oi) => {
                        const letter = String.fromCharCode(65 + oi);
                        let btnCls =
                          'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent-ch1)]';
                        let keyCls =
                          'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]';
                        if (answered) {
                          if (oi === q.ans) {
                            btnCls =
                              'border-[var(--color-success-border)] bg-[var(--color-success-soft)] text-[var(--color-success)] font-medium';
                            keyCls = 'border-[var(--color-success)] bg-[var(--color-success)] text-white';
                          } else if (oi === chosen) {
                            btnCls =
                              'border-[var(--color-error-border)] bg-[var(--color-error-soft)] text-[var(--color-error)] font-medium';
                            keyCls = 'border-[var(--color-error)] bg-[var(--color-error)] text-white';
                          } else {
                            btnCls =
                              'border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)] opacity-60';
                          }
                        }
                        return (
                          <button
                            key={oi}
                            type="button"
                            disabled={answered}
                            onClick={() => setGenAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                            className={`flex min-h-12 items-center gap-3 rounded-xl border px-3 py-2 text-left text-[15px] transition-all duration-150 active:scale-[0.99] ${btnCls}`}
                          >
                            <span
                              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-xs font-semibold ${keyCls}`}
                            >
                              {letter}
                            </span>
                            <span className="min-w-0 leading-snug">
                              <ChemText text={opt} />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {answered && (
                      <div
                        className={`rounded-xl border p-3 text-sm leading-relaxed ${
                          isCorrect
                            ? 'border-[var(--color-success-border)] bg-[var(--color-success-soft)] text-[var(--color-success)]'
                            : 'border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] text-[var(--color-warn)]'
                        }`}
                      >
                        <strong>{isCorrect ? 'Chính xác! ' : 'Chưa chính xác — xem lại nhé. '}</strong>
                        <ChemText text={q.exp} />
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          ) : filteredMcqs.length === 0 ? (
            <Card className="py-10 text-center text-[15px] text-[var(--text-secondary)]">
              Chưa có câu hỏi nào trong mục này.
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredMcqs.map((q) => {
                const chosen = mcqAnswers[q.id];
                const answered = chosen !== undefined;
                const isCorrect = chosen === q.ans;
                return (
                  <Card key={q.id} className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-[var(--accent-ch1-soft)] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[var(--accent-ch1)]">
                        Câu {q.id}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                          {q.topic}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleHint(`mcq-${q.id}`)}
                          aria-expanded={!!openHints[`mcq-${q.id}`]}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] px-2.5 text-xs font-semibold text-[var(--color-warn)]"
                        >
                          <Lightbulb className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                          <span>Gợi ý</span>
                        </button>
                      </div>
                    </div>
                    {openHints[`mcq-${q.id}`] && (
                      <div className="rounded-xl border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] px-3 py-2 text-xs leading-relaxed text-[var(--color-warn)]">
                        <strong>Gợi ý: </strong>
                        {getChemMcqHint(q)}
                      </div>
                    )}
                    <p className="text-[15px] font-medium leading-relaxed text-[var(--text-primary)]">
                      <ChemText text={q.q} />
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.opts.map((opt, oi) => {
                        const letter = String.fromCharCode(65 + oi);
                        let btnCls =
                          'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent-ch1)]';
                        let keyCls =
                          'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]';
                        if (answered) {
                          if (oi === q.ans) {
                            btnCls =
                              'border-[var(--color-success-border)] bg-[var(--color-success-soft)] text-[var(--color-success)] font-medium';
                            keyCls = 'border-[var(--color-success)] bg-[var(--color-success)] text-white';
                          } else if (oi === chosen) {
                            btnCls =
                              'border-[var(--color-error-border)] bg-[var(--color-error-soft)] text-[var(--color-error)] font-medium';
                            keyCls = 'border-[var(--color-error)] bg-[var(--color-error)] text-white';
                          } else {
                            btnCls =
                              'border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)] opacity-60';
                          }
                        }
                        return (
                          <button
                            key={oi}
                            type="button"
                            disabled={answered}
                            onClick={() => handleAnswerMcq(q.id, oi, q.ans)}
                            className={`flex min-h-12 items-center gap-3 rounded-xl border px-3 py-2 text-left text-[15px] transition-all duration-150 active:scale-[0.99] ${btnCls}`}
                          >
                            <span
                              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-xs font-semibold ${keyCls}`}
                            >
                              {letter}
                            </span>
                            <span className="min-w-0 leading-snug">
                              <ChemText text={opt} />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {answered && (
                      <div
                        className={`rounded-xl border p-3 text-sm leading-relaxed ${
                          isCorrect
                            ? 'border-[var(--color-success-border)] bg-[var(--color-success-soft)] text-[var(--color-success)]'
                            : 'border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] text-[var(--color-warn)]'
                        }`}
                      >
                        <strong>{isCorrect ? 'Chính xác! ' : 'Chưa chính xác — xem lại nhé. '}</strong>
                        <ChemText text={q.exp} />
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'tf' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--accent-ch1-soft)] p-4">
            <div className="space-y-0.5">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Phần II · Câu trắc nghiệm Đúng – Sai (4 câu)
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Thang điểm: đúng 1 ý = 0,1đ · 2 ý = 0,25đ · 3 ý = 0,5đ · 4 ý = 1,0đ.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {tfGraded && (
                <span className="rounded-lg bg-[var(--bg-card)] px-3 py-1.5 text-sm font-semibold tabular-nums text-[var(--accent-ch1)]">
                  Tổng: {tfTotalScore.toFixed(2)} / 4,00đ
                </span>
              )}
              <Button onClick={() => setTfGraded(true)}>Chấm toàn bộ Đúng–Sai</Button>
              {tfGraded && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setTfAnswers({});
                    setTfGraded(false);
                  }}
                >
                  Làm lại
                </Button>
              )}
            </div>
          </div>

          {HOA11_TF_QUESTIONS.map((q) => {
            const correctCount = q.items.filter(
              (it) => tfAnswers[`${q.id}-${it.k}`] === it.ans,
            ).length;
            const pts = calcChemistryTfPoints(correctCount);
            return (
              <Card key={q.id} className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[var(--accent-ch1-soft)] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[var(--accent-ch1)]">
                    Câu {q.id}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleHint(`tf-${q.id}`)}
                      aria-expanded={!!openHints[`tf-${q.id}`]}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] px-2.5 text-xs font-semibold text-[var(--color-warn)]"
                    >
                      <Lightbulb className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>Gợi ý</span>
                    </button>
                    <span className="text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
                      {tfGraded ? `Đúng ${correctCount}/4 ý · +${pts.toFixed(2)}đ` : 'Chưa chấm'}
                    </span>
                  </div>
                </div>
                {openHints[`tf-${q.id}`] && (
                  <div className="rounded-xl border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] px-3 py-2 text-xs leading-relaxed text-[var(--color-warn)]">
                    <strong>Gợi ý: </strong>
                    {getChemTfHint(q.id)}
                  </div>
                )}
                <p className="text-[15px] font-medium leading-relaxed text-[var(--text-primary)]">
                  <ChemText text={q.stem} />
                </p>
                <div className="space-y-2.5">
                  {q.items.map((it) => {
                    const key = `${q.id}-${it.k}`;
                    const picked = tfAnswers[key];
                    const isRight = picked === it.ans;
                    return (
                      <div
                        key={key}
                        className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3"
                      >
                        <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
                          <p className="text-[15px] leading-snug text-[var(--text-primary)]">
                            <strong className="font-semibold">{it.k})</strong>{' '}
                            <ChemText text={it.text} />
                          </p>
                          <div className="flex shrink-0 gap-2">
                            {([true, false] as const).map((val) => {
                              const active = picked === val;
                              return (
                                <button
                                  key={String(val)}
                                  type="button"
                                  disabled={tfGraded}
                                  aria-pressed={active}
                                  onClick={() =>
                                    setTfAnswers((prev) => ({ ...prev, [key]: val }))
                                  }
                                  className={`min-h-[44px] min-w-[68px] rounded-xl border px-3 text-xs font-semibold transition-colors ${
                                    active
                                      ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                                      : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                                  }`}
                                >
                                  {val ? 'Đúng' : 'Sai'}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                        {tfGraded && (
                          <div
                            className={`flex items-start gap-1.5 border-t border-[var(--border-subtle)] pt-2 text-xs leading-relaxed ${
                              isRight ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'
                            }`}
                          >
                            {isRight ? (
                              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                            ) : (
                              <X className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                            )}
                            <span>
                              <strong>
                                {isRight ? 'Đúng' : 'Chưa đúng'} (Đáp án: {it.ans ? 'Đúng' : 'Sai'}):
                              </strong>{' '}
                              <ChemText text={it.exp} />
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {tab === 'short' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--accent-ch1-soft)] p-4">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Phần III · Trả lời ngắn (8 câu)
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Nhập giá trị số (hỗ trợ cả dấu chấm <strong>.</strong> và dấu phẩy <strong>,</strong>) rồi bấm Kiểm tra.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {HOA11_SHORT_QUESTIONS.map((q) => {
              const raw = shortInputs[q.id] ?? '';
              const checked = shortChecked[q.id];
              const isRight = normalizeChemNumber(raw) === q.ans;
              return (
                <Card key={q.id} className="flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-md bg-[var(--accent-ch1-soft)] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[var(--accent-ch1)]">
                        Câu {q.id}
                      </span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleHint(`sh-${q.id}`)}
                          aria-expanded={!!openHints[`sh-${q.id}`]}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] px-2.5 text-xs font-semibold text-[var(--color-warn)]"
                        >
                          <Lightbulb className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                          <span>Gợi ý</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleScratch(`sh-${q.id}`)}
                          aria-expanded={!!openScratch[`sh-${q.id}`]}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 text-xs font-semibold text-[var(--text-primary)]"
                        >
                          <PenLine className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                          <span>Nháp</span>
                        </button>
                      </div>
                    </div>
                    <p className="text-[15px] font-medium leading-relaxed text-[var(--text-primary)]">
                      <ChemText text={q.q} />
                    </p>
                    {openHints[`sh-${q.id}`] && (
                      <div className="rounded-xl border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] px-3 py-2 text-xs leading-relaxed text-[var(--color-warn)]">
                        <strong>Gợi ý: </strong>
                        {getChemShortHint(q.id)}
                      </div>
                    )}
                    {openScratch[`sh-${q.id}`] && (
                      <ChemEssayPad
                        id={`sh-scratch-${q.id}`}
                        label="Nháp tính toán & phương trình"
                        placeholder="Ghi công thức, số mol, đơn vị..."
                        rows={2}
                        value={drafts[`sh-${q.id}`] ?? ''}
                        onChange={(val) => setDraft(`sh-${q.id}`, val)}
                        defaultOpenToolbar={false}
                      />
                    )}
                  </div>
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={raw}
                        onChange={(e) => {
                          setShortInputs((prev) => ({ ...prev, [q.id]: e.target.value }));
                          if (checked) {
                            setShortChecked((prev) => ({ ...prev, [q.id]: false }));
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleCheckShort(q.id, q.ans);
                        }}
                        placeholder="Nhập đáp án số..."
                        aria-label={`Đáp án câu trả lời ngắn ${q.id}`}
                        className="min-h-[44px] flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-[15px] font-medium tabular-nums text-[var(--text-primary)]"
                      />
                      <Button onClick={() => handleCheckShort(q.id, q.ans)}>Kiểm tra</Button>
                    </div>
                    {checked && (
                      <div
                        className={`rounded-xl border p-2.5 text-xs leading-relaxed ${
                          isRight
                            ? 'border-[var(--color-success-border)] bg-[var(--color-success-soft)] text-[var(--color-success)]'
                            : 'border-[var(--color-error-border)] bg-[var(--color-error-soft)] text-[var(--color-error)]'
                        }`}
                      >
                        <strong>
                          {isRight ? 'Chính xác! ' : `Chưa đúng (Đáp án: ${q.ans}). `}
                        </strong>
                        <ChemText text={q.exp} />
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
