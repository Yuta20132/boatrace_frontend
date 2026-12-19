import { describe, expect, it } from 'vitest';
import { joinOdds } from './joinOdds';

describe('joinOdds', () => {
  it('joins odds by the hyphenated combination rather than row number', () => {
    const trifectas = [
      { combination: [1, 3, 2], probability: 0.084 },
      { combination: [2, 1, 3], probability: 0.04 },
      { combination: [6, 5, 4], probability: 0.01 },
    ];
    const oddsItems = [
      { combination: [6, 5, 4], odds: 136.6 },
      { combination: '1-3-2', odds: 29.8 },
      { combination: [2, 1, 3], odds: 45.2 },
    ];

    expect(joinOdds(trifectas, oddsItems)).toEqual([
      { combination: [1, 3, 2], probability: 0.084, odds: 29.8 },
      { combination: [2, 1, 3], probability: 0.04, odds: 45.2 },
      { combination: [6, 5, 4], probability: 0.01, odds: 136.6 },
    ]);
  });

  it('keeps a missing combination as null without shifting later rows', () => {
    const trifectas = [
      { combination: [1, 3, 2], probability: 0.084 },
      { combination: [1, 2, 3], probability: 0.05 },
      { combination: [2, 1, 3], probability: 0.04 },
    ];
    const oddsItems = [
      { combination: [2, 1, 3], odds: 45.2 },
      { combination: [1, 2, 3], odds: 18.2 },
    ];

    expect(joinOdds(trifectas, oddsItems).map((row) => row.odds)).toEqual([
      null,
      18.2,
      45.2,
    ]);
  });
});
