import type {
  RandomPoolState,
  RandomSource,
} from '@/games/random-pool/random-pool';

export const categories = ['lame', 'sixteen', 'naughty'] as const;
export type Category = (typeof categories)[number];
export type MixWeights = Readonly<Record<Category, number>>;

export interface Question {
  id: string;
  question: string;
}

export interface CategorizedQuestion extends Question {
  category: Category;
}

export type QuestionCatalog = Readonly<Record<Category, readonly Question[]>>;

export const categoryLabels: Readonly<Record<Category, string>> = {
  lame: 'Lame',
  sixteen: '16+',
  naughty: 'Fucking naughty · 18+',
};

export const presets: Readonly<Record<Category, MixWeights>> = {
  lame: { lame: 100, sixteen: 0, naughty: 0 },
  sixteen: { lame: 70, sixteen: 30, naughty: 0 },
  naughty: { lame: 55, sixteen: 30, naughty: 15 },
};

export function hasEnabledCategory(weights: MixWeights) {
  return categories.some((category) => weights[category] > 0);
}

interface WeightedDrawOptions {
  random?: RandomSource;
  state?: RandomPoolState;
}

function pickIndex(length: number, random: RandomSource) {
  const draw = random();

  if (!Number.isFinite(draw) || draw < 0 || draw >= 1) {
    throw new Error('Randomness must be in [0, 1).');
  }

  return Math.floor(draw * length);
}

export function drawCategorizedQuestion(
  catalog: QuestionCatalog,
  weights: MixWeights,
  { random = Math.random, state }: WeightedDrawOptions = {},
) {
  const knownIds = new Set(
    categories.flatMap((category) => catalog[category].map(({ id }) => id)),
  );
  const drawn = new Set(state?.drawnKeys.filter((id) => knownIds.has(id)));
  const enabled = categories.filter((category) => weights[category] > 0);

  function getAvailable() {
    return enabled.flatMap((category) => {
      const cards = catalog[category].filter(({ id }) => !drawn.has(id));
      return cards.length > 0
        ? [{ category, cards, weight: weights[category] }]
        : [];
    });
  }

  let available = getAvailable();

  if (available.length === 0) {
    for (const category of enabled) {
      for (const { id } of catalog[category]) {
        drawn.delete(id);
      }
    }

    available = getAvailable();
    const lastDrawnKey = state?.lastDrawnKey;

    if (
      available.some(({ cards }) => cards.some(({ id }) => id !== lastDrawnKey))
    ) {
      available = available.flatMap(({ cards, ...group }) => {
        const nextCards = cards.filter(({ id }) => id !== lastDrawnKey);
        return nextCards.length > 0 ? [{ ...group, cards: nextCards }] : [];
      });
    }
  }

  const total = available.reduce((sum, { weight }) => sum + weight, 0);
  let ticket = pickIndex(total, random);

  for (const { cards, category, weight } of available) {
    if (ticket < weight) {
      const card = cards[pickIndex(cards.length, random)];

      if (card !== undefined) {
        drawn.add(card.id);

        return {
          card: { ...card, category },
          state: { drawnKeys: [...drawn], lastDrawnKey: card.id },
        };
      }
    }

    ticket -= weight;
  }

  throw new Error('A categorized draw requires an enabled deck with cards.');
}
