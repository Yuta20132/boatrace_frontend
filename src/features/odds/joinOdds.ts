import { combinationKey } from '../../lib/formatters';
import type { CombinationProbability } from '../predictions/combinations';

/**
 * Odds item keys are a frontend proposal from the design document.
 * They are provisional until OpenAPI is fixed and are not the API contract.
 */
export type CombinationOdds = {
  combination: number[] | string;
  odds: number | null;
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
