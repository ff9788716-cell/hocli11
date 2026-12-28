import { useEffect, useRef, useState } from 'react';
import {
  Award,
  Check,
  Clock,
  Flame,
  Lock,
  RefreshCw,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { RichText } from '@/components/RichText';
import { UnderlinedPrompt } from '@/features/english/EnglishLessonPage';
import { PRACTICE_QUESTIONS } from '@/content/question-bank';
import { ENGLISH_MCQ_QUESTIONS } from '@/subjects/anh11/data/questions';
import { ChemText } from '@/subjects/hoa11/components/ChemText';
import { HOA11_MCQS } from '@/subjects/hoa11/data/chemistry';
import { getStoredAccountSync } from '@/lib/account';
import {
  BADGE_DEFS,
  awardAnswer,
  awardBattleFinish,
  getLevelInfo,
  loadGamification,
  triggerConfettiBurst,
  type GamificationState,
} from '@/lib/gamification';

interface BattleQ {
  id: string;
  subject: 'vatli11' | 'anh11' | 'hoa11';
  prompt: string;
  opts: string[];
  ans: number;
}

interface LbEntry {
  username: string;
  xp: number;
  correctCount: number;
  battlesPlayed: number;
  bestCombo: number;
}

function pickBattleQuestions(subject: 'vatli11' | 'anh11' | 'hoa11'): BattleQ[] {
  if (subject === 'hoa11') {
    return [...HOA11_MCQS]
      .sort(() => Math.random() - 0.5)
      .slice(0, 10)
      .map((q) => ({ id: `hoa-${q.id}`, subject: 'hoa11', prompt: q.q, opts: [...q.opts], ans: q.ans }));
  }
  if (subject === 'anh11') {
    return [...ENGLISH_MCQ_QUESTIONS]
      .sort(() => Math.random() - 0.5)
      .slice(0, 10)
      .map((q) => ({ id: q.id, subject: 'anh11', prompt: q.q, opts: q.opts, ans: q.ans }));
  }
  const mcqs = PRACTICE_QUESTIONS.filter(
    (q) =>
      q.type === 'multiple_choice' &&
      q.options?.length === 4 &&
      q.options.some((o) => o.key === q.correctAnswer),
  );
  return [...mcqs]
    .sort(() => Math.random() - 0.5)
    .slice(0, 10)
    .map((q) => ({
      id: q.id,
      subject: 'vatli11',
      prompt: q.prompt,
      opts: q.options!.map((o) => o.text),
      ans: q.options!.findIndex((o) => o.key === q.correctAnswer),
    }));
}

export function FunZonePage() {
  const [tab, setTab] = useState<'battle' | 'lb' | 'badges'>('battle');
  const [stats, setStats] = useState<GamificationState>(() => loadGamification());
  const level = getLevelInfo(stats.xp);
  const progressPct = Math.min(100, Math.round(((stats.xp - level.minXp) / Math.max(1, level.nextXp - level.minXp)) * 100));

  // Quick battle state
  const [subject, setSubject] = useState<'vatli11' | 'anh11' | 'hoa11'>('anh11');
  const [qs, setQs] = useState<BattleQ[]>([]);
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [secsLeft, setSecsLeft] = useState(300);
  const [done, setDone] = useState(false);
  const [startedAt, setStartedAt] = useState(0);
  const [comboToast, setComboToast] = useState<string | null>(null);
  const nextTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (nextTimerRef.current !== null) {
      window.clearTimeout(nextTimerRef.current);
      nextTimerRef.current = null;
    }
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  };

  useEffect(() => () => clearTimers(), []);

  // Leaderboard state
  const [lb, setLb] = useState<LbEntry[]>([]);
  const [lbBusy, setLbBusy] = useState(false);
  const [lbMsg, setLbMsg] = useState<string | null>(null);

  const account = getStoredAccountSync();

  const fetchLeaderboard = async () => {
    setLbBusy(true);
    try {
      const res = await fetch('/api/leaderboard');
      const data = (await res.json()) as { ok?: boolean; entries?: LbEntry[] };
      if (data.ok) setLb(data.entries ?? []);
    } catch {
      // ignore offline
    } finally {
      setLbBusy(false);
    }
  };

  const syncMyScore = async (cur: GamificationState) => {
    if (!account?.username) return;
    try {
      await fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: account.username,
          xp: cur.xp,
          correctCount: cur.correctCount,
          battlesPlayed: cur.battlesPlayed,
          bestCombo: cur.bestCombo,
        }),
      });
      setLbMsg('Đã cập nhật điểm của bạn lên bảng xếp hạng!');
      await fetchLeaderboard();
    } catch {
      setLbMsg('Chưa kết nối được máy chủ bảng xếp hạng.');
    }
  };

  useEffect(() => {
    if (tab === 'lb') void fetchLeaderboard();
  }, [tab]);

  useEffect(() => {
    if (qs.length === 0 || done) return;
    if (secsLeft <= 0) {
      finishBattle(correct);
      return;
    }
    const t = window.setInterval(() => setSecsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qs.length, done, secsLeft]);

  const startBattle = (subj: 'vatli11' | 'anh11' | 'hoa11') => {
    clearTimers();
    setSubject(subj);
    setQs(pickBattleQuestions(subj));
    setIdx(0);
    setChosen(null);
    setCorrect(0);
    setSecsLeft(300);
    setDone(false);
    setStartedAt(Date.now());
    setComboToast(null);
  };

  const finishBattle = (finalCorrect: number) => {
    setDone(true);
    const elapsed = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    const next = awardBattleFinish(finalCorrect, qs.length || 10, elapsed);
    setStats(next);
    if (finalCorrect >= 7) triggerConfettiBurst();
    void syncMyScore(next);
  };

  const pickAnswer = (oi: number) => {
    if (chosen !== null || done) return;
    setChosen(oi);
    const curQ = qs[idx];
    const ok = oi === curQ.ans;
    const nextCorrect = ok ? correct + 1 : correct;
    if (ok) setCorrect(nextCorrect);

    const res = awardAnswer(ok);
    setStats(res.state);
    if (ok && (res.state.combo >= 3 || res.leveledUp)) {
      triggerConfettiBurst();
      setComboToast(
        res.leveledUp
          ? `Lên cấp ${getLevelInfo(res.state.xp).title}`
          : `Chuỗi ${res.state.combo} câu đúng (+${res.xpGained} XP)`,
      );
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setComboToast(null), 1600);
    }

    if (nextTimerRef.current !== null) window.clearTimeout(nextTimerRef.current);
    nextTimerRef.current = window.setTimeout(() => {
      nextTimerRef.current = null;
      if (idx + 1 >= qs.length) finishBattle(nextCorrect);
      else {
        setIdx((i) => i + 1);
        setChosen(null);
      }
    }, 650);
  };

  const curQ = qs[idx];
  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
          Luyện nhanh &amp; Bảng xếp hạng
        </h1>
        <p className="mt-1 text-[15px] leading-relaxed text-[var(--text-secondary)]">
          Trả lời 10 câu ngẫu nhiên trong 5 phút, tích lũy điểm ôn tập và theo dõi tiến bộ cùng nhóm học.
        </p>
      </div>

      {/* Level Banner */}
      <Card className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-[var(--accent-ch1-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-ch1)]">
              Cấp {level.level} · {level.title}
            </span>
            <span className="text-sm font-medium tabular-nums text-[var(--text-primary)]">{stats.xp} XP</span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium tabular-nums text-[var(--color-warn)]">
            <Flame className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Chuỗi đúng dài nhất: {stats.bestCombo}
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
          <div className="h-full rounded-full bg-[var(--accent-ch1)] transition-all duration-200" style={{ width: `${progressPct}%` }} />
        </div>
      </Card>

      {/* 3 Tabs */}
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1">
        {(
          [
            ['battle', 'Luyện nhanh 5p', Timer],
            ['lb', 'Xếp hạng', Trophy],
            ['badges', 'Thành tích', Award],
          ] as const
        ).map(([id, lbl, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors sm:text-sm ${
              tab === id ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>{lbl}</span>
          </button>
        ))}
      </div>

      {comboToast && (
        <div className="rounded-xl border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] px-4 py-2.5 text-center text-sm font-medium text-[var(--color-warn)]">
          {comboToast}
        </div>
      )}

      {/* TAB 1: QUICK BATTLE */}
      {tab === 'battle' && (
        <div className="space-y-4">
          {qs.length === 0 ? (
            <Card className="space-y-3">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Chọn môn ôn tập nhanh (10 câu · 5 phút)
              </h2>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <Button onClick={() => startBattle('anh11')}>Tiếng Anh 11 (10 câu)</Button>
                <Button variant="secondary" onClick={() => startBattle('vatli11')}>Vật lí 11 (10 câu)</Button>
                <Button variant="secondary" onClick={() => startBattle('hoa11')}>Hóa học 11 (10 câu)</Button>
              </div>
            </Card>
          ) : done ? (
            <Card className="space-y-3 border-[var(--accent-ch1)] text-center">
              <div className="text-3xl font-semibold tabular-nums text-[var(--text-primary)]">{correct}/{qs.length} câu đúng</div>
              <p className="text-[15px] tabular-nums text-[var(--text-secondary)]">
                Thời gian: {formatTime(Math.max(0, 300 - secsLeft))} · Điểm ôn tập đã được cộng và đồng bộ.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <Button onClick={() => startBattle(subject)}>Làm lượt mới</Button>
                <Button variant="secondary" onClick={() => setTab('lb')}>Xem bảng xếp hạng</Button>
              </div>
            </Card>
          ) : (
            <Card className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="rounded-md bg-[var(--accent-ch1-soft)] px-2.5 py-1 tabular-nums text-[var(--accent-ch1)]">
                    Câu {idx + 1}/{qs.length}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md border border-[var(--color-error-border)] bg-[var(--color-error-soft)] px-2.5 py-1 tabular-nums text-[var(--color-error)]">
                    <Clock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {formatTime(secsLeft)}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent-ch1)] transition-all duration-200"
                    style={{ width: `${Math.round(((idx + 1) / qs.length) * 100)}%` }}
                  />
                </div>
              </div>
              <div className="text-[15px] font-medium leading-relaxed text-[var(--text-primary)]">
                {curQ.subject === 'anh11' ? (
                  <UnderlinedPrompt text={curQ.prompt} />
                ) : curQ.subject === 'hoa11' ? (
                  <ChemText text={curQ.prompt} />
                ) : (
                  <RichText text={curQ.prompt} />
                )}
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {curQ.opts.map((opt, oi) => {
                  const letter = String.fromCharCode(65 + oi);
                  let cls = 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent-ch1)]';
                  let keyCls = 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]';
                  if (chosen !== null) {
                    if (oi === curQ.ans) {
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
                      disabled={chosen !== null}
                      onClick={() => pickAnswer(oi)}
                      className={`flex min-h-12 items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-[15px] transition-all duration-150 active:scale-[0.99] ${cls}`}
                    >
                      <span className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-xs font-semibold ${keyCls}`}>
                        {letter}
                      </span>
                      <span className="min-w-0 leading-snug">
                        {curQ.subject === 'anh11' ? (
                          <UnderlinedPrompt text={opt} />
                        ) : curQ.subject === 'hoa11' ? (
                          <ChemText text={opt} />
                        ) : (
                          <RichText text={opt} />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* TAB 2: LEADERBOARD */}
      {tab === 'lb' && (
        <Card className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Bảng xếp hạng nhóm học</h2>
            <div className="flex gap-1.5">
              <Button variant="secondary" onClick={() => void fetchLeaderboard()} disabled={lbBusy} aria-label="Làm mới bảng xếp hạng">
                <RefreshCw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </Button>
              <Button onClick={() => void syncMyScore(stats)} disabled={!account?.username}>
                Cập nhật điểm
              </Button>
            </div>
          </div>
          {lbMsg && <p className="text-xs font-medium text-[var(--color-success)]">{lbMsg}</p>}
          {lb.length === 0 ? (
            <p className="text-[15px] text-[var(--text-secondary)]">
              Chưa có dữ liệu xếp hạng. Chọn <strong>Cập nhật điểm</strong> để ghi nhận kết quả đầu tiên.
            </p>
          ) : (
            <div className="space-y-2">
              {lb.map((row, i) => (
                <div
                  key={row.username}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-semibold tabular-nums ${i < 3 ? 'bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]' : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'}`}>
                      {i + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-[var(--text-primary)]">{row.username}</div>
                      <div className="text-xs tabular-nums text-[var(--text-secondary)]">
                        {getLevelInfo(row.xp).title} · Đúng {row.correctCount} câu · Chuỗi {row.bestCombo}
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 font-semibold tabular-nums text-[var(--accent-ch1)]">{row.xp} XP</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* TAB 3: BADGES */}
      {tab === 'badges' && (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {BADGE_DEFS.map((b) => {
            const unlocked = stats.badges.includes(b.id);
            const Icon = b.id === 'lightning' ? Zap : b.id === 'perfect_10' ? Trophy : b.id === 'combo_5' ? Flame : Award;
            return (
              <Card
                key={b.id}
                className={`flex items-start gap-3 p-4 ${unlocked ? 'border-[var(--color-success-border)] bg-[var(--color-success-soft)]/50' : 'opacity-70'}`}
              >
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${unlocked ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]' : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'}`}>
                  {unlocked ? <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" /> : <Lock className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
                    <span>{b.title}</span>
                    {unlocked && <Check className="h-4 w-4 text-[var(--color-success)]" strokeWidth={2} aria-label="Đã đạt" />}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">{b.desc}</p>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
