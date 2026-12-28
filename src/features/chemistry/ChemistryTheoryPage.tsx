import { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, RotateCw, X } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ChemText } from '@/subjects/hoa11/components/ChemText';
import { HOA11_FLASHCARDS, HOA11_THEORY_CARDS } from '@/subjects/hoa11/data/chemistry';
import { useChemistryProgress } from '@/subjects/hoa11/store';

export function ChemistryTheoryPage() {
  const { progress, markFlashcard } = useChemistryProgress();
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const deck = useMemo(
    () =>
      onlyUnmastered
        ? HOA11_FLASHCARDS.filter((f) => !progress.masteredFc.includes(f.id))
        : HOA11_FLASHCARDS,
    [onlyUnmastered, progress.masteredFc],
  );

  const safeIdx = deck.length > 0 ? Math.min(index, deck.length - 1) : 0;
  const current = deck[safeIdx];
  const isMastered = current ? progress.masteredFc.includes(current.id) : false;

  const move = (delta: number) => {
    if (deck.length === 0) return;
    setFlipped(false);
    setIndex((safeIdx + delta + deck.length) % deck.length);
  };

  const handleMark = (ok: boolean) => {
    if (!current) return;
    markFlashcard(current.id, ok);
    setFlipped(false);
    if (!onlyUnmastered && deck.length > 1) {
      setIndex((safeIdx + 1) % deck.length);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
          Lý thuyết trọng tâm &amp; 16 Flashcard 3D
        </h1>
        <p className="text-[15px] text-[var(--text-secondary)]">
          Tổng hợp các điểm dễ nhầm trong đề cương Nitrogen &amp; Sulfur kèm thẻ lật ghi nhớ nhanh.
        </p>
      </div>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Thẻ lật công thức &amp; mẹo nhớ
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-md bg-[var(--accent-ch1-soft)] px-2.5 py-1 text-xs font-semibold tabular-nums text-[var(--accent-ch1)]">
              {deck.length === 0 ? '0' : safeIdx + 1} / {deck.length}
            </span>
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={onlyUnmastered}
                onChange={(e) => {
                  setOnlyUnmastered(e.target.checked);
                  setIndex(0);
                  setFlipped(false);
                }}
                className="h-4 w-4 rounded accent-[var(--accent-ch1)]"
              />
              <span>Chỉ xem chưa thuộc</span>
            </label>
          </div>
        </div>

        {deck.length === 0 ? (
          <div role="status" className="space-y-3 py-8 text-center">
            <p className="text-base font-semibold text-[var(--color-success)]">
              Đã thuộc toàn bộ {HOA11_FLASHCARDS.length} thẻ trọng tâm.
            </p>
            <Button
              variant="secondary"
              onClick={() => {
                setOnlyUnmastered(false);
                setIndex(0);
              }}
            >
              Xem lại tất cả
            </Button>
          </div>
        ) : (
          <div className="mx-auto max-w-xl space-y-4">
            <div className="flashcard-scene h-56 w-full sm:h-60">
              <button
                type="button"
                onClick={() => setFlipped((v) => !v)}
                aria-label={flipped ? 'Lật lại mặt câu hỏi' : 'Lật xem đáp án'}
                className={`flashcard-inner h-full w-full cursor-pointer text-left ${flipped ? 'is-flipped' : ''}`}
              >
                <div className="flashcard-face absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)] p-6 text-center">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="rounded-md bg-[var(--bg-card)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-ch1)]">
                      {current.tag}
                    </span>
                    {isMastered && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[var(--color-success-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--color-success)]">
                        <Check className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                        Đã thuộc
                      </span>
                    )}
                  </div>
                  <p className="text-base font-semibold leading-snug text-[var(--text-primary)] sm:text-lg">
                    <ChemText text={current.front} />
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                    <RotateCw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    Chạm hoặc nhấn Enter để xem đáp án
                  </span>
                </div>

                <div className="flashcard-face flashcard-back absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-[var(--accent-ch1)] bg-[var(--accent-ch1)] p-6 text-center text-[var(--accent-ch1-ink)]">
                  <span className="mb-2 text-xs font-semibold uppercase tracking-wide opacity-85">
                    Ghi nhớ cốt lõi
                  </span>
                  <p className="text-[15px] font-medium leading-relaxed sm:text-base">
                    <ChemText text={current.back} />
                  </p>
                </div>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Button variant="secondary" onClick={() => move(-1)}>
                <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Trước</span>
              </Button>
              <button
                type="button"
                onClick={() => handleMark(false)}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--color-error-border)] bg-[var(--color-error-soft)] px-3 text-sm font-semibold text-[var(--color-error)]"
              >
                <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Chưa thuộc</span>
              </button>
              <button
                type="button"
                onClick={() => handleMark(true)}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--color-success-border)] bg-[var(--color-success-soft)] px-3 text-sm font-semibold text-[var(--color-success)]"
              >
                <Check className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Đã thuộc</span>
              </button>
              <Button variant="secondary" onClick={() => move(1)}>
                <span>Sau</span>
                <ChevronRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {HOA11_THEORY_CARDS.map((card) => (
          <Card key={card.id} className="space-y-3">
            <h2 className="text-base font-semibold text-[var(--accent-ch1)]">
              <ChemText text={card.title} />
            </h2>
            <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-[var(--text-secondary)]">
              {card.points.map((pt, idx) => (
                <li key={idx}>
                  <ChemText text={pt} />
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
