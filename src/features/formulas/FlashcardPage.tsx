import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lightbulb, Pause, Play, RefreshCw, RotateCw, Shuffle, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Formula } from '@/components/Formula';
import { RichText } from '@/components/RichText';
import { SpeakButton } from '@/components/SpeakButton';
import type { ChapterId, FlashcardSrsRecord } from '@/content/schemas';
import { db, saveFlashcardRating } from '@/lib/db';
import {
  FLASHCARD_CATEGORIES,
  STATIC_FLASHCARD_DECK,
  generateQuickCalcCards,
  regenerateQuickCalcCard,
  shuffleCards,
  type FlashcardCategory,
  type FlashcardItem,
} from '@/lib/flashcard-deck';
import { stopSpeaking } from '@/lib/tts';

const RATING_LABELS = {
  again: 'Chưa nhớ (ôn lại sớm)',
  hard: 'Tạm nhớ (1 ngày)',
  good: 'Đã thuộc (4 ngày)',
} as const;

const AUTO_INTERVALS = [5, 8, 12] as const;

export function FlashcardPage() {
  const [chapter, setChapter] = useState<'all' | ChapterId>('all');
  const [category, setCategory] = useState<'all' | FlashcardCategory>('all');
  const [onlyDue, setOnlyDue] = useState(false);
  const [deckSeed, setDeckSeed] = useState(1);
  const [srsMap, setSrsMap] = useState<Record<string, FlashcardSrsRecord>>({});
  const [queue, setQueue] = useState<FlashcardItem[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [sessionDone, setSessionDone] = useState(0);
  const [optionsOpen, setOptionsOpen] = useState(false);

  // Auto-flip & auto-advance state
  const [autoPlay, setAutoPlay] = useState(false);
  const [autoSeconds, setAutoSeconds] = useState<(typeof AUTO_INTERVALS)[number]>(8);
  const [countdown, setCountdown] = useState<number>(8);

  const loadRatings = useCallback(async () => {
    const rows = await db.flashcardSrs.toArray();
    setSrsMap(Object.fromEntries(rows.map((r) => [r.formulaId, r])));
  }, []);

  useEffect(() => {
    void loadRatings();
  }, [loadRatings]);

  const fullDeck = useMemo(() => {
    const dynamicCards = generateQuickCalcCards(chapter, deckSeed, 1);
    const statics = STATIC_FLASHCARD_DECK.filter((c) => chapter === 'all' || c.chapter === chapter);
    const combined =
      category === 'quick_calc'
        ? dynamicCards
        : category === 'all'
          ? [...statics, ...dynamicCards]
          : statics.filter((c) => c.category === category);
    return combined;
  }, [chapter, category, deckSeed]);

  const buildQueue = useCallback(
    (seed: number) => {
      const now = Date.now();
      const filtered = fullDeck.filter((c) => {
        if (!onlyDue) return true;
        const rec = srsMap[c.id];
        return !rec || rec.dueAt <= now;
      });
      return shuffleCards(filtered, seed);
    },
    [fullDeck, onlyDue, srsMap],
  );

  useEffect(() => {
    setQueue(buildQueue(deckSeed * 97 + 13));
    setFlipped(false);
    setShowHint(false);
    setSessionDone(0);
    setCountdown(autoSeconds);
  }, [chapter, category, onlyDue, deckSeed]);

  const currentCard = queue[0];
  const currentRating = currentCard ? srsMap[currentCard.id] : undefined;

  useEffect(() => {
    stopSpeaking();
    return () => stopSpeaking();
  }, [currentCard?.id, flipped]);

  // Auto-play countdown: front -> flip -> advance (and reshuffle on empty)
  useEffect(() => {
    if (!autoPlay || !currentCard) return;
    setCountdown(autoSeconds);
    const timer = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev > 1) return prev - 1;
        if (!flipped) {
          setFlipped(true);
          return Math.max(4, Math.round(autoSeconds * 0.75));
        }
        setFlipped(false);
        setShowHint(false);
        setQueue((cur) => {
          if (cur.length <= 1) {
            const refreshed = cur.map((c) =>
              c.isDynamic ? regenerateQuickCalcCard(c, Date.now()) : c,
            );
            return shuffleCards(refreshed.length ? refreshed : fullDeck, Date.now());
          }
          const [head, ...rest] = cur;
          const recycled = head.isDynamic ? regenerateQuickCalcCard(head, Date.now()) : head;
          return [...rest, recycled];
        });
        return autoSeconds;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [autoPlay, currentCard?.id, flipped, autoSeconds, fullDeck]);

  const handleShuffleFresh = () => {
    setDeckSeed((s) => s + 1 + (Date.now() % 1000));
    setFlipped(false);
    setShowHint(false);
    setCountdown(autoSeconds);
  };

  const handleRegenerateCurrent = () => {
    if (!currentCard?.isDynamic) return;
    const fresh = regenerateQuickCalcCard(currentCard, Date.now());
    setQueue((prev) => [fresh, ...prev.slice(1)]);
    setFlipped(false);
    setShowHint(false);
    setCountdown(autoSeconds);
  };

  const handleRate = async (rating: FlashcardSrsRecord['rating']) => {
    if (!currentCard) return;
    setAutoPlay(false);
    if (!currentCard.isDynamic) {
      const saved = await saveFlashcardRating(db, currentCard.id, rating);
      setSrsMap((prev) => ({ ...prev, [currentCard.id]: saved }));
    }
    setFlipped(false);
    setShowHint(false);
    setQueue((prev) => {
      const rest = prev.slice(1);
      if (rating === 'again') {
        const nextCard = currentCard.isDynamic
          ? regenerateQuickCalcCard(currentCard, Date.now())
          : currentCard;
        return [...rest, nextCard];
      }
      return rest;
    });
    if (rating !== 'again') setSessionDone((c) => c + 1);
  };

  const manualFlip = () => {
    setAutoPlay(false);
    setFlipped((f) => !f);
  };

  const totalStatic = STATIC_FLASHCARD_DECK.length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/cong-thuc"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 text-sm font-semibold text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Sổ công thức</span>
        </Link>
        <span className="text-xs font-semibold text-[var(--text-secondary)]">
          Đã ôn: {Object.keys(srsMap).length}/{totalStatic} thẻ tĩnh
        </span>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Flashcard 3D ({totalStatic}+ thẻ)
        </h1>
        <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
          Chạm thẻ để lật · Có bộ thẻ <strong>Tính nhanh đổi số</strong> vô hạn.
        </p>
      </div>

      {/* Category chips (tidy horizontal strip) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Nhóm thẻ Flashcard">
        {FLASHCARD_CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setCategory(cat.id);
              }}
              aria-pressed={active}
              className={`min-h-[44px] shrink-0 rounded-xl border px-3 text-sm font-semibold transition-colors ${
                active
                  ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Compact 1-row toolbar + collapsible options */}
      <Card className="space-y-3 p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleShuffleFresh}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-sm font-semibold text-[var(--text-primary)]"
          >
            <Shuffle className="h-4 w-4 text-[var(--accent-ch1)]" aria-hidden="true" />
            <span>Trộn mới</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            aria-pressed={autoPlay}
            className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 text-sm font-semibold transition-colors ${
              autoPlay
                ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
            }`}
          >
            {autoPlay ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
            <span>{autoPlay ? `${countdown}s` : 'Tự động đổi'}</span>
          </button>

          <button
            type="button"
            onClick={() => setOptionsOpen((v) => !v)}
            aria-expanded={optionsOpen}
            className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3 text-sm font-semibold transition-colors ${
              optionsOpen || chapter !== 'all' || onlyDue
                ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>Tùy chọn</span>
          </button>
        </div>

        {optionsOpen && (
          <div className="space-y-3 border-t border-[var(--border-subtle)] pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Lọc thẻ theo chương"
                value={chapter}
                onChange={(e) => {
                  setAutoPlay(false);
                  setChapter(e.target.value as 'all' | ChapterId);
                }}
                className="min-h-[44px] min-w-[150px] flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-sm font-medium text-[var(--text-primary)]"
              >
                <option value="all">Tất cả chương ({fullDeck.length})</option>
                <option value="ch0">Chặng 0 Bù gốc</option>
                <option value="ch1">Ch.1 Dao động</option>
                <option value="ch2">Ch.2 Sóng</option>
                <option value="ch3">Ch.3 Điện trường</option>
                <option value="ch4">Ch.4 Dòng điện</option>
              </select>

              <button
                type="button"
                onClick={() => setOnlyDue((v) => !v)}
                aria-pressed={onlyDue}
                className={`min-h-[44px] rounded-xl border px-3 text-sm font-semibold ${
                  onlyDue
                    ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                    : 'border-[var(--border)] bg-[var(--bg-page)] text-[var(--text-primary)]'
                }`}
              >
                Chỉ thẻ đến hạn
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">Tốc độ tự động đổi</span>
              <div className="flex items-center gap-1" role="group" aria-label="Tốc độ tự đổi thẻ">
                {AUTO_INTERVALS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => {
                      setAutoSeconds(sec);
                      setCountdown(sec);
                    }}
                    aria-pressed={autoSeconds === sec}
                    className={`min-h-[44px] min-w-[48px] rounded-xl border px-2 text-xs font-bold ${
                      autoSeconds === sec
                        ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-primary)]'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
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
              handleShuffleFresh();
              setSessionDone(0);
            }}
          >
            Trộn bộ thẻ mới để ôn tiếp
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-[var(--text-secondary)]">
            <span>
              Còn <strong>{queue.length}</strong> thẻ · Đã thuộc phiên này: <strong>{sessionDone}</strong>
            </span>
            {currentRating && <span>Lần trước: {RATING_LABELS[currentRating.rating]}</span>}
          </div>

          {/* 3D Flip Card */}
          <div className="flashcard-scene">
            <div
              role="button"
              tabIndex={0}
              aria-label={flipped ? 'Đang xem mặt sau, nhấn để lật lại' : 'Nhấn để lật xem đáp án'}
              onClick={manualFlip}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  manualFlip();
                }
              }}
              className={`flashcard-inner min-h-[310px] w-full cursor-pointer ${flipped ? 'is-flipped' : ''}`}
            >
              {/* Front */}
              <div className="flashcard-face flex min-h-[310px] w-full flex-col justify-between rounded-2xl border-2 border-[var(--accent-ch1)] bg-[var(--bg-card)] p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-[var(--accent-ch1-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent-ch1)]">
                    {currentCard.chapter.toUpperCase()} · {currentCard.badge}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <SpeakButton text={`${currentCard.title}. ${currentCard.frontText}`} compact />
                    <RotateCw className="h-5 w-5 text-[var(--text-secondary)]" aria-hidden="true" />
                  </div>
                </div>
                <div className="my-3 space-y-2.5 text-center">
                  <div className="text-sm font-semibold text-[var(--text-secondary)]">{currentCard.title}</div>
                  <div className="text-lg font-bold leading-snug text-[var(--text-primary)]">
                    <RichText text={currentCard.frontText} />
                  </div>
                  {currentCard.frontLatex && (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-2">
                      <Formula latex={currentCard.frontLatex} block />
                    </div>
                  )}
                </div>
                <p className="text-center text-sm text-[var(--text-secondary)]">
                  Chạm để lật mặt sau
                </p>
              </div>

              {/* Back */}
              <div className="flashcard-face flashcard-back absolute inset-0 flex min-h-[310px] w-full flex-col justify-between overflow-y-auto rounded-2xl border-2 border-[var(--color-success)] bg-[var(--bg-card)] p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-[var(--color-success-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-success)]">
                    Đáp án · {currentCard.badge}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <SpeakButton
                      text={`${currentCard.title}. ${currentCard.backLatex ?? ''} ${currentCard.backText ?? ''}`}
                      compact
                    />
                    <RotateCw className="h-5 w-5 text-[var(--text-secondary)]" aria-hidden="true" />
                  </div>
                </div>
                <div className="my-2 space-y-2">
                  {currentCard.backLatex && <Formula latex={currentCard.backLatex} block />}
                  {currentCard.backListLatex && currentCard.backListLatex.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {currentCard.backListLatex.map((tex, idx) => (
                        <span
                          key={idx}
                          className="max-w-full overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-1 text-sm"
                        >
                          <Formula latex={tex} />
                        </span>
                      ))}
                    </div>
                  )}
                  {currentCard.backText && (
                    <div className="whitespace-pre-line text-sm leading-relaxed text-[var(--text-primary)]">
                      <RichText text={currentCard.backText} />
                    </div>
                  )}
                  {currentCard.trap && (
                    <div className="rounded-lg bg-[var(--color-warn-soft)] p-2 text-sm text-[var(--text-primary)]">
                      <strong>Bẫy:</strong> <RichText text={currentCard.trap} />
                    </div>
                  )}
                </div>
                <p className="text-center text-xs text-[var(--text-secondary)]">
                  Chọn mức độ nhớ bên dưới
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
                {currentCard.isDynamic && (
                  <Button variant="secondary" onClick={handleRegenerateCurrent}>
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    <span>Đổi số mới</span>
                  </Button>
                )}
                <Button onClick={manualFlip} className="flex-1">
                  Lật thẻ
                </Button>
              </div>
              {showHint && (
                <div className="rounded-xl border border-[var(--color-warn)] bg-[var(--color-warn-soft)] p-3 text-base text-[var(--text-primary)]">
                  <strong>Gợi ý:</strong> <RichText text={currentCard.hint} />
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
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
              {currentCard.isDynamic && (
                <Button variant="secondary" fullWidth onClick={handleRegenerateCurrent}>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Đổi số liệu thẻ này (tính lại câu mới)</span>
                </Button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
