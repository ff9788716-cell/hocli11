import {
  ENGLISH_MCQ_QUESTIONS,
  type EnglishMcqQuestion,
} from './questions';
import { PHRASAL_VERBS, UNIT10_VOCAB } from './vocab';

function shuffle<T>(arr: readonly T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

let seq = 0;
function nextGenId(prefix: string): string {
  seq += 1;
  return `en-gen-${prefix}-${Date.now().toString(36)}-${seq}`;
}

function makeVocabMcqFromUnit(): EnglishMcqQuestion {
  const item = UNIT10_VOCAB[Math.floor(Math.random() * UNIT10_VOCAB.length)];
  const askMeaning = Math.random() < 0.5;
  const sameUnitOrOther = shuffle(
    UNIT10_VOCAB.filter(
      (v) =>
        v.id !== item.id &&
        (askMeaning
          ? v.mean.trim().toLowerCase() !== item.mean.trim().toLowerCase()
          : v.word.trim().toLowerCase() !== item.word.trim().toLowerCase()),
    ),
  );
  const wrongItems: string[] = [];
  for (const w of sameUnitOrOther) {
    const val = askMeaning ? w.mean : w.word;
    if (!wrongItems.includes(val)) wrongItems.push(val);
    if (wrongItems.length === 3) break;
  }
  const correct = askMeaning ? item.mean : item.word;
  const shuffled = shuffle([
    { text: correct, isAns: true },
    ...wrongItems.map((text) => ({ text, isAns: false })),
  ]);

  return {
    id: nextGenId('u10'),
    partId: 'vocab-auto',
    unitId: `u${item.unit}`,
    category: `Từ vựng Unit ${item.unit}`,
    q: askMeaning
      ? `Nghĩa tiếng Việt đúng của từ/cụm "${item.word}" (${item.ipa}) là gì?`
      : `Từ/cụm tiếng Anh nào có nghĩa là "${item.mean}"?`,
    opts: shuffled.map((x) => x.text) as [string, string, string, string],
    ans: shuffled.findIndex((x) => x.isAns) as 0 | 1 | 2 | 3,
    hint: `Thuộc Unit ${item.unit} Global Success · đọc lại phiên âm ${item.ipa}.`,
    solution: {
      cue: `Từ vựng trọng tâm Unit ${item.unit} Global Success`,
      rule: `"${item.word}" ${item.ipa} = ${item.mean}.`,
      detail: askMeaning
        ? `Từ "${item.word}" có nghĩa tiếng Việt là "${item.mean}".`
        : `Nghĩa "${item.mean}" tương ứng với từ/cụm "${item.word}".`,
      trap: 'Đọc kỹ phiên âm và ngữ cảnh để tránh nhầm với từ cùng chủ đề.',
    },
  };
}

function makePhrasalVerbMcq(): EnglishMcqQuestion {
  const item = PHRASAL_VERBS[Math.floor(Math.random() * PHRASAL_VERBS.length)];
  const askMeaning = Math.random() < 0.5;
  const others = shuffle(
    PHRASAL_VERBS.filter(
      (p) =>
        p.id !== item.id &&
        (askMeaning
          ? p.mean.trim().toLowerCase() !== item.mean.trim().toLowerCase()
          : p.word.trim().toLowerCase() !== item.word.trim().toLowerCase()),
    ),
  );
  const wrongItems: string[] = [];
  for (const w of others) {
    const val = askMeaning ? w.mean : w.word;
    if (!wrongItems.includes(val)) wrongItems.push(val);
    if (wrongItems.length === 3) break;
  }
  const correct = askMeaning ? item.mean : item.word;
  const shuffled = shuffle([
    { text: correct, isAns: true },
    ...wrongItems.map((text) => ({ text, isAns: false })),
  ]);

  return {
    id: nextGenId('pv'),
    partId: 'pv-auto',
    unitId: 'u4',
    category: 'Phrasal Verbs (Tự sinh)',
    q: askMeaning
      ? `Cụm động từ "${item.word}" có nghĩa là gì?`
      : `Cụm động từ nào dưới đây mang nghĩa "${item.mean}"?`,
    opts: shuffled.map((x) => x.text) as [string, string, string, string],
    ans: shuffled.findIndex((x) => x.isAns) as 0 | 1 | 2 | 3,
    hint: `Gốc động từ "${item.root}" — chú ý giới từ đi kèm.`,
    solution: {
      cue: `Gốc động từ: ${item.root}`,
      rule: `"${item.word}" (${item.ipa}) = ${item.mean}.`,
      detail: item.tip,
      trap: 'Chú ý giới từ đi sau (up, out, off, after, over...) vì đổi giới từ là đổi hẳn nghĩa.',
    },
  };
}

export function generateEnglishAutoMcqs(count = 10): EnglishMcqQuestion[] {
  const out: EnglishMcqQuestion[] = [];
  const dynamicCount = Math.min(count, Math.max(3, Math.ceil(count * 0.5)));
  for (let i = 0; i < dynamicCount; i++) {
    out.push(i % 2 === 0 ? makeVocabMcqFromUnit() : makePhrasalVerbMcq());
  }

  const bank = shuffle(ENGLISH_MCQ_QUESTIONS);
  for (const q of bank) {
    if (out.length >= count) break;
    out.push(q);
  }
  return shuffle(out);
}
