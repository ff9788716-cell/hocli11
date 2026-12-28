const CONTRACTIONS: [RegExp, string][] = [
  [/\bdon't\b/g, 'do not'],
  [/\bdoesn't\b/g, 'does not'],
  [/\bdidn't\b/g, 'did not'],
  [/\bisn't\b/g, 'is not'],
  [/\baren't\b/g, 'are not'],
  [/\bwasn't\b/g, 'was not'],
  [/\bweren't\b/g, 'were not'],
  [/\bwon't\b/g, 'will not'],
  [/\bcan't\b/g, 'cannot'],
  [/\bcouldn't\b/g, 'could not'],
  [/\bshouldn't\b/g, 'should not'],
  [/\bmustn't\b/g, 'must not'],
  [/\bhaven't\b/g, 'have not'],
  [/\bhasn't\b/g, 'has not'],
  [/\bhadn't\b/g, 'had not'],
  [/\bi'm\b/g, 'i am'],
  [/\bit's\b/g, 'it is'],
  [/\bhe's\b/g, 'he is'],
  [/\bshe's\b/g, 'she is'],
  [/\bwe're\b/g, 'we are'],
  [/\bthey're\b/g, 'they are'],
  [/\byou're\b/g, 'you are'],
  [/\bi'd\b/g, 'i would'],
];

/**
 * Normalizes an English sentence for flexible, student-friendly grading:
 * - case-insensitive
 * - curly apostrophes normalized to straight '
 * - expands common contractions (don't <-> do not, isn't <-> is not, etc.)
 * - strips trailing punctuation (.?!) and collapses extra spaces around commas
 */
export function normalizeEnglishSentence(raw: string): string {
  let s = String(raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/[’‘ʼ]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s*,\s*/g, ', ')
    .replace(/[.?!;:\s]+$/g, '')
    .replace(/\s+/g, ' ');

  for (const [pattern, replacement] of CONTRACTIONS) {
    s = s.replace(pattern, replacement);
  }
  return s.replace(/\s+/g, ' ').trim();
}

export interface EnglishRewriteCheckResult {
  ok: boolean;
  matched?: string;
  feedback: string;
}

export function checkEnglishRewrite(
  input: string,
  accepted: string[],
): EnglishRewriteCheckResult {
  const normInput = normalizeEnglishSentence(input);
  if (!normInput) {
    return { ok: false, feedback: 'Hãy nhập câu trả lời trước khi chấm nhé.' };
  }

  for (const candidate of accepted) {
    if (normalizeEnglishSentence(candidate) === normInput) {
      return {
        ok: true,
        matched: candidate,
        feedback: 'Chính xác! Câu viết đúng cấu trúc ngữ pháp.',
      };
    }
  }

  return {
    ok: false,
    feedback: `Chưa khớp hoàn toàn. Đáp án chuẩn: ${accepted[0] ?? ''}`,
  };
}

export function countEnglishWords(text: string): number {
  const trimmed = String(text ?? '').trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}
