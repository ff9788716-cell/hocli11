export const GAMIFICATION_KEY = 'hoc11.gamification';

export interface LevelInfo {
  level: number;
  title: string;
  minXp: number;
  nextXp: number;
}

export const LEVELS: LevelInfo[] = [
  { level: 1, title: 'Mất gốc', minXp: 0, nextXp: 100 },
  { level: 2, title: 'Vững nền', minXp: 100, nextXp: 300 },
  { level: 3, title: 'Chắc tay', minXp: 300, nextXp: 600 },
  { level: 4, title: 'Chiến thần', minXp: 600, nextXp: 1000 },
  { level: 5, title: 'Cao thủ Lớp 11', minXp: 1000, nextXp: 2000 },
];

export interface BadgeDef {
  id: string;
  emoji: string;
  title: string;
  desc: string;
}

export const BADGE_DEFS: BadgeDef[] = [
  { id: 'first_battle', emoji: '⚔️', title: 'Trận đầu tiên', desc: 'Hoàn thành 1 trận Đấu nhanh 5 phút.' },
  { id: 'lightning', emoji: '⚡', title: 'Tia chớp', desc: 'Hoàn thành Đấu nhanh dưới 2 phút.' },
  { id: 'perfect_10', emoji: '🏆', title: 'Không sai câu nào', desc: 'Đạt 10/10 trong một trận Đấu nhanh.' },
  { id: 'combo_5', emoji: '🔥', title: 'Combo x5', desc: 'Trả lời đúng 5 câu liên tiếp.' },
  { id: 'xp_300', emoji: '🌟', title: 'Chắc tay 300 XP', desc: 'Tích lũy đạt 300 XP.' },
];

export interface GamificationState {
  xp: number;
  combo: number;
  bestCombo: number;
  correctCount: number;
  battlesPlayed: number;
  badges: string[];
}

const DEFAULT_STATE: GamificationState = {
  xp: 0,
  combo: 0,
  bestCombo: 0,
  correctCount: 0,
  battlesPlayed: 0,
  badges: [],
};

export function getLevelInfo(xp: number): LevelInfo {
  let cur = LEVELS[0];
  for (const lv of LEVELS) {
    if (xp >= lv.minXp) cur = lv;
  }
  return cur;
}

export function loadGamification(): GamificationState {
  try {
    const raw = localStorage.getItem(GAMIFICATION_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Partial<GamificationState>;
    return {
      xp: Number.isFinite(parsed.xp) ? Math.max(0, Number(parsed.xp)) : 0,
      combo: Number.isFinite(parsed.combo) ? Math.max(0, Number(parsed.combo)) : 0,
      bestCombo: Number.isFinite(parsed.bestCombo) ? Math.max(0, Number(parsed.bestCombo)) : 0,
      correctCount: Number.isFinite(parsed.correctCount) ? Math.max(0, Number(parsed.correctCount)) : 0,
      battlesPlayed: Number.isFinite(parsed.battlesPlayed) ? Math.max(0, Number(parsed.battlesPlayed)) : 0,
      badges: Array.isArray(parsed.badges) ? parsed.badges.filter((b): b is string => typeof b === 'string') : [],
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveGamification(state: GamificationState): void {
  try {
    localStorage.setItem(GAMIFICATION_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function awardAnswer(isCorrect: boolean): { state: GamificationState; xpGained: number; leveledUp: boolean } {
  const prev = loadGamification();
  const prevLv = getLevelInfo(prev.xp).level;
  const combo = isCorrect ? prev.combo + 1 : 0;
  const xpGained = isCorrect ? 10 + (combo >= 3 ? Math.min(combo * 2, 15) : 0) : 0;
  const xp = prev.xp + xpGained;
  const badges = new Set(prev.badges);
  if (combo >= 5) badges.add('combo_5');
  if (xp >= 300) badges.add('xp_300');

  const next: GamificationState = {
    xp,
    combo,
    bestCombo: Math.max(prev.bestCombo, combo),
    correctCount: prev.correctCount + (isCorrect ? 1 : 0),
    battlesPlayed: prev.battlesPlayed,
    badges: Array.from(badges),
  };
  saveGamification(next);
  return { state: next, xpGained, leveledUp: getLevelInfo(xp).level > prevLv };
}

export function awardBattleFinish(correct: number, total: number, elapsedSec: number): GamificationState {
  const prev = loadGamification();
  const badges = new Set(prev.badges);
  badges.add('first_battle');
  if (elapsedSec <= 120 && correct >= 5) badges.add('lightning');
  if (total === 10 && correct === 10) badges.add('perfect_10');
  const bonusXp = correct === total ? 40 : correct >= 7 ? 20 : 10;
  const xp = prev.xp + bonusXp;
  if (xp >= 300) badges.add('xp_300');

  const next: GamificationState = {
    ...prev,
    xp,
    battlesPlayed: prev.battlesPlayed + 1,
    badges: Array.from(badges),
  };
  saveGamification(next);
  return next;
}

export function triggerConfettiBurst(): void {
  if (typeof document === 'undefined') return;
  try {
    navigator.vibrate?.(35);
  } catch {
    // ignore unsupported vibration
  }
  const colors = ['#f97316', '#22c55e', '#3b82f6', '#eab308', '#ec4899'];
  const container = document.createElement('div');
  container.setAttribute('aria-hidden', 'true');
  container.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden;';
  for (let i = 0; i < 24; i++) {
    const piece = document.createElement('span');
    const left = 10 + Math.random() * 80;
    const size = 6 + Math.random() * 6;
    const dx = (Math.random() - 0.5) * 180;
    const dur = 650 + Math.random() * 450;
    piece.style.cssText = `position:absolute;top:18%;left:${left}%;width:${size}px;height:${size}px;border-radius:2px;background:${colors[i % colors.length]};transform:translate(0,0);opacity:1;transition:transform ${dur}ms ease-out,opacity ${dur}ms ease-out;`;
    container.appendChild(piece);
    requestAnimationFrame(() => {
      piece.style.transform = `translate(${dx}px, ${220 + Math.random() * 200}px) rotate(${Math.random() * 540}deg)`;
      piece.style.opacity = '0';
    });
  }
  document.body.appendChild(container);
  window.setTimeout(() => container.remove(), 1200);
}
