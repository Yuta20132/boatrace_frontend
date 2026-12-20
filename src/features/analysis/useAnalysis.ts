import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { keys } from '../../api/queryKeys';
import { useDeadlineReached } from '../../lib/useDeadlineReached';
import { useTabHidden } from '../../lib/useTabHidden';
import { fetchAnalysis, isAnalysisGenerating } from './api';
import {
  ANALYSIS_POLL_INTERVAL_MS,
  analysisPollLimitReached,
  getAnalysisPollCount,
  recordAnalysisPoll,
  shouldPollAnalysis,
} from './analysisPoll';

type UseAnalysisOptions = {
  predictionId: string | null;
  predictionPublished: boolean;
  predictionInvalid: boolean;
  asOf: string | null;
  closingAtUtc: string | null;
  detailAnalysisStatus: string | null;
  scenario: string | null;
};

export function useAnalysis({
  predictionId,
  predictionPublished,
  predictionInvalid,
  asOf,
  closingAtUtc,
  detailAnalysisStatus,
  scenario,
}: UseAnalysisOptions) {
  const tabHidden = useTabHidden();
  const closed = useDeadlineReached(closingAtUtc);
  const pollEnabled =
    Boolean(predictionId) &&
    predictionPublished &&
    !predictionInvalid &&
    !closed &&
    !asOf &&
    isAnalysisGenerating(detailAnalysisStatus);
  const pastSnapshotEnabled =
    Boolean(predictionId) &&
    predictionPublished &&
    !predictionInvalid &&
    Boolean(asOf);

  const query = useQuery({
    queryKey: [...keys.analysis(predictionId ?? '', asOf), scenario],
    queryFn: async ({ signal }) => {
      const response = await fetchAnalysis(predictionId ?? '', asOf, signal);
      if (predictionId && !asOf) {
        recordAnalysisPoll(predictionId);
      }
      return response;
    },
    enabled: pollEnabled || pastSnapshotEnabled,
    refetchInterval: (current) => {
      const status =
        current.state.data?.data?.status ?? detailAnalysisStatus ?? null;
      const count = predictionId ? getAnalysisPollCount(predictionId) : 0;
      if (asOf) {
        return false;
      }
      return shouldPollAnalysis({
        predictionPublished,
        predictionInvalid,
        analysisStatus: status,
        pollCount: count,
        deadlineReached: closed,
        screenActive: true,
        tabHidden,
        asOf,
      })
        ? ANALYSIS_POLL_INTERVAL_MS
        : false;
    },
    refetchIntervalInBackground: false,
  });

  const polled = query.data?.data ?? null;
  const mismatched =
    Boolean(polled?.prediction_id) &&
    Boolean(predictionId) &&
    polled?.prediction_id !== predictionId;
  const analysis = mismatched ? null : polled;
  const status = analysis?.status ?? detailAnalysisStatus;
  const pollCount = predictionId ? getAnalysisPollCount(predictionId) : 0;
  const wasHidden = useRef(tabHidden);

  useEffect(() => {
    if (wasHidden.current && !tabHidden && pollEnabled && predictionId) {
      void query.refetch();
    }
    wasHidden.current = tabHidden;
  }, [pollEnabled, predictionId, query, tabHidden]);

  return {
    ...query,
    analysis,
    status,
    pollCount,
    limitReached: analysisPollLimitReached(status, pollCount),
    pollEnabled,
  };
}
