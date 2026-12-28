interface KvLike {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
  list(options?: { prefix?: string; cursor?: string }): Promise<{
    keys: Array<{ name: string }>;
    list_complete?: boolean;
    cursor?: string;
  }>;
}

interface CfContext {
  request: Request;
  env: {
    ACCOUNTS_KV?: KvLike;
  };
}

interface LeaderboardEntry {
  username: string;
  xp: number;
  correctCount: number;
  battlesPlayed: number;
  bestCombo: number;
  updatedAt: string;
}

const USERNAME_RE = /^[\p{L}\p{N}._\- ]{3,30}$/u;

// shortcut: in-memory fallback when KV unbound in local tests
const memoryBoard = new Map<string, string>();

export function resetLeaderboardMemoryStore(): void {
  memoryBoard.clear();
}

function jsonResponse(body: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

export async function onRequest(context: CfContext): Promise<Response> {
  const req = context.request;
  if (req.method === 'OPTIONS') return new Response(null, { status: 204 });
  const kv = context.env.ACCOUNTS_KV;
  const extraHeaders = { 'X-Leaderboard-Storage': kv ? 'kv' : 'memory' };

  if (req.method === 'GET') {
    const entries: LeaderboardEntry[] = [];
    if (kv) {
      let cursor: string | undefined;
      do {
        const page = await kv.list({ prefix: 'lb:', ...(cursor ? { cursor } : {}) });
        for (const k of page.keys) {
          const raw = await kv.get(k.name);
          if (!raw) continue;
          try {
            const parsed = JSON.parse(raw) as LeaderboardEntry;
            if (typeof parsed.username === 'string' && Number.isFinite(parsed.xp)) {
              entries.push(parsed);
            }
          } catch {
            // skip invalid row
          }
        }
        cursor = page.list_complete === false ? page.cursor : undefined;
      } while (cursor);
    } else {
      for (const raw of memoryBoard.values()) {
        try {
          entries.push(JSON.parse(raw) as LeaderboardEntry);
        } catch {
          // skip invalid row
        }
      }
    }
    entries.sort((a, b) => b.xp - a.xp || b.correctCount - a.correctCount);
    return jsonResponse({ ok: true, entries: entries.slice(0, 30) }, 200, extraHeaders);
  }

  if (req.method === 'POST') {
    let body: {
      username?: unknown;
      xp?: unknown;
      correctCount?: unknown;
      battlesPlayed?: unknown;
      bestCombo?: unknown;
    };
    try {
      body = (await req.json()) as typeof body;
    } catch {
      return jsonResponse({ ok: false, error: 'INVALID_JSON' }, 400);
    }
    const username = typeof body.username === 'string' ? body.username.trim().replace(/\s+/g, ' ') : '';
    if (!USERNAME_RE.test(username)) {
      return jsonResponse({ ok: false, error: 'INVALID_USERNAME' }, 400, extraHeaders);
    }
    const entry: LeaderboardEntry = {
      username,
      xp: Math.min(100_000, Math.max(0, Math.floor(Number(body.xp) || 0))),
      correctCount: Math.min(100_000, Math.max(0, Math.floor(Number(body.correctCount) || 0))),
      battlesPlayed: Math.min(10_000, Math.max(0, Math.floor(Number(body.battlesPlayed) || 0))),
      bestCombo: Math.min(1_000, Math.max(0, Math.floor(Number(body.bestCombo) || 0))),
      updatedAt: new Date().toISOString(),
    };
    const key = `lb:${username.toLowerCase()}`;
    const raw = JSON.stringify(entry);
    if (kv) await kv.put(key, raw);
    else memoryBoard.set(key, raw);
    return jsonResponse({ ok: true, entry }, 200, extraHeaders);
  }

  return jsonResponse({ ok: false, error: 'METHOD_NOT_ALLOWED' }, 405);
}
