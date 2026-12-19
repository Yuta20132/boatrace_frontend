import { describe, expect, it } from 'vitest';
import {
  ANALYSIS_POLL_INTERVAL_MS,
  ANALYSIS_POLL_MAX,
  analysisPollLimitReached,
  deadlineReached,
  getAnalysisPollCount,
  recordAnalysisPoll,
  resetAnalysisPollCountsForTests,
  shouldPollAnalysis,
} from './analysisPoll';

const base = {
  predictionPublished: true,
  predictionInvalid: false,
  analysisStatus: 'running',
  pollCount: 0,
  deadlineReached: false,
  screenActive: true,
  tabHidden: false,
  asOf: null,
};

describe('analysisPoll', () => {
  it('polls every 5 seconds while commentary is pending or running', () => {
    expect(ANALYSIS_POLL_INTERVAL_MS).toBe(5000);
    expect(shouldPollAnalysis(base)).toBe(true);
    expect(shouldPollAnalysis({ ...base, analysisStatus: 'pending' })).toBe(true);
    expect(shouldPollAnalysis({ ...base, analysisStatus: 'ready' })).toBe(false);
  });

  it('does not poll commentary when the prediction is unpublished', () => {
    expect(
      shouldPollAnalysis({ ...base, predictionPublished: false }),
    ).toBe(false);
  });

  it('stops after 12 checks without treating the limit as failure', () => {
    expect(ANALYSIS_POLL_MAX).toBe(12);
    expect(shouldPollAnalysis({ ...base, pollCount: 11 })).toBe(true);
    expect(shouldPollAnalysis({ ...base, pollCount: 12 })).toBe(false);
    expect(analysisPollLimitReached('running', 12)).toBe(true);
    expect(analysisPollLimitReached('failed', 12)).toBe(false);
  });

  it('keeps the count per prediction id', () => {
    resetAnalysisPollCountsForTests();
    expect(recordAnalysisPoll('pred_001')).toBe(1);
    expect(recordAnalysisPoll('pred_001')).toBe(2);
    expect(recordAnalysisPoll('pred_002')).toBe(1);
    expect(getAnalysisPollCount('pred_001')).toBe(2);
  });

  it('stops on deadline, leaving the screen, hidden tab, or invalidation', () => {
    expect(
      deadlineReached('2026-12-19T11:40:00Z', Date.parse('2026-12-19T11:40:00Z')),
    ).toBe(true);
    expect(shouldPollAnalysis({ ...base, deadlineReached: true })).toBe(false);
    expect(shouldPollAnalysis({ ...base, screenActive: false })).toBe(false);
    expect(shouldPollAnalysis({ ...base, tabHidden: true })).toBe(false);
    expect(shouldPollAnalysis({ ...base, predictionInvalid: true })).toBe(false);
    expect(shouldPollAnalysis({ ...base, asOf: '2026-12-19T11:36:00Z' })).toBe(
      false,
    );
  });
});
