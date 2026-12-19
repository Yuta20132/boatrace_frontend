import { apiGet } from '../../api/client';

export type AnalysisStatus =
  | 'pending'
  | 'running'
  | 'ready'
  | 'fallback'
  | 'failed';

/**
 * Provisional commentary observation. The frontend design document names
 * observations and evidence_ids, but the missing agent design document
 * has not confirmed the object keys. This shape is not the API contract.
 */
export type AnalysisObservation = {
  text: string;
  evidence_ids: string[];
};

/**
 * Provisional commentary payload. summary, observations, and limitations
 * are named in the frontend design document. The envelope around them is
 * not confirmed and is not the API contract.
 */
export type AnalysisPayload = {
  summary: string;
  observations: AnalysisObservation[];
  limitations: string[];
};

/**
 * Provisional analysis response. Status names come from the frontend
 * design document. prediction_id is included so a late response can be
 * ignored. These keys are not the API contract.
 */
export type Analysis = {
  prediction_id: string | null;
  status: AnalysisStatus | string;
  payload: AnalysisPayload | null;
};

/**
 * Provisional evidence item. The frontend design document lists these
 * keys as a proposal to check when OpenAPI is fixed. They are not the
 * API contract.
 */
export type EvidenceItem = {
  evidence_id: string;
  metric: string;
  entry_number: number;
  value: number | string | null;
  unit: string | null;
  available_at_utc: string | null;
};

export function fetchAnalysis(
  predictionId: string,
  asOf: string | null,
  signal?: AbortSignal,
) {
  return apiGet<Analysis | null>(`/predictions/${predictionId}/analysis`, {
    signal,
    searchParams: { as_of: asOf },
  });
}

export function fetchEvidence(
  predictionId: string,
  asOf: string | null,
  signal?: AbortSignal,
) {
  return apiGet<EvidenceItem[]>(`/predictions/${predictionId}/evidence`, {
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
