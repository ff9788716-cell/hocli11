export interface LatexWarning {
  kind: 'single_backslash' | 'control_char' | 'raw_html';
  token: string;
  message: string;
  position: number;
}

const COMMON_LATEX_CMDS = [
  'lambda',
  'frac',
  'text',
  'sqrt',
  'omega',
  'varphi',
  'phi',
  'pi',
  'mu',
  'nu',
  'rho',
  'beta',
  'alpha',
  'gamma',
  'Delta',
  'delta',
  'cos',
  'sin',
  'tan',
  'times',
  'cdot',
  'div',
  'pm',
  'le',
  'ge',
  'Rightarrow',
  'Leftrightarrow',
  'left',
  'right',
  'max',
  'min',
  'varepsilon',
  'xi',
];

const SINGLE_BACKSLASH_REGEX = new RegExp(
  `(?<!\\\\)\\\\(${COMMON_LATEX_CMDS.join('|')})\\b`,
  'g',
);

/**
 * Inspect raw JSON text BEFORE JSON.parse() to catch single-escaped LaTeX commands
 * like "\lambda", "\frac", "\text" which break JSON parsing or silently become
 * control characters (\f, \t, \n, \r, \b).
 */
export function scanRawJsonLatexIssues(rawJson: string): LatexWarning[] {
  const warnings: LatexWarning[] = [];
  let match: RegExpExecArray | null;
  SINGLE_BACKSLASH_REGEX.lastIndex = 0;

  while ((match = SINGLE_BACKSLASH_REGEX.exec(rawJson)) !== null) {
    const cmd = match[1];
    warnings.push({
      kind: 'single_backslash',
      token: `\\${cmd}`,
      position: match.index,
      message: `Lệnh LaTeX "\\${cmd}" thiếu dấu gạch chéo kép — hãy sửa thành "\\\\${cmd}".`,
    });
  }

  return warnings;
}

/**
 * Inspect parsed strings for silently corrupted control chars (\f, \t, \b, \r)
 * or forbidden raw HTML tags.
 */
export function scanParsedTextIssues(text: string): LatexWarning[] {
  const warnings: LatexWarning[] = [];
  const ctrlMatch = /[\f\b\r]/.exec(text);
  if (ctrlMatch) {
    warnings.push({
      kind: 'control_char',
      token: JSON.stringify(ctrlMatch[0]),
      position: ctrlMatch.index,
      message:
        'Phát hiện ký tự điều khiển lạ (thường do \\frac, \\beta, \\rho bị viết thiếu một dấu \\ trong JSON).',
    });
  }

  const htmlMatch = /<\/?(?:script|iframe|img|div|span|br|b|i|p|a|style|svg)\b[^>]*>/i.exec(text);
  if (htmlMatch) {
    warnings.push({
      kind: 'raw_html',
      token: htmlMatch[0],
      position: htmlMatch.index,
      message: `Không cho phép thẻ HTML thô (${htmlMatch[0]}) trong dữ liệu câu hỏi.`,
    });
  }

  return warnings;
}
