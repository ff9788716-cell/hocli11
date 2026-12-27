import {
  QuestionSchema,
  type ChapterId,
  type Question,
  type StudyGuideItem,
  type StudyGuideItemKind,
} from '@/content/schemas';
import { scanParsedTextIssues } from '@/lib/latex-guard';
import { parseNumberInput } from '@/lib/number-parse';

/**
 * Parses compact teacher/friend answer keys into a 1-based map.
 * Supports:
 * - Numbered: "1A 2C 3B 4D", "1.A, 2-C, 3:B, 4) D", multiline "1: A\n2: C"
 * - Numbered numeric SA: "1: 0,5; 2: 12"
 * - Unnumbered MC sequence: "A C B D A" or "ACBDA"
 */
export function parseQuickAnswerKey(raw: string): Record<number, string> {
  const text = raw.trim();
  if (!text) return {};
  const result: Record<number, string> = {};

  // 1. Check numbered entries first (e.g. 1A, 1.A, 1-A, 1: 0,5, 2) ĐSĐS)
  const numberedRe = /(?:^|[\s,;|]+)(?:câu\s*)?(\d+)\s*[.):\-–]?\s*([A-Da-d]|[ĐSđs]{4}|-?\d+(?:[.,]\d+)?)(?=$|[\s,;|]+)/gi;
  let m: RegExpExecArray | null;
  while ((m = numberedRe.exec(text)) !== null) {
    const num = Number(m[1]);
    if (Number.isInteger(num) && num >= 1 && num <= 200) {
      const val = m[2].trim();
      result[num] = /^[A-Da-dĐSđs]+$/.test(val) ? val.toUpperCase() : val;
    }
  }
  if (Object.keys(result).length > 0) return result;

  // 2. Fallback: unnumbered sequence like "ACBDA" or "A C B D A"
  const compact = text.replace(/[\s,;|.-]+/g, '').toUpperCase();
  if (/^[ABCD]+$/.test(compact)) {
    for (let i = 0; i < compact.length; i++) {
      result[i + 1] = compact[i];
    }
  }
  return result;
}

export function createStudyGuideItems(
  count: number,
  kind: StudyGuideItemKind,
  startNumber = 1,
): StudyGuideItem[] {
  const safeCount = Math.max(1, Math.min(50, Math.floor(count)));
  const items: StudyGuideItem[] = [];
  for (let i = 0; i < safeCount; i++) {
    const n = startNumber + i;
    items.push({
      id: `sg-item-${Date.now().toString(36)}-${n}-${Math.random().toString(36).slice(2, 6)}`,
      label: `Câu ${n}`,
      kind,
      userAnswer: kind === 'tf' ? '____' : '',
    });
  }
  return items;
}

export interface StudyGuideGradeSummary {
  answered: number;
  gradable: number;
  correct: number;
  wrongIds: string[];
  resultsById: Record<string, 'correct' | 'wrong' | 'unanswered' | 'no_key'>;
}

