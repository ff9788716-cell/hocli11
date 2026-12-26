import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  PenTool,
} from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { FigureSvg } from '@/components/FigureSvg';
import { Formula } from '@/components/Formula';
import { NumberInput } from '@/components/NumberInput';
import { RichText } from '@/components/RichText';
import { SpeakButton } from '@/components/SpeakButton';
import { stopSpeaking } from '@/lib/tts';
import { OscillationSim } from '@/simulations/OscillationSim';
import { StandingWaveSim } from '@/simulations/StandingWaveSim';
import { YoungInterferenceSim } from '@/simulations/YoungInterferenceSim';
import { ElectricFieldSim } from '@/simulations/ElectricFieldSim';
import { CircuitSim } from '@/simulations/CircuitSim';
import { ALL_BUILTIN_QUESTIONS } from '@/content/question-bank';
import { FULL_CURRICULUM } from '@/content/curriculum';
import { FORMULAS } from '@/content/formulas';
import { SAMPLE_LESSONS } from '@/content/sample-lessons';
import { db, getCompletedLessons, markLessonCompleted } from '@/lib/db';
import { parseNumberInput } from '@/lib/number-parse';

const STEP_LABELS = [
  'Khởi động',
  'Hiện tượng',
  'Thẻ lý thuyết',
  'Giải phẫu CT',
  'Ví dụ mẫu',
  'Điền 1 bước',
  'Chốt bài',
];

