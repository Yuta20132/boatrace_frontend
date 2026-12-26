import { apiGet } from '../../api/client';
import type {
  RaceDetail,
  RaceSummary,
  Stadium,
} from '../../api/types';

export type {
  RaceConditions,
  RaceDetail,
  RaceEntry,
  RaceInfo,
  RaceSummary,
  RaceWeather,
  Stadium,
} from '../../api/types';

export function fetchStadiums(signal?: AbortSignal) {
  return apiGet<Stadium[]>('/stadiums', { signal });
}

export function fetchRaces(
  date: string,
  stadiumNumber: number | null,
  signal?: AbortSignal,
) {
  return apiGet<RaceSummary[]>('/races', {
    signal,
    searchParams: {
      date,
      stadium_number: stadiumNumber,
    },
  });
}

export function fetchRaceDetail(
  raceId: string,
  asOf: string | null,
  signal?: AbortSignal,
) {
  return apiGet<RaceDetail>(`/races/${raceId}`, {
    signal,
    searchParams: { as_of: asOf },
  });
}
