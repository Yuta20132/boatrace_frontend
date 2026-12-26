import { combinationKey } from '../../lib/formatters';
import type { RankedCombination } from '../predictions/combinations';
import type { EntryResult } from './api';

export function formatRaceTime(seconds: number | null | undefined): string {
  if (seconds == null) return '—';
  const millis = Math.round(seconds * 1000);
  const minutes = Math.floor(millis / 60000);
  const wholeSeconds = String(Math.floor(millis / 1000) % 60).padStart(2, '0');
  const fraction = String(millis % 1000).padStart(3, '0').replace(/0+$/, '') || '0';
  return `${minutes}:${wholeSeconds}.${fraction}`;
}

export function parseCombination(value: string): number[] {
  return value
    .split('-')
    .map((part) => Number(part))
    .filter((part) => Number.isFinite(part));
}

export function compareFinishOrder(left: EntryResult, right: EntryResult) {
  const leftPlace = left.finish_order ?? Infinity;
  const rightPlace = right.finish_order ?? Infinity;
  return leftPlace === rightPlace
    ? left.entry_number - right.entry_number
    : leftPlace - rightPlace;
}

export function trifectaCombinationsFromFinish(
  entries: readonly EntryResult[],
): number[][] {
  const ranked = entries
    .filter((entry) => entry.finish_order != null)
    .sort(compareFinishOrder);

  if (ranked.length < 3) {
    return [];
  }

  const combinations: number[][] = [];

  function fill(prefix: number[], startIndex: number) {
    if (prefix.length === 3) {
      combinations.push([...prefix]);
      return;
    }
    const remainingSlots = 3 - prefix.length;
    const next = ranked[startIndex];
    if (!next) {
      return;
    }
    const place = next.finish_order;
    const group = ranked.filter((entry) => entry.finish_order === place);
    if (group.length === 1) {
      fill([...prefix, group[0]!.entry_number], startIndex + 1);
      return;
    }

    const unused = group.filter(
      (entry) => !prefix.includes(entry.entry_number),
    );
    if (unused.length === 0) {
      fill(prefix, startIndex + group.length);
      return;
    }
    if (unused.length <= remainingSlots && group.length >= remainingSlots) {
      permute(unused.map((entry) => entry.entry_number), remainingSlots, (picked) => {
        combinations.push([...prefix, ...picked]);
      });
      return;
    }
    for (const boat of unused) {
      fill([...prefix, boat.entry_number], startIndex);
    }
  }

  fill([], 0);

  const unique = new Map<string, number[]>();
  for (const combination of combinations) {
    unique.set(combinationKey(combination), combination);
  }
  return [...unique.values()];
}

function permute(
  boats: number[],
  length: number,
  visit: (picked: number[]) => void,
  prefix: number[] = [],
) {
  if (prefix.length === length) {
    visit(prefix);
    return;
  }
  for (const boat of boats) {
    if (prefix.includes(boat)) {
      continue;
    }
    permute(boats, length, visit, [...prefix, boat]);
  }
}

export function predictionRankForCombination(
  ranked: readonly RankedCombination[] | null,
  combination: readonly number[],
): number | null {
  if (!ranked || ranked.length < 120) {
    return null;
  }
  const key = combinationKey(combination);
  return (
    ranked.find((item) => combinationKey(item.combination) === key)?.rank ??
    null
  );
}