export function LessonPage() {
  const { chapterId, lessonId } = useParams();
  const lesson = SAMPLE_LESSONS.find((l) => l.id === lessonId);
  const curriculumMeta = useMemo(() => {
    const ch = FULL_CURRICULUM.find((c) => c.id === chapterId);
    const l = ch?.lessons.find((x) => x.id === lessonId);
    return { ch, l };
  }, [chapterId, lessonId]);

  const [step, setStep] = useState(0);
  const [warmupChoices, setWarmupChoices] = useState<Record<string, string>>({});
  const [selectedSymbolKey, setSelectedSymbolKey] = useState<string | null>(null);
  const [revealedLines, setRevealedLines] = useState(1);
  const [fillValues, setFillValues] = useState<Record<string, string>>({});
  const [fillChecked, setFillChecked] = useState<Record<string, boolean>>({});
  const [completed, setCompleted] = useState(false);
  const [speechRate, setSpeechRate] = useState<number>(1);

  useEffect(() => {
    stopSpeaking();
    return () => stopSpeaking();
  }, [step, lessonId]);

  useEffect(() => {
    setStep(0);
    setWarmupChoices({});
    setSelectedSymbolKey(null);
    setRevealedLines(1);
    setFillValues({});
    setFillChecked({});
    void getCompletedLessons(db).then((list) => {
      if (lessonId) setCompleted(list.includes(lessonId));
    });
  }, [lessonId]);

  // Fallback for lessons whose full 7-step authoring happens in Stage 5/6
  if (!lesson) {
    const relatedFormulas = FORMULAS.filter(
      (f) => f.topicId === curriculumMeta.l?.topicId || f.chapter === curriculumMeta.ch?.id,
    ).slice(0, 3);

    return (
      <div className="space-y-4">
        <Link
          to="/hoc"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-base font-semibold text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>Lộ trình cả năm</span>
        </Link>

        <Card className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-[var(--bg-subtle)] px-2.5 py-0.5 text-sm font-bold">
              {curriculumMeta.ch?.shortLabel ?? chapterId}
            </span>
            <span className="rounded-lg border border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] px-2 py-0.5 text-sm font-semibold text-[var(--accent-ch1)]">
              Tóm tắt nhanh &amp; luyện tập
            </span>
          </div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            {curriculumMeta.l ? `${curriculumMeta.l.label}: ${curriculumMeta.l.title}` : 'Bài học'}
          </h1>
          <p className="text-base text-[var(--text-secondary)]">
            {curriculumMeta.l?.subtitle ?? 'Bài học thuộc chương trình Vật lí 11 Kết nối tri thức.'}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              to={chapterId && chapterId !== 'ch0' ? `/luyen?chapter=${chapterId}` : '/luyen'}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent-ch1)] px-4 text-base font-semibold text-[var(--accent-ch1-ink)]"
            >
              <PenTool className="h-5 w-5" aria-hidden="true" />
              <span>Luyện câu hỏi chương này</span>
            </Link>
            <Link
              to="/cong-thuc"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-4 text-base font-semibold text-[var(--text-primary)]"
            >
              Tra Sổ công thức
            </Link>
          </div>
        </Card>

        {relatedFormulas.length > 0 && (
          <Card className="space-y-3">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">Công thức cốt lõi liên quan</h2>
            {relatedFormulas.map((f) => (
              <div key={f.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3">
                <div className="text-base font-semibold">{f.title}</div>
                <Formula latex={f.latex} block />
              </div>
            ))}
          </Card>
        )}
      </div>
    );
  }

  const warmupQuestions = lesson.warmupIds
    .map((id) => ALL_BUILTIN_QUESTIONS.find((q) => q.id === id))
    .filter((q): q is NonNullable<typeof q> => Boolean(q));

  const anatomyFormulas = lesson.formulaAnatomyIds
    .map((id) => FORMULAS.find((f) => f.id === id))
    .filter((f): f is NonNullable<typeof f> => Boolean(f));

  const handleFinishLesson = async () => {
    await markLessonCompleted(db, lesson.id);
    setCompleted(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/hoc"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-base font-semibold text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>Lộ trình</span>
        </Link>
        <span className="text-sm font-bold text-[var(--accent-ch1)]">
          Bước {step + 1}/7 · {STEP_LABELS[step]}
        </span>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">{lesson.title}</h1>
        <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
          Thời lượng dự kiến ~{lesson.estimatedMinutes} phút
          {completed ? ' · ✓ Đã hoàn thành' : ''}
        </p>
      </div>

      {/* 7-step progress bar */}
      <div className="grid grid-cols-7 gap-1.5" role="group" aria-label="Tiến độ 7 bước bài học">
        {STEP_LABELS.map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(i)}
            aria-label={`Bước ${i + 1}: ${label}`}
            aria-current={step === i ? 'step' : undefined}
            className={`h-3 rounded-full transition-colors ${
              i === step
                ? 'bg-[var(--accent-ch1)]'
                : i < step
                  ? 'bg-[var(--color-success)]'
                  : 'bg-[var(--bg-subtle)]'
            }`}
          />
        ))}
      </div>

      {/* Step Content */}
      <Card className="space-y-4">
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">1. Khởi động nhanh (2 câu kiểm tra gốc)</h2>
            {warmupQuestions.map((q, idx) => {
              const picked = warmupChoices[q.id];
              return (
                <div key={q.id} className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3">
                  <div className="text-base font-medium">
                    <strong>Câu {idx + 1}:</strong> <RichText text={q.prompt} />
                  </div>
                  {q.type === 'multiple_choice' && q.options ? (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.options.map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setWarmupChoices((prev) => ({ ...prev, [q.id]: opt.key }))}
                          className={`min-h-[44px] rounded-xl border px-3 py-2 text-left text-base ${
                            picked === opt.key
                              ? opt.key === q.correctAnswer
                                ? 'border-[var(--color-success)] bg-[var(--color-success-soft)]'
                                : 'border-[var(--color-error)] bg-[var(--color-error-soft)]'
                              : 'border-[var(--border)] bg-[var(--bg-card)]'
                          }`}
                        >
                          <strong>{opt.key}.</strong> <RichText text={opt.text} />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-[var(--text-secondary)]">
                      Gợi ý nhanh: <RichText text={q.hints[0]} /> · Đáp án chuẩn: <strong>{String(q.correctAnswer).replace('.', ',')} {q.unit}</strong>.
                    </p>
                  )}
                  {picked && q.type === 'multiple_choice' && (
                    <p className="text-sm text-[var(--text-secondary)]">
                      {picked === q.correctAnswer ? '✓ Chính xác! Em sẵn sàng vào bài.' : `✕ Chưa đúng — xem kĩ thẻ lý thuyết ở Bước 3 nhé.`}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold">2. Nhìn hiện tượng: {lesson.phenomenon.title}</h2>
              <SpeakButton
                text={`${lesson.phenomenon.title}. ${lesson.phenomenon.description}`}
                rate={speechRate}
                compact
              />
            </div>
            <p className="text-base leading-relaxed text-[var(--text-primary)]">
              <RichText text={lesson.phenomenon.description} />
            </p>
            {lesson.phenomenon.simId === 'dao-dong' && <OscillationSim />}
            {lesson.phenomenon.simId === 'song-dung' && <StandingWaveSim />}
            {lesson.phenomenon.simId === 'khe-young' && <YoungInterferenceSim />}
            {lesson.phenomenon.simId === 'dien-truong' && <ElectricFieldSim />}
            {lesson.phenomenon.simId === 'mach-dien' && <CircuitSim />}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold">3. Thẻ lý thuyết (mỗi thẻ một ý)</h2>
              <label className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-2.5 text-sm font-semibold text-[var(--text-secondary)]">
                <span>Tốc độ đọc:</span>
                <select
                  aria-label="Tốc độ đọc to"
                  value={speechRate}
                  onChange={(e) => setSpeechRate(Number(e.target.value))}
                  className="bg-transparent font-bold text-[var(--text-primary)]"
                >
                  <option value={0.85}>0,85×</option>
                  <option value={1}>1×</option>
                  <option value={1.15}>1,15×</option>
                </select>
              </label>
            </div>
            {lesson.cards.map((c, idx) => (
              <div key={c.id} className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-bold text-[var(--accent-ch1)]">
                    Thẻ {idx + 1}/{lesson.cards.length} · {c.title}
                  </div>
                  <SpeakButton text={`${c.title}. ${c.body}`} rate={speechRate} compact />
                </div>
                <p className="text-base leading-relaxed">
                  <RichText text={c.body} />
                </p>
                {c.figure && <FigureSvg figure={c.figure} />}
              </div>
            ))}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">4. Giải phẫu công thức (chạm từng ký hiệu)</h2>
            {anatomyFormulas.map((f) => (
              <div key={f.id} className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3.5">
                <div className="text-base font-bold text-[var(--text-primary)]">{f.title}</div>
                <Formula latex={f.latex} block />
                <div className="flex flex-wrap gap-2">
                  {f.symbols.map((s) => {
                    const key = `${f.id}:${s.symbol}`;
                    const active = selectedSymbolKey === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedSymbolKey(active ? null : key)}
                        aria-pressed={active}
                        className={`min-h-[44px] rounded-xl border px-3 text-base font-semibold ${
                          active
                            ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                            : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                        }`}
                      >
                        <Formula latex={s.symbol} />
                      </button>
                    );
                  })}
                </div>
                {f.symbols.map((s) => {
                  const key = `${f.id}:${s.symbol}`;
                  if (selectedSymbolKey !== key) return null;
                  return (
                    <div key={key} className="rounded-xl border border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] p-3 text-base">
                      <strong><Formula latex={s.symbol} />:</strong> {s.meaning} · Đơn vị chuẩn: <strong>{s.unitSI}</strong>.
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">5. Ví dụ mẫu (mở từng dòng)</h2>
            {lesson.workedExamples.map((ex) => (
              <div key={ex.id} className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3.5">
                <div className="text-base font-bold">{ex.title}</div>
                <p className="text-base"><RichText text={ex.prompt} /></p>
                <div className="space-y-2">
                  {ex.lines.slice(0, revealedLines).map((ln, idx) => (
                    <div
                      key={idx}
                      className={`rounded-lg border p-2.5 text-base ${
                        ln.highlightUnit
                          ? 'border-[var(--color-warn)] bg-[var(--color-warn-soft)]'
                          : 'border-[var(--border)] bg-[var(--bg-card)]'
                      }`}
                    >
                      <strong>{ln.label}:</strong> <RichText text={ln.text} />
                    </div>
                  ))}
                </div>
                {revealedLines < ex.lines.length ? (
                  <Button variant="secondary" onClick={() => setRevealedLines((n) => n + 1)}>
                    <Eye className="h-5 w-5" aria-hidden="true" />
                    <span>Hiện dòng tiếp theo ({revealedLines}/{ex.lines.length})</span>
                  </Button>
                ) : (
                  <div className="flex items-start gap-2 rounded-lg border-l-4 border-[var(--color-error)] bg-[var(--color-error-soft)] p-2.5 text-base">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-error)]" aria-hidden="true" />
                    <span><strong>Bẫy cần nhớ:</strong> <RichText text={ex.trapNote} /></span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">6. Điền 1 bước còn thiếu (Scaffolding)</h2>
            {lesson.guidedFills.map((gf) => {
              const raw = fillValues[gf.id] ?? '';
              const checked = fillChecked[gf.id];
              const parsed = parseNumberInput(raw);
              const isOk =
                typeof gf.expectedAnswer === 'number'
                  ? parsed.ok && Math.abs(parsed.value - gf.expectedAnswer) <= 0.01
                  : raw.trim().toLowerCase() === String(gf.expectedAnswer).trim().toLowerCase();

              return (
                <div key={gf.id} className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3.5">
                  <p className="text-base"><RichText text={gf.prompt} /></p>
                  <NumberInput
                    id={`gf-${gf.id}`}
                    label={gf.blankLabel}
                    value={raw}
                    onChange={(v) => setFillValues((prev) => ({ ...prev, [gf.id]: v }))}
                    unit={gf.unit}
                  />
                  <Button
                    variant="secondary"
                    onClick={() => setFillChecked((prev) => ({ ...prev, [gf.id]: true }))}
                  >
                    Kiểm tra bước này
                  </Button>
                  {checked && (
                    <div
                      className={`rounded-xl border p-3 text-base ${
                        isOk
                          ? 'border-[var(--color-success)] bg-[var(--color-success-soft)] text-[var(--color-success)]'
                          : 'border-[var(--color-error)] bg-[var(--color-error-soft)] text-[var(--color-error)]'
                      }`}
                    >
                      <strong>{isOk ? '✓ Chuẩn rồi!' : '✕ Thử lại nhé:'}</strong>{' '}
                      <RichText text={isOk ? gf.explanation : gf.hint} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold">7. Chốt bài học</h2>
              <SpeakButton
                text={`Ý chốt cần nhớ: ${lesson.summaryCard.keyTakeaway}. Lỗi sai cần tránh: ${lesson.summaryCard.topTrap}`}
                rate={speechRate}
                compact
              />
            </div>
            <div className="rounded-xl border border-[var(--color-success)] bg-[var(--color-success-soft)] p-3.5 text-base">
              <strong>Ý chốt cần nhớ:</strong> <RichText text={lesson.summaryCard.keyTakeaway} />
            </div>
            <div className="rounded-xl border border-[var(--color-warn)] bg-[var(--color-warn-soft)] p-3.5 text-base">
              <strong>1 lỗi sai kinh điển cần tránh:</strong> <RichText text={lesson.summaryCard.topTrap} />
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button onClick={() => void handleFinishLesson()} className="flex-1">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                <span>{completed ? 'Đã hoàn thành bài học ✓' : 'Đánh dấu hoàn thành bài'}</span>
              </Button>
              <Link
                to={lesson.chapter === 'ch0' ? '/luyen' : `/luyen?chapter=${lesson.chapter}`}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-4 text-base font-semibold text-[var(--text-primary)]"
              >
                <PenTool className="h-5 w-5" aria-hidden="true" />
                <span>Luyện cụm 5 câu ngay</span>
              </Link>
            </div>
          </div>
        )}

        {/* Step Navigation */}
        <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-4">
          <Button variant="secondary" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            <span>Bước trước</span>
          </Button>
          {step < 6 && (
            <Button onClick={() => setStep((s) => Math.min(6, s + 1))}>
              <span>Bước tiếp</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
