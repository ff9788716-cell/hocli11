import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bookmark,
  Lightbulb,
  RefreshCw,
  StickyNote,
  Volume2,
} from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { UnderlinedPrompt } from './EnglishLessonPage';
import { speakEnglish } from '@/subjects/anh11/audio';
import {
  ENGLISH_MCQ_QUESTIONS,
  ENGLISH_PRACTICE_PARTS,
  ENGLISH_REWRITE_QUESTIONS,
  TOTAL_ENGLISH_QUESTIONS_COUNT,
  type EnglishMcqQuestion,
  type EnglishRewriteQuestion,
} from '@/subjects/anh11/data/questions';
import {
  ENGLISH_GEN_CATEGORIES,
  generateEnglishAutoMcqs,
  generateEnglishByCategory,
  type EnglishGenCategory,
} from '@/subjects/anh11/data/generator';
import {
  canGenerateForPart,
  generateNewItemsForPart,
  type GeneratedPracticeItem,
} from '@/subjects/anh11/data/part-generators';
import {
  recordEnglishAttempt,
  saveEnglishNote,
  toggleEnglishBookmark,
  useEnglishProgress,
} from '@/subjects/anh11/db';
import { checkEnglishRewrite } from '@/subjects/anh11/grading';

type StatusFilter = 'all' | 'todo' | 'wrong' | 'bookmarked';

type CombinedItem =
  | { kind: 'mcq'; data: EnglishMcqQuestion }
  | { kind: 'written'; data: EnglishRewriteQuestion };

const CHUNK_SIZE = 5;

