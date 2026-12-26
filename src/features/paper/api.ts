import { apiGet, apiGetJson } from '../../api/client';
import type {
  PaperHistory,
  PaperPrediction,
  PaperStrategy,
} from '../../api/types';

export type {
  PaperAction,
  PaperDecision,
  PaperEntry,
  PaperFamily,
  PaperHistory,
  PaperPrediction,
  PaperStrategy,
  PaperTotals,
} from '../../api/types';

export function fetchPaperPredictions(
  raceId: string,
  asOf: string | null,
  signal?: AbortSignal,
  limit = 5,
) {
  return apiGet<PaperPrediction[]>(`/races/${raceId}/paper-predictions`, {
    signal,
    searchParams: { as_of: asOf, limit },
  });
}

export function fetchPaperHistory(
  startDate: string,
  endDate: string,
  strategy: PaperStrategy | null,
  asOf: string | null,
  signal?: AbortSignal,
) {
  return apiGetJson<PaperHistory>('/paper/history', {
    signal,
    searchParams: {
      start_date: startDate,
      end_date: endDate,
      strategy,
      as_of: asOf,
    },
  });
}
