import { useEffect, useState } from 'react';
import { Check, Clock, X } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ChemText } from '@/subjects/hoa11/components/ChemText';
import {
  calcChemistryTfPoints,
  normalizeChemNumber,
} from '@/subjects/hoa11/data/chemistry';
import {
  generateChemExam,
  type GeneratedChemExam,
} from '@/subjects/hoa11/data/generator';
import { useChemistryProgress } from '@/subjects/hoa11/store';

type ExamMode = 'full' | 'quick' | 'all-year';

function formatClock(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function ChemistryExamPage() {
  const { recordBestScore } = useChemistryProgress();
  const [exam, setExam] = useState<GeneratedChemExam | null>(null);
  const [secsLeft, setSecsLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [mcqAns, setMcqAns] = useState<Record<number, number>>({});
  const [tfAns, setTfAns] = useState<Record<string, boolean>>({});
  const [shortAns, setShortAns] = useState<Record<number, string>>({});

  const submitExam = (currentExam: GeneratedChemExam) => {
    const isQuick = currentExam.mode === 'quick';
    const p1Ok = currentExam.mcqs.filter((q) => mcqAns[q.id] === q.ans).length;
    const p1Pts = p1Ok * (isQuick ? 0.5 : 0.25);
    const p2Pts = currentExam.tfs.reduce((sum, q) => {
      const ok = q.items.filter((it) => tfAns[`${q.id}_${it.k}`] === it.ans).length;
      return sum + calcChemistryTfPoints(ok) * (isQuick ? 1.5 : 1);
    }, 0);
    const p3Ok = currentExam.shorts.filter(
      (q) => normalizeChemNumber(shortAns[q.id] ?? '') === q.ans,
    ).length;
    const p3Pts = p3Ok * (isQuick ? 0.5 : 0.25);
    const total = Math.min(10, p1Pts + p2Pts + p3Pts);
    recordBestScore(total);
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (!exam || submitted) return;
    if (secsLeft <= 0) {
      submitExam(exam);
      return;
    }
    const id = window.setInterval(() => setSecsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exam, submitted, secsLeft]);

  const startExam = (mode: ExamMode) => {
    const next = generateChemExam(mode);
    setExam(next);
    setSecsLeft(next.durationMinutes * 60);
    setSubmitted(false);
    setMcqAns({});
    setTfAns({});
    setShortAns({});
  };

  if (!exam) {
    return (
      <div className="space-y-5">
        <div className="space-y-1">
          <span className="inline-block rounded-md bg-[var(--accent-ch1-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-ch1)]">
            Phòng thi thử chuẩn GDPT 2018
          </span>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
            Chọn chế độ thi thử Hóa Học 11
          </h1>
          <p className="text-[15px] text-[var(--text-secondary)]">
            Đề được trộn ngẫu nhiên từ 50 TN + 4 Đúng–Sai + 8 Trả lời ngắn, chấm tự động thang điểm 10.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Tổng hợp cả năm (Tự sinh)
              </h2>
              <ul className="space-y-1 text-sm text-[var(--text-secondary)]">
                <li>• <strong>18 câu TN</strong> tự sinh đổi số liệu từ cả 6 chương SGK (4,5đ)</li>
                <li>• <strong>4 câu</strong> Đúng – Sai (4,0đ)</li>
                <li>• <strong>6 câu</strong> Trả lời ngắn (1,5đ)</li>
              </ul>
            </div>
            <Button fullWidth onClick={() => startExam('all-year')}>
              Tự sinh đề cả năm (45p)
            </Button>
          </Card>

          <Card className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Đề 45 phút (Chương 2)
              </h2>
              <ul className="space-y-1 text-sm text-[var(--text-secondary)]">
                <li>• Phần I: <strong>18 câu</strong> TN Nitrogen &amp; Sulfur (4,5đ)</li>
                <li>• Phần II: <strong>4 câu</strong> Đúng – Sai (4,0đ)</li>
                <li>• Phần III: <strong>6 câu</strong> Trả lời ngắn (1,5đ)</li>
              </ul>
            </div>
            <Button variant="secondary" fullWidth onClick={() => startExam('full')}>
              Bắt đầu thi 45 phút
            </Button>
          </Card>

          <Card className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Luyện nhanh 15 phút
              </h2>
              <ul className="space-y-1 text-sm text-[var(--text-secondary)]">
                <li>• Phần I: <strong>10 câu</strong> Trắc nghiệm nhiều lựa chọn (5,0đ)</li>
                <li>• Phần II: <strong>2 câu</strong> Đúng – Sai (3,0đ)</li>
                <li>• Phần III: <strong>4 câu</strong> Trả lời ngắn (2,0đ)</li>
              </ul>
            </div>
            <Button variant="secondary" fullWidth onClick={() => startExam('quick')}>
              Bắt đầu đề 15 phút
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  const isFull = exam.mode !== 'quick';
  const p1Ok = exam.mcqs.filter((q) => mcqAns[q.id] === q.ans).length;
  const p1Pts = p1Ok * (isFull ? 0.25 : 0.5);
  const p2Pts = exam.tfs.reduce((sum, q) => {
    const ok = q.items.filter((it) => tfAns[`${q.id}_${it.k}`] === it.ans).length;
    return sum + calcChemistryTfPoints(ok) * (isFull ? 1 : 1.5);
  }, 0);
  const p3Ok = exam.shorts.filter(
    (q) => normalizeChemNumber(shortAns[q.id] ?? '') === q.ans,
  ).length;
  const p3Pts = p3Ok * (isFull ? 0.25 : 0.5);
  const totalScore = Math.min(10, p1Pts + p2Pts + p3Pts);
  const isUrgent = secsLeft < 300;

  return (
    <div className="space-y-5">
      <div className="sticky top-[64px] z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] px-4 py-2.5 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-[var(--accent-ch1-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-ch1)]">
            {exam.title}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold tabular-nums ${
              isUrgent
                ? 'border-[var(--color-error-border)] bg-[var(--color-error-soft)] text-[var(--color-error)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
            }`}
          >
            <Clock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            {formatClock(secsLeft)}
          </span>
        </div>
        <div className="flex gap-2">
          {!submitted && (
            <Button onClick={() => submitExam(exam)}>Nộp bài chấm điểm</Button>
          )}
          <Button variant="secondary" onClick={() => setExam(null)}>
            Thoát
          </Button>
        </div>
      </div>

      {submitted && (
        <Card className="space-y-4 border-[var(--accent-ch1)]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-ch1)]">
                Kết quả bài thi thử
              </p>
              <p className="text-3xl font-semibold tabular-nums text-[var(--text-primary)]">
                {totalScore.toFixed(2)}
                <span className="text-base font-normal text-[var(--text-secondary)]">/10</span>
              </p>
              <p className="text-sm tabular-nums text-[var(--text-secondary)]">
                Phần I: {p1Pts.toFixed(2)}đ ({p1Ok}/{exam.mcqs.length}) · Phần II: {p2Pts.toFixed(2)}đ · Phần III: {p3Pts.toFixed(2)}đ ({p3Ok}/{exam.shorts.length})
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => startExam(exam.mode)}>Sinh đề khác</Button>
              <Button variant="secondary" onClick={() => setExam(null)}>Chọn chế độ</Button>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 tabular-nums">
              <strong>Phần I (TN):</strong> {p1Ok}/{exam.mcqs.length} câu đúng
            </div>
            <div className="rounded-xl border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] p-3 tabular-nums text-[var(--color-warn)]">
              <strong>Phần II (Đúng–Sai):</strong> {p2Pts.toFixed(2)} / {isFull ? '4,00' : '3,00'}đ
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 tabular-nums">
              <strong>Phần III (TLN):</strong> {p3Ok}/{exam.shorts.length} câu đúng
            </div>
          </div>
        </Card>
      )}

      <Card className="flex flex-wrap items-center gap-1.5 p-3.5">
        <span className="mr-1 text-xs font-semibold text-[var(--text-secondary)]">TN:</span>
        {exam.mcqs.map((q, i) => {
          const done = mcqAns[q.id] !== undefined;
          return (
            <a
              key={q.id}
              href={`#hoa-ex-mcq-${i}`}
              className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold tabular-nums ${
                done
                  ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {i + 1}
            </a>
          );
        })}
      </Card>

      <div className="space-y-4">
        <h2 className="text-base font-semibold text-[var(--accent-ch1)]">
          Phần I · Trắc nghiệm nhiều lựa chọn ({exam.mcqs.length} câu)
        </h2>
        {(exam.sections ?? [{ chapterId: 'ch2', title: '', questions: exam.mcqs }]).map((sec) => (
          <div key={sec.chapterId} className="space-y-3">
            {sec.title && (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--accent-ch1-soft)] px-4 py-2">
                <h3 className="text-sm font-semibold text-[var(--accent-ch1)]">
                  {sec.title} ({sec.questions.length} câu)
                </h3>
              </div>
            )}
            {sec.questions.map((q) => {
              const i = exam.mcqs.findIndex((m) => m.id === q.id);
              const chosen = mcqAns[q.id];
              const ok = chosen === q.ans;
              return (
                <Card key={q.id} id={`hoa-ex-mcq-${i}`} className="space-y-3">
                  <p className="text-[15px] font-medium leading-relaxed text-[var(--text-primary)]">
                    <strong className="tabular-nums text-[var(--accent-ch1)]">Câu {i + 1}.</strong>{' '}
                    <ChemText text={q.q} />
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.opts.map((opt, oi) => {
                      const letter = String.fromCharCode(65 + oi);
                      let cls =
                        'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent-ch1)]';
                      let keyCls =
                        'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]';
                      if (submitted) {
                        if (oi === q.ans) {
                          cls =
                            'border-[var(--color-success-border)] bg-[var(--color-success-soft)] text-[var(--color-success)] font-medium';
                          keyCls = 'border-[var(--color-success)] bg-[var(--color-success)] text-white';
                        } else if (oi === chosen) {
                          cls =
                            'border-[var(--color-error-border)] bg-[var(--color-error-soft)] text-[var(--color-error)] font-medium';
                          keyCls = 'border-[var(--color-error)] bg-[var(--color-error)] text-white';
                        }
                      } else if (oi === chosen) {
                        cls =
                          'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)] font-medium';
                        keyCls =
                          'border-[var(--accent-ch1)] bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]';
                      }
                      return (
                        <button
                          key={oi}
                          type="button"
                          disabled={submitted}
                          onClick={() => setMcqAns((prev) => ({ ...prev, [q.id]: oi }))}
                          className={`flex min-h-12 items-center gap-3 rounded-xl border px-3 py-2 text-left text-[15px] transition-all duration-150 active:scale-[0.99] ${cls}`}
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
                  {submitted && (
                    <p
                      className={`rounded-xl p-2.5 text-xs leading-relaxed ${
                        ok
                          ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                          : 'bg-[var(--color-warn-soft)] text-[var(--color-warn)]'
                      }`}
                    >
                      <strong>Giải thích: </strong>
                      <ChemText text={q.exp} />
                    </p>
                  )}
                </Card>
              );
            })}
          </div>
        ))}

        <h2 className="pt-2 text-base font-semibold text-[var(--accent-ch1)]">
          Phần II · Trắc nghiệm Đúng – Sai ({exam.tfs.length} câu)
        </h2>
        {exam.tfs.map((q, i) => (
          <Card key={q.id} className="space-y-3">
            <p className="text-[15px] font-medium leading-relaxed text-[var(--text-primary)]">
              <strong className="tabular-nums text-[var(--accent-ch1)]">Câu {i + 1}.</strong>{' '}
              <ChemText text={q.stem} />
            </p>
            <div className="space-y-2">
              {q.items.map((it) => {
                const key = `${q.id}_${it.k}`;
                const val = tfAns[key];
                const ok = val === it.ans;
                return (
                  <div
                    key={key}
                    className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3"
                  >
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                      <span className="text-sm text-[var(--text-primary)]">
                        <strong>{it.k})</strong> <ChemText text={it.text} />
                      </span>
                      <div className="flex shrink-0 gap-2">
                        {([true, false] as const).map((choice) => (
                          <button
                            key={String(choice)}
                            type="button"
                            disabled={submitted}
                            onClick={() => setTfAns((prev) => ({ ...prev, [key]: choice }))}
                            className={`min-h-[44px] min-w-[64px] rounded-xl border px-3 text-xs font-semibold ${
                              val === choice
                                ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                                : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                            }`}
                          >
                            {choice ? 'Đúng' : 'Sai'}
                          </button>
                        ))}
                      </div>
                    </div>
                    {submitted && (
                      <p
                        className={`flex items-start gap-1.5 text-xs ${
                          ok ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'
                        }`}
                      >
                        {ok ? (
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                        ) : (
                          <X className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                        )}
                        <span>
                          <strong>Đáp án: {it.ans ? 'Đúng' : 'Sai'}</strong> — <ChemText text={it.exp} />
                        </span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        ))}

        <h2 className="pt-2 text-base font-semibold text-[var(--accent-ch1)]">
          Phần III · Trả lời ngắn ({exam.shorts.length} câu)
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {exam.shorts.map((q, i) => {
            const val = shortAns[q.id] ?? '';
            const ok = normalizeChemNumber(val) === q.ans;
            return (
              <Card key={q.id} className="space-y-2.5">
                <p className="text-sm font-medium leading-relaxed text-[var(--text-primary)]">
                  <strong className="tabular-nums text-[var(--accent-ch1)]">Câu {i + 1}.</strong>{' '}
                  <ChemText text={q.q} />
                </p>
                <input
                  type="text"
                  inputMode="decimal"
                  disabled={submitted}
                  value={val}
                  onChange={(e) => setShortAns((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder="Nhập đáp án số..."
                  aria-label={`Đáp án phần III câu ${i + 1}`}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-[15px] font-medium tabular-nums text-[var(--text-primary)]"
                />
                {submitted && (
                  <p
                    className={`text-xs leading-relaxed ${
                      ok ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'
                    }`}
                  >
                    <strong>{ok ? 'Chính xác' : `Đáp án: ${q.ans}`}</strong> — <ChemText text={q.exp} />
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
