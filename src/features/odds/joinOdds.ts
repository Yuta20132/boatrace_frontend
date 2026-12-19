import { combinationKey } from '../../lib/formatters';

export type CombinationProbability = {
  combination: number[];
  probability: number;
};

export type CombinationOdds = {
  combination: number[];
  odds: number | null;
};

export function joinOdds(
  trifectas: CombinationProbability[],
  oddsItems: CombinationOdds[],
) {
  const oddsByCombination = new Map(
    oddsItems.map((item) => [combinationKey(item.combination), item.odds]),
  );

  return trifectas.map((trifecta) => ({
    ...trifecta,
    odds: oddsByCombination.get(combinationKey(trifecta.combination)) ?? null,
  }));
}