export function gradeStudyGuideItems(items: StudyGuideItem[]): StudyGuideGradeSummary {
  let answered = 0;
  let gradable = 0;
  let correct = 0;
  const wrongIds: string[] = [];
  const resultsById: StudyGuideGradeSummary['resultsById'] = {};

  for (const item of items) {
    const u = item.userAnswer.trim();
    const k = (item.answerKey ?? '').trim();
    const isAnswered = item.kind === 'tf' ? u.replace(/_/g, '').length > 0 : u.length > 0;
    if (isAnswered) answered++;

    if (!k) {
      resultsById[item.id] = isAnswered ? 'no_key' : 'unanswered';
      continue;
    }

    if (item.kind === 'essay') {
      gradable++;
      if (!isAnswered) {
        resultsById[item.id] = 'unanswered';
      } else {
        // Essay key serves as reference note; any non-empty draft counts for self-check
        resultsById[item.id] = 'no_key';
        gradable--;
      }
      continue;
    }

    gradable++;
    if (!isAnswered) {
      resultsById[item.id] = 'unanswered';
      continue;
    }

    let ok = false;
    if (item.kind === 'mc') {
      ok = u.toUpperCase() === k.toUpperCase();
    } else if (item.kind === 'tf') {
      ok = u.toUpperCase() === k.toUpperCase();
    } else {
      // short answer numeric comparison (supports comma & dot decimal)
      const pu = parseNumberInput(u);
      const pk = parseNumberInput(k);
      if (pu.ok && pk.ok) {
        ok = Math.abs(pu.value - pk.value) <= Math.max(0.01, Math.abs(pk.value) * 0.01);
      } else {
        ok = u.replace(',', '.').toLowerCase() === k.replace(',', '.').toLowerCase();
      }
    }

    if (ok) {
      correct++;
      resultsById[item.id] = 'correct';
    } else {
      wrongIds.push(item.id);
      resultsById[item.id] = 'wrong';
    }
  }

  return { answered, gradable, correct, wrongIds, resultsById };
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Không đọc được ảnh.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Compresses an uploaded/pasted image proportionally to fit offline IndexedDB cleanly.
 * Falls back to raw FileReader data URL when canvas/Image decoding is unavailable.
 */
export async function compressImageBlob(
  file: Blob,
  maxWidth = 1400,
  quality = 0.82,
): Promise<string> {
  if (typeof document === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) {
    return readBlobAsDataUrl(file);
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Không giải mã được định dạng ảnh này.'));
      el.src = objectUrl;
    });

    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return readBlobAsDataUrl(file);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', quality);
  } catch {
    return readBlobAsDataUrl(file);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Generates a crisp sample Physics 11 worksheet image via canvas so learners can
 * immediately test Image Study mode with 1 tap before photographing their own sheet.
 */
export function createDemoStudyGuideDataUrl(): string {
  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 760, 540);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 4;
  ctx.strokeRect(16, 16, 728, 508);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('ĐỀ CƯƠNG MẪU · VẬT LÍ 11 (CHƯƠNG 2: SÓNG)', 40, 68);

  ctx.fillStyle = '#475569';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('Ảnh minh họa để em thử Phiếu trả lời & chấm đáp án ngay:', 40, 102);

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, 120);
  ctx.lineTo(720, 120);
  ctx.stroke();

  const lines = [
    { q: 'Câu 1: Đơn vị của bước sóng λ trong hệ SI là:', opts: 'A. mét (m)    B. giây (s)    C. hertz (Hz)    D. m/s', y: 168 },
    { q: 'Câu 2: Sóng cơ không truyền được trong môi trường nào?', opts: 'A. Chất rắn   B. Chất lỏng  C. Chân không   D. Chất khí', y: 248 },
    { q: 'Câu 3: Công thức tính tốc độ truyền sóng v là:', opts: 'A. v = λ / f   B. v = λ · T   C. v = λ · f     D. v = f / λ', y: 328 },
    { q: 'Câu 4: Tần số f = 5 Hz, λ = 0,4 m. Tốc độ sóng v bằng:', opts: 'A. 1 m/s      B. 1,5 m/s     C. 2,5 m/s      D. 2 m/s', y: 408 },
    { q: 'Mẹo: Chọn xong Câu 1–4 rồi bấm "Chấm điểm" bên dưới', opts: '→ Đáp án đã được khóa ẩn sẵn, không lộ khi đang làm bài.', y: 486 },
  ];

  lines.forEach((item, idx) => {
    ctx.fillStyle = idx === 4 ? '#4f46e5' : '#0f172a';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(item.q, 40, item.y);
    ctx.fillStyle = idx === 4 ? '#4338ca' : '#334155';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(item.opts, 56, item.y + 30);
  });

  return canvas.toDataURL('image/jpeg', 0.9);
}

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => collectStrings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => collectStrings(v, out));
  return out;
}

export type ExtractImageResult =
  | { ok: true; questions: Question[] }
  | { ok: false; error: string; code?: string };

/**
 * Calls optional Netlify AI Vision proxy (`/api/extract-image`) to convert a photo
 * of a study guide into validated interactive `Question[]` items.
 */
export async function extractQuestionsFromImage(
  dataUrl: string,
  chapter: ChapterId,
  fetchImpl: typeof fetch = fetch,
): Promise<ExtractImageResult> {
  const m = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  if (!m) {
    return {
      ok: false,
      error: 'Định dạng ảnh chưa hợp lệ (hỗ trợ JPG, PNG, WebP).',
      code: 'INVALID_IMAGE',
    };
  }
  const [, mimeType, imageBase64] = m;

  try {
    const res = await fetchImpl('/api/extract-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64, mimeType, chapter }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      error?: string;
      message?: string;
      questions?: unknown[];
    };

    if (!res.ok || !data.ok) {
      return {
        ok: false,
        code: data.error ?? `HTTP_${res.status}`,
        error:
          data.message ??
          'Tính năng tách câu hỏi AI hiện chưa khả dụng. Em vẫn có thể học trực tiếp bằng Phiếu trả lời offline bên cạnh!',
      };
    }

    const rawList = Array.isArray(data.questions) ? data.questions : [];
    const valid: Question[] = [];
    for (const rawItem of rawList) {
      const check = QuestionSchema.safeParse(rawItem);
      if (!check.success) continue;
      const hasHtmlIssue = collectStrings(check.data).some((s) => scanParsedTextIssues(s).length > 0);
      if (hasHtmlIssue) continue;
      valid.push({
        ...check.data,
        id: `img-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        reviewed: false,
        source: 'custom_import',
        examPoolOnly: false,
      });
    }

    if (valid.length === 0) {
      return {
        ok: false,
        code: 'EMPTY_QUESTIONS',
        error: 'Chưa tách được câu hỏi hợp lệ từ ảnh này (ảnh có thể hơi mờ hoặc thiếu dữ kiện).',
      };
    }

    return { ok: true, questions: valid };
  } catch {
    return {
      ok: false,
      code: 'OFFLINE',
      error: 'Không kết nối được máy chủ AI. Em vẫn học tốt 100% offline bằng Phiếu trả lời ngay trên ảnh!',
    };
  }
}
