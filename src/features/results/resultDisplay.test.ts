import { describe, expect, it } from 'vitest';
import {
  predictionRankForCombination,
  trifectaCombinationsFromFinish,
} from './resultDisplay';

const uniqueFinish = [
  { entry_number: 1, finish_order: 1, start_timing: 0.12 },
  { entry_number: 3, finish_order: 2, start_timing: 0.14 },
  { entry_number: 2, finish_order: 3, start_timing: 0.15 },
  { entry_number: 4, finish_order: 4, start_timing: 0.16 },
  { entry_number: 5, finish_order: 5, start_timing: 0.17 },
  { entry_number: 6, finish_order: 6, start_timing: 0.18 },
];

const tiedFinish = [
  { entry_number: 1, finish_order: 1, start_timing: 0.12 },
  { entry_number: 2, finish_order: 2, start_timing: 0.15 },
  { entry_number: 3, finish_order: 2, start_timing: 0.14 },
  { entry_number: 4, finish_order: 4, start_timing: 0.16 },
  { entry_number: 5, finish_order: 5, start_timing: 0.17 },
  { entry_number: 6, finish_order: 6, start_timing: 0.18 },
];

describe('result display helpers', () => {
  it('builds one trifecta from a unique finish and both orders from a tie', () => {
    expect(trifectaCombinationsFromFinish(uniqueFinish)).toEqual([[1, 3, 2]]);
    expect(trifectaCombinationsFromFinish(tiedFinish)).toEqual([
      [1, 2, 3],
      [1, 3, 2],
    ]);
  });

  it('does not treat a missing 120-combination list as out of ranking', () => {
    const ranked = [
      { combination: [1, 3, 2], probability: 0.084, rank: 1 },
    ];
    expect(predictionRankForCombination(ranked, [1, 3, 2])).toBeNull();
    expect(predictionRankForCombination(null, [1, 3, 2])).toBeNull();
    expect(
      predictionRankForCombination(
        Array.from({ length: 120 }, (_, index) => ({
          combination: [1, 2, 3],
          probability: 0.01,
          rank: index + 1,
        })).map((item, index) =>
          index === 0
            ? { combination: [1, 3, 2], probability: 0.084, rank: 1 }
            : item,
        ),
        [1, 3, 2],
      ),
    ).toBe(1);
  });
});
