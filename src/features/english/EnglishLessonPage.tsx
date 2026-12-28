import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookMarked,
  CheckCircle2,
  Gauge,
  Lightbulb,
  Volume2,
} from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { speakEnglish } from '@/subjects/anh11/audio';
import {
  GRAMMAR_TOPICS,
  MINI_READINGS,
} from '@/subjects/anh11/data/grammar-phonetics';
import {
  ENGLISH_FOUNDATION_LESSONS,
  ENGLISH_UNITS,
  getEnglishFoundationLesson,
  getEnglishUnitLesson,
  type QuickCheckMcq,
} from '@/subjects/anh11/data/lessons';
import { UNIT10_VOCAB } from '@/subjects/anh11/data/vocab';
import {
  markEnglishLessonCompleted,
  recordEnglishAttempt,
  toggleMasteredVocab,
  useEnglishProgress,
} from '@/subjects/anh11/db';
import { checkEnglishRewrite } from '@/subjects/anh11/grading';

export function UnderlinedPrompt({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\])/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('[') && p.endsWith(']') ? (
          <u key={i} className="font-extrabold decoration-2 underline-offset-2 text-[var(--accent-ch1)]">
            {p.slice(1, -1)}
          </u>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

function MiniMcqCard({
  item,
  unitId,
  category,
  label,
}: {
  item: QuickCheckMcq;
  unitId: string;
  category: string;
  label: string;
}) {
  const [chosen, setChosen] = useState<number | null>(null);
  const answered = chosen !== null;
  const ok = chosen === item.ans;

  const pick = (oi: number) => {
    if (answered) return;
    setChosen(oi);
    void recordEnglishAttempt({
      questionId: item.id,
      unitId,
      category,
      isCorrect: oi === item.ans,
    });
  };

  return (
    <div className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5">
      <p className="text-sm font-bold text-[var(--text-primary)]">
        <span className="text-[var(--accent-ch1)]">{label}.</span>{' '}
        <UnderlinedPrompt text={item.q} />
      </p>
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {item.opts.map((opt, oi) => {
          let cls = 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent-ch1)]';
          if (answered) {
            if (oi === item.ans) cls = 'border-[var(--color-success)] bg-[var(--color-success-soft)] text-[var(--color-success)] font-bold';
            else if (oi === chosen) cls = 'border-[var(--color-error)] bg-[var(--color-error-soft)] text-[var(--color-error)] font-semibold';
            else cls = 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] opacity-60';
          }
          return (
            <button
              key={oi}
              type="button"
              disabled={answered}
              onClick={() => pick(oi)}
              className={`min-h-[44px] rounded-xl border px-3 py-2 text-left text-sm transition-colors ${cls}`}
            >
              <strong>{String.fromCharCode(65 + oi)}.</strong>{' '}
              <UnderlinedPrompt text={opt} />
            </button>
          );
        })}
      </div>
      {answered && (
        <div
          className={`rounded-xl border p-2.5 text-xs ${
            ok
              ? 'border-[var(--color-success)] bg-[var(--color-success-soft)] text-[var(--color-success)]'
              : 'border-[var(--color-warn)] bg-[var(--color-warn-soft)] text-[var(--text-primary)]'
          }`}
        >
          <strong>{ok ? '✓ Chính xác!' : '✕ Chưa đúng!'}</strong> {item.exp}
        </div>
      )}
    </div>
  );
}

