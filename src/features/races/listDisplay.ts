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

/**
 * A list-row result-confirmed key is not in the frontend design document.
 * After the deadline, an unconfirmed meeting is shown as 結果待ち from
 * closing_at_utc and race_status. This derivation is not the API contract.
 */
export function raceStatusLabel(
  race: Pick<RaceSummary, 'race_status' | 'closing_at_utc'>,
  nowMs: number = Date.now(),
): string {
  if (race.race_status === '中止' || race.race_status === '確定') {
    return race.race_status;
  }
  const closingMs = Date.parse(race.closing_at_utc);
  if (Number.isFinite(closingMs) && nowMs >= closingMs) {
    return '結果待ち';
  }
  return race.race_status;
}

export function sortRacesForList(races: RaceSummary[]): RaceSummary[] {
  return [...races].sort((left, right) => {
    const closingDiff =
      Date.parse(left.closing_at_utc) - Date.parse(right.closing_at_utc);
    if (closingDiff !== 0) {
      return closingDiff;
    }
    if (left.stadium_number !== right.stadium_number) {
      return left.stadium_number - right.stadium_number;
    }
    return left.race_number - right.race_number;
  });
}
