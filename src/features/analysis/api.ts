import { apiGet } from '../../api/client';
import type {
  AnalysisData,
  AnalysisObservation,
  AnalysisPayload,
  EvidenceItem,
  EvidenceList,
} from '../../api/types';

export type {
  AnalysisData as Analysis,
  AnalysisObservation,
  AnalysisPayload,
  EvidenceItem,
  EvidenceList,
};

export type AnalysisStatus =
  | 'pending'
  | 'running'
  | 'ready'
  | 'fallback'
  | 'failed';

export function fetchAnalysis(
  predictionId: string,
  asOf: string | null,
  signal?: AbortSignal,
) {
  return apiGet<AnalysisData>(`/predictions/${predictionId}/analysis`, {
    signal,
    searchParams: { as_of: asOf },
  });
}

export function fetchEvidence(
  predictionId: string,
  asOf: string | null,
  signal?: AbortSignal,
) {
  return apiGet<EvidenceList>(`/predictions/${predictionId}/evidence`, {
    signal,
    searchParams: { as_of: asOf },
  });
}

export function isAnalysisGenerating(
  status: string | null | undefined,
): boolean {
  return status === 'pending' || status === 'running';
}

export function isAnalysisReadable(
  status: string | null | undefined,
): boolean {
  return status === 'ready' || status === 'fallback';
}
