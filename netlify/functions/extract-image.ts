const MAX_IMAGE_BASE64_LEN = 3_500_000;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const DEFAULT_MODEL = 'gemini-2.5-flash';
const DEFAULT_USER_DAILY_LIMIT = 8;
const DEFAULT_GLOBAL_DAILY_LIMIT = 200;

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

function getServerEnv(): Record<string, string | undefined> {
  return (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
}

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

function stripJsonFence(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1].trim() : trimmed;
}

export async function handleExtractImageRequest(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204 });
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'METHOD_NOT_ALLOWED', message: 'Chỉ hỗ trợ POST.' }, 405);
  }

  const env = getServerEnv();
  const apiKey = env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return jsonResponse(
      {
        error: 'AI_NOT_CONFIGURED',
        message: 'Tính năng quét ảnh tự động bằng AI chưa cấu hình GEMINI_API_KEY trên máy chủ. Em vẫn có thể học trực tiếp bằng ảnh & Phiếu trả lời offline ngay bên cạnh!',
      },
      503,
    );
  }

  let body: { imageBase64?: unknown; mimeType?: unknown; chapter?: unknown };
  try {
    body = (await req.json()) as { imageBase64?: unknown; mimeType?: unknown; chapter?: unknown };
  } catch {
    return jsonResponse({ error: 'INVALID_JSON', message: 'Dữ liệu gửi lên không hợp lệ.' }, 400);
  }

  const mimeType = typeof body.mimeType === 'string' ? body.mimeType : '';
  const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
  const chapter =
    typeof body.chapter === 'string' && ['ch0', 'ch1', 'ch2', 'ch3', 'ch4'].includes(body.chapter)
      ? body.chapter
      : 'ch2';

  if (!ALLOWED_MIME_TYPES.has(mimeType) || imageBase64.length < 100 || imageBase64.length > MAX_IMAGE_BASE64_LEN) {
    return jsonResponse(
      { error: 'INVALID_IMAGE', message: 'Ảnh cần là JPG/PNG/WebP và dung lượng gọn (< 2,5 MB).' },
      400,
    );
  }

  const dayKey = getVnDayKey();
  ensureQuotaDay(dayKey);
  const userLimit = parsePositiveInt(env.AI_EXTRACT_DAILY_LIMIT, DEFAULT_USER_DAILY_LIMIT);
  const globalLimit = parsePositiveInt(env.AI_EXTRACT_GLOBAL_DAILY_LIMIT, DEFAULT_GLOBAL_DAILY_LIMIT);
  const clientIp =
    req.headers.get('cf-connecting-ip') ??
    req.headers.get('x-nf-client-connection-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'local';
  const used = quotaState.byClient.get(clientIp) ?? 0;

  if (quotaState.globalCount >= globalLimit || used >= userLimit) {
    return jsonResponse(
      {
        error: 'LIMIT_REACHED',
        message: 'Đã chạm hạn mức quét ảnh AI hôm nay. Em vẫn học tốt bằng Phiếu trả lời offline!',
      },
      429,
    );
  }

  const model = env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  const prompt = [
    `Hãy đọc ảnh đề cương Vật lí 11 (ưu tiên chapter "${chapter}") và chuyển các câu hỏi rõ ràng thành MẢNG JSON hợp lệ (KHÔNG giải thích ngoài JSON).`,
    'Quy tắc bắt buộc:',
    '1. Mỗi phần tử có: id, lessonId, chapter, topicId, topic, difficulty ("biet"|"hieu"|"van_dung"), type ("multiple_choice"|"true_false"|"short_answer"|"essay"), skills (mảng string hợp lệ như ["doi-don-vi"]), prompt, correctAnswer, hints (đủ 3 nấc), solution ({ formulaAndUnits, finalAnswerAndTrap }), reviewed: false, version: 1, source: "custom_import".',
    '2. Với multiple_choice: có options (4 mục A,B,C,D với key, text, explanation). correctAnswer là "A"|"B"|"C"|"D".',
    '3. Với LaTeX phải escape kép (\\\\lambda, \\\\frac, \\\\pi, \\\\text). Tuyệt đối không chèn HTML thô.',
    '4. Nếu câu nào bị mờ/cắt mất dữ kiện thì bỏ qua câu đó, không tự bịa.',
  ].join('\n');

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              { text: prompt },
              { inline_data: { mime_type: mimeType, data: imageBase64 } },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 2048,
        },
      }),
    });

    if (!res.ok) {
      return jsonResponse({ error: 'UPSTREAM_ERROR', message: `Máy chủ AI tạm bận (HTTP ${res.status}).` }, 502);
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? '')
        .join('')
        .trim() ?? '';

    const parsed = JSON.parse(stripJsonFence(rawText));
    const questions = Array.isArray(parsed) ? parsed : [parsed];
    quotaState.globalCount += 1;
    quotaState.byClient.set(clientIp, used + 1);
    return jsonResponse({ ok: true, questions });
  } catch {
    return jsonResponse(
      { error: 'PARSE_ERROR', message: 'Chưa đọc được cấu trúc câu hỏi từ ảnh. Em có thể thử ảnh rõ nét hơn hoặc dùng Phiếu trả lời offline.' },
      502,
    );
  }
}

export default handleExtractImageRequest;
