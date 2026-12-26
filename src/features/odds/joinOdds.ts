import { combinationKey } from '../../lib/formatters';
import type { CombinationProbability } from '../predictions/combinations';

export type CombinationOdds = {
  combination: number[] | string;
  odds?: number | null;
};

export function oddsCombinationKey(
  combination: readonly number[] | string,
): string {
  if (typeof combination === 'string') {
    return combination;
  }
  return combinationKey(combination);
}

export function joinOdds(
  trifectas: CombinationProbability[],
  oddsItems: CombinationOdds[],
) {
  const oddsByCombination = new Map(
    oddsItems.map((item) => [oddsCombinationKey(item.combination), item.odds]),
  );

  return trifectas.map((trifecta) => ({
    combination: trifecta.combination,
    probability: trifecta.probability,
    odds: oddsByCombination.get(combinationKey(trifecta.combination)) ?? null,
  }));
}

export function oddsOnlyRows(oddsItems: CombinationOdds[]) {
  return [...oddsItems]
    .map((item) => ({
      combination:
        typeof item.combination === 'string'
          ? item.combination.split('-').map(Number)
          : [...item.combination],
      probability: null,
      rank: null,
      odds: item.odds ?? null,
    }))
    .sort((left, right) =>
      combinationKey(left.combination).localeCompare(
        combinationKey(right.combination),
      ),
    );
}
