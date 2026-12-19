import { apiGet } from '../../api/client';

export type Prediction = {
  race_id: string;
  prediction_id: string;
  run_id: string;
  prediction_at_utc: string;
  published_at_utc: string;
  first_place_probabilities: number[];
  trifectas: { combination: number[]; probability: number }[];
};

export function fetchPrediction(
  predictionId: string,
  limit: number,
  asOf: string | null,
  signal?: AbortSignal,
) {
  return apiGet<Prediction>(`/predictions/${predictionId}`, {
    signal,
    searchParams: { limit, as_of: asOf },
  });
}
