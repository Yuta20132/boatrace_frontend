import { combinationKey } from '../../lib/formatters';

export type CombinationProbability = {
  combination: number[];
  probability: number;
};

export type RankedCombination = CombinationProbability & {
  rank: number;
};

export type TrifectaRow = {
  combination: number[];
  probability: number | null;
  rank: number | null;
  odds: number | null;
};

export type TrifectaSortKey = 'probability' | 'odds' | 'return';
export type SortDirection = 'asc' | 'desc';

export function compareBoatDictionary(
  left: readonly number[],
  right: readonly number[],
): number {
  const length = Math.max(left.length, right.length);
  for (let index = 0; index < length; index += 1) {
    const leftBoat = left[index] ?? 0;
    const rightBoat = right[index] ?? 0;
    if (leftBoat !== rightBoat) {
      return leftBoat - rightBoat;
    }
  }
  return 0;
}

export function compareByProbabilityThenDictionary(
  left: CombinationProbability,
  right: CombinationProbability,
): number {
  if (left.probability !== right.probability) {
    return right.probability - left.probability;
  }
  return compareBoatDictionary(left.combination, right.combination);
}

export function assignPredictionRanks(
  trifectas: CombinationProbability[],
): RankedCombination[] {
  return [...trifectas]
    .sort(compareByProbabilityThenDictionary)
    .map((item, index) => ({
      combination: item.combination,
      probability: item.probability,
      rank: index + 1,
    }));
}

export function expectedReturn(row: TrifectaRow) {
  return row.probability == null || row.odds == null || row.odds <= 0
    ? null : row.probability * row.odds;
}

export function sortTrifectaRows(
  rows: TrifectaRow[],
  key: TrifectaSortKey,
  direction: SortDirection,
): TrifectaRow[] {
  return [...rows].sort((left, right) => {
    const a = key === 'return' ? expectedReturn(left) : left[key];
    const b = key === 'return' ? expectedReturn(right) : right[key];
    if (a == null && b != null) return 1;
    if (b == null && a != null) return -1;
    if (a != null && b != null && a !== b) return direction === 'desc' ? b - a : a - b;
    return key === 'probability'
      ? compareBoatDictionary(left.combination, right.combination)
      : (left.rank ?? Number.MAX_SAFE_INTEGER) - (right.rank ?? Number.MAX_SAFE_INTEGER);
  });
}

export function normalizeCombinationQuery(query: string): string {
  return query.trim().replace(/\s+/g, '-');
}

export function matchesCombinationQuery(
  combination: readonly number[],
  query: string,
): boolean {
  const normalized = normalizeCombinationQuery(query);
  if (!normalized) {
    return true;
  }

  const key = combinationKey(combination);
  if (key.includes(normalized)) {
    return true;
  }

  const digits = normalized.replace(/-/g, '');
  return combination.join('').includes(digits);
}

export function matchesFirstPlace(
  combination: readonly number[],
  firstPlace: number | null,
): boolean {
  if (firstPlace === null) {
    return true;
  }
  return combination[0] === firstPlace;
}

export function filterTrifectaRows(
  rows: TrifectaRow[],
  query: string,
  firstPlace: number | null,
): TrifectaRow[] {
  return rows.filter(
    (row) =>
      matchesCombinationQuery(row.combination, query) &&
      matchesFirstPlace(row.combination, firstPlace),
  );
}

export function topFiveProbabilitySum(trifectas: CombinationProbability[]): number {
  return assignPredictionRanks(trifectas)
    .slice(0, 5)
    .reduce((sum, item) => sum + item.probability, 0);
}
