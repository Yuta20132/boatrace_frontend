import { apiGet } from '../../api/client';
import type { OddsData } from '../../api/types';

export type { OddsData as OddsSnapshot, TrifectaOddsItem as OddsItem } from '../../api/types';

export function fetchOdds(
  raceId: string,
  asOf: string | null,
  signal?: AbortSignal,
) {
  return apiGet<OddsData>(`/races/${raceId}/odds`, {
    signal,
    searchParams: { as_of: asOf },
  });
}
