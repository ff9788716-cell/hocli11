import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Gauge,
  Lightbulb,
  Search,
  Shuffle,
  ThumbsUp,
  Volume2,
} from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { speakEnglish } from '@/subjects/anh11/audio';
import {
  COMMUNICATION_PATTERNS,
  ESSAY_BUILDER_DEFAULTS,
  ESSAY_CHECKLIST,
  ESSAY_LINKING_GROUPS,
  ESSAY_RUBRIC,
  GRAMMAR_TOPICS,
  MINI_READINGS,
  PHONETICS_ENDINGS,
  PHONETICS_VOWELS,
  SAMPLE_ASEAN_ESSAY,
  STRESS_RULES,
  UNIT_PRONUNCIATION_10,
} from '@/subjects/anh11/data/grammar-phonetics';
import {
  MODEL_ESSAYS_11,
  NHOM1_PV_EXAMPLES,
  NHOM1_QUICK_MAP,
} from '@/subjects/anh11/data/nhom1-extra';
import {
  ASEAN_ESSAY_VOCAB,
  PHRASAL_VERBS,
  TEN_TABLES_META,
  TEN_TABLES_VOCAB,
  UNIT10_VOCAB,
} from '@/subjects/anh11/data/vocab';
import {
  makeVocabKey,
  rateEnglishVocab,
  toggleMasteredVocab,
  useEnglishProgress,
  type VocabSrsRating,
} from '@/subjects/anh11/db';
import { countEnglishWords } from '@/subjects/anh11/grading';

type VaultTab = 'vocab' | 'grammar' | 'phonetics' | 'readwrite';
type VocabSource = 'pv' | 'u10' | 't10';
type VocabMode = 'list' | 'fc' | 'game';

interface UnifiedVocabItem {
  source: VocabSource;
  id: number;
  key: string;
  word: string;
  ipa: string;
  mean: string;
  badge: string;
  tip: string;
  mastered: boolean;
  rating?: VocabSrsRating;
}

const PV_ROOTS = ['ALL', 'COME', 'PUT', 'TAKE', 'MAKE', 'GET', 'PAY', 'ASK', 'TURN', 'LOOK'];

