import { describe, expect, it } from 'vitest';
import { FORMULAS } from '@/content/formulas';
import {
  STATIC_FLASHCARD_DECK,
  generateQuickCalcCards,
  regenerateQuickCalcCard,
  shuffleCards,
} from '@/lib/flashcard-deck';

describe('Expanded Flashcard Deck (230+ static cards & infinite number-swap)', () => {
  it('builds >= 220 unique static flashcards and keeps all 36 original formula IDs intact', () => {
    expect(STATIC_FLASHCARD_DECK.length).toBeGreaterThanOrEqual(220);
    const ids = new Set(STATIC_FLASHCARD_DECK.map((c) => c.id));
    expect(ids.size).toBe(STATIC_FLASHCARD_DECK.length);
    for (const f of FORMULAS) {
      expect(ids.has(f.id), `Missing original formula card ${f.id}`).toBe(true);
    }
    expect(STATIC_FLASHCARD_DECK.filter((c) => c.category === 'formula').length).toBe(72);
    expect(STATIC_FLASHCARD_DECK.filter((c) => c.category === 'symbol_unit').length).toBeGreaterThanOrEqual(80);
    expect(STATIC_FLASHCARD_DECK.filter((c) => c.category === 'theory_trap').length).toBe(70);
  });

  it('generates infinite distinct quick-calc cards and regenerates individual numbers', () => {
    const batch1 = generateQuickCalcCards('all', 101, 1);
    const batch2 = generateQuickCalcCards('all', 202, 1);
    expect(batch1.length).toBe(26); // 14 MC + 12 SA templates
    expect(batch1[0].id).not.toBe(batch2[0].id);

    const regen = regenerateQuickCalcCard(batch1[0], 9999);
    expect(regen.id).not.toBe(batch1[0].id);
    expect(regen.templateId).toBe(batch1[0].templateId);

    const ch2Only = generateQuickCalcCards('ch2', 303, 1);
    expect(ch2Only.every((c) => c.chapter === 'ch2')).toBe(true);
  });

  it('shuffles cards deterministically by seed without losing items', () => {
    const sample = STATIC_FLASHCARD_DECK.slice(0, 20);
    const s1 = shuffleCards(sample, 42);
    const s2 = shuffleCards(sample, 42);
    const s3 = shuffleCards(sample, 99);
    expect(s1.map((c) => c.id)).toEqual(s2.map((c) => c.id));
    expect(s1.map((c) => c.id)).not.toEqual(s3.map((c) => c.id));
    expect(s1.length).toBe(sample.length);
  });
});
