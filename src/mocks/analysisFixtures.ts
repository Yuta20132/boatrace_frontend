import type { Analysis, AnalysisPayload, EvidenceItem } from '../features/analysis/api';
import type { MockScenario } from './raceFixtures';

export const readyAnalysisPayload: AnalysisPayload = {
  summary: '1号艇の1着確率が高い。',
  observations: [
    {
      text: '展示タイムは1号艇が速い。',
      evidence_ids: ['ev_001'],
    },
  ],
  limitations: ['本番進入は未確定。'],
};

export const missingEvidencePayload: AnalysisPayload = {
  summary: '1号艇の1着確率が高い。',
  observations: [
    {
      text: '欠測の展示根拠を参照する。',
      evidence_ids: ['ev_missing'],
    },
  ],
  limitations: ['本番進入は未確定。'],
};

export const readyEvidence: EvidenceItem[] = [
  {
    evidence_id: 'ev_001',
    metric: 'exhibition_time_sec',
    entry_number: 1,
    value: 6.72,
    unit: 'sec',
    available_at_utc: '2026-12-19T11:20:00Z',
  },
];

const ANALYSIS_RUNNING_DEBOUNCE_MS = 1_000;

let analysisRunningCalls = 0;
let analysisRunningLastCountedAt = 0;

export function resetAnalysisRunningCounter(): void {
  analysisRunningCalls = 0;
  analysisRunningLastCountedAt = 0;
}

export function analysisForScenario(
  scenario: MockScenario,
  predictionId: string,
): Analysis | null {
  if (scenario === 'before_exhibition' || scenario === 'withdrawn' || scenario === 'cancelled') {
    return null;
  }

  if (scenario === 'analysis_running') {
    const now = Date.now();
    if (
      analysisRunningCalls === 0 ||
      now - analysisRunningLastCountedAt >= ANALYSIS_RUNNING_DEBOUNCE_MS
    ) {
      analysisRunningCalls += 1;
      analysisRunningLastCountedAt = now;
    }
    if (analysisRunningCalls <= 2) {
      return {
        prediction_id: predictionId,
        status: 'running',
        payload: null,
      };
    }
    return {
      prediction_id: predictionId,
      status: 'ready',
      payload: readyAnalysisPayload,
    };
  }

  if (scenario === 'analysis_failed') {
    return {
      prediction_id: predictionId,
      status: 'failed',
      payload: null,
    };
  }

  if (scenario === 'analysis_fallback') {
    return {
      prediction_id: predictionId,
      status: 'fallback',
      payload: readyAnalysisPayload,
    };
  }

  if (scenario === 'evidence_missing') {
    return {
      prediction_id: predictionId,
      status: 'ready',
      payload: missingEvidencePayload,
    };
  }

  return {
    prediction_id: predictionId,
    status: 'ready',
    payload: readyAnalysisPayload,
  };
}

export function detailAnalysisForScenario(
  scenario: MockScenario,
  predictionId: string | null,
): Analysis | null {
  if (!predictionId) {
    return null;
  }
  if (scenario === 'analysis_running') {
    return {
      prediction_id: predictionId,
      status: 'running',
      payload: null,
    };
  }
  return analysisForScenario(scenario, predictionId);
}

export function evidenceForScenario(scenario: MockScenario): EvidenceItem[] {
  if (scenario === 'evidence_missing') {
    return readyEvidence;
  }
  return readyEvidence;
}
