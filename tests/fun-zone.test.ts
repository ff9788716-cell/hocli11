import { describe, expect, it } from 'vitest';
import { onRequest as leaderboardHandler, resetLeaderboardMemoryStore } from '../functions/api/leaderboard';
import { getLevelInfo } from '@/lib/gamification';

describe('Gamification & Leaderboard API', () => {
  it('computes levels monotonically', () => {
    expect(getLevelInfo(0).level).toBe(1);
    expect(getLevelInfo(100).level).toBe(2);
    expect(getLevelInfo(300).level).toBe(3);
    expect(getLevelInfo(600).level).toBe(4);
    expect(getLevelInfo(1000).level).toBe(5);
  });

  it('validates usernames and sorts leaderboard descending by XP', async () => {
    resetLeaderboardMemoryStore();
    const badRes = await leaderboardHandler({
      request: new Request('https://hocli11.pages.dev/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'a', xp: 50 }),
      }),
      env: {},
    });
    expect(badRes.status).toBe(400);

    await leaderboardHandler({
      request: new Request('https://hocli11.pages.dev/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'Minh Anh', xp: 120, correctCount: 10, battlesPlayed: 1, bestCombo: 4 }),
      }),
      env: {},
    });
    await leaderboardHandler({
      request: new Request('https://hocli11.pages.dev/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'Gia Bao', xp: 340, correctCount: 28, battlesPlayed: 3, bestCombo: 7 }),
      }),
      env: {},
    });

    const getRes = await leaderboardHandler({
      request: new Request('https://hocli11.pages.dev/api/leaderboard'),
      env: {},
    });
    expect(getRes.status).toBe(200);
    const data = (await getRes.json()) as { entries: Array<{ username: string; xp: number }> };
    expect(data.entries.map((e) => e.username)).toEqual(['Gia Bao', 'Minh Anh']);
  });
});
