import { describe, expect, it } from 'vitest';
import { combinationKey } from '../lib/formatters';
import { joinOdds } from '../features/odds/joinOdds';
import {
  allOrderedTrifectaCombinations,
  DOCUMENTED_TOP_ODDS,
  fullTrifectaCatalog,
  MISSING_ODDS_COMBINATIONS,
  oddsItemsForScenario,
  oddsValueForCombination,
  TIED_COMBINATIONS,
  trifectasForLimit,
} from './predictionCatalog';

describe('full combination catalog', () => {
  it('builds 120 unique ordered triples', () => {
    const combinations = allOrderedTrifectaCombinations();
    const keys = combinations.map((combination) => combinationKey(combination));

    expect(combinations).toHaveLength(120);
    expect(new Set(keys).size).toBe(120);
    expect(fullTrifectaCatalog()).toHaveLength(120);
    expect(new Set(fullTrifectaCatalog().map((item) => combinationKey(item.combination))).size).toBe(
      120,
    );
  });

  it('keeps the documented 1-3-2 probability and does not make the top five sum to 1', () => {
    const catalog = fullTrifectaCatalog();
    const topFiveSum = catalog
      .slice(0, 5)
      .reduce((sum, item) => sum + item.probability, 0);
    const total = catalog.reduce((sum, item) => sum + item.probability, 0);

    expect(catalog[0]).toEqual({ combination: [1, 3, 2], probability: 0.084 });
    expect(topFiveSum).toBeLessThan(1);
    expect(total).toBeCloseTo(1, 10);
    expect(trifectasForLimit(1)).toHaveLength(1);
    expect(trifectasForLimit(5)).toHaveLength(5);
    expect(trifectasForLimit(120)).toHaveLength(120);
  });

  it('orders a probability tie by boat-number dictionary order', () => {
    const catalog = fullTrifectaCatalog();
    const left = catalog.find(
      (item) => combinationKey(item.combination) === combinationKey(TIED_COMBINATIONS[0]),
    );
    const right = catalog.find(
      (item) => combinationKey(item.combination) === combinationKey(TIED_COMBINATIONS[1]),
    );

    expect(left?.probability).toBe(right?.probability);
    expect(catalog.findIndex((item) => combinationKey(item.combination) === '4-5-6')).toBeLessThan(
      catalog.findIndex((item) => combinationKey(item.combination) === '4-6-5'),
    );
  });

  it('returns odds in a different order than predictions and joins by combination', () => {
    const catalog = fullTrifectaCatalog();
    const oddsItems = oddsItemsForScenario('ready');
    const joined = joinOdds(catalog, oddsItems);

    expect(oddsItems[0]?.combination).not.toEqual(catalog[0]?.combination);
    expect(oddsValueForCombination([1, 3, 2])).toBe(DOCUMENTED_TOP_ODDS);
    expect(
      joined.find((row) => combinationKey(row.combination) === '1-3-2')?.odds,
    ).toBe(DOCUMENTED_TOP_ODDS);
  });

  it('omits some odds in the odds_missing scenario without dropping prediction rows', () => {
    const catalog = fullTrifectaCatalog();
    const joined = joinOdds(catalog, oddsItemsForScenario('odds_missing'));

    expect(joined).toHaveLength(120);
    for (const key of MISSING_ODDS_COMBINATIONS) {
      expect(joined.find((row) => combinationKey(row.combination) === key)?.odds).toBeNull();
    }
    expect(
      joined.find((row) => combinationKey(row.combination) === '1-2-3')?.odds,
    ).toBe(oddsValueForCombination([1, 2, 3]));
  });
});
