import { FORMULAS } from '@/content/formulas';
import { SAMPLE_LESSONS } from '@/content/sample-lessons';
import type { ChapterId } from '@/content/schemas';
import { PARAMETRIC_TEMPLATES } from './parametric-engine';
import { UNIT_PAIRS } from './unit-converter';
import { formatNumberVN } from './number-parse';

export type FlashcardCategory = 'formula' | 'symbol_unit' | 'theory_trap' | 'quick_calc';

export interface FlashcardItem {
  id: string;
  category: FlashcardCategory;
  chapter: ChapterId;
  badge: string;
  title: string;
  frontText: string;
  frontLatex?: string;
  hint: string;
  backText?: string;
  backLatex?: string;
  backListLatex?: string[];
  trap?: string;
  isDynamic?: boolean;
  templateId?: string;
  seed?: number;
}

export const FLASHCARD_CATEGORIES: { id: 'all' | FlashcardCategory; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'formula', label: 'Công thức & biến đổi' },
  { id: 'symbol_unit', label: 'Ký hiệu & Đổi đơn vị' },
  { id: 'theory_trap', label: 'Lý thuyết & Bẫy' },
  { id: 'quick_calc', label: 'Tính nhanh đổi số' },
];

function unitGroupChapter(group: (typeof UNIT_PAIRS)[number]['group']): ChapterId {
  if (group === 'co-do-dai') return 'ch0';
  if (group === 'song-nang-luong') return 'ch2';
  return 'ch3';
}

function buildStaticDeck(): FlashcardItem[] {
  const deck: FlashcardItem[] = [];
  const seenIds = new Set<string>();
  const push = (card: FlashcardItem) => {
    if (seenIds.has(card.id)) return;
    seenIds.add(card.id);
    deck.push(card);
  };

  // 1. Original 36 formulas (KEEP EXACT IDs for backward-compatible SRS!) + 36 derived cards
  for (const f of FORMULAS) {
    push({
      id: f.id,
      category: 'formula',
      chapter: f.chapter,
      badge: 'Công thức gốc',
      title: f.title,
      frontText: f.flashcardPrompt,
      hint: f.flashcardHint,
      backLatex: f.latex,
      backText: f.condition,
      trap: f.trap,
    });

    if (f.derived && f.derived.length > 0) {
      push({
        id: `fc-der-${f.id}`,
        category: 'formula',
        chapter: f.chapter,
        badge: 'Biến đổi & rút nhanh',
        title: `Biến đổi từ: ${f.title}`,
        frontText: `Từ công thức gốc bên dưới, hãy nêu các công thức biến đổi / rút nhanh thường dùng:`,
        frontLatex: f.latex,
        hint: `Hãy thử tự chuyển vế hoặc rút từng đại lượng trong "${f.title}".`,
        backListLatex: f.derived,
        backText: f.condition,
        trap: f.trap,
      });
    }
  }

  // 2. Symbols & SI units (deduped cleanly) + 40 unit conversion rules
  const seenSymbols = new Set<string>();
  for (const f of FORMULAS) {
    for (const s of f.symbols) {
      const symKey = `${s.symbol.trim()}|${s.meaning.trim()}`;
      if (seenSymbols.has(symKey)) continue;
      seenSymbols.add(symKey);
      const slug = s.symbol.replace(/[^a-zA-Z0-9]/g, '') || 'sym';
      push({
        id: `fc-sym-${f.id}-${slug}-${seenSymbols.size}`,
        category: 'symbol_unit',
        chapter: f.chapter,
        badge: 'Ký hiệu & đơn vị SI',
        title: f.title,
        frontText: `Trong "${f.title}", ký hiệu sau có ý nghĩa và đơn vị chuẩn SI là gì?`,
        frontLatex: s.symbol,
        hint: `Gắn với công thức ${f.title}.`,
        backText: `**Ý nghĩa:** ${s.meaning}\n**Đơn vị chuẩn SI:** ${s.unitSI}`,
        backLatex: s.symbol,
      });
    }
  }

  for (const u of UNIT_PAIRS) {
    push({
      id: `fc-unit-${u.id}`,
      category: 'symbol_unit',
      chapter: unitGroupChapter(u.group),
      badge: 'Quy tắc đổi đơn vị',
      title: `${u.from} ↔ ${u.to}`,
      frontText: `Cách đổi nhanh từ **${u.from}** sang **${u.to}** (và ngược lại)?`,
      hint: u.hint,
      backText: `• **${u.from} → ${u.to}:** ${u.opLabel}\n• **${u.to} → ${u.from}:** ${u.reverseOpLabel}\n• *Lưu ý:* ${u.hint}`,
    });
  }

  // 3. 34 lesson key takeaways + 36 classic traps
  for (const l of SAMPLE_LESSONS) {
    push({
      id: `fc-lesson-${l.id}`,
      category: 'theory_trap',
      chapter: l.chapter,
      badge: 'Chốt bài học',
      title: l.title,
      frontText: `Điểm chốt quan trọng nhất của bài **"${l.title}"** là gì?`,
      hint: `Nhớ lại hiện tượng mở đầu: ${l.phenomenon.title}`,
      backText: l.summaryCard.keyTakeaway,
      trap: l.summaryCard.topTrap,
    });
  }

  for (const f of FORMULAS) {
    if (!f.trap) continue;
    push({
      id: `fc-trap-${f.id}`,
      category: 'theory_trap',
      chapter: f.chapter,
      badge: 'Bẫy hay sai',
      title: f.title,
      frontText: `Khi làm bài về **"${f.title}"**, lỗi sai kinh điển nhất cần tránh là gì?`,
      frontLatex: f.latex,
      hint: 'Kiểm tra kỹ đơn vị, dấu âm/dương và điều kiện áp dụng.',
      backText: f.trap,
    });
  }

  return deck;
}

