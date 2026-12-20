import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { keys } from '../../api/queryKeys';
import {
  shouldPollPredictionStatus,
  shouldRefetchReadyDetail,
} from '../../lib/liveUpdates';
import { useDeadlineReached } from '../../lib/useDeadlineReached';
import { useTabHidden } from '../../lib/useTabHidden';
import { usePredictionStatus } from '../predictions/usePredictionStatus';

type UseRaceLiveUpdatesOptions = {
  raceId: string;
  asOf: string | null;
  closingAtUtc: string | null;
  predictionStatus: string | null;
  predictionId: string | null;
  scenario: string | null;
  screenActive: boolean;
};

export function useRaceLiveUpdates({
  raceId,
  asOf,
  closingAtUtc,
  predictionStatus,
  predictionId,
  scenario,
  screenActive,
}: UseRaceLiveUpdatesOptions) {
  const queryClient = useQueryClient();
  const tabHidden = useTabHidden();
  const closed = useDeadlineReached(closingAtUtc);
  const liveInput = {
    asOf,
    tabHidden,
    screenActive,
    closingAtUtc,
  };
  const pollStatus = shouldPollPredictionStatus({
    ...liveInput,
    predictionStatus,
  });
  const refetchReady = shouldRefetchReadyDetail({
    ...liveInput,
    predictionStatus,
  });

  const statusQuery = usePredictionStatus(raceId, asOf, {
    enabled: pollStatus,
    poll: pollStatus,
    scenario,
  });

  const wasHidden = useRef(tabHidden);
  const previousStatus = useRef({
    predictionId,
    predictionStatus,
  });

  useEffect(() => {
    previousStatus.current = { predictionId, predictionStatus };
  }, [predictionId, predictionStatus]);

  useEffect(() => {
    const nextId = statusQuery.data?.data.prediction_id ?? null;
    const nextStatus = statusQuery.data?.data.prediction_status ?? null;
    if (!nextStatus) {
      return;
    }
    if (
      nextId !== previousStatus.current.predictionId ||
      nextStatus !== previousStatus.current.predictionStatus
    ) {
      previousStatus.current = {
        predictionId: nextId,
        predictionStatus: nextStatus,
      };
      void queryClient.invalidateQueries({
        queryKey: [...keys.detail(raceId, asOf), scenario],
      });
    }
  }, [asOf, queryClient, raceId, scenario, statusQuery.data]);

  useEffect(() => {
    if (wasHidden.current && !tabHidden && !asOf && screenActive && raceId) {
      void queryClient.invalidateQueries({
        queryKey: [...keys.detail(raceId, asOf), scenario],
      });
      if (predictionStatus === 'pending' || predictionStatus === 'ready') {
        void queryClient.invalidateQueries({
          queryKey: [...keys.status(raceId, asOf), scenario],
        });
      }
    }
    wasHidden.current = tabHidden;
  }, [
    asOf,
    predictionStatus,
    queryClient,
    raceId,
    scenario,
    screenActive,
    tabHidden,
  ]);

  return {
    tabHidden,
    deadlineReached: closed,
    statusQuery,
    pollStatus,
    refetchReady,
  };
}
