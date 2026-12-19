import { apiGet } from '../../api/client';

/**
 * Confirmed-result keys are a frontend proposal from the design document:
 * data.status, entries, payouts, and refund_entries. Inner field names are
 * unnamed there, so these keys stay provisional and are not the API contract.
 */
export type ProvisionalResultEntry = {
  entry_number: number;
  finish_place_provisional: number | null;
  race_st_provisional: number | null;
  winning_move_provisional: string | null;
};

export type ProvisionalPayout = {
  combination_provisional: number[];
  amount_provisional: number | null;
};

export type RaceResult = {
  status: string;
  entries: ProvisionalResultEntry[];
  payouts: ProvisionalPayout[];
  refund_entries: number[];
};

export function fetchRaceResult(raceId: string, signal?: AbortSignal) {
  return apiGet<RaceResult>(`/races/${raceId}/result`, { signal });
}
