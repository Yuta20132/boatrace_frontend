import { apiGet } from '../../api/client';
import type { ResultData } from '../../api/types';

export type { EntryResult, PayoutItem, ResultData as RaceResult } from '../../api/types';

export function fetchRaceResult(raceId: string, signal?: AbortSignal) {
  return apiGet<ResultData>(`/races/${raceId}/result`, { signal });
}
