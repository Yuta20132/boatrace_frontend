import { combinationKey } from '../lib/formatters';
import {
  assignPredictionRanks,
  type CombinationProbability,
} from '../features/predictions/combinations';
import predictionFixture from './fixtures/prediction-pred_001-limit-1.json';

export const DOCUMENTED_TOP_COMBINATION: CombinationProbability = {
  combination: [1, 3, 2],
  probability: 0.084,
};

export const DOCUMENTED_TOP_ODDS = 29.8;

export const MISSING_ODDS_COMBINATIONS = ['1-3-2', '2-1-3', '6-5-4'] as const;

export const TIED_COMBINATIONS = [
  [4, 5, 6],
  [4, 6, 5],
] as const;

export function allOrderedTrifectaCombinations(): [number, number, number][] {
  const combinations: [number, number, number][] = [];
  for (let first = 1; first <= 6; first += 1) {
    for (let second = 1; second <= 6; second += 1) {
      if (second === first) {
        continue;
      }
      for (let third = 1; third <= 6; third += 1) {
        if (third === first || third === second) {
          continue;
        }
        combinations.push([first, second, third]);
      }
    }
  }
  return combinations;
}

function combinationScore(combination: readonly number[]): number {
  const [first = 0, second = 0, third = 0] = combination;
  return (7 - first) * 36 + (7 - second) * 6 + (7 - third);
}

function applyDictionaryTie(
  rows: CombinationProbability[],
): CombinationProbability[] {
  const leftKey = combinationKey(TIED_COMBINATIONS[0]);
  const rightKey = combinationKey(TIED_COMBINATIONS[1]);
  const left = rows.find((row) => combinationKey(row.combination) === leftKey);
  const right = rows.find((row) => combinationKey(row.combination) === rightKey);
  if (!left || !right) {
    return rows;
  }

  const tied = (left.probability + right.probability) / 2;
  const delta = left.probability + right.probability - tied * 2;
  left.probability = tied;
  right.probability = tied;

  const donor = [...rows]
    .reverse()
    .find(
      (row) =>
        combinationKey(row.combination) !== leftKey &&
        combinationKey(row.combination) !== rightKey &&
        combinationKey(row.combination) !== '1-3-2',
    );
  if (donor) {
    donor.probability += delta;
  }
  return rows;
}

export function fullTrifectaCatalog(): CombinationProbability[] {
  const others = allOrderedTrifectaCombinations()
    .filter((combination) => combinationKey(combination) !== '1-3-2')
    .sort((left, right) => {
      const scoreDiff = combinationScore(right) - combinationScore(left);
      if (scoreDiff !== 0) {
        return scoreDiff;
      }
      return combinationKey(left).localeCompare(combinationKey(right));
    });

  const remaining = 1 - DOCUMENTED_TOP_COMBINATION.probability;
  const weights = others.map((_, index) => others.length - index);
  const weightTotal = weights.reduce((sum, weight) => sum + weight, 0);
  const rest = applyDictionaryTie(
    others.map((combination, index) => ({
      combination: [...combination],
      probability: (remaining * (weights[index] ?? 0)) / weightTotal,
    })),
  );

  return assignPredictionRanks([
    {
      combination: [...DOCUMENTED_TOP_COMBINATION.combination],
      probability: DOCUMENTED_TOP_COMBINATION.probability,
    },
    ...rest,
  ]).map(({ combination, probability }) => ({ combination, probability }));
}

export function trifectasForPrediction(
  predictionId: string,
  limit: number,
): CombinationProbability[] {
  const rows = trifectasForLimit(limit);
  if (predictionId !== 'pred_002') {
    return rows;
  }
  return rows.map((row, index) => ({
    combination: [...row.combination],
    probability: index === 0 ? 0.071 : row.probability * (1 - 0.071) / (1 - 0.084),
  }));
}

export function trifectasForLimit(limit: number): CombinationProbability[] {
  if (limit === 1) {
    return predictionFixture.data.trifectas.map((item) => ({
      combination: item.combination,
      probability: item.probability,
    }));
  }

  const catalog = fullTrifectaCatalog();
  if (!Number.isFinite(limit) || limit <= 0) {
    return catalog.slice(0, 5);
  }
  return catalog.slice(0, Math.min(limit, catalog.length));
}

export function oddsValueForCombination(combination: readonly number[]): number {
  const [first = 0, second = 0, third = 0] = combination;
  return Number((first * 20 + second * 3 + third * 0.4).toFixed(1));
}

export function oddsItemsForScenario(scenario: string) {
  const items = fullTrifectaCatalog()
    .map((item) => ({
      combination: [...item.combination],
      odds: oddsValueForCombination(item.combination) as number | null,
    }))
    .reverse();

  if (scenario !== 'odds_missing') {
    return items;
  }

  const missing = new Set<string>(MISSING_ODDS_COMBINATIONS);
  return items.filter((item) => !missing.has(combinationKey(item.combination)));
}

export function topPredictionTrifectas(limit = 5): CombinationProbability[] {
  return fullTrifectaCatalog().slice(0, limit);
}

export function predictionStats(id: string) {
  const rows = trifectasForPrediction(id, 120);
  const totals = (place: number) => {
    const result = Array<number>(6).fill(0);
    for (const row of rows) result[row.combination[place] - 1] += row.probability;
    return result;
  };
  return {
    first_place_probabilities: totals(0),
    second_place_probabilities: totals(1),
    third_place_probabilities: totals(2),
    before_exhibition_first: [0.32, 0.24, 0.19, 0.13, 0.08, 0.04],
    evaluated_races: 80,
    top_five_hits: 14,
  };
}