export function EnglishVaultPage() {
  const [tab, setTab] = useState<VaultTab>('vocab');
  const [toast, setToast] = useState<string | null>(null);
  const progress = useEnglishProgress();

  // Vocab state
  const [vSource, setVSource] = useState<VocabSource>('pv');
  const [vMode, setVMode] = useState<VocabMode>('list');
  const [pvRoot, setPvRoot] = useState('ALL');
  const [u10Filter, setU10Filter] = useState(0);
  const [t10Filter, setT10Filter] = useState(0);
  const [t10Pos, setT10Pos] = useState('ALL');
  const [vSearch, setVSearch] = useState('');
  const [fcIdx, setFcIdx] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);
  const [fcOnlyNew, setFcOnlyNew] = useState(false);

  // Matching game state
  const [gameSeed, setGameSeed] = useState(1);
  const [selEn, setSelEn] = useState<string | null>(null);
  const [selVi, setSelVi] = useState<string | null>(null);
  const [matchedKeys, setMatchedKeys] = useState<string[]>([]);
  const [wrongPair, setWrongPair] = useState(false);

  // Grammar state
  const [grammarId, setGrammarId] = useState(1);
  const [essayFilter, setEssayFilter] = useState<'ALL' | 'T4' | 'T5' | 'K1' | 'K2'>('ALL');
  const [openEssayId, setOpenEssayId] = useState<string>('e-t4-0');

  // Read & Essay state
  const [rwSub, setRwSub] = useState<'read' | 'essay'>('read');
  const [readUnit, setReadUnit] = useState(1);
  const [hlOn, setHlOn] = useState(true);
  const [trOn, setTrOn] = useState(false);
  const [builderMode, setBuilderMode] = useState<'adv' | 'agree'>('adv');
  const [builderValues, setBuilderValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const f of ESSAY_BUILDER_DEFAULTS.adv) init[`adv:${f.id}`] = f.val;
    for (const f of ESSAY_BUILDER_DEFAULTS.agree) init[`agree:${f.id}`] = f.val;
    return init;
  });

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((c) => (c === msg ? null : c)), 2200);
  };

  const activePool: UnifiedVocabItem[] = useMemo(() => {
    const q = vSearch.trim().toLowerCase();
    if (vSource === 'pv') {
      return PHRASAL_VERBS.filter((p) => {
        if (pvRoot !== 'ALL' && p.root !== pvRoot) return false;
        if (q && !p.word.toLowerCase().includes(q) && !p.mean.toLowerCase().includes(q)) return false;
        return true;
      }).map((p) => {
        const key = makeVocabKey('pv', p.id);
        return {
          source: 'pv',
          id: p.id,
          key,
          word: p.word,
          ipa: p.ipa,
          mean: p.mean,
          badge: p.root,
          tip: p.tip,
          mastered: progress.masteredPvIds.has(p.id),
          rating: progress.vocabRatings[key],
        };
      });
    }
    if (vSource === 'u10') {
      return UNIT10_VOCAB.filter((v) => {
        if (u10Filter !== 0 && v.unit !== u10Filter) return false;
        if (q && !v.word.toLowerCase().includes(q) && !v.mean.toLowerCase().includes(q)) return false;
        return true;
      }).map((v) => {
        const key = makeVocabKey('u10', v.id);
        return {
          source: 'u10',
          id: v.id,
          key,
          word: v.word,
          ipa: v.ipa,
          mean: v.mean,
          badge: `Unit ${v.unit}`,
          tip: `Từ vựng cốt lõi Unit ${v.unit}`,
          mastered: progress.masteredU10Ids.has(v.id),
          rating: progress.vocabRatings[key],
        };
      });
    }
    return TEN_TABLES_VOCAB.filter((v) => {
      if (t10Filter !== 0 && v.tbl !== t10Filter) return false;
      if (t10Pos !== 'ALL' && v.pos !== t10Pos) return false;
      if (q && !v.word.toLowerCase().includes(q) && !v.mean.toLowerCase().includes(q)) return false;
      return true;
    }).map((v) => {
      const key = makeVocabKey('t10', v.id);
      return {
        source: 't10',
        id: v.id,
        key,
        word: v.word,
        ipa: v.ipa,
        mean: v.mean,
        badge: `Bảng ${v.tbl} · ${v.pos}`,
        tip: TEN_TABLES_META[v.tbl] ?? '',
        mastered: progress.masteredT10Ids.has(v.id),
        rating: progress.vocabRatings[key],
      };
    });
  }, [vSource, pvRoot, u10Filter, t10Filter, t10Pos, vSearch, progress]);

  const fcDeck = useMemo(
    () => (fcOnlyNew ? activePool.filter((v) => !v.mastered) : activePool),
    [activePool, fcOnlyNew],
  );
  const currentCard = fcDeck.length > 0 ? fcDeck[fcIdx % fcDeck.length] : null;

  // Deterministic shuffled game pool per seed
  const gameItems = useMemo(() => {
    const seededSort = (arr: UnifiedVocabItem[], salt: number) =>
      [...arr]
        .map((item, i) => ({
          item,
          score: Math.sin((gameSeed + salt) * 999 + i * 71.3 + item.id * 13.7),
        }))
        .sort((a, b) => a.score - b.score)
        .map((x) => x.item);
    const picked = seededSort(activePool, 1).slice(0, Math.min(6, activePool.length));
    return {
      picked,
      left: seededSort(picked, 2),
      right: seededSort(picked, 3),
    };
  }, [activePool, gameSeed]);

  const handleToggleMaster = async (item: UnifiedVocabItem) => {
    const nowMastered = await toggleMasteredVocab(item.source, item.id);
    await progress.refresh();
    flash(nowMastered ? 'Đã đánh dấu thuộc!' : 'Đã chuyển về chưa thuộc.');
  };

  const handleRateCard = async (rating: VocabSrsRating) => {
    if (!currentCard) return;
    await rateEnglishVocab(currentCard.source, currentCard.id, rating);
    await progress.refresh();
    setFcFlipped(false);
    setFcIdx((i) => (fcDeck.length > 1 ? (i + 1) % fcDeck.length : 0));
  };

  const handlePickGame = (side: 'en' | 'vi', key: string) => {
    if (matchedKeys.includes(key) || wrongPair) return;
    const nextEn = side === 'en' ? key : selEn;
    const nextVi = side === 'vi' ? key : selVi;
    setSelEn(nextEn);
    setSelVi(nextVi);

    if (nextEn && nextVi) {
      if (nextEn === nextVi) {
        const nextMatched = [...matchedKeys, nextEn];
        setMatchedKeys(nextMatched);
        setSelEn(null);
        setSelVi(null);
        if (nextMatched.length === gameItems.picked.length && gameItems.picked.length > 0) {
          flash(`Tuyệt vời! Ghép đúng cả ${gameItems.picked.length} cặp!`);
        }
      } else {
        setWrongPair(true);
        window.setTimeout(() => {
          setSelEn(null);
          setSelVi(null);
          setWrongPair(false);
        }, 380);
      }
    }
  };

  const restartGame = () => {
    setGameSeed((s) => s + 1);
    setSelEn(null);
    setSelVi(null);
    setMatchedKeys([]);
    setWrongPair(false);
  };

  // Essay builder text
  const essayText = useMemo(() => {
    const v = (id: string) => (builderValues[`${builderMode}:${id}`] ?? '').trim();
    if (builderMode === 'adv') {
      return `Nowadays, ${v('topic')} is very important for our country. This essay will discuss its advantages and disadvantages.\n\nOn the one hand, ${v('topic')} brings many benefits. Firstly, it ${v('a1')}. This helps because ${v('a1e')}. Secondly, it ${v('a2')}. For example, ${v('a2ex')}.\n\nOn the other hand, there are also some drawbacks. First, ${v('d1')}. As a result, ${v('d1r')}. Second, ${v('d2')}. Therefore, ${v('d2r')}.\n\nIn conclusion, ${v('topic')} has both good sides and challenges. We should ${v('adv')}.`;
    }
    return `It is often argued that ${v('topic')}. From my perspective, I completely ${v('stance')} with this view for two main reasons.\n\nFirstly, ${v('r1')}. This helps them ${v('r1e')}. For example, ${v('r1ex')}.\n\nSecondly, ${v('r2')}. This is because ${v('r2e')}. For example, ${v('r2ex')}. As a result, ${v('r2r')}.\n\nIn conclusion, for the reasons mentioned above, I firmly believe that ${v('topic')}. We should ${v('adv')}.`;
  }, [builderMode, builderValues]);
  const essayWc = countEnglishWords(essayText);

  const handleCopyEssay = async () => {
    try {
      await navigator.clipboard.writeText(essayText);
      flash('Đã sao chép bài Essay!');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = essayText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      flash('Đã sao chép bài Essay!');
    }
  };

  const activeGrammar = GRAMMAR_TOPICS.find((g) => g.id === grammarId) ?? GRAMMAR_TOPICS[0];
  const activeReading = MINI_READINGS.find((r) => r.u === readUnit) ?? MINI_READINGS[0];
  const fullSampleText = SAMPLE_ASEAN_ESSAY.map((p) => p.tokens.map((t) => t.text).join('')).join(' ');

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Kho Từ vựng &amp; Kỹ năng</h1>
        <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
          242 mục từ (Flashcard 3D + Game ghép cặp) · 11 Ngữ pháp · Ngữ âm · Đọc hiểu &amp; Essay 180–200 từ.
        </p>
      </div>

      {/* Top 4-Tab Segmented Control */}
      <div
        className="grid grid-cols-4 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1"
        role="tablist"
        aria-label="Chọn khu vực Tiếng Anh"
      >
        {(
          [
            ['vocab', 'Từ vựng'],
            ['grammar', 'Ngữ pháp'],
            ['phonetics', 'Âm/GT'],
            ['readwrite', 'Đọc/Viết'],
          ] as const
        ).map(([id, lbl]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`min-h-[44px] rounded-lg px-1 text-xs font-semibold transition-colors sm:text-sm ${
              tab === id
                ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {toast && (
        <div
          role="status"
          className="rounded-xl border border-[var(--color-success)] bg-[var(--color-success-soft)] px-4 py-2 text-sm font-semibold text-[var(--color-success)]"
        >
          {toast}
        </div>
      )}

      {/* ==================== TAB 1: TỪ VỰNG ==================== */}
      {tab === 'vocab' && (
        <div className="space-y-4">
          <Card className="space-y-3 p-3.5">
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1">
              {(
                [
                  ['pv', '22 Phrasal'],
                  ['u10', '100 Core'],
                  ['t10', '120 Cụm'],
                ] as const
              ).map(([src, lbl]) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => {
                    setVSource(src);
                    setFcIdx(0);
                    setFcFlipped(false);
                    restartGame();
                  }}
                  className={`min-h-[44px] rounded-lg px-1.5 text-xs font-bold transition-colors ${
                    vSource === src
                      ? 'bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-1">
              {(
                [
                  ['list', 'Danh sách'],
                  ['fc', 'Flashcard 3D'],
                  ['game', 'Ghép 6 cặp'],
                ] as const
              ).map(([m, lbl]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setVMode(m);
                    setFcIdx(0);
                    setFcFlipped(false);
                  }}
                  className={`min-h-[44px] rounded-lg px-1 text-xs font-semibold ${
                    vMode === m
                      ? 'bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={vSearch}
                onChange={(e) => setVSearch(e.target.value)}
                placeholder="Tìm từ tiếng Anh hoặc nghĩa tiếng Việt..."
                aria-label="Tìm từ vựng"
                className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] pl-9 pr-3 text-sm text-[var(--text-primary)]"
              />
            </div>

            {vSource === 'pv' && (
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {PV_ROOTS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setPvRoot(r)}
                    className={`min-h-[44px] shrink-0 rounded-lg px-2.5 text-xs font-bold ${
                      pvRoot === r
                        ? 'bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {r === 'ALL' ? 'Tất cả (22)' : r}
                  </button>
                ))}
              </div>
            )}

            {vSource === 'u10' && (
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setU10Filter(u)}
                    className={`min-h-[44px] shrink-0 rounded-lg px-2.5 text-xs font-bold ${
                      u10Filter === u
                        ? 'bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {u === 0 ? 'Tất cả (100)' : `Unit ${u}`}
                  </button>
                ))}
              </div>
            )}

            {vSource === 't10' && (
              <div className="space-y-2">
                <select
                  value={t10Pos}
                  onChange={(e) => setT10Pos(e.target.value)}
                  aria-label="Lọc loại từ"
                  className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-xs font-bold text-[var(--text-primary)]"
                >
                  <option value="ALL">Mọi loại từ</option>
                  <option value="NP">NP (Cụm danh từ)</option>
                  <option value="VP">VP (Cụm động từ)</option>
                  <option value="Phr.V">Phr.V</option>
                  <option value="Idm">Idm (Thành ngữ)</option>
                  <option value="n">n (Danh từ)</option>
                </select>
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setT10Filter(t)}
                      className={`min-h-[44px] shrink-0 rounded-lg px-2.5 text-xs font-bold ${
                        t10Filter === t
                          ? 'bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {t === 0 ? 'Tất cả (120)' : `Bảng ${t}`}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {vMode === 'list' && (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {activePool.length === 0 ? (
                <Card>
                  <p className="text-sm text-[var(--text-secondary)]">Không tìm thấy từ vựng khớp bộ lọc.</p>
                </Card>
              ) : (
                activePool.map((item) => (
                  <Card
                    key={item.key}
                    className={`space-y-2 p-3.5 ${
                      item.mastered ? 'border-[var(--color-success)] bg-[var(--color-success-soft)]/35' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-[var(--accent-ch1-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent-ch1)]">
                        {item.badge}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleToggleMaster(item)}
                        className={`min-h-[44px] rounded-lg px-2 text-xs font-bold ${
                          item.mastered
                            ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                            : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {item.mastered ? '✓ Đã thuộc' : 'Chưa thuộc'}
                      </button>
                    </div>

                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div lang="en" className="text-base font-bold text-[var(--text-primary)]">
                          {item.word}
                        </div>
                        <div className="font-mono text-xs text-[var(--text-secondary)]">{item.ipa}</div>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <button
                          type="button"
                          onClick={() => speakEnglish(item.word, false)}
                          aria-label={`Nghe bản xứ ${item.word}`}
                          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]"
                        >
                          <Volume2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => speakEnglish(item.word, true)}
                          aria-label={`Nghe chậm ${item.word}`}
                          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-[var(--color-success-soft)] text-sm"
                        >
                          <Gauge className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <p className="text-sm font-semibold text-[var(--text-primary)]">{item.mean}</p>
                    {vSource === 'pv' && (
                      <div className="space-y-1.5">
                        {NHOM1_PV_EXAMPLES[item.id] && (
                          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 py-1.5 text-xs">
                            <p lang="en" className="font-medium text-[var(--text-primary)]">
                              {NHOM1_PV_EXAMPLES[item.id].en}
                            </p>
                            <p className="text-[var(--text-secondary)]">
                              {NHOM1_PV_EXAMPLES[item.id].vi}
                            </p>
                          </div>
                        )}
                        <p className="rounded-lg bg-[var(--color-warn-soft)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]">
                          <strong>Mẹo:</strong> {item.tip}
                        </p>
                      </div>
                    )}
                  </Card>
                ))
              )}
            </div>
          )}

          {vMode === 'fc' && (
            <div className="mx-auto max-w-md space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2">
                <span className="text-sm font-bold text-[var(--text-primary)]">
                  {fcDeck.length > 0 ? `${(fcIdx % fcDeck.length) + 1} / ${fcDeck.length}` : '0 / 0'}
                </span>
                <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
                  <input
                    type="checkbox"
                    checked={fcOnlyNew}
                    onChange={(e) => {
                      setFcOnlyNew(e.target.checked);
                      setFcIdx(0);
                      setFcFlipped(false);
                    }}
                    className="h-4 w-4 accent-[var(--accent-ch1)]"
                  />
                  <span>Chỉ xem chưa thuộc</span>
                </label>
              </div>

              {!currentCard ? (
                <Card className="space-y-3 text-center">
                  <p className="text-base font-bold text-[var(--color-success)]">
                    Hoàn thành tất cả từ vựng trong nhóm này.
                  </p>
                  <Button variant="secondary" onClick={() => setFcOnlyNew(false)}>
                    Xem lại tất cả
                  </Button>
                </Card>
              ) : (
                <>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setFcFlipped((v) => !v)}
                    onKeyDown={(e) => {
                      if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        setFcFlipped((v) => !v);
                      }
                    }}
                    className="flashcard-scene h-64 w-full cursor-pointer select-none"
                    aria-label="Lật thẻ flashcard"
                  >
                    <div className={`flashcard-inner h-full w-full ${fcFlipped ? 'is-flipped' : ''}`}>
                      <div className="flashcard-face absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-2 border-[var(--accent-ch1)] bg-[var(--bg-card)] p-5 text-center shadow-xs">
                        <span className="mb-2 rounded-lg bg-[var(--accent-ch1-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent-ch1)]">
                          {currentCard.badge}
                        </span>
                        <div lang="en" className="text-2xl font-bold text-[var(--text-primary)]">
                          {currentCard.word}
                        </div>
                        <div className="mt-1 font-mono text-xs text-[var(--text-secondary)]">
                          {currentCard.ipa}
                        </div>
                        <div className="mt-4 flex gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              speakEnglish(currentCard.word, false);
                            }}
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--accent-ch1-soft)] px-3 text-xs font-semibold text-[var(--accent-ch1)]"
                          >
                            <Volume2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                            <span>Nghe chuẩn</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              speakEnglish(currentCard.word, true);
                            }}
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--color-success-soft)] px-3 text-xs font-semibold text-[var(--color-success)]"
                          >
                            <Gauge className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                            <span>Đọc chậm</span>
                          </button>
                        </div>
                        <span className="mt-3 text-xs text-[var(--text-secondary)]">Chạm vào thẻ để lật nghĩa</span>
                      </div>

                      <div className="flashcard-face flashcard-back absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-[var(--accent-ch1)] p-5 text-center text-[var(--accent-ch1-ink)] shadow-xs">
                        <span className="mb-1 text-xs font-bold uppercase opacity-80">Nghĩa tiếng Việt</span>
                        <div className="text-xl font-bold">{currentCard.mean}</div>
                        <p className="mt-3 rounded-xl bg-black/15 px-3 py-2 text-xs">{currentCard.tip}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => void handleRateCard('again')}
                      className="min-h-[44px] rounded-xl border border-[var(--color-error)] bg-[var(--color-error-soft)] text-xs font-bold text-[var(--color-error)]"
                    >
                      Chưa nhớ
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleRateCard('hard')}
                      className="min-h-[44px] rounded-xl border border-[var(--color-warn)] bg-[var(--color-warn-soft)] text-xs font-bold text-[var(--color-warn)]"
                    >
                      Tạm nhớ
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleRateCard('good')}
                      className="min-h-[44px] rounded-xl border border-[var(--color-success)] bg-[var(--color-success-soft)] text-xs font-bold text-[var(--color-success)]"
                    >
                      Đã thuộc ✓
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setFcFlipped(false);
                        setFcIdx((i) => (i - 1 + fcDeck.length) % fcDeck.length);
                      }}
                    >
                      ← Thẻ trước
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setFcFlipped(false);
                        setFcIdx((i) => (i + 1) % fcDeck.length);
                      }}
                    >
                      Thẻ sau →
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}

          {vMode === 'game' && (
            <Card className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[var(--text-primary)]">Game Ghép 6 Cặp Phản Xạ</h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Chọn 1 từ tiếng Anh bên trái rồi ghép với nghĩa tiếng Việt bên phải.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-[var(--color-success-soft)] px-2.5 py-1 text-xs font-bold text-[var(--color-success)]">
                    Đúng: {matchedKeys.length}/{gameItems.picked.length}
                  </span>
                  <button
                    type="button"
                    onClick={restartGame}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-[var(--accent-ch1)] px-3 text-xs font-bold text-[var(--accent-ch1-ink)]"
                  >
                    <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Vòng mới</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-2">
                  {gameItems.left.map((item) => {
                    const matched = matchedKeys.includes(item.key);
                    const selected = selEn === item.key;
                    const err = wrongPair && selected;
                    return (
                      <button
                        key={`en-${item.key}`}
                        type="button"
                        disabled={matched}
                        onClick={() => handlePickGame('en', item.key)}
                        className={`min-h-[48px] w-full rounded-xl border p-2.5 text-left text-xs font-bold transition-colors sm:text-sm ${
                          matched
                            ? 'border-[var(--color-success)] bg-[var(--color-success-soft)] text-[var(--color-success)] opacity-70'
                            : err
                              ? 'border-[var(--color-error)] bg-[var(--color-error-soft)] text-[var(--color-error)]'
                              : selected
                                ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                                : 'border-[var(--border)] bg-[var(--bg-page)] text-[var(--text-primary)]'
                        }`}
                      >
                        {item.word}
                      </button>
                    );
                  })}
                </div>
                <div className="space-y-2">
                  {gameItems.right.map((item) => {
                    const matched = matchedKeys.includes(item.key);
                    const selected = selVi === item.key;
                    const err = wrongPair && selected;
                    return (
                      <button
                        key={`vi-${item.key}`}
                        type="button"
                        disabled={matched}
                        onClick={() => handlePickGame('vi', item.key)}
                        className={`min-h-[48px] w-full rounded-xl border p-2.5 text-left text-xs font-semibold transition-colors sm:text-sm ${
                          matched
                            ? 'border-[var(--color-success)] bg-[var(--color-success-soft)] text-[var(--color-success)] opacity-70'
                            : err
                              ? 'border-[var(--color-error)] bg-[var(--color-error-soft)] text-[var(--color-error)]'
                              : selected
                                ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                                : 'border-[var(--border)] bg-[var(--bg-page)] text-[var(--text-primary)]'
                        }`}
                      >
                        {item.mean}
                      </button>
                    );
                  })}
                </div>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* ==================== TAB 2: 11 NGỮ PHÁP ==================== */}
      {tab === 'grammar' && (
        <div className="space-y-4">
          <Card className="space-y-3">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Bản đồ tra nhanh: Nhìn thấy gì trên đề → Áp dụng công thức nào
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Dành cho học sinh mất gốc — định vị đúng dạng bài trong 3 giây (tài liệu Nhóm 1 &amp; Units 4–6).
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[var(--bg-subtle)] text-[var(--text-primary)]">
                    <th className="border border-[var(--border-subtle)] p-2">Phần trong đề</th>
                    <th className="border border-[var(--border-subtle)] p-2">Dấu hiệu nhìn thấy</th>
                    <th className="border border-[var(--border-subtle)] p-2">Áp dụng</th>
                  </tr>
                </thead>
                <tbody>
                  {NHOM1_QUICK_MAP.map((row) => (
                    <tr key={row.part}>
                      <td className="border border-[var(--border-subtle)] p-2 font-semibold text-[var(--text-primary)]">
                        {row.part}
                      </td>
                      <td className="border border-[var(--border-subtle)] p-2 text-[var(--text-secondary)]">
                        {row.signal}
                      </td>
                      <td className="border border-[var(--border-subtle)] p-2 font-medium text-[var(--accent-ch1)]">
                        {row.target}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {GRAMMAR_TOPICS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setGrammarId(g.id)}
                className={`min-h-[44px] shrink-0 rounded-xl px-3 text-xs font-bold transition-colors ${
                  grammarId === g.id
                    ? 'bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
                }`}
              >
                {g.short}
              </button>
            ))}
          </div>

          <Card className="space-y-3.5">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">{activeGrammar.title}</h2>
            <div className="space-y-2">
              {activeGrammar.formulas.map((f) => (
                <div key={f.label} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-sm text-[var(--text-primary)]">
                  <strong className="text-[var(--accent-ch1)]">{f.label}:</strong> {f.rule}
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] p-3 text-sm text-[var(--text-primary)]">
              <strong className="inline-flex items-center gap-1 text-[var(--accent-ch1)]"><Lightbulb className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />Mẹo chọn nhanh:</strong> {activeGrammar.tip}
            </div>
            <div className="rounded-xl border border-[var(--color-warn)] bg-[var(--color-warn-soft)] p-3 text-sm text-[var(--text-primary)]">
              <strong className="inline-flex items-center gap-1 text-[var(--color-warn)]"><AlertTriangle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />Lưu ý bẫy hay sai:</strong> {activeGrammar.trap}
            </div>
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                Ví dụ chuẩn (bấm loa nghe)
              </div>
              {activeGrammar.examples.map((ex) => (
                <div
                  key={ex}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2"
                >
                  <span lang="en" className="text-sm font-medium text-[var(--text-primary)]">
                    {ex}
                  </span>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => speakEnglish(ex, false)}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => speakEnglish(ex, true)}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-[var(--color-success-soft)] text-sm"
                    >
                      <Gauge className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ==================== TAB 3: NGỮ ÂM, TRỌNG ÂM & GIAO TIẾP ==================== */}
      {tab === 'phonetics' && (
        <div className="space-y-4">
          <Card className="space-y-3">
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              1. Nguyên âm &amp; Phụ âm (bấm từng từ để nghe)
            </h2>
            <div className="space-y-2.5 text-sm">
              {PHONETICS_VOWELS.map((g) => (
                <div key={g.label} className="space-y-1">
                  <div className="font-bold text-[var(--text-primary)]">{g.label}:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {g.parts.map((pt) => (
                      <div key={pt.sound} className="flex flex-wrap items-center gap-1 rounded-xl bg-[var(--bg-page)] px-2.5 py-1">
                        <span className="font-mono text-xs font-bold text-[var(--accent-ch1)]">{pt.sound}</span>
                        {pt.words.map((w) => (
                          <button
                            key={w}
                            type="button"
                            onClick={() => speakEnglish(w, false)}
                            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 text-xs font-semibold text-[var(--text-primary)]"
                          >
                            <Volume2 className="h-3 w-3 text-[var(--accent-ch1)]" aria-hidden="true" />
                            <span>{w}</span>
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-1.5 rounded-xl bg-[var(--color-warn-soft)] p-3 text-xs text-[var(--text-primary)]">
              {PHONETICS_ENDINGS.map((e) => (
                <p key={e.title}>
                  <strong>{e.title}:</strong> {e.rule}
                </p>
              ))}
            </div>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-base font-bold text-[var(--text-primary)]">2. Quy tắc Trọng âm 2 &amp; 3 âm tiết</h2>
            <div className="space-y-2.5">
              {STRESS_RULES.map((sr) => (
                <div key={sr.label} className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs">
                  <div>
                    <strong className="text-[var(--text-primary)]">{sr.label}:</strong>{' '}
                    <span className="text-[var(--text-secondary)]">{sr.rule}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {sr.words.map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => speakEnglish(w, false)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 font-medium text-[var(--text-primary)]"
                      >
                        <Volume2 className="h-3.5 w-3.5 text-[var(--accent-ch1)]" strokeWidth={1.75} aria-hidden="true" />
                        <span>{w}</span>
                      </button>
                    ))}
                  </div>
                  {sr.exceptions.length > 0 && (
                    <div className="space-y-1 pt-1">
                      <span className="text-[11px] font-bold text-[var(--color-error)]">
                        Ngoại lệ hay thi (bấm để nghe):
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {sr.exceptions.map((w) => (
                          <button
                            key={w}
                            type="button"
                            onClick={() => speakEnglish(w, false)}
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--color-error-border)] bg-[var(--color-error-soft)] px-2.5 font-medium text-[var(--color-error)]"
                          >
                            <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                            <span>{w}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-base font-bold text-[var(--text-primary)]">3. Ngữ âm &amp; Ngữ điệu 10 Units</h2>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {UNIT_PRONUNCIATION_10.map((item) => (
                <div key={item.unit} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-xs text-[var(--text-primary)]">
                  <strong className="text-[var(--accent-ch1)]">{item.unit}:</strong> {item.note}
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-base font-bold text-[var(--text-primary)]">4. Bảng Mẫu câu Giao tiếp trọng tâm</h2>
            <div className="space-y-2.5">
              {COMMUNICATION_PATTERNS.map((c) => (
                <div key={c.situation} className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[var(--accent-ch1)]">{c.situation}</span>
                    <span className="text-[var(--text-secondary)]">{c.note}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakEnglish(c.ask, false)}
                    className="flex min-h-[44px] w-full items-center gap-2 rounded-lg bg-[var(--bg-card)] px-2.5 py-2 text-left text-[var(--text-primary)]"
                  >
                    <Volume2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent-ch1)]" strokeWidth={1.75} aria-hidden="true" />
                    <span><strong>Nói:</strong> {c.ask}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakEnglish(c.reply, false)}
                    className="flex min-h-[44px] w-full items-center gap-2 rounded-lg bg-[var(--bg-card)] px-2.5 py-2 text-left text-[var(--text-primary)]"
                  >
                    <Volume2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent-ch1)]" strokeWidth={1.75} aria-hidden="true" />
                    <span><strong>Đáp:</strong> {c.reply}</span>
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ==================== TAB 4: ĐỌC HIỂU & ESSAY ==================== */}
      {tab === 'readwrite' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1">
            <button
              type="button"
              onClick={() => setRwSub('read')}
              className={`min-h-[44px] rounded-lg text-xs font-bold sm:text-sm ${
                rwSub === 'read'
                  ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              10 Bài Đọc Hiểu
            </button>
            <button
              type="button"
              onClick={() => setRwSub('essay')}
              className={`min-h-[44px] rounded-lg text-xs font-bold sm:text-sm ${
                rwSub === 'essay'
                  ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Luyện Viết Essay
            </button>
          </div>

          {rwSub === 'read' ? (
            <div className="space-y-3">
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {MINI_READINGS.map((r) => (
                  <button
                    key={r.u}
                    type="button"
                    onClick={() => setReadUnit(r.u)}
                    className={`min-h-[44px] shrink-0 rounded-xl px-3 text-xs font-bold ${
                      readUnit === r.u
                        ? 'bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                        : 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
                    }`}
                  >
                    Unit {r.u}
                  </button>
                ))}
              </div>
              <ReadingCard key={activeReading.u} reading={activeReading} />
            </div>
          ) : (
            <div className="space-y-4">
              <Card className="space-y-3">
                <h2 className="text-base font-bold text-[var(--text-primary)]">1. Bộ Từ Nối 5 Nhóm</h2>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                  {ESSAY_LINKING_GROUPS.map((g) => (
                    <div key={g.title} className="space-y-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs text-[var(--text-primary)]">
                      <strong className="block text-[var(--accent-ch1)]">{g.title}</strong>
                      {g.lines.map((line) => (
                        <p key={line}>{line}</p>
                      ))}
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="space-y-3">
                <h2 className="text-base font-bold text-[var(--text-primary)]">2. Từ vựng Ý tưởng Việt Nam – ASEAN</h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-2 rounded-xl bg-[var(--color-success-soft)]/50 p-3">
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-success)]"><ThumbsUp className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />Lợi ích (Advantages)</h3>
                    {ASEAN_ESSAY_VOCAB.adv.map((v) => (
                      <div key={v.en} className="flex items-center justify-between gap-2 rounded-lg bg-[var(--bg-card)] px-2.5 py-1.5 text-xs">
                        <div>
                          <div lang="en" className="font-bold text-[var(--text-primary)]">{v.en}</div>
                          <div className="text-[var(--text-secondary)]">{v.vi}</div>
                        </div>
                        <button type="button" onClick={() => speakEnglish(v.en, false)} aria-label={`Nghe ${v.en}`} className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]">
                          <Volume2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2 rounded-xl bg-[var(--color-error-soft)]/50 p-3">
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-error)]"><AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />Bất lợi (Disadvantages)</h3>
                    {ASEAN_ESSAY_VOCAB.dis.map((v) => (
                      <div key={v.en} className="flex items-center justify-between gap-2 rounded-lg bg-[var(--bg-card)] px-2.5 py-1.5 text-xs">
                        <div>
                          <div lang="en" className="font-bold text-[var(--text-primary)]">{v.en}</div>
                          <div className="text-[var(--text-secondary)]">{v.vi}</div>
                        </div>
                        <button type="button" onClick={() => speakEnglish(v.en, false)} aria-label={`Nghe ${v.en}`} className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]">
                          <Volume2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              <Card className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold uppercase text-[var(--accent-ch1)]">Bài mẫu chuẩn 188 từ</span>
                    <h2 className="text-base font-bold text-[var(--text-primary)]">3. Viet Nam &amp; ASEAN</h2>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button type="button" onClick={() => speakEnglish(fullSampleText, false)} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--accent-ch1)] px-3 text-xs font-semibold text-[var(--accent-ch1-ink)]">
                      <Volume2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      <span>Nghe</span>
                    </button>
                    <button type="button" onClick={() => speakEnglish(fullSampleText, true)} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--color-success-soft)] px-3 text-xs font-semibold text-[var(--color-success)]">
                      <Gauge className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      <span>Đọc chậm</span>
                    </button>
                    <button type="button" onClick={() => setHlOn((v) => !v)} className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 text-xs font-bold text-[var(--text-primary)]">
                      Từ nối: {hlOn ? 'BẬT' : 'TẮT'}
                    </button>
                    <button type="button" onClick={() => setTrOn((v) => !v)} className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 text-xs font-bold text-[var(--text-primary)]">
                      Dịch: {trOn ? 'BẬT' : 'TẮT'}
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {SAMPLE_ASEAN_ESSAY.map((p) => (
                    <div key={p.heading} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-sm leading-relaxed text-[var(--text-primary)]">
                      <div className="mb-1 text-[11px] font-bold uppercase text-[var(--accent-ch1)]">{p.heading}</div>
                      <p lang="en">
                        {p.tokens.map((tok, ti) =>
                          tok.isLinking && hlOn ? (
                            <mark
                              key={ti}
                              className="rounded bg-[var(--color-warn-soft)] px-1 font-bold text-[var(--color-warn)]"
                            >
                              {tok.text}
                            </mark>
                          ) : (
                            <span key={ti}>{tok.text}</span>
                          ),
                        )}
                      </p>
                      {trOn && (
                        <p className="mt-2 border-t border-[var(--border-subtle)] pt-2 text-xs italic text-[var(--text-secondary)]">
                          Dịch: {p.vi}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-[var(--text-primary)]">4. Công cụ lắp ghép Essay tự động</h2>
                    <p className="text-xs text-[var(--text-secondary)]">Tự động đếm từ đạt chuẩn 180–200 từ.</p>
                  </div>
                  <div className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1">
                    <button
                      type="button"
                      onClick={() => setBuilderMode('adv')}
                      className={`min-h-[44px] rounded-lg px-2.5 text-xs font-bold ${
                        builderMode === 'adv' ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)]' : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      Adv / Disadv
                    </button>
                    <button
                      type="button"
                      onClick={() => setBuilderMode('agree')}
                      className={`min-h-[44px] rounded-lg px-2.5 text-xs font-bold ${
                        builderMode === 'agree' ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)]' : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      Agree / Disagree
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {ESSAY_BUILDER_DEFAULTS[builderMode].map((f) => (
                    <label key={f.id} className="block text-xs font-semibold text-[var(--text-secondary)]">
                      {f.label}
                      <input
                        type="text"
                        value={builderValues[`${builderMode}:${f.id}`] ?? ''}
                        onChange={(e) =>
                          setBuilderValues((prev) => ({
                            ...prev,
                            [`${builderMode}:${f.id}`]: e.target.value,
                          }))
                        }
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-sm font-normal text-[var(--text-primary)]"
                      />
                    </label>
                  ))}
                </div>

                <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--text-primary)]">Bài viết hoàn chỉnh:</span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                          essayWc >= 165 && essayWc <= 215
                            ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                            : 'bg-[var(--color-warn-soft)] text-[var(--color-warn)]'
                        }`}
                      >
                        {essayWc} từ{essayWc >= 165 && essayWc <= 215 ? ' (Chuẩn!)' : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopyEssay()}
                        className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-[var(--accent-ch1)] px-3 text-xs font-bold text-[var(--accent-ch1-ink)]"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </button>
                    </div>
                  </div>
                  <textarea
                    readOnly
                    rows={7}
                    value={essayText}
                    aria-label="Bài essay hoàn chỉnh"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-3 text-sm leading-relaxed text-[var(--text-primary)]"
                  />
                </div>
              </Card>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Card className="space-y-2">
                  <h3 className="flex items-center gap-1.5 text-sm font-bold text-[var(--color-success)]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Checklist tự chấm bài viết</span>
                  </h3>
                  <ul className="space-y-2 text-xs text-[var(--text-primary)]">
                    {ESSAY_CHECKLIST.map((item) => (
                      <li key={item}>
                        <label className="flex min-h-[44px] cursor-pointer items-center gap-2">
                          <input type="checkbox" className="h-4 w-4 accent-[var(--color-success)]" />
                          <span>{item}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="space-y-2">
                  <h3 className="text-sm font-bold text-[var(--color-warn)]">Rubric chấm viết (2đ / 10đ)</h3>
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="bg-[var(--bg-subtle)] text-[var(--text-primary)]">
                        <th className="border border-[var(--border-subtle)] p-2">Tiêu chí</th>
                        <th className="border border-[var(--border-subtle)] p-2">2đ</th>
                        <th className="border border-[var(--border-subtle)] p-2">10đ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ESSAY_RUBRIC.map((row) => (
                        <tr key={row.criterion}>
                          <td className="border border-[var(--border-subtle)] p-2 font-medium text-[var(--text-primary)]">{row.criterion}</td>
                          <td className="border border-[var(--border-subtle)] p-2 text-[var(--text-secondary)]">{row.p2}</td>
                          <td className="border border-[var(--border-subtle)] p-2 text-[var(--text-secondary)]">{row.p10}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Card>
              </div>

              {/* Trọn bộ 11 Bài mẫu Essay (Topic 4 & Topic 5) */}
              <Card className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-[var(--text-primary)]">
                      Trọn bộ 11 Bài mẫu Essay 180–200 từ (Topic 4 &amp; Topic 5)
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      6 bài Topic 4 (ASEAN) + 5 bài Topic 5 (Global Warming) theo Khung 1 (2 mặt) và Khung 2 (Agree/Disagree).
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        ['ALL', 'Tất cả (11)'],
                        ['T4', 'Topic 4 (6)'],
                        ['T5', 'Topic 5 (5)'],
                        ['K1', 'Khung 1'],
                        ['K2', 'Khung 2'],
                      ] as const
                    ).map(([id, lbl]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setEssayFilter(id)}
                        className={`min-h-[36px] rounded-lg border px-2.5 text-xs font-semibold ${
                          essayFilter === id
                            ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  {MODEL_ESSAYS_11.filter((e) => {
                    if (essayFilter === 'T4') return e.topic === 'Topic 4: ASEAN';
                    if (essayFilter === 'T5') return e.topic === 'Topic 5: Global Warming';
                    if (essayFilter === 'K1') return e.frame === 'KHUNG 1';
                    if (essayFilter === 'K2') return e.frame === 'KHUNG 2';
                    return true;
                  }).map((essay) => {
                    const opened = openEssayId === essay.id;
                    const wc = countEnglishWords(essay.body);
                    return (
                      <div
                        key={essay.id}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded-md bg-[var(--accent-ch1-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-ch1)]">
                                {essay.frame}
                              </span>
                              <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                                {essay.topic}
                              </span>
                              <span className="rounded-md bg-[var(--color-success-soft)] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[var(--color-success)]">
                                {wc} từ
                              </span>
                            </div>
                            <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                              {essay.title}
                            </h4>
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => speakEnglish(essay.body, false)}
                              aria-label="Nghe bài mẫu"
                              className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-2.5 text-xs font-semibold text-[var(--text-primary)]"
                            >
                              <Volume2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                              <span>Nghe</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setOpenEssayId(opened ? '' : essay.id)}
                              className="min-h-[38px] rounded-lg bg-[var(--accent-ch1)] px-3 text-xs font-semibold text-[var(--accent-ch1-ink)]"
                            >
                              {opened ? 'Thu gọn' : 'Xem bài mẫu'}
                            </button>
                          </div>
                        </div>

                        {opened && (
                          <div className="mt-3 space-y-2.5 border-t border-[var(--border-subtle)] pt-3">
                            <p lang="en" className="text-xs italic text-[var(--text-secondary)]">
                              <strong>Đề bài:</strong> {essay.prompt}
                            </p>
                            <div
                              lang="en"
                              className="whitespace-pre-line rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5 text-sm leading-relaxed text-[var(--text-primary)]"
                            >
                              {essay.body}
                            </div>
                            <p className="rounded-lg bg-[var(--color-warn-soft)] px-3 py-2 text-xs text-[var(--color-warn)]">
                              <strong>Ý chính dễ nhớ: </strong>
                              {essay.summaryVi}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ReadingCard({ reading }: { reading: (typeof MINI_READINGS)[number] }) {
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-[var(--text-primary)]">{reading.title}</h2>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => speakEnglish(reading.text, false)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--accent-ch1)] px-3 text-xs font-semibold text-[var(--accent-ch1-ink)]"
          >
            <Volume2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Nghe bài</span>
          </button>
          <button
            type="button"
            onClick={() => speakEnglish(reading.text, true)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--color-success-soft)] px-3 text-xs font-semibold text-[var(--color-success)]"
          >
            <Gauge className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Đọc chậm</span>
          </button>
        </div>
      </div>

      <p lang="en" className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5 text-sm leading-relaxed text-[var(--text-primary)]">
        {reading.text}
      </p>

      <div className="space-y-2.5">
        {reading.qs.map((q, idx) => {
          const shown = Boolean(revealed[idx]);
          return (
            <div key={q.q} className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3">
              <p className="text-xs font-bold text-[var(--text-primary)] sm:text-sm">{q.q}</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  placeholder="Tự gõ câu trả lời ngắn..."
                  className="min-h-[44px] flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-xs text-[var(--text-primary)] sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => setRevealed((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                  className="min-h-[44px] shrink-0 rounded-xl bg-[var(--accent-ch1-soft)] px-3 text-xs font-bold text-[var(--accent-ch1)]"
                >
                  {shown ? 'Ẩn đáp án' : 'Xem đáp án'}
                </button>
              </div>
              {shown && (
                <div className="rounded-lg bg-[var(--color-success-soft)] px-3 py-2 text-xs font-semibold text-[var(--color-success)]">
                  Đáp án gợi ý: {q.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
