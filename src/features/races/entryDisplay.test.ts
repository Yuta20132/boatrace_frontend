import { describe, expect, it } from 'vitest';
import type { RaceEntry } from './api';
import {
  fastestExhibitionBoats,
  firstPlaceProbabilityForBoat,
  rowsForSixBoats,
  withdrawnCondition,
} from './entryDisplay';

function entry(
  entryNumber: number,
  exhibitionTime: number | null,
): RaceEntry {
  return {
    entry_number: entryNumber,
    racer_name: `選手${entryNumber}`,
    racer_number: `400${entryNumber}`,
    average_st: 0.15,
    exhibition_st: exhibitionTime === null ? null : 0.12,
    exhibition_course: exhibitionTime === null ? null : entryNumber,
    exhibition_time_sec: exhibitionTime,
  };
}

describe('entryDisplay', () => {
  it('always returns boats 1 through 6 in order', () => {
    const rows = rowsForSixBoats([entry(3, 6.8), entry(1, 6.7)]);
    expect(rows.map((row) => row.entry_number)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(rows[1]?.entry).toBeNull();
  });

  it('reads first-place probability by boat number minus 1', () => {
    const probabilities = [0.52, 0.15, 0.18, 0.08, 0.04, 0.03];
    expect(firstPlaceProbabilityForBoat(probabilities, 1)).toBe(0.52);
    expect(firstPlaceProbabilityForBoat(probabilities, 6)).toBe(0.03);
  });

  it('does not compact probabilities when a withdrawn row is hidden', () => {
    const probabilities = [0.52, 0.15, 0.18, 0.08, 0.04, 0.03];
    const entries = [1, 2, 3, 4, 5, 6].map((number) => entry(number, 6.7));
    const withdrawn = new Set([2]);
    const visible = rowsForSixBoats(entries).filter(
      (row) => !withdrawn.has(row.entry_number),
    );

    expect(visible.map((row) => row.entry_number)).toEqual([1, 3, 4, 5, 6]);
    expect(
      firstPlaceProbabilityForBoat(probabilities, visible[1]?.entry_number ?? 0),
    ).toBe(0.18);
  });

  it('highlights every fastest boat, including ties, only when all six times exist', () => {
    const complete = rowsForSixBoats([
      entry(1, 6.72),
      entry(2, 6.8),
      entry(3, 6.72),
      entry(4, 6.75),
      entry(5, 6.81),
      entry(6, 6.79),
    ]);
    expect([...fastestExhibitionBoats(complete)].sort()).toEqual([1, 3]);

    const missing = rowsForSixBoats([
      entry(1, 6.72),
      entry(2, 6.8),
      entry(3, 6.75),
      entry(4, null),
      entry(5, 6.81),
      entry(6, 6.79),
    ]);
    expect(fastestExhibitionBoats(missing).size).toBe(0);
  });

  it('treats a missing withdrawn list as unfetched', () => {
    expect(withdrawnCondition(null)).toBeNull();
    expect(
      withdrawnCondition({
        is_cancelled: false,
        has_stabilizer: false,
        is_fixed_entry: false,
        withdrawn_entries: [],
      }),
    ).toBe(false);
    expect(
      withdrawnCondition({
        is_cancelled: false,
        has_stabilizer: false,
        is_fixed_entry: false,
        withdrawn_entries: [4],
      }),
    ).toBe(true);
  });
});
