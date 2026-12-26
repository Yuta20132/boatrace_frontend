import type { Analysis, AnalysisPayload, EvidenceItem } from '../features/analysis/api';
import {
  PRED_001_STALE_SUMMARY,
  PRED_002_SUMMARY,
} from './predictionChanged';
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
    source_table: 'entry_previews',
    fetch_id: '900101',
    available_at_utc: '2026-12-19T11:20:00Z',
  },
];

export const pred002AnalysisPayload: AnalysisPayload = {
  summary: PRED_002_SUMMARY,
  observations: [
    {
      text: '新しい予測に対応する展示根拠。',
      evidence_ids: ['ev_002'],
    },
  ],
  limitations: ['本番進入は未確定。'],
};

export const pred001StaleAnalysisPayload: AnalysisPayload = {
  summary: PRED_001_STALE_SUMMARY,
  observations: [
    {
      text: '古い予測の解説は新しい予測へ混ぜない。',
      evidence_ids: ['ev_001'],
    },
  ],
  limitations: ['この解説は pred_001 用。'],
};

export const pred002Evidence: EvidenceItem[] = [
  {
    evidence_id: 'ev_002',
    metric: 'exhibition_time_sec',
    entry_number: 1,
    value: 6.7,
    unit: 'sec',
    source_table: 'entry_previews',
    fetch_id: '900102',
    available_at_utc: '2026-12-19T11:21:00Z',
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

  if (scenario === 'prediction_changed') {
    if (predictionId === 'pred_002') {
      return {
        prediction_id: 'pred_002',
        status: 'ready',
        payload: pred002AnalysisPayload,
      };
    }
    return {
      prediction_id: 'pred_001',
      status: 'ready',
      payload: pred001StaleAnalysisPayload,
    };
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

export function evidenceForScenario(
  scenario: MockScenario,
  predictionId: string = 'pred_001',
): EvidenceItem[] {
  if (scenario === 'prediction_changed' && predictionId === 'pred_002') {
    return pred002Evidence;
  }
  if (scenario === 'evidence_missing') {
    return readyEvidence;
  }
  return readyEvidence;
}
