import { useQuery } from '@tanstack/react-query';
import { apiGet } from '../../api/client';
import { keys } from '../../api/queryKeys';
import { PREDICTION_STATUS_POLL_INTERVAL_MS } from '../../lib/liveUpdates';

type PredictionStatus = {
  prediction_id: string | null;
  prediction_status: string;
};

type UsePredictionStatusOptions = {
  enabled: boolean;
  poll: boolean;
  scenario: string | null;
};

export function usePredictionStatus(
  raceId: string,
  asOf: string | null,
  options: UsePredictionStatusOptions,
) {
  return useQuery({
    queryKey: [...keys.status(raceId, asOf), options.scenario],
    queryFn: ({ signal }) =>
      apiGet<PredictionStatus>(`/races/${raceId}/predictions`, {
        signal,
        searchParams: { as_of: asOf },
      }),
    enabled: Boolean(raceId) && options.enabled,
    refetchInterval: options.poll ? PREDICTION_STATUS_POLL_INTERVAL_MS : false,
    refetchIntervalInBackground: false,
  });
}
