import { describe, expect, it } from 'vitest';
import {
  drawCategorizedQuestion,
  presets,
  type QuestionCatalog,
} from './categorized-pool';

const catalog: QuestionCatalog = {
  lame: [
    { id: 'plain-first', question: 'Erste harmlose Karte' },
    { id: 'plain-second', question: 'Zweite harmlose Karte' },
  ],
  sixteen: [{ id: 'mild', question: 'Freche Karte' }],
  naughty: [{ id: 'adult', question: 'Karte für Erwachsene' }],
};

const first = () => 0;

function fixedDraw(value: number) {
  return () => value;
}

describe('categorized pool', () => {
  it('uses relative category weights and never draws a zero-weight category', () => {
    const weights = { lame: 10, sixteen: 30, naughty: 0 };

    expect(
      drawCategorizedQuestion(catalog, weights, { random: fixedDraw(0.249) })
        .card.category,
    ).toBe('lame');
    expect(
      drawCategorizedQuestion(catalog, weights, { random: fixedDraw(0.25) })
        .card.category,
    ).toBe('sixteen');
    expect(
      drawCategorizedQuestion(catalog, weights, { random: fixedDraw(0.999) })
        .card.category,
    ).toBe('sixteen');
  });

  it('exhausts all enabled decks before restarting, without repeating the last card', () => {
    const weights = { lame: 1, sixteen: 1, naughty: 0 };
    const random = fixedDraw(0.99);
    const initial = drawCategorizedQuestion(catalog, weights, { random });
    const second = drawCategorizedQuestion(catalog, weights, {
      random,
      state: initial.state,
    });
    const third = drawCategorizedQuestion(catalog, weights, {
      random,
      state: second.state,
    });
    const restarted = drawCategorizedQuestion(catalog, weights, {
      random: first,
      state: third.state,
    });

    expect([initial.card.id, second.card.id, third.card.id]).toEqual([
      'mild',
      'plain-second',
      'plain-first',
    ]);
    expect(restarted.card.id).toBe('plain-second');
    expect(restarted.state.drawnKeys).toEqual(['plain-second']);
  });

  it('preserves disabled history across a restart and ignores stale IDs', () => {
    const restarted = drawCategorizedQuestion(catalog, presets.lame, {
      random: first,
      state: {
        drawnKeys: ['plain-first', 'plain-second', 'adult', 'obsolete'],
        lastDrawnKey: 'plain-second',
      },
    });
    const mixed = drawCategorizedQuestion(catalog, presets.naughty, {
      random: fixedDraw(0.999),
      state: restarted.state,
    });

    expect(restarted.state.drawnKeys).toEqual(['adult', 'plain-first']);
    expect(mixed.card.id).toBe('mild');
  });

  it('restarts a single-card deck when no alternative is enabled', () => {
    const weights = { lame: 0, sixteen: 1, naughty: 0 };
    const initial = drawCategorizedQuestion(catalog, weights, {
      random: first,
    });

    expect(
      drawCategorizedQuestion(catalog, weights, {
        random: first,
        state: initial.state,
      }).card.id,
    ).toBe('mild');
  });
});
