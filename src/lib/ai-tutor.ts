import { FORMULAS, normalizeViText } from '@/content/formulas';
import { SAMPLE_LESSONS } from '@/content/sample-lessons';
import type { ChapterId, FormulaItem } from '@/content/schemas';
import { db, getSetting, getVnDateKey, setSetting, type VatLi11DB } from './db';
import { detectPotentialPii } from './privacy-consent';

export const AI_TUTOR_DAILY_LIMIT_DEFAULT = 15;
const KEY_QUOTA = 'aiTutorQuota';
const KEY_CLIENT_ID = 'aiTutorAnonClientId';

export interface TutorChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  createdAt: string;
  isOfflineFallback?: boolean;
  model?: string;
}

export interface LocalAiQuota {
  dayKey: string;
  used: number;
  dailyLimit: number;
  remaining: number;
}

export async function getOrCreateAnonClientId(database: VatLi11DB = db): Promise<string> {
  const existing = await getSetting(database, KEY_CLIENT_ID);
  if (existing && existing.length >= 8) return existing;
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const id = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  await setSetting(database, KEY_CLIENT_ID, id);
  return id;
}

export async function getLocalAiQuota(
  database: VatLi11DB = db,
  now = new Date(),
): Promise<LocalAiQuota> {
  const dayKey = getVnDateKey(now);
  const raw = await getSetting(database, KEY_QUOTA);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<LocalAiQuota>;
      if (parsed.dayKey === dayKey && typeof parsed.used === 'number') {
        const limit = typeof parsed.dailyLimit === 'number' && parsed.dailyLimit > 0 ? parsed.dailyLimit : AI_TUTOR_DAILY_LIMIT_DEFAULT;
        const used = Math.max(0, parsed.used);
        return { dayKey, used, dailyLimit: limit, remaining: Math.max(0, limit - used) };
      }
    } catch {
      // reset below
    }
  }
  return {
    dayKey,
    used: 0,
    dailyLimit: AI_TUTOR_DAILY_LIMIT_DEFAULT,
    remaining: AI_TUTOR_DAILY_LIMIT_DEFAULT,
  };
}

export async function syncLocalAiQuota(
  remainingFromServer: number,
  dailyLimit: number,
  database: VatLi11DB = db,
  now = new Date(),
): Promise<LocalAiQuota> {
  const dayKey = getVnDateKey(now);
  const limit = Math.max(1, dailyLimit);
  const remaining = Math.max(0, Math.min(limit, remainingFromServer));
  const used = limit - remaining;
  const next: LocalAiQuota = { dayKey, used, dailyLimit: limit, remaining };
  await setSetting(database, KEY_QUOTA, JSON.stringify(next));
  return next;
}

export function buildGroundedContext(chapter: ChapterId): string {
  const formulas = FORMULAS.filter((f) => f.chapter === chapter);
  const lessons = SAMPLE_LESSONS.filter((l) => l.chapter === chapter);

  const formulaLines = formulas.map(
    (f) =>
      `- ${f.title}: $${f.latex}$` +
      (f.condition ? ` (ĐK: ${f.condition})` : '') +
      (f.trap ? ` | Bẫy: ${f.trap}` : ''),
  );
  const lessonLines = lessons.slice(0, 8).map((l) => `- ${l.title}: ${l.summaryCard.topTrap}`);

  return [
    'CÔNG THỨC CHUẨN:',
    ...formulaLines,
    lessonLines.length ? 'LỖI HAY GẶP TRONG BÀI:' : '',
    ...lessonLines,
  ]
    .filter(Boolean)
    .join('\n')
    .slice(0, 2900);
}

export function findOfflineFormulaFallback(question: string, chapter: ChapterId): FormulaItem[] {
  const normQ = normalizeViText(question);
  const tokens = normQ.split(/\s+/).filter((t) => t.length >= 2);
  const pool = FORMULAS.filter((f) => f.chapter === chapter);
  const scored = pool.map((f) => {
    const hay = normalizeViText(`${f.title} ${f.condition ?? ''} ${f.trap ?? ''} ${f.symbols.map((s) => s.meaning).join(' ')}`);
    let score = 0;
    for (const tok of tokens) {
      if (hay.includes(tok)) score += 1;
    }
    return { item: f, score };
  });

  const matched = scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((s) => s.item);

  return matched.length ? matched : pool.slice(0, 3);
}

export type AskTutorResult =
  | {
      ok: true;
      answer: string;
      model: string;
      quota: LocalAiQuota;
      disclaimer: string;
    }
  | {
      ok: false;
      error: string;
      code: 'PII_BLOCKED' | 'QUOTA_EXCEEDED' | 'UNAVAILABLE' | 'BAD_INPUT' | 'SERVER_ERROR';
      fallbackFormulas?: FormulaItem[];
    };

