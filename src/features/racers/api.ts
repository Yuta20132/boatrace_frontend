import { apiGet } from '../../api/client';
import type { components } from '../../api/generated/schema';

export type RacerDetail = components['schemas']['RacerDetail'];
export type RacerRace = components['schemas']['RacerRace'];

export function fetchRacer(racerNumber: string, signal?: AbortSignal) {
  return apiGet<RacerDetail>(`/racers/${racerNumber}`, { signal });
}
