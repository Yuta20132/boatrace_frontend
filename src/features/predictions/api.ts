import { apiGet } from '../../api/client';
import type { PredictionDetail, PredictionSummary } from '../../api/types';

export type { PredictionDetail as Prediction, PredictionSummary };

export function fetchPredictionStatus(
  raceId: string,
  asOf: string | null,
  signal?: AbortSignal,
) {
  return apiGet<PredictionSummary>(`/races/${raceId}/predictions`, {
    signal,
    searchParams: { as_of: asOf },
  });
}

export function fetchPrediction(
  predictionId: string,
  limit: number,
  asOf: string | null,
  signal?: AbortSignal,
) {
  return apiGet<PredictionDetail>(`/predictions/${predictionId}`, {
    signal,
    searchParams: { limit, as_of: asOf },
  });
}
