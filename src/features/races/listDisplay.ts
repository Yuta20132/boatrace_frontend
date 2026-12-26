import type { RaceSummary } from './api';

/**
 * Japanese labels for prediction_status values named in the frontend
 * design document. These labels are display text, not API keys.
 */
export function predictionStatusLabel(status: string): string {
  if (status === 'ready') {
    return '公開済み';
  }
  if (status === 'pending') {
    return '予測待ち';
  }
  if (status === 'unavailable') {
    return '利用不可';
  }
  return status;
}

export function raceStatusLabel(
  race: Pick<RaceSummary, 'race_status' | 'closed_at_utc'>,
  nowMs: number = Date.now(),
): string {
  if (race.race_status === 'cancelled') {
    return '中止';
  }
  if (race.race_status === 'finished') {
    return '確定';
  }
  if (race.race_status === 'closed') {
    return '結果待ち';
  }
  const closingMs = Date.parse(race.closed_at_utc);
  if (Number.isFinite(closingMs) && nowMs >= closingMs) {
    return '結果待ち';
  }
  if (race.race_status === 'scheduled') {
    return '予定';
  }
  if (race.race_status === 'open') {
    return '開催中';
  }
  return race.race_status;
}

export function sortRacesForList(races: RaceSummary[]): RaceSummary[] {
  return [...races].sort((left, right) => {
    const closingDiff =
      Date.parse(left.closed_at_utc) - Date.parse(right.closed_at_utc);
    if (closingDiff !== 0) {
      return closingDiff;
    }
    if (left.stadium_number !== right.stadium_number) {
      return left.stadium_number - right.stadium_number;
    }
    return left.race_number - right.race_number;
  });
}

export function stadiumNameFor(
  stadiumNumber: number,
  stadiums: { stadium_number: number; stadium_name: string }[],
): string {
  return (
    stadiums.find((item) => item.stadium_number === stadiumNumber)
      ?.stadium_name ?? String(stadiumNumber)
  );
}
