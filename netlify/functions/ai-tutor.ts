const MAX_QUESTION_LEN = 600;
const MAX_CONTEXT_LEN = 3000;
const MAX_HISTORY_ITEMS = 6;

const DEFAULT_MODEL = 'gemini-2.5-flash';
const DEFAULT_USER_DAILY_LIMIT = 15;
const DEFAULT_GLOBAL_DAILY_LIMIT = 500;

interface QuotaState {
  dayKey: string;
  globalCount: number;
  byClient: Map<string, number>;
}

// shortcut: in-memory daily quota resets on serverless cold start, upgrade to Netlify Blobs/Redis counter when scaling
const quotaState: QuotaState = {
  dayKey: '',
  globalCount: 0,
  byClient: new Map(),
};

export function resetAiTutorQuota(): void {
  quotaState.dayKey = '';
  quotaState.globalCount = 0;
  quotaState.byClient.clear();
}

function getVnDayKey(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

function ensureQuotaDay(dayKey: string): void {
  if (quotaState.dayKey !== dayKey) {
    quotaState.dayKey = dayKey;
    quotaState.globalCount = 0;
    quotaState.byClient.clear();
  }
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

function buildSystemInstruction(topicTitle: string, groundedContext: string): string {
  return [
    'Bạn là Gia sư Vật lí 11 (SGK Kết nối tri thức với cuộc sống 2026–2027) hỗ trợ học sinh mất gốc tại Việt Nam.',
    'Quy tắc bắt buộc:',
    '1. Chỉ trả lời nội dung Vật lí 11 bám sát ngữ cảnh bài học/công thức bên dưới. Nếu câu hỏi ngoài Vật lí 11, từ chối ngắn gọn và hướng học sinh quay lại bài học.',
    '2. Không thu thập, nhắc lại hay yêu cầu thông tin cá nhân (họ tên, SĐT, trường lớp, email).',
    '3. Giải thích ngắn gọn, dễ hiểu như đàn anh hướng dẫn: khi giải bài tập trình bày theo 4 ý (1. Công thức -> 2. Đổi đơn vị -> 3. Thay số -> 4. Bẫy hay sai).',
    '4. Dùng công thức LaTeX trong dấu $...$ (ví dụ $\\lambda = vT$). TUYỆT ĐỐI KHÔNG xuất thẻ HTML (<br>, <b>, <div>...).',
    '5. Nếu đề bài học sinh gửi bị thiếu dữ kiện, hãy nêu rõ thiếu đại lượng nào thay vì tự đoán.',
    topicTitle ? `Chủ đề đang học: ${topicTitle}` : '',
    groundedContext ? `Ngữ cảnh công thức & bài học đã duyệt/chuẩn trong app:\n${groundedContext}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export interface AiTutorDeps {
  fetchImpl?: typeof fetch;
  env?: Record<string, string | undefined>;
  now?: () => Date;
}

interface TutorRequestBody {
  question?: unknown;
  topicTitle?: unknown;
  groundedContext?: unknown;
  history?: unknown;
  clientId?: unknown;
}

function getServerEnv(): Record<string, string | undefined> {
  return (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
}

export async function handleAiTutorRequest(req: Request, deps: AiTutorDeps = {}): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'METHOD_NOT_ALLOWED', message: 'Chỉ hỗ trợ POST.' }, 405);
  }

  const env = deps.env ?? getServerEnv();
  const apiKey = env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return jsonResponse(
      {
        error: 'AI_NOT_CONFIGURED',
        message: 'Gia sư AI chưa được cấu hình GEMINI_API_KEY trên máy chủ.',
      },
      503,
    );
  }

  const userDailyLimit = parsePositiveInt(env.AI_TUTOR_DAILY_LIMIT, DEFAULT_USER_DAILY_LIMIT);
  const globalDailyLimit = parsePositiveInt(env.AI_TUTOR_GLOBAL_DAILY_LIMIT, DEFAULT_GLOBAL_DAILY_LIMIT);
  const model = env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;

  let body: TutorRequestBody;
  try {
    body = (await req.json()) as TutorRequestBody;
  } catch {
    return jsonResponse({ error: 'INVALID_JSON', message: 'Dữ liệu gửi lên không phải JSON hợp lệ.' }, 400);
  }

  const question = typeof body.question === 'string' ? body.question.trim() : '';
  if (question.length < 2 || question.length > MAX_QUESTION_LEN) {
    return jsonResponse(
      {
        error: 'INVALID_QUESTION',
        message: `Câu hỏi cần dài từ 2 đến ${MAX_QUESTION_LEN} ký tự.`,
      },
      400,
    );
  }

  const topicTitle = typeof body.topicTitle === 'string' ? body.topicTitle.trim().slice(0, 140) : '';
  const groundedContext =
    typeof body.groundedContext === 'string' ? body.groundedContext.trim().slice(0, MAX_CONTEXT_LEN) : '';

  const rawHistory = Array.isArray(body.history) ? body.history : [];
  const safeHistory = rawHistory
    .slice(-MAX_HISTORY_ITEMS)
    .filter(
      (m): m is { role: 'user' | 'model'; text: string } =>
        Boolean(m) &&
        typeof m === 'object' &&
        ((m as { role?: unknown }).role === 'user' || (m as { role?: unknown }).role === 'model') &&
        typeof (m as { text?: unknown }).text === 'string',
    )
    .map((m) => ({
      role: m.role,
      parts: [{ text: m.text.trim().slice(0, 800) }],
    }));

  const dayKey = getVnDayKey((deps.now ?? (() => new Date()))());
  ensureQuotaDay(dayKey);

  const clientIp =
    req.headers.get('cf-connecting-ip') ??
    req.headers.get('x-nf-client-connection-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'local';
  const clientTag = typeof body.clientId === 'string' ? body.clientId.trim().slice(0, 48) : 'anon';
  const quotaKey = `${clientIp}:${clientTag}`;
  const usedByClient = quotaState.byClient.get(quotaKey) ?? 0;

  if (quotaState.globalCount >= globalDailyLimit) {
    return jsonResponse(
      {
        error: 'GLOBAL_LIMIT_REACHED',
        message: 'Hệ thống Gia sư AI đã chạm hạn mức chi phí hôm nay. Em hãy dùng Sổ công thức hoặc quay lại vào ngày mai (0h UTC+7).',
        remainingToday: 0,
        dailyLimit: userDailyLimit,
      },
      429,
    );
  }

  if (usedByClient >= userDailyLimit) {
    return jsonResponse(
      {
        error: 'USER_LIMIT_REACHED',
        message: `Em đã dùng hết ${userDailyLimit} lượt hỏi Gia sư AI hôm nay. Hạn mức sẽ tự đặt lại lúc 0h sáng mai.`,
        remainingToday: 0,
        dailyLimit: userDailyLimit,
      },
      429,
    );
  }

  const fetchFn = deps.fetchImpl ?? fetch;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  try {
    const res = await fetchFn(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: buildSystemInstruction(topicTitle, groundedContext) }],
        },
        contents: [
          ...safeHistory,
          { role: 'user', parts: [{ text: question }] },
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 700,
        },
      }),
    });

    if (!res.ok) {
      return jsonResponse(
        {
          error: 'UPSTREAM_ERROR',
          message: `Máy chủ AI tạm thời bận (HTTP ${res.status}). Vui lòng thử lại sau.`,
        },
        502,
      );
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const answer =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? '')
        .join('')
        .trim() ?? '';

    if (!answer) {
      return jsonResponse(
        { error: 'EMPTY_REPLY', message: 'Gia sư AI chưa trả được lời giải cho câu này. Em hãy diễn đạt rõ hơn nhé.' },
        502,
      );
    }

    quotaState.globalCount += 1;
    quotaState.byClient.set(quotaKey, usedByClient + 1);
    const remainingToday = Math.max(0, userDailyLimit - (usedByClient + 1));

    return jsonResponse({
      ok: true,
      answer,
      model,
      remainingToday,
      dailyLimit: userDailyLimit,
      disclaimer: 'Nội dung do AI tạo từ ngữ cảnh Vật lí 11 trong app — luôn đối chiếu Sổ công thức và giáo viên.',
    });
  } catch {
    return jsonResponse(
      { error: 'NETWORK_ERROR', message: 'Không kết nối được tới dịch vụ AI. Kiểm tra mạng hoặc thử lại sau.' },
      502,
    );
  }
}

export default handleAiTutorRequest;