export async function askAiTutor(params: {
  question: string;
  chapter: ChapterId;
  topicTitle: string;
  history: TutorChatMessage[];
  style?: 'standard' | 'friendly';
  database?: VatLi11DB;
  fetchImpl?: typeof fetch;
}): Promise<AskTutorResult> {
  const database = params.database ?? db;
  const fetchImpl = params.fetchImpl ?? fetch;
  const question = params.question.trim();

  if (question.length < 2) {
    return { ok: false, code: 'BAD_INPUT', error: 'Em hãy nhập câu hỏi rõ hơn (tối thiểu 2 ký tự).' };
  }
  if (question.length > 600) {
    return { ok: false, code: 'BAD_INPUT', error: 'Câu hỏi tối đa 600 ký tự để Gia sư AI trả lời tập trung.' };
  }

  const piiWarning = detectPotentialPii(question);
  if (piiWarning) {
    return { ok: false, code: 'PII_BLOCKED', error: piiWarning };
  }

  const quota = await getLocalAiQuota(database);
  if (quota.remaining <= 0) {
    return {
      ok: false,
      code: 'QUOTA_EXCEEDED',
      error: `Em đã dùng hết ${quota.dailyLimit} lượt hỏi Gia sư AI hôm nay. Hạn mức sẽ đặt lại lúc 0h sáng mai (UTC+7).`,
      fallbackFormulas: findOfflineFormulaFallback(question, params.chapter),
    };
  }

  const clientId = await getOrCreateAnonClientId(database);
  const groundedContext = buildGroundedContext(params.chapter);
  const compactHistory = params.history
    .filter((m) => !m.isOfflineFallback)
    .slice(-6)
    .map((m) => ({ role: m.role, text: m.text }));

  try {
    const res = await fetchImpl('/api/ai-tutor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question,
        topicTitle: params.topicTitle,
        groundedContext,
        history: compactHistory,
        clientId,
        style: params.style ?? 'standard',
      }),
    });

    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        code: 'UNAVAILABLE',
        error: 'Gia sư AI cần chạy trên máy chủ (/api/ai-tutor) có biến GEMINI_API_KEY. Dưới đây là công thức liên quan để em tra ngay (offline):',
        fallbackFormulas: findOfflineFormulaFallback(question, params.chapter),
      };
    }

    const data = (await res.json()) as {
      ok?: boolean;
      answer?: string;
      model?: string;
      remainingToday?: number;
      dailyLimit?: number;
      disclaimer?: string;
      error?: string;
      message?: string;
    };

    if (res.status === 429) {
      await syncLocalAiQuota(0, data.dailyLimit ?? quota.dailyLimit, database);
      return {
        ok: false,
        code: 'QUOTA_EXCEEDED',
        error: data.message ?? 'Đã hết lượt hỏi Gia sư AI hôm nay.',
        fallbackFormulas: findOfflineFormulaFallback(question, params.chapter),
      };
    }

    if (res.status === 503 || data.error === 'AI_NOT_CONFIGURED') {
      return {
        ok: false,
        code: 'UNAVAILABLE',
        error: data.message ?? 'Gia sư AI chưa được cấu hình GEMINI_API_KEY trên máy chủ.',
        fallbackFormulas: findOfflineFormulaFallback(question, params.chapter),
      };
    }

    if (!res.ok || !data.ok || !data.answer) {
      return {
        ok: false,
        code: 'SERVER_ERROR',
        error: data.message ?? `Gia sư AI gặp sự cố (HTTP ${res.status}).`,
        fallbackFormulas: findOfflineFormulaFallback(question, params.chapter),
      };
    }

    const nextQuota = await syncLocalAiQuota(
      data.remainingToday ?? Math.max(0, quota.remaining - 1),
      data.dailyLimit ?? quota.dailyLimit,
      database,
    );

    return {
      ok: true,
      answer: data.answer,
      model: data.model ?? 'gemini-2.5-flash',
      quota: nextQuota,
      disclaimer:
        data.disclaimer ??
        'Nội dung do AI tạo từ ngữ cảnh Vật lí 11 trong app — luôn đối chiếu Sổ công thức và giáo viên.',
    };
  } catch {
    return {
      ok: false,
      code: 'UNAVAILABLE',
      error: 'Không có mạng hoặc không kết nối được máy chủ AI. Dưới đây là công thức liên quan (chạy offline):',
      fallbackFormulas: findOfflineFormulaFallback(question, params.chapter),
    };
  }
}
