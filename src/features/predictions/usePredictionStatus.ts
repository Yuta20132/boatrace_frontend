import { useQuery } from '@tanstack/react-query';
import { keys } from '../../api/queryKeys';
import { PREDICTION_STATUS_POLL_INTERVAL_MS } from '../../lib/liveUpdates';
import { fetchPredictionStatus } from './api';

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
    queryFn: ({ signal }) => fetchPredictionStatus(raceId, asOf, signal),
    enabled: Boolean(raceId) && options.enabled,
    refetchInterval: options.poll ? PREDICTION_STATUS_POLL_INTERVAL_MS : false,
    refetchIntervalInBackground: false,
  });
}
