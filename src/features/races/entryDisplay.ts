import type { RaceEntry } from './api';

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

export function isWithdrawn(entry: RaceEntry | null): boolean {
  return entry?.withdrawn_provisional === true;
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

export function withdrawnBoatNumbers(entries: readonly RaceEntry[]): number[] {
  return entries
    .filter((entry) => entry.withdrawn_provisional === true)
    .map((entry) => entry.entry_number)
    .sort((left, right) => left - right);
}

export function withdrawnCondition(
  entries: readonly RaceEntry[],
): boolean | null {
  if (entries.length === 0) {
    return null;
  }
  if (entries.some((entry) => entry.withdrawn_provisional === undefined)) {
    return null;
  }
  if (entries.some((entry) => entry.withdrawn_provisional === null)) {
    return null;
  }
  return entries.some((entry) => entry.withdrawn_provisional === true);
}
