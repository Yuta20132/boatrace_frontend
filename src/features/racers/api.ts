import { apiGet } from '../../api/client';

/**
 * Provisional mock race row for a racer page. The frontend design document
 * does not specify a racer screen or racer API. These keys are not the API
 * contract.
 */
export type ProvisionalRacerRace = {
  race_id: string;
  meeting_date_provisional: string;
  stadium_number: number;
  stadium_name: string;
  race_number: number;
};

/**
 * Provisional mock racer payload. Only racer_name, racer_number, and the
 * races that racer entered are shown. This is not the API contract.
 */
export type ProvisionalRacer = {
  racer_name: string;
  racer_number: string;
  races_provisional: ProvisionalRacerRace[];
};

export function fetchRacer(racerNumber: string, signal?: AbortSignal) {
  return apiGet<ProvisionalRacer>(`/racers/${racerNumber}`, { signal });
}