export const STATIC_FLASHCARD_DECK: FlashcardItem[] = buildStaticDeck();

/**
 * Generates infinite number-swapped quick-calculation flashcards from our
 * verified parametric MC + SA templates so learners never memorize stale answers.
 */
export function generateQuickCalcCards(
  chapter: 'all' | ChapterId = 'all',
  seedBase = Date.now(),
  perTemplate = 1,
): FlashcardItem[] {
  const templates = PARAMETRIC_TEMPLATES.filter((t) => {
    if (t.type === 'true_false') return false;
    if (chapter !== 'all' && t.chapter !== chapter) return false;
    return true;
  });

  const out: FlashcardItem[] = [];
  let idx = 0;
  for (const tpl of templates) {
    for (let i = 0; i < perTemplate; i++) {
      idx++;
      const seed = ((Math.abs(Math.floor(seedBase)) + idx * 173 + 29) % 899_999) + 100;
      const q = tpl.generate(seed);
      const ansText =
        q.type === 'short_answer'
          ? `**Đáp số:** ${formatNumberVN(Number(q.correctAnswer), q.rounding?.decimals ?? 2)} ${q.unit ?? ''}`.trim()
          : q.type === 'multiple_choice' && q.options
            ? `**Đáp án đúng (${q.correctAnswer}):** ${q.options.find((o) => o.key === q.correctAnswer)?.text ?? ''}`
            : String(q.correctAnswer);

      out.push({
        id: `fc-calc-${tpl.id}-s${seed}`,
        category: 'quick_calc',
        chapter: tpl.chapter,
        badge: 'Tính nhanh đổi số',
        title: tpl.topic,
        frontText: q.prompt,
        hint: q.hints[1] ?? q.hints[0],
        backText: `${ansText}\n${q.solution.calculation ?? q.solution.formulaAndUnits}`,
        trap: q.solution.finalAnswerAndTrap,
        isDynamic: true,
        templateId: tpl.id,
        seed,
      });
    }
  }
  return out;
}

export function regenerateQuickCalcCard(card: FlashcardItem, salt = Date.now()): FlashcardItem {
  if (!card.templateId) return card;
  const tpl = PARAMETRIC_TEMPLATES.find((t) => t.id === card.templateId);
  if (!tpl) return card;
  const nextSeed = ((Math.abs(Math.floor(salt)) + (card.seed ?? 0) + 397) % 899_999) + 100;
  const q = tpl.generate(nextSeed);
  const ansText =
    q.type === 'short_answer'
      ? `**Đáp số:** ${formatNumberVN(Number(q.correctAnswer), q.rounding?.decimals ?? 2)} ${q.unit ?? ''}`.trim()
      : q.type === 'multiple_choice' && q.options
        ? `**Đáp án đúng (${q.correctAnswer}):** ${q.options.find((o) => o.key === q.correctAnswer)?.text ?? ''}`
        : String(q.correctAnswer);

  return {
    ...card,
    id: `fc-calc-${tpl.id}-s${nextSeed}`,
    frontText: q.prompt,
    hint: q.hints[1] ?? q.hints[0],
    backText: `${ansText}\n${q.solution.calculation ?? q.solution.formulaAndUnits}`,
    trap: q.solution.finalAnswerAndTrap,
    seed: nextSeed,
  };
}

export function shuffleCards<T>(items: T[], seed = Date.now()): T[] {
  const out = [...items];
  let s = (Math.abs(Math.floor(seed)) >>> 0) || 1;
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
