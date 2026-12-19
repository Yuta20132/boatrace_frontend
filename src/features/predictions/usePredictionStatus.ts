import { useQuery } from '@tanstack/react-query';
import { apiGet } from '../../api/client';
import { keys } from '../../api/queryKeys';

type PredictionStatus = {
  prediction_id: string | null;
  prediction_status: string;
};

export function usePredictionStatus(raceId: string, asOf: string | null) {
  return useQuery({
    queryKey: keys.status(raceId, asOf),
    queryFn: ({ signal }) =>
      apiGet<PredictionStatus>(`/races/${raceId}/predictions`, {
        signal,
        searchParams: { as_of: asOf },
      }),
    enabled: Boolean(raceId),
  });
}