export function EnglishLessonPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const { completedLessons, masteredU10Ids, refresh } = useEnglishProgress();
  const [rewriteInput, setRewriteInput] = useState('');
  const [rewriteResult, setRewriteResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [showReadingAns, setShowReadingAns] = useState(false);

  useEffect(() => {
    setRewriteInput('');
    setRewriteResult(null);
    setShowReadingAns(false);
    window.scrollTo(0, 0);
  }, [lessonId]);

  const foundation = lessonId ? getEnglishFoundationLesson(lessonId) : undefined;
  const unit = lessonId ? getEnglishUnitLesson(lessonId) : undefined;

  if (!foundation && !unit) {
    return <Navigate to="/anh/hoc" replace />;
  }

  const allIds = [
    ...ENGLISH_FOUNDATION_LESSONS.map((l) => l.id),
    ...ENGLISH_UNITS.map((u) => u.id),
  ];
  const curId = foundation ? foundation.id : unit!.id;
  const idx = allIds.indexOf(curId);
  const prevId = idx > 0 ? allIds[idx - 1] : null;
  const nextId = idx >= 0 && idx < allIds.length - 1 ? allIds[idx + 1] : null;
  const isDone = completedLessons.has(curId);

  const handleMarkDone = async () => {
    await markEnglishLessonCompleted(curId);
    await refresh();
  };

  // === Foundation Lesson (Chặng 0) ===
  if (foundation) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            to="/anh/hoc"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 text-sm font-semibold text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Lộ trình</span>
          </Link>
          <span className="rounded-xl bg-[var(--accent-ch1-soft)] px-3 py-1.5 text-xs font-bold text-[var(--accent-ch1)]">
            Chặng 0 · Bài {foundation.order} · ~{foundation.estimatedMinutes}p
          </span>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">{foundation.title}</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{foundation.subtitle}</p>
        </div>

        {/* Warmup */}
        <Card className="space-y-3">
          <h2 className="text-base font-bold text-[var(--text-primary)]">Bước 1 · Khởi động nhanh</h2>
          <MiniMcqCard
            key={`${foundation.id}-w`}
            item={{ ...foundation.warmup, id: `${foundation.id}-w` }}
            unitId={foundation.id}
            category="Bù gốc"
            label="Câu mở đầu"
          />
        </Card>

        {/* Core Cards */}
        <div className="space-y-3">
          <h2 className="text-base font-bold text-[var(--text-primary)]">Bước 2 · Kiến thức cốt lõi</h2>
          {foundation.cards.map((c) => (
            <Card key={c.title} className="space-y-2.5">
              <h3 className="text-base font-bold text-[var(--text-primary)]">{c.title}</h3>
              <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]">
                {c.formula}
              </div>
              <p className="rounded-xl bg-[var(--accent-ch1-soft)] px-3 py-2 text-xs font-medium text-[var(--text-primary)]">
                <strong className="text-[var(--accent-ch1)]">Mẹo nhanh:</strong> {c.tip}
              </p>
              <p className="rounded-xl bg-[var(--color-warn-soft)] px-3 py-2 text-xs font-medium text-[var(--text-primary)]">
                <strong className="text-[var(--color-warn)]">Bẫy hay sai:</strong> {c.trap}
              </p>
              <div className="space-y-1.5">
                {c.examples.map((ex) => (
                  <div
                    key={ex}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-1.5"
                  >
                    <span lang="en" className="text-xs font-medium text-[var(--text-primary)]">
                      {ex}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakEnglish(ex, false)}
                      aria-label={`Nghe ví dụ ${ex}`}
                      className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>

        {/* Self-check */}
        <Card className="space-y-3">
          <h2 className="text-base font-bold text-[var(--text-primary)]">Bước 3 · Kiểm tra nhanh</h2>
          {foundation.checks.map((ck, i) => (
            <MiniMcqCard
              key={ck.id}
              item={ck}
              unitId={foundation.id}
              category="Bù gốc"
              label={`Câu ${i + 1}`}
            />
          ))}
        </Card>

        <LessonFooterNav
          isDone={isDone}
          onMarkDone={() => void handleMarkDone()}
          prevId={prevId}
          nextId={nextId}
        />
      </div>
    );
  }

  // === Full Unit Lesson (Units 1–10) ===
  const u = unit!;
  const unitVocab = UNIT10_VOCAB.filter((v) => v.unit === u.order);
  const unitGrammar = u.grammarTopicIds
    .map((gid) => GRAMMAR_TOPICS.find((g) => g.id === gid))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));
  const unitReading = MINI_READINGS.find((r) => r.u === u.order);

  const handleToggleVocab = async (id: number) => {
    await toggleMasteredVocab('u10', id);
    await refresh();
  };

  const handleCheckRewrite = () => {
    const res = checkEnglishRewrite(rewriteInput, u.rewritePractice.acceptedAnswers);
    setRewriteResult({ ok: res.ok, text: `${res.feedback} ${u.rewritePractice.exp}` });
    void recordEnglishAttempt({
      questionId: u.rewritePractice.id,
      unitId: u.id,
      category: `Unit ${u.order}`,
      isCorrect: res.ok,
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/anh/hoc"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 text-sm font-semibold text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Lộ trình</span>
        </Link>
        <span className="rounded-xl bg-[var(--accent-ch1-soft)] px-3 py-1.5 text-xs font-bold text-[var(--accent-ch1)]">
          Unit {u.order} · {u.semester === 1 ? 'HK I' : 'HK II'} · ~{u.estimatedMinutes}p
        </span>
      </div>

      <div>
        <h1 lang="en" className="text-2xl font-bold text-[var(--text-primary)]">
          {u.title}
        </h1>
        <p className="mt-1 text-base text-[var(--text-secondary)]">{u.titleVi}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {u.topics.map((t) => (
            <span
              key={t}
              className="rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]"
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Step 1: Warmup */}
      <Card className="space-y-3">
        <h2 className="text-base font-bold text-[var(--text-primary)]">Bước 1 · Khởi động</h2>
        <MiniMcqCard
          key={u.warmup.id}
          item={u.warmup}
          unitId={u.id}
          category={`Unit ${u.order}`}
          label="Khởi động"
        />
      </Card>

      {/* Step 2: Unit Core Vocabulary (10 words with audio) */}
      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Bước 2 · 10 Từ vựng cốt lõi Unit {u.order}
          </h2>
          <Link to="/anh/tu-vung" className="inline-flex min-h-[44px] items-center text-xs font-bold text-[var(--accent-ch1)] underline">
            Mở Flashcard &amp; Game
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {unitVocab.map((v) => {
            const mastered = masteredU10Ids.has(v.id);
            return (
              <div
                key={v.id}
                className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 ${
                  mastered
                    ? 'border-[var(--color-success)] bg-[var(--color-success-soft)]/50'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-page)]'
                }`}
              >
                <div className="min-w-0">
                  <div lang="en" className="truncate text-sm font-bold text-[var(--text-primary)]">
                    {v.word}
                  </div>
                  <div className="truncate font-mono text-[11px] text-[var(--text-secondary)]">{v.ipa}</div>
                  <div className="truncate text-xs font-semibold text-[var(--accent-ch1)]">{v.mean}</div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => speakEnglish(v.word, false)}
                    aria-label={`Nghe bản xứ ${v.word}`}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-[var(--bg-card)] text-[var(--accent-ch1)]"
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => speakEnglish(v.word, true)}
                    aria-label={`Nghe chậm ${v.word}`}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-[var(--color-success-soft)] text-sm"
                  >
                    <Gauge className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleToggleVocab(v.id)}
                    aria-pressed={mastered}
                    aria-label={`Đánh dấu thuộc ${v.word}`}
                    className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border ${
                      mastered
                        ? 'border-[var(--color-success)] bg-[var(--color-success)] text-white'
                        : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Step 3: Grammar "Mẹo 3 giây" */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <BookMarked className="h-5 w-5 text-[var(--accent-ch1)]" aria-hidden="true" />
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Bước 3 · Ngữ pháp trọng tâm “Mẹo 3 giây”
          </h2>
        </div>
        {unitGrammar.map((g) => (
          <div key={g.id} className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">{g.title}</h3>
            <div className="space-y-1.5">
              {g.formulas.map((f) => (
                <div key={f.label} className="rounded-lg bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)]">
                  <strong>{f.label}:</strong> {f.rule}
                </div>
              ))}
            </div>
            <p className="rounded-lg bg-[var(--accent-ch1-soft)] px-3 py-2 text-xs font-medium text-[var(--text-primary)]">
              <strong className="inline-flex items-center gap-1 text-[var(--accent-ch1)]"><Lightbulb className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />Mẹo nhanh:</strong> {g.tip}
            </p>
            <p className="rounded-lg bg-[var(--color-warn-soft)] px-3 py-2 text-xs font-medium text-[var(--text-primary)]">
              <strong className="inline-flex items-center gap-1 text-[var(--color-warn)]"><AlertTriangle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />Lưu ý bẫy hay sai:</strong> {g.trap}
            </p>
            <div className="space-y-1.5">
              {g.examples.map((ex) => (
                <div key={ex} className="flex items-center justify-between gap-2 rounded-lg bg-[var(--bg-card)] px-3 py-1.5">
                  <span lang="en" className="text-xs italic text-[var(--text-primary)]">
                    “{ex}”
                  </span>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => speakEnglish(ex, false)}
                      aria-label="Nghe bản xứ"
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]"
                    >
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => speakEnglish(ex, true)}
                      aria-label="Nghe chậm"
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-[var(--color-success-soft)] text-xs"
                    >
                      <Gauge className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </Card>

      {/* Step 4: Pronunciation, Communication & Mini-Reading */}
      <Card className="space-y-3">
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          Bước 4 · Ngữ âm, Giao tiếp &amp; Đọc hiểu ngắn
        </h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs text-[var(--text-primary)]">
            <strong className="block text-[var(--accent-ch1)]">Ngữ âm Unit {u.order}:</strong>
            {u.pronunciationNote}
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs text-[var(--text-primary)]">
            <strong className="block text-[var(--accent-ch1)]">Giao tiếp trọng tâm:</strong>
            {u.communicationFocus}
          </div>
        </div>

        {unitReading && (
          <div className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">{unitReading.title}</h3>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => speakEnglish(unitReading.text, false)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[var(--accent-ch1)] px-3 text-xs font-semibold text-[var(--accent-ch1-ink)]"
                >
                  <Volume2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Nghe</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakEnglish(unitReading.text, true)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[var(--color-success-soft)] px-3 text-xs font-semibold text-[var(--color-success)]"
                >
                  <Gauge className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Đọc chậm</span>
                </button>
              </div>
            </div>
            <p lang="en" className="text-sm leading-relaxed text-[var(--text-primary)]">
              {unitReading.text}
            </p>
            <button
              type="button"
              onClick={() => setShowReadingAns((v) => !v)}
              className="min-h-[44px] text-xs font-bold text-[var(--accent-ch1)] underline"
            >
              {showReadingAns ? 'Ẩn câu hỏi & đáp án đọc hiểu' : 'Hiện 3 câu hỏi đọc hiểu'}
            </button>
            {showReadingAns && (
              <div className="space-y-2">
                {unitReading.qs.map((rq) => (
                  <div key={rq.q} className="rounded-lg bg-[var(--bg-card)] p-2.5 text-xs">
                    <div className="font-bold text-[var(--text-primary)]">{rq.q}</div>
                    <div className="mt-1 text-[var(--color-success)]">→ {rq.a}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Step 5: Quick Checks + Rewrite */}
      <Card className="space-y-3">
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          Bước 5 · Luyện nhanh cuối bài (4 TN + 1 Viết lại câu)
        </h2>
        {u.quickChecks.map((qc, i) => (
          <MiniMcqCard
            key={qc.id}
            item={qc}
            unitId={u.id}
            category={`Unit ${u.order}`}
            label={`Câu ${i + 1}`}
          />
        ))}

        <div className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5">
          <p className="text-sm font-bold text-[var(--text-primary)]">
            <span className="text-[var(--accent-ch1)]">Viết lại câu.</span> {u.rewritePractice.prompt}
          </p>
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            Gợi ý bắt đầu: <code className="rounded bg-[var(--bg-card)] px-1.5 py-0.5">{u.rewritePractice.hint}</code>
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={rewriteInput}
              onChange={(e) => setRewriteInput(e.target.value)}
              placeholder="Gõ câu viết lại hoàn chỉnh..."
              className="min-h-[44px] flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-primary)]"
            />
            <Button onClick={handleCheckRewrite}>Chấm câu</Button>
          </div>
          {rewriteResult && (
            <div
              className={`rounded-xl border p-2.5 text-xs ${
                rewriteResult.ok
                  ? 'border-[var(--color-success)] bg-[var(--color-success-soft)] text-[var(--color-success)]'
                  : 'border-[var(--color-warn)] bg-[var(--color-warn-soft)] text-[var(--text-primary)]'
              }`}
            >
              <strong>{rewriteResult.ok ? '✓ ' : '✕ '}</strong>
              {rewriteResult.text}
            </div>
          )}
        </div>
      </Card>

      <LessonFooterNav
        isDone={isDone}
        onMarkDone={() => void handleMarkDone()}
        prevId={prevId}
        nextId={nextId}
      />
    </div>
  );
}

function LessonFooterNav({
  isDone,
  onMarkDone,
  prevId,
  nextId,
}: {
  isDone: boolean;
  onMarkDone: () => void;
  prevId: string | null;
  nextId: string | null;
}) {
  return (
    <div className="space-y-3">
      <Button fullWidth variant={isDone ? 'secondary' : 'primary'} onClick={onMarkDone}>
        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        <span>{isDone ? 'Đã hoàn thành bài học này' : 'Đánh dấu hoàn thành bài học'}</span>
      </Button>

      <div className="grid grid-cols-2 gap-2.5">
        {prevId ? (
          <Link
            to={`/anh/hoc/${prevId}`}
            className="flex min-h-[48px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent-ch1)]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-[var(--accent-ch1)]" aria-hidden="true" />
            <span className="truncate">Bài trước</span>
          </Link>
        ) : (
          <div />
        )}
        {nextId ? (
          <Link
            to={`/anh/hoc/${nextId}`}
            className="flex min-h-[48px] items-center justify-end gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent-ch1)]"
          >
            <span className="truncate">Bài tiếp</span>
            <ArrowRight className="h-4 w-4 shrink-0 text-[var(--accent-ch1)]" aria-hidden="true" />
          </Link>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
}
