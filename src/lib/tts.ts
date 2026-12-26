/**
 * Convert simple Vietnamese physics Markdown + LaTeX into natural spoken Vietnamese
 * suitable for Web Speech API (SpeechSynthesis).
 */
export function latexToVietnameseSpeech(raw: string): string {
  let s = raw ?? '';

  // Remove markdown bold markers
  s = s.replace(/\*\*([^*]+)\*\*/g, '$1');

  // Unwrap \text{...} (bounded loop for nested occurrences)
  for (let i = 0; i < 4; i++) {
    s = s.replace(/\\text\{([^{}]*)\}/g, ' $1 ');
  }

  // Convert \frac{a}{b} -> a chia b (bounded loop for simple nesting)
  for (let i = 0; i < 4; i++) {
    s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 chia $2 ');
  }

  // Convert \sqrt{a} -> căn bậc hai của a
  for (let i = 0; i < 4; i++) {
    s = s.replace(/\\sqrt\{([^{}]*)\}/g, ' căn bậc hai của $1 ');
  }

  // Vietnamese decimal comma inside braces {,}
  s = s.replace(/\{,\}/g, ',');

  // Remove display / inline LaTeX wrappers & spacing commands
  s = s.replace(/\\left|\\right|\\quad|\\qquad|\\,|\\;|\\!/g, ' ');

  // Greek letters & physics symbols
  const tokenMap: [RegExp, string][] = [
    [/\\lambda\b/g, ' lam-đa '],
    [/\\omega\b/g, ' ô-mê-ga '],
    [/\\Omega\b/g, ' ôm '],
    [/\\varphi\b/g, ' phi '],
    [/\\phi\b/g, ' phi '],
    [/\\Delta\b/g, ' đen-ta '],
    [/\\delta\b/g, ' đen-ta '],
    [/\\pi\b/g, ' pi '],
    [/\\mu\b/g, ' mi-crô '],
    [/\\xi\b/g, ' xơ-xi '],
    [/\\rho\b/g, ' rô '],
    [/\\varepsilon\b/g, ' ép-xi-lon '],
    [/\\alpha\b/g, ' an-pha '],
    [/\\beta\b/g, ' bê-ta '],
    [/\\gamma\b/g, ' gam-ma '],
    [/\\cos\b/g, ' cô-sin '],
    [/\\sin\b/g, ' sin '],
    [/\\tan\b/g, ' tang '],
    [/\\vec\{([^{}]*)\}/g, ' vectơ $1 '],
    [/\\cdot|\\times/g, ' nhân '],
    [/\\div/g, ' chia '],
    [/\\pm/g, ' cộng trừ '],
    [/\\Rightarrow/g, ' suy ra '],
    [/\\Leftrightarrow/g, ' tương đương '],
    [/\\to\b|\\rightarrow\b/g, ' đến '],
    [/\\le\b|\\leq\b/g, ' nhỏ hơn hoặc bằng '],
    [/\\ge\b|\\geq\b/g, ' lớn hơn hoặc bằng '],
    [/\\approx/g, ' xấp xỉ '],
    [/\\propto/g, ' tỉ lệ với '],
    [/\\parallel/g, ' song song '],
    [/\\perp/g, ' vuông góc '],
    [/\\max\b/g, ' cực đại '],
    [/\\min\b/g, ' cực tiểu '],
    [/\^\{2\}|\^2/g, ' bình phương '],
    [/\^\{3\}|\^3/g, ' lập phương '],
    [/\^\{([^{}]+)\}/g, ' mũ $1 '],
    [/_\{([^{}]+)\}/g, ' $1 '],
    [/\\mathbb\{Z\}/g, ' số nguyên '],
  ];

  for (const [pattern, replacement] of tokenMap) {
    s = s.replace(pattern, replacement);
  }

  // Replace remaining Unicode math symbols nicely
  s = s
    .replace(/→/g, ' đến ')
    .replace(/⇒/g, ' suy ra ')
    .replace(/↔/g, ' qua lại ')
    .replace(/≥/g, ' lớn hơn hoặc bằng ')
    .replace(/≤/g, ' nhỏ hơn hoặc bằng ')
    .replace(/±/g, ' cộng trừ ')
    .replace(/·|×/g, ' nhân ')
    .replace(/÷/g, ' chia ')
    .replace(/½/g, ' một phần hai ');

  // Strip dollars, remaining backslashes, braces, and collapse whitespace
  s = s
    .replace(/\$/g, ' ')
    .replace(/\\/g, ' ')
    .replace(/[{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return s;
}

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function pickVietnameseVoice(): SpeechSynthesisVoice | null {
  if (!isTtsSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.toLowerCase() === 'vi-vn') ??
    voices.find((v) => v.lang.toLowerCase().startsWith('vi')) ??
    null
  );
}

export function stopSpeaking(): void {
  if (!isTtsSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function speakVietnamese(
  rawText: string,
  opts?: {
    rate?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (msg: string) => void;
  },
): boolean {
  if (!isTtsSupported()) {
    opts?.onError?.('Trình duyệt này chưa hỗ trợ đọc to (TTS).');
    return false;
  }

  const spoken = latexToVietnameseSpeech(rawText);
  if (!spoken) {
    opts?.onError?.('Không có nội dung để đọc.');
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(spoken);
    utter.lang = 'vi-VN';
    utter.rate = opts?.rate ?? 1;
    const viVoice = pickVietnameseVoice();
    if (viVoice) utter.voice = viVoice;
    utter.onstart = () => opts?.onStart?.();
    utter.onend = () => opts?.onEnd?.();
    utter.onerror = () => {
      opts?.onEnd?.();
      opts?.onError?.('Không phát được giọng đọc trên thiết bị này.');
    };
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    opts?.onEnd?.();
    opts?.onError?.('Không thể khởi tạo giọng đọc.');
    return false;
  }
}
