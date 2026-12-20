import { apiGet } from '../../api/client';

export type Stadium = {
  stadium_number: number;
  name: string;
};

export type RaceSummary = {
  race_id: string;
  stadium_number: number;
  stadium_name: string;
  race_number: number;
  closing_at_utc: string;
  race_status: string;
  prediction_status: string;
};

export type RaceEntry = {
  entry_number: number;
  racer_name: string;
  racer_number: string;
  average_st: number | null;
  exhibition_st: number | null;
  exhibition_course: number | null;
  exhibition_time_sec: number | null;
  /**
   * Provisional mock flag. The frontend design document does not name a
   * withdrawn field, so this is not the API contract.
   */
  withdrawn_provisional?: boolean | null;
};

/**
 * Provisional mock flags. The frontend design document distinguishes
 * cancelled, stabilizer, and entry-fixed conditions, but it does not name
 * the response fields. These keys are not the API contract.
 */
export type ProvisionalRaceConditions = {
  cancelled?: boolean | null;
  stabilizer?: boolean | null;
  entry_fixed?: boolean | null;
};

export type RaceWeather = {
  wind_speed_mps: number | null;
  wave_height_cm: number | null;
  water_temperature_c: number | null;
};

export type RaceDetail = RaceSummary & {
  prediction_id: string | null;
  entries: RaceEntry[];
  weather: RaceWeather;
  conditions_provisional?: ProvisionalRaceConditions | null;
  prediction: {
    prediction_id: string;
    trifectas: { combination: number[]; probability: number }[];
    first_place_probabilities: number[];
  } | null;
  analysis: {
    prediction_id: string | null;
    status: string;
    payload: {
      summary: string;
      observations: { text: string; evidence_ids: string[] }[];
      limitations: string[];
    } | null;
  } | null;
  /**
   * Provisional mock warnings. The frontend design document says unavailable
   * predictions show a reason from warnings, but it does not name the
   * response shape. These strings are not the API contract.
   */
  warnings_provisional?: string[] | null;
};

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
