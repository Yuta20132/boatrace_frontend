import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { keys } from '../../api/queryKeys';
import { fetchAnalysis, isAnalysisGenerating } from './api';
import {
  ANALYSIS_POLL_INTERVAL_MS,
  analysisPollLimitReached,
  deadlineReached,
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

function useTabHidden(): boolean {
  const [hidden, setHidden] = useState(
    typeof document === 'undefined' ? false : document.hidden,
  );

  useEffect(() => {
    function onVisibilityChange() {
      setHidden(document.hidden);
    }
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  return hidden;
}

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
  const [, setDeadlineTick] = useState(0);
  const closed = deadlineReached(closingAtUtc);

  useEffect(() => {
    if (!closingAtUtc) {
      return;
    }
    const remainingMs = Date.parse(closingAtUtc) - Date.now();
    if (!Number.isFinite(remainingMs) || remainingMs <= 0) {
      return;
    }
    const timer = window.setTimeout(() => {
      setDeadlineTick((value) => value + 1);
    }, remainingMs);
    return () => {
      window.clearTimeout(timer);
    };
  }, [closingAtUtc]);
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
