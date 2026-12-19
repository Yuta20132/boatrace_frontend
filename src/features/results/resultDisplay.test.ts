import { describe, expect, it } from 'vitest';
import {
  predictionRankForCombination,
  trifectaCombinationsFromFinish,
} from './resultDisplay';

const uniqueFinish = [
  { entry_number: 1, finish_place_provisional: 1, race_st_provisional: 0.12, winning_move_provisional: '逃げ' },
  { entry_number: 3, finish_place_provisional: 2, race_st_provisional: 0.14, winning_move_provisional: null },
  { entry_number: 2, finish_place_provisional: 3, race_st_provisional: 0.15, winning_move_provisional: null },
  { entry_number: 4, finish_place_provisional: 4, race_st_provisional: 0.16, winning_move_provisional: null },
  { entry_number: 5, finish_place_provisional: 5, race_st_provisional: 0.17, winning_move_provisional: null },
  { entry_number: 6, finish_place_provisional: 6, race_st_provisional: 0.18, winning_move_provisional: null },
];

const tiedFinish = [
  { entry_number: 1, finish_place_provisional: 1, race_st_provisional: 0.12, winning_move_provisional: '逃げ' },
  { entry_number: 2, finish_place_provisional: 2, race_st_provisional: 0.15, winning_move_provisional: null },
  { entry_number: 3, finish_place_provisional: 2, race_st_provisional: 0.14, winning_move_provisional: null },
  { entry_number: 4, finish_place_provisional: 4, race_st_provisional: 0.16, winning_move_provisional: null },
  { entry_number: 5, finish_place_provisional: 5, race_st_provisional: 0.17, winning_move_provisional: null },
  { entry_number: 6, finish_place_provisional: 6, race_st_provisional: 0.18, winning_move_provisional: null },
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
