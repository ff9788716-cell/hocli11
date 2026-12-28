interface WorkersAiLike {
  run(
    model: string,
    input: { messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>; max_tokens?: number },
  ): Promise<{ response?: string }>;
}

interface CfContext {
  request: Request;
  env: {
    AI?: WorkersAiLike;
    GROQ_API_KEY?: string;
    GROQ_MODEL?: string;
    CF_AI_MODEL?: string;
    GEMINI_API_KEY?: string;
    GEMINI_MODEL?: string;
    AI_TUTOR_DAILY_LIMIT?: string;
    AI_TUTOR_GLOBAL_DAILY_LIMIT?: string;
  };
}

const MAX_QUESTION_LEN = 600;
const MAX_CONTEXT_LEN = 3000;
const MAX_HISTORY_ITEMS = 6;
const DEFAULT_USER_DAILY_LIMIT = 15;
const DEFAULT_GLOBAL_DAILY_LIMIT = 500;
const DEFAULT_CF_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const DEFAULT_GROQ_MODEL = 'llama-3.3-70b-versatile';

// shortcut: in-memory daily quota resets on isolate eviction, upgrade to KV counter when scaling
const quotaState = {
  dayKey: '',
  globalCount: 0,
  byClient: new Map<string, number>(),
};

function getVnDayKey(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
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

function buildSystemInstruction(topicTitle: string, groundedContext: string, style: 'standard' | 'friendly'): string {
  const styleRule =
    style === 'friendly'
      ? 'Giọng điệu: Như một người bạn thân Gen Z hài hước, vui vẻ, dùng ví dụ đời thường dễ nhớ nhưng tuyệt đối giữ chính xác 100% kiến thức Vật lí.'
      : 'Giọng điệu: Rõ ràng, chuẩn mực SGK. Khi giải bài tập trình bày theo 4 ý (1. Công thức -> 2. Đổi đơn vị -> 3. Thay số -> 4. Bẫy hay sai).';
  return [
    'Bạn là Gia sư Vật lí 11 (SGK Kết nối tri thức với cuộc sống) hỗ trợ học sinh mất gốc tại Việt Nam.',
    'Quy tắc bắt buộc:',
    `1. Trả lời ngắn gọn, dễ hiểu bằng tiếng Việt. ${styleRule}`,
    '2. Dùng công thức LaTeX trong dấu $...$ (ví dụ $\\lambda = vT$). KHÔNG xuất thẻ HTML (<br>, <b>, <div>...).',
    '3. Nếu đề bài thiếu dữ kiện, hãy nêu rõ thiếu đại lượng nào thay vì tự đoán.',
    topicTitle ? `Chủ đề đang học: ${topicTitle}` : '',
    groundedContext ? `Ngữ cảnh bài học/công thức:\n${groundedContext}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

async function callGroq(
  apiKey: string,
  model: string,
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
): Promise<string | null> {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model, messages, temperature: 0.3, max_tokens: 700 }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content?.trim() || null;
}

export async function onRequest(context: CfContext): Promise<Response> {
  const req = context.request;
  if (req.method === 'OPTIONS') return new Response(null, { status: 204 });
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'METHOD_NOT_ALLOWED', message: 'Chỉ hỗ trợ POST.' }, 405);
  }

  const env = context.env;
  const groqKey = env.GROQ_API_KEY?.trim();
  const hasCfAi = Boolean(env.AI);

  if (!groqKey && !hasCfAi) {
    return jsonResponse(
      {
        error: 'AI_NOT_CONFIGURED',
        message: 'Gia sư AI chưa được kích hoạt (cần Workers AI binding "AI" hoặc GROQ_API_KEY).',
      },
      503,
    );
  }

  let body: {
    question?: unknown;
    topicTitle?: unknown;
    groundedContext?: unknown;
    history?: unknown;
    clientId?: unknown;
    style?: unknown;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return jsonResponse({ error: 'INVALID_JSON', message: 'Dữ liệu gửi lên không phải JSON hợp lệ.' }, 400);
  }

  const question = typeof body.question === 'string' ? body.question.trim() : '';
  if (question.length < 2 || question.length > MAX_QUESTION_LEN) {
    return jsonResponse(
      { error: 'INVALID_QUESTION', message: `Câu hỏi cần dài từ 2 đến ${MAX_QUESTION_LEN} ký tự.` },
      400,
    );
  }

  const dayKey = getVnDayKey();
  if (quotaState.dayKey !== dayKey) {
    quotaState.dayKey = dayKey;
    quotaState.globalCount = 0;
    quotaState.byClient.clear();
  }
  const userDailyLimit = parsePositiveInt(env.AI_TUTOR_DAILY_LIMIT, DEFAULT_USER_DAILY_LIMIT);
  const globalDailyLimit = parsePositiveInt(env.AI_TUTOR_GLOBAL_DAILY_LIMIT, DEFAULT_GLOBAL_DAILY_LIMIT);
  const clientIp =
    req.headers.get('cf-connecting-ip')?.trim() ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'local';
  const clientTag = typeof body.clientId === 'string' ? body.clientId.trim().slice(0, 48) : 'anon';
  const quotaKey = `${clientIp}:${clientTag}`;
  const usedByClient = quotaState.byClient.get(quotaKey) ?? 0;

  if (quotaState.globalCount >= globalDailyLimit) {
    return jsonResponse(
      {
        error: 'GLOBAL_LIMIT_REACHED',
        message: 'Hệ thống Gia sư AI đã chạm hạn mức hôm nay. Hãy dùng Sổ công thức hoặc quay lại ngày mai.',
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

  const topicTitle = typeof body.topicTitle === 'string' ? body.topicTitle.trim().slice(0, 140) : '';
  const groundedContext =
    typeof body.groundedContext === 'string' ? body.groundedContext.trim().slice(0, MAX_CONTEXT_LEN) : '';
  const style: 'standard' | 'friendly' = body.style === 'friendly' ? 'friendly' : 'standard';
  const systemPrompt = buildSystemInstruction(topicTitle, groundedContext, style);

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
      role: (m.role === 'model' ? 'assistant' : 'user') as 'assistant' | 'user',
      content: m.text.trim().slice(0, 800),
    }));

  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: systemPrompt },
    ...safeHistory,
    { role: 'user', content: question },
  ];

  let answer: string | null = null;
  let usedModel = '';

  // 1. Try Groq first if GROQ_API_KEY is configured (fastest free tier)
  if (groqKey) {
    const groqModel = env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;
    try {
      answer = await callGroq(groqKey, groqModel, messages);
      if (answer) usedModel = `groq:${groqModel}`;
    } catch {
      // fall through to Cloudflare Workers AI
    }
  }

  // 2. Fallback (or default) to built-in free Cloudflare Workers AI
  if (!answer && env.AI) {
    const cfModel = env.CF_AI_MODEL?.trim() || DEFAULT_CF_MODEL;
    try {
      const res = await env.AI.run(cfModel, { messages, max_tokens: 700 });
      answer = (res as { response?: string; result?: { response?: string } })?.response?.trim()
        || (res as { result?: { response?: string } })?.result?.response?.trim()
        || null;
      if (answer) usedModel = cfModel;
    } catch {
      // handled below
    }
  }

  if (!answer) {
    return jsonResponse(
      { error: 'UPSTREAM_ERROR', message: 'Gia sư AI tạm thời bận. Em hãy thử lại sau giây lát nhé.' },
      502,
    );
  }

  quotaState.globalCount += 1;
  quotaState.byClient.set(quotaKey, usedByClient + 1);
  const remainingToday = Math.max(0, userDailyLimit - (usedByClient + 1));

  return jsonResponse({
    ok: true,
    answer,
    model: usedModel,
    remainingToday,
    dailyLimit: userDailyLimit,
    disclaimer: 'Nội dung do AI miễn phí tạo từ ngữ cảnh Vật lí 11 trong app — luôn đối chiếu Sổ công thức và giáo viên.',
  });
}
