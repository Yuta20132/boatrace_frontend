import type { RaceConditions, RaceEntry } from './api';

export const BOAT_NUMBERS = [1, 2, 3, 4, 5, 6] as const;

export type BoatNumber = (typeof BOAT_NUMBERS)[number];

export type EntryRow = {
  entry_number: BoatNumber;
  entry: RaceEntry | null;
};

export function rowsForSixBoats(entries: readonly RaceEntry[]): EntryRow[] {
  return BOAT_NUMBERS.map((entryNumber) => ({
    entry_number: entryNumber,
    entry: entries.find((item) => item.entry_number === entryNumber) ?? null,
  }));
}

export function withdrawnBoatNumbers(
  conditions: RaceConditions | null | undefined,
): number[] {
  return [...(conditions?.withdrawn_entries ?? [])].sort(
    (left, right) => left - right,
  );
}

export function isWithdrawn(
  entryNumber: number,
  conditions: RaceConditions | null | undefined,
): boolean {
  return withdrawnBoatNumbers(conditions).includes(entryNumber);
}

export function firstPlaceProbabilityForBoat(
  probabilities: readonly number[] | null | undefined,
  entryNumber: number,
): number | null {
  if (!probabilities) {
    return null;
  }
  const value = probabilities[entryNumber - 1];
  return value === undefined ? null : value;
}

export function fastestExhibitionBoats(
  rows: readonly EntryRow[],
): Set<number> {
  const times = rows.map((row) => row.entry?.exhibition_time_sec ?? null);
  if (times.length !== 6 || times.some((time) => time === null)) {
    return new Set();
  }

  const presentTimes = times as number[];
  const fastest = Math.min(...presentTimes);
  return new Set(
    rows
      .filter((row) => row.entry?.exhibition_time_sec === fastest)
      .map((row) => row.entry_number),
  );
}

export function withdrawnCondition(
  conditions: RaceConditions | null | undefined,
): boolean | null {
  if (!conditions || conditions.withdrawn_entries === undefined) {
    return null;
  }
  return conditions.withdrawn_entries.length > 0;
}