export function EnglishPracticePage() {
  const [searchParams] = useSearchParams();
  const initialFilter = (searchParams.get('filter') as StatusFilter) || 'all';
  const [partId, setPartId] = useState('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(
    ['all', 'todo', 'wrong', 'bookmarked'].includes(initialFilter) ? initialFilter : 'all',
  );
  const [showPosHints, setShowPosHints] = useState(false);
  const [showCommVi, setShowCommVi] = useState(false);
  const [chunkIdx, setChunkIdx] = useState(0);

  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [writtenInputs, setWrittenInputs] = useState<Record<string, string>>({});
  const [writtenResults, setWrittenResults] = useState<Record<string, { ok: boolean; text: string }>>({});
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [openNotes, setOpenNotes] = useState<Record<string, boolean>>({});
  const [autoBatch, setAutoBatch] = useState<GeneratedPracticeItem[] | null>(null);
  const [genBatchLabel, setGenBatchLabel] = useState<string>('');
  const [genCategory, setGenCategory] = useState<EnglishGenCategory>('phrasal');
  const [genUnit, setGenUnit] = useState<number>(0);

  const progress = useEnglishProgress();

  const allItems: CombinedItem[] = useMemo(() => {
    if (autoBatch) {
      return autoBatch;
    }
    const mcqs: CombinedItem[] = ENGLISH_MCQ_QUESTIONS.map((data) => ({ kind: 'mcq', data }));
    const writtens: CombinedItem[] = ENGLISH_REWRITE_QUESTIONS.map((data) => ({ kind: 'written', data }));
    return [...mcqs, ...writtens];
  }, [autoBatch]);

  const filtered = useMemo(() => {
    if (autoBatch) return allItems;
    return allItems.filter((item) => {
      if (partId !== 'all' && item.data.partId !== partId) return false;
      const id = item.data.id;
      if (statusFilter === 'wrong' && !progress.wrongQuestionIds.has(id)) return false;
      if (statusFilter === 'bookmarked' && !progress.bookmarkIds.has(id)) return false;
      if (statusFilter === 'todo' && (progress.correctQuestionIds.has(id) || progress.wrongQuestionIds.has(id))) {
        return false;
      }
      return true;
    });
  }, [autoBatch, allItems, partId, statusFilter, progress.wrongQuestionIds, progress.bookmarkIds, progress.correctQuestionIds]);

  const totalChunks = Math.max(1, Math.ceil(filtered.length / CHUNK_SIZE));
  const safeChunk = Math.min(chunkIdx, totalChunks - 1);
  const pageItems = filtered.slice(safeChunk * CHUNK_SIZE, (safeChunk + 1) * CHUNK_SIZE);

  const handleMcqPick = async (q: EnglishMcqQuestion, oi: number) => {
    if (mcqAnswers[q.id] !== undefined) return;
    setMcqAnswers((prev) => ({ ...prev, [q.id]: oi }));
    if (!q.id.startsWith('en-gen-')) {
      await recordEnglishAttempt({
        questionId: q.id,
        unitId: q.unitId,
        category: q.category,
        isCorrect: oi === q.ans,
      });
      await progress.refresh();
    }
  };

  const handleWrittenCheck = async (w: EnglishRewriteQuestion) => {
    const raw = writtenInputs[w.id] ?? '';
    const res = checkEnglishRewrite(raw, w.acceptedAnswers);
    setWrittenResults((prev) => ({
      ...prev,
      [w.id]: { ok: res.ok, text: res.feedback },
    }));
    if (!w.id.startsWith('en-gen-')) {
      await recordEnglishAttempt({
        questionId: w.id,
        unitId: w.unitId,
        category: w.category,
        isCorrect: res.ok,
      });
      await progress.refresh();
    }
  };

  const handleRevealWritten = (w: EnglishRewriteQuestion) => {
    setWrittenResults((prev) => ({
      ...prev,
      [w.id]: { ok: false, text: `Đáp án chuẩn: ${w.acceptedAnswers[0]}` },
    }));
  };

  const handleBookmark = async (id: string) => {
    await toggleEnglishBookmark(id);
    await progress.refresh();
  };

  const handleSaveNote = async (id: string, text: string) => {
    await saveEnglishNote(id, text);
    await progress.refresh();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Luyện tập chống mất gốc ({TOTAL_ENGLISH_QUESTIONS_COUNT} câu)
          </h1>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
            {autoBatch
              ? `Đang hiển thị ${autoBatch.length} câu MỚI TỰ SINH${genBatchLabel ? ` · ${genBatchLabel}` : ''}.`
              : `${ENGLISH_MCQ_QUESTIONS.length} trắc nghiệm + ${ENGLISH_REWRITE_QUESTIONS.length} viết lại câu (chấm linh hoạt don't ↔ do not). Chia cụm 5 câu cho nhẹ nhàng.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={genCategory}
            onChange={(e) => setGenCategory(e.target.value as EnglishGenCategory)}
            aria-label="Chọn dạng câu muốn tự sinh"
            className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-xs font-semibold text-[var(--text-primary)]"
          >
            {ENGLISH_GEN_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          {genCategory === 'vocab' && (
            <select
              value={genUnit}
              onChange={(e) => setGenUnit(Number(e.target.value))}
              aria-label="Chọn Unit từ vựng"
              className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-2.5 text-xs font-semibold text-[var(--text-primary)]"
            >
              <option value={0}>Cả 10 Units</option>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((u) => (
                <option key={u} value={u}>
                  Unit {u}
                </option>
              ))}
            </select>
          )}
          <Button
            onClick={() => {
              const next =
                genCategory === 'all'
                  ? generateEnglishAutoMcqs(12)
                  : generateEnglishByCategory(
                      genCategory,
                      10,
                      genCategory === 'vocab' && genUnit > 0 ? genUnit : undefined,
                    );
              setAutoBatch(next.map((data) => ({ kind: 'mcq' as const, data })));
              setGenBatchLabel(
                ENGLISH_GEN_CATEGORIES.find((c) => c.id === genCategory)?.label ?? '',
              );
              setMcqAnswers({});
              setWrittenInputs({});
              setWrittenResults({});
              setChunkIdx(0);
            }}
          >
            <RefreshCw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>{autoBatch ? 'Sinh lượt khác' : 'Sinh đúng mục này'}</span>
          </Button>
          {autoBatch && (
            <Button
              variant="secondary"
              onClick={() => {
                setAutoBatch(null);
                setChunkIdx(0);
              }}
            >
              Về bộ đề gốc
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <Card className="space-y-3 p-3.5">
        <div className="grid grid-cols-4 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1">
          {(
            [
              ['all', 'Tất cả'],
              ['todo', 'Chưa làm'],
              ['wrong', `Sai (${progress.wrongQuestionIds.size})`],
              ['bookmarked', `Sao (${progress.bookmarkIds.size})`],
            ] as const
          ).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setAutoBatch(null);
                setStatusFilter(id);
                setChunkIdx(0);
              }}
              className={`min-h-[44px] rounded-lg px-1 text-xs font-bold transition-colors ${
                statusFilter === id
                  ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {ENGLISH_PRACTICE_PARTS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setAutoBatch(null);
                setGenBatchLabel('');
                setPartId(p.id);
                setChunkIdx(0);
              }}
              className={`min-h-[44px] shrink-0 rounded-xl px-3 text-xs font-bold ${
                partId === p.id
                  ? 'bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--accent-ch1-soft)] px-3 py-2">
          <span className="text-xs font-semibold text-[var(--accent-ch1)]">
            {autoBatch
              ? `Đề mới tự sinh: ${genBatchLabel}`
              : ENGLISH_PRACTICE_PARTS.find((p) => p.id === partId)?.label ?? 'Tất cả'}
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                const activeLabel =
                  ENGLISH_PRACTICE_PARTS.find((p) => p.id === partId)?.label ?? 'Tất cả';
                const target = canGenerateForPart(partId) ? partId : 'all';
                setAutoBatch(generateNewItemsForPart(target, 5));
                setGenBatchLabel(activeLabel.replace(/\s*\(\d+\)$/, ''));
                setMcqAnswers({});
                setWrittenInputs({});
                setWrittenResults({});
                setChunkIdx(0);
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[var(--accent-ch1)] px-3 text-xs font-semibold text-[var(--accent-ch1-ink)] transition-opacity hover:opacity-90"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{autoBatch ? 'Tạo 5 câu mới khác' : 'Tự sinh đề mới cho phần này'}</span>
            </button>
            {autoBatch && (
              <button
                type="button"
                onClick={() => {
                  setAutoBatch(null);
                  setGenBatchLabel('');
                  setChunkIdx(0);
                }}
                className="min-h-[38px] rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-2.5 text-xs font-semibold text-[var(--text-primary)]"
              >
                Về câu gốc
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-xs font-semibold text-[var(--text-primary)]">
            <input
              type="checkbox"
              checked={showPosHints}
              onChange={(e) => setShowPosHints(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent-ch1)]"
            />
            <span>Gợi ý từ loại (P2)</span>
          </label>
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-xs font-semibold text-[var(--text-primary)]">
            <input
              type="checkbox"
              checked={showCommVi}
              onChange={(e) => setShowCommVi(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent-ch1)]"
            />
            <span>Dịch giao tiếp (P3)</span>
          </label>
        </div>
      </Card>

      {/* Chunk Pagination Bar */}
      <div className="flex items-center justify-between gap-2 text-xs font-bold text-[var(--text-secondary)]">
        <span>
          Tìm thấy {filtered.length} câu · Cụm {safeChunk + 1}/{totalChunks}
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            disabled={safeChunk === 0}
            onClick={() => setChunkIdx((c) => Math.max(0, c - 1))}
            className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 disabled:opacity-40"
          >
            ← Trước
          </button>
          <button
            type="button"
            disabled={safeChunk >= totalChunks - 1}
            onClick={() => setChunkIdx((c) => Math.min(totalChunks - 1, c + 1))}
            className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 disabled:opacity-40"
          >
            Sau →
          </button>
        </div>
      </div>

      {/* Question List */}
      {pageItems.length === 0 ? (
        <Card>
          <p className="text-sm text-[var(--text-secondary)]">Không có câu hỏi nào khớp bộ lọc hiện tại.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {pageItems.map((item, idx) => {
            const num = safeChunk * CHUNK_SIZE + idx + 1;
            const id = item.data.id;
            const isBookmarked = progress.bookmarkIds.has(id);
            const noteText = progress.notesById[id] ?? '';
            const hintOpen = Boolean(openHints[id]);
            const noteOpen = Boolean(openNotes[id]);

            if (item.kind === 'mcq') {
              const q = item.data;
              const chosen = mcqAnswers[q.id];
              const answered = chosen !== undefined;
              const isRight = chosen === q.ans;

              return (
                <Card key={q.id} className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-lg bg-[var(--accent-ch1-soft)] px-2 py-0.5 text-xs font-bold text-[var(--accent-ch1)]">
                        Câu {num}
                      </span>
                      <span className="rounded-lg bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-semibold text-[var(--text-secondary)]">
                        {q.category}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setOpenHints((p) => ({ ...p, [id]: !p[id] }))}
                        aria-label="Xem gợi ý"
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--color-warn)]"
                      >
                        <Lightbulb className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpenNotes((p) => ({ ...p, [id]: !p[id] }))}
                        aria-label="Mở ghi chú cá nhân"
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--accent-ch1)]"
                      >
                        <StickyNote className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleBookmark(id)}
                        aria-label="Đánh dấu sao"
                        aria-pressed={isBookmarked}
                        className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border ${
                          isBookmarked
                            ? 'border-[var(--color-warn)] bg-[var(--color-warn-soft)] text-[var(--color-warn)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)]'
                        }`}
                      >
                        <Bookmark className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm font-bold text-[var(--text-primary)] sm:text-base">
                    <UnderlinedPrompt text={q.q} />
                  </p>
                  {showCommVi && q.vi && (
                    <p className="text-xs italic text-[var(--accent-ch1)]">{q.vi}</p>
                  )}

                  {hintOpen && (
                    <div className="rounded-xl bg-[var(--color-warn-soft)] px-3 py-2 text-xs text-[var(--text-primary)]">
                      <strong className="text-[var(--color-warn)]">Gợi ý:</strong> {q.hint}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.opts.map((opt, oi) => {
                      const letter = String.fromCharCode(65 + oi);
                      let cls = 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent-ch1)]';
                      let keyCls = 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]';
                      if (answered) {
                        if (oi === q.ans) {
                          cls = 'border-[var(--color-success-border)] bg-[var(--color-success-soft)] text-[var(--color-success)] font-medium';
                          keyCls = 'border-[var(--color-success)] bg-[var(--color-success)] text-white';
                        } else if (oi === chosen) {
                          cls = 'border-[var(--color-error-border)] bg-[var(--color-error-soft)] text-[var(--color-error)] font-medium';
                          keyCls = 'border-[var(--color-error)] bg-[var(--color-error)] text-white';
                        } else {
                          cls = 'border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)] opacity-60';
                        }
                      }
                      return (
                        <button
                          key={oi}
                          type="button"
                          disabled={answered}
                          onClick={() => void handleMcqPick(q, oi)}
                          className={`flex min-h-12 items-center gap-3 rounded-xl border px-3 py-2 text-left text-[15px] transition-all duration-150 active:scale-[0.99] ${cls}`}
                        >
                          <span className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-xs font-semibold ${keyCls}`}>
                            {letter}
                          </span>
                          <span className="min-w-0 leading-snug">
                            <UnderlinedPrompt text={opt} />
                            {showPosHints && q.posHints && (
                              <span className="ml-1.5 text-xs font-medium text-[var(--color-warn)]">
                                ({q.posHints[oi]})
                              </span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {answered && (
                    <div
                      className={`space-y-1.5 rounded-xl border p-3 text-xs ${
                        isRight
                          ? 'border-[var(--color-success)] bg-[var(--color-success-soft)]/60 text-[var(--text-primary)]'
                          : 'border-[var(--color-warn)] bg-[var(--color-warn-soft)]/60 text-[var(--text-primary)]'
                      }`}
                    >
                      <div className={`font-bold ${isRight ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'}`}>
                        {isRight ? '✓ Chính xác!' : `✕ Chưa đúng · Đáp án đúng: ${String.fromCharCode(65 + q.ans)}`}
                      </div>
                      <p><strong>Bước 1 (Dấu hiệu):</strong> {q.solution.cue}</p>
                      <p><strong>Bước 2 (Quy tắc):</strong> {q.solution.rule}</p>
                      <p><strong>Bước 3 (Phân tích):</strong> {q.solution.detail}</p>
                      <p><strong>Bước 4 (Bẫy hay sai):</strong> {q.solution.trap}</p>
                    </div>
                  )}

                  {noteOpen && (
                    <textarea
                      rows={2}
                      defaultValue={noteText}
                      onBlur={(e) => void handleSaveNote(id, e.target.value)}
                      placeholder="Ghi chú riêng cho câu này (tự lưu khi thoát ô)..."
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-2.5 text-sm text-[var(--text-primary)]"
                    />
                  )}
                </Card>
              );
            }

            // Written rewrite question
            const w = item.data;
            const res = writtenResults[w.id];
            return (
              <Card key={w.id} className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-lg bg-[var(--color-success-soft)] px-2 py-0.5 text-xs font-bold text-[var(--color-success)]">
                      Câu {num} · Viết lại
                    </span>
                    <span className="rounded-lg bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-semibold text-[var(--text-secondary)]">
                      {w.category}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setOpenHints((p) => ({ ...p, [id]: !p[id] }))}
                      aria-label="Xem gợi ý"
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--color-warn)]"
                    >
                      <Lightbulb className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpenNotes((p) => ({ ...p, [id]: !p[id] }))}
                      aria-label="Mở ghi chú cá nhân"
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--accent-ch1)]"
                    >
                      <StickyNote className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleBookmark(id)}
                      aria-label="Đánh dấu sao"
                      aria-pressed={isBookmarked}
                      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border ${
                        isBookmarked
                          ? 'border-[var(--color-warn)] bg-[var(--color-warn-soft)] text-[var(--color-warn)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <Bookmark className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <p className="text-sm font-bold text-[var(--text-primary)] sm:text-base">{w.q}</p>
                <p className="text-xs font-semibold text-[var(--text-secondary)]">
                  Bắt đầu bằng: <code className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[var(--accent-ch1)]">{w.promptHint}</code>
                </p>

                {hintOpen && (
                  <div className="rounded-xl bg-[var(--color-warn-soft)] px-3 py-2 text-xs text-[var(--text-primary)]">
                    <strong className="text-[var(--color-warn)]">Gợi ý:</strong> {w.hint}
                  </div>
                )}

                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={writtenInputs[w.id] ?? ''}
                    onChange={(e) => setWrittenInputs((p) => ({ ...p, [w.id]: e.target.value }))}
                    placeholder="Nhập câu viết lại hoàn chỉnh..."
                    className="min-h-[44px] flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
                  />
                  <div className="flex shrink-0 gap-1.5">
                    <Button onClick={() => void handleWrittenCheck(w)}>Chấm câu</Button>
                    <Button variant="secondary" onClick={() => handleRevealWritten(w)}>Đáp án</Button>
                  </div>
                </div>

                {res && (
                  <div
                    className={`space-y-1.5 rounded-xl border p-3 text-xs ${
                      res.ok
                        ? 'border-[var(--color-success)] bg-[var(--color-success-soft)]/60 text-[var(--text-primary)]'
                        : 'border-[var(--color-warn)] bg-[var(--color-warn-soft)]/60 text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className={`font-bold ${res.ok ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'}`}>
                        {res.ok ? '✓ ' : '✕ '}
                        {res.text}
                      </span>
                      <button
                        type="button"
                        onClick={() => speakEnglish(w.acceptedAnswers[0], false)}
                        aria-label="Nghe đáp án"
                        className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg bg-[var(--bg-card)] text-[var(--accent-ch1)]"
                      >
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <p><strong>Bước 1 (Dấu hiệu):</strong> {w.solution.cue}</p>
                    <p><strong>Bước 2 (Quy tắc):</strong> {w.solution.rule}</p>
                    <p><strong>Bước 3 (Câu chuẩn):</strong> {w.solution.detail}</p>
                    <p><strong>Bước 4 (Bẫy hay sai):</strong> {w.solution.trap}</p>
                  </div>
                )}

                {noteOpen && (
                  <textarea
                    rows={2}
                    defaultValue={noteText}
                    onBlur={(e) => void handleSaveNote(id, e.target.value)}
                    placeholder="Ghi chú riêng cho câu này (tự lưu khi thoát ô)..."
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-2.5 text-sm text-[var(--text-primary)]"
                  />
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
