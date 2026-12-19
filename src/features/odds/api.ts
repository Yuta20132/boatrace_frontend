import { apiGet } from '../../api/client';

export type OddsSnapshot = {
  items: { combination: number[]; odds: number | null }[];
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
