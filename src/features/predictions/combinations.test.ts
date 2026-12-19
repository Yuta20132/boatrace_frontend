import { describe, expect, it } from 'vitest';
import { formatProbability } from '../../lib/formatters';
import {
  assignPredictionRanks,
  compareByProbabilityThenDictionary,
  filterTrifectaRows,
  sortTrifectaRows,
  topFiveProbabilitySum,
  type TrifectaRow,
} from './combinations';

const tiedRows = [
  { combination: [1, 2, 4], probability: 0.05 },
  { combination: [1, 2, 3], probability: 0.05 },
  { combination: [1, 3, 2], probability: 0.084 },
];

describe('combination ranking', () => {
  it('compares unrounded probabilities and breaks ties by boat-number dictionary order', () => {
    const closeDisplay = [
      { combination: [2, 1, 3], probability: 0.0836 },
      { combination: [1, 4, 2], probability: 0.0844 },
    ];

    expect(formatProbability(0.0836)).toBe('8.4%');
    expect(formatProbability(0.0844)).toBe('8.4%');
    expect(
      [...closeDisplay].sort(compareByProbabilityThenDictionary).map((item) => item.combination),
    ).toEqual([
      [1, 4, 2],
      [2, 1, 3],
    ]);

    expect(assignPredictionRanks(tiedRows).map((item) => item.combination)).toEqual([
      [1, 3, 2],
      [1, 2, 3],
      [1, 2, 4],
    ]);
  });

  it('does not rescale the top five probabilities to 100 percent', () => {
    const topFive = [
      { combination: [1, 3, 2], probability: 0.084 },
      { combination: [1, 2, 3], probability: 0.05 },
      { combination: [1, 3, 4], probability: 0.04 },
      { combination: [2, 1, 3], probability: 0.03 },
      { combination: [3, 1, 2], probability: 0.02 },
    ];

    expect(topFiveProbabilitySum(topFive)).toBeCloseTo(0.224, 10);
    expect(topFiveProbabilitySum(topFive)).toBeLessThan(1);
  });

  it('keeps the original prediction rank when sorting by odds and places missing odds last', () => {
    const rows: TrifectaRow[] = [
      { combination: [1, 3, 2], probability: 0.084, rank: 1, odds: 29.8 },
      { combination: [1, 2, 3], probability: 0.05, rank: 2, odds: null },
      { combination: [6, 5, 4], probability: 0.01, rank: 3, odds: 8.1 },
    ];

    expect(sortTrifectaRows(rows, 'odds', 'asc').map((row) => [row.rank, row.odds])).toEqual([
      [3, 8.1],
      [1, 29.8],
      [2, null],
    ]);
    expect(sortTrifectaRows(rows, 'odds', 'desc').map((row) => [row.rank, row.odds])).toEqual([
      [1, 29.8],
      [3, 8.1],
      [2, null],
    ]);
  });

  it('searches combinations and filters by first-place boat', () => {
    const rows: TrifectaRow[] = [
      { combination: [1, 3, 2], probability: 0.084, rank: 1, odds: 29.8 },
      { combination: [2, 1, 3], probability: 0.04, rank: 2, odds: 12.4 },
      { combination: [1, 2, 3], probability: 0.03, rank: 3, odds: 18.2 },
    ];

    expect(filterTrifectaRows(rows, '1-3-2', null).map((row) => row.combination)).toEqual([
      [1, 3, 2],
    ]);
    expect(filterTrifectaRows(rows, '', 1).map((row) => row.combination)).toEqual([
      [1, 3, 2],
      [1, 2, 3],
    ]);
  });
});
