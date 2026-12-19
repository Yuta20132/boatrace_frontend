import { apiGet } from '../../api/client';

/**
 * Odds snapshot keys are a frontend proposal from the design document:
 * data.items with combination and odds, plus source_updated_at_utc,
 * fetch time, and is_closing. They stay provisional until OpenAPI is
 * fixed and are not the API contract.
 */
export type OddsItem = {
  combination: number[] | string;
  odds: number | null;
};

export type OddsSnapshot = {
  items: OddsItem[];
  source_updated_at_utc: string | null;
  fetched_at_utc: string | null;
  is_closing: boolean;
};

export function fetchOdds(
  raceId: string,
  asOf: string | null,
  predictionAtUtc: string | null,
  signal?: AbortSignal,
) {
  return apiGet<OddsSnapshot>(`/races/${raceId}/odds`, {
    signal,
    searchParams: {
      as_of: asOf,
      prediction_at_utc: predictionAtUtc,
    },
  });
}
