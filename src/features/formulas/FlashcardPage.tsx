import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lightbulb, RotateCw } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Formula } from '@/components/Formula';
import { SpeakButton } from '@/components/SpeakButton';
import { FORMULAS } from '@/content/formulas';
import type { ChapterId, FlashcardSrsRecord } from '@/content/schemas';
import { db, saveFlashcardRating } from '@/lib/db';
import { stopSpeaking } from '@/lib/tts';

const RATING_LABELS = {
  again: 'Chưa nhớ (ôn lại sớm)',
  hard: 'Tạm nhớ (1 ngày)',
  good: 'Đã thuộc (4 ngày)',
} as const;

export function FlashcardPage() {
  const [chapter, setChapter] = useState<'all' | ChapterId>('all');
  const [onlyDue, setOnlyDue] = useState(false);
  const [srsMap, setSrsMap] = useState<Record<string, FlashcardSrsRecord>>({});
  const [queueIds, setQueueIds] = useState<string[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [sessionDone, setSessionDone] = useState(0);

  const loadRatings = useCallback(async () => {
    const rows = await db.flashcardSrs.toArray();
    setSrsMap(Object.fromEntries(rows.map((r) => [r.formulaId, r])));
  }, []);

  useEffect(() => {
    void loadRatings();
  }, [loadRatings]);

  const matching = useMemo(() => {
    const now = Date.now();
    return FORMULAS.filter((f) => {
      if (chapter !== 'all' && f.chapter !== chapter) return false;
      if (onlyDue) {
        const rec = srsMap[f.id];
        return !rec || rec.dueAt <= now;
      }
      return true;
    });
  }, [chapter, onlyDue, srsMap]);

  useEffect(() => {
    setQueueIds(matching.map((f) => f.id));
    setFlipped(false);
    setShowHint(false);
    setSessionDone(0);
  }, [chapter, onlyDue]);

  const currentId = queueIds[0];
  const currentCard = currentId ? FORMULAS.find((f) => f.id === currentId) : undefined;
  const currentRating = currentCard ? srsMap[currentCard.id] : undefined;

  useEffect(() => {
    stopSpeaking();
    return () => stopSpeaking();
  }, [currentId, flipped]);

  const handleRate = async (rating: FlashcardSrsRecord['rating']) => {
    if (!currentCard) return;
    const saved = await saveFlashcardRating(db, currentCard.id, rating);
    setSrsMap((prev) => ({ ...prev, [currentCard.id]: saved }));
    setFlipped(false);
    setShowHint(false);
    setQueueIds((prev) => {
      const rest = prev.slice(1);
      // If "Chưa nhớ", cycle card back to end of current session queue
      if (rating === 'again') return [...rest, currentCard.id];
      return rest;
    });
    if (rating !== 'again') setSessionDone((c) => c + 1);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/cong-thuc"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-base font-semibold text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>Sổ công thức</span>
        </Link>
        <span className="text-sm font-semibold text-[var(--text-secondary)]">
          Đã đánh giá: {Object.keys(srsMap).length}/{FORMULAS.length} thẻ
        </span>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Flashcard công thức 3D</h1>
        <p className="mt-1 text-base text-[var(--text-secondary)]">
          Chạm vào thẻ để lật mặt sau và tự chấm độ thuộc (lưu thật trong IndexedDB).
        </p>
      </div>

      <Card className="flex flex-wrap items-center gap-2 p-3">
        <select
          aria-label="Lọc thẻ theo chương"
          value={chapter}
          onChange={(e) => setChapter(e.target.value as 'all' | ChapterId)}
          className="min-h-[44px] flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-base font-medium text-[var(--text-primary)]"
        >
          <option value="all">Tất cả ({FORMULAS.length} thẻ)</option>
          <option value="ch1">Ch.1 Dao động ({FORMULAS.filter((f) => f.chapter === 'ch1').length})</option>
          <option value="ch2">Ch.2 Sóng ({FORMULAS.filter((f) => f.chapter === 'ch2').length})</option>
          <option value="ch3">Ch.3 Điện trường ({FORMULAS.filter((f) => f.chapter === 'ch3').length})</option>
          <option value="ch4">Ch.4 Dòng điện ({FORMULAS.filter((f) => f.chapter === 'ch4').length})</option>
        </select>
        <button
          type="button"
          onClick={() => setOnlyDue((v) => !v)}
          aria-pressed={onlyDue}
          className={`min-h-[44px] rounded-xl border px-3 text-sm font-semibold ${
            onlyDue
              ? 'border-[var(--accent-ch2)] bg-[var(--accent-ch2-soft)] text-[var(--accent-ch2)]'
              : 'border-[var(--border)] bg-[var(--bg-page)] text-[var(--text-primary)]'
          }`}
        >
          Chỉ thẻ đến hạn
        </button>
      </Card>

      {!currentCard ? (
        <Card className="space-y-3 text-center">
          <p className="text-xl font-bold text-[var(--color-success)]">
            🎉 Hoàn thành lượt ôn thẻ!
          </p>
          <p className="text-base text-[var(--text-secondary)]">
            Phiên này em đã chốt nhớ <strong>{sessionDone} thẻ</strong>.
          </p>
          <Button
            onClick={() => {
              setOnlyDue(false);
              setQueueIds(FORMULAS.filter((f) => chapter === 'all' || f.chapter === chapter).map((f) => f.id));
              setSessionDone(0);
            }}
          >
            Ôn lại từ đầu
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm font-semibold text-[var(--text-secondary)]">
            <span>Còn {queueIds.length} thẻ trong hàng đợi</span>
            {currentRating && (
              <span>Lần trước: {RATING_LABELS[currentRating.rating]}</span>
            )}
          </div>

          {/* 3D Flip Card */}
          <div className="flashcard-scene">
            <div
              role="button"
              tabIndex={0}
              aria-label={flipped ? 'Đang xem mặt sau, nhấn để lật lại' : 'Nhấn để lật xem công thức'}
              onClick={() => setFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              className={`flashcard-inner min-h-[260px] w-full cursor-pointer ${flipped ? 'is-flipped' : ''}`}
            >
              {/* Front */}
              <div className="flashcard-face flex min-h-[260px] w-full flex-col justify-between rounded-2xl border-2 border-[var(--accent-ch1)] bg-[var(--bg-card)] p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-[var(--accent-ch1-soft)] px-2.5 py-0.5 text-sm font-bold text-[var(--accent-ch1)]">
                    {currentCard.chapter.toUpperCase()} · Mặt trước
                  </span>
                  <div className="flex items-center gap-1.5">
                    <SpeakButton text={`${currentCard.title}. ${currentCard.flashcardPrompt}`} compact />
                    <RotateCw className="h-5 w-5 text-[var(--text-secondary)]" aria-hidden="true" />
                  </div>
                </div>
                <div className="my-4 space-y-2 text-center">
                  <div className="text-sm font-semibold text-[var(--text-secondary)]">{currentCard.title}</div>
                  <p className="text-xl font-bold leading-snug text-[var(--text-primary)]">
                    {currentCard.flashcardPrompt}
                  </p>
                </div>
                <p className="text-center text-sm text-[var(--text-secondary)]">
                  Chạm vào thẻ để xem công thức &amp; mẹo nhớ
                </p>
              </div>

              {/* Back */}
              <div className="flashcard-face flashcard-back absolute inset-0 flex min-h-[260px] w-full flex-col justify-between rounded-2xl border-2 border-[var(--color-success)] bg-[var(--bg-card)] p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-[var(--color-success-soft)] px-2.5 py-0.5 text-sm font-bold text-[var(--color-success)]">
                    Đáp án · Mặt sau
                  </span>
                  <div className="flex items-center gap-1.5">
                    <SpeakButton
                      text={`${currentCard.title}. Công thức: ${currentCard.latex}. ${currentCard.trap ? `Bẫy cần tránh: ${currentCard.trap}` : ''}`}
                      compact
                    />
                    <RotateCw className="h-5 w-5 text-[var(--text-secondary)]" aria-hidden="true" />
                  </div>
                </div>
                <div className="my-2 space-y-2">
                  <Formula latex={currentCard.latex} block />
                  {currentCard.condition && (
                    <p className="text-sm text-[var(--text-secondary)]">{currentCard.condition}</p>
                  )}
                  {currentCard.trap && (
                    <p className="rounded-lg bg-[var(--color-warn-soft)] p-2 text-sm text-[var(--text-primary)]">
                      <strong>Bẫy:</strong> {currentCard.trap}
                    </p>
                  )}
                </div>
                <p className="text-center text-sm text-[var(--text-secondary)]">
                  Chọn mức độ nhớ ở bên dưới
                </p>
              </div>
            </div>
          </div>

          {!flipped ? (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => setShowHint((v) => !v)} className="flex-1">
                  <Lightbulb className="h-5 w-5 text-[var(--color-warn)]" aria-hidden="true" />
                  <span>{showHint ? 'Ẩn gợi ý' : 'Xem gợi ý'}</span>
                </Button>
                <Button onClick={() => setFlipped(true)} className="flex-1">
                  Lật thẻ
                </Button>
              </div>
              {showHint && (
                <div className="rounded-xl border border-[var(--color-warn)] bg-[var(--color-warn-soft)] p-3 text-base text-[var(--text-primary)]">
                  <strong>Gợi ý:</strong> {currentCard.flashcardHint}
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Button variant="danger" onClick={() => void handleRate('again')}>
                Chưa nhớ
              </Button>
              <Button variant="secondary" onClick={() => void handleRate('hard')}>
                Tạm nhớ (1 ngày)
              </Button>
              <Button onClick={() => void handleRate('good')}>
                Đã thuộc (4 ngày)
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
