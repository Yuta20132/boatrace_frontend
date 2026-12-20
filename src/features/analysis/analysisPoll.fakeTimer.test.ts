import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ANALYSIS_POLL_INTERVAL_MS,
  ANALYSIS_POLL_MAX,
  analysisPollLimitReached,
  getAnalysisPollCount,
  recordAnalysisPoll,
  resetAnalysisPollCountsForTests,
  shouldPollAnalysis,
} from './analysisPoll';

const running = {
  predictionPublished: true,
  predictionInvalid: false,
  analysisStatus: 'running' as const,
  pollCount: 0,
  deadlineReached: false,
  screenActive: true,
  tabHidden: false,
  asOf: null,
};

describe('commentary polling with fake timers', () => {
  afterEach(() => {
    resetAnalysisPollCountsForTests();
    vi.useRealTimers();
  });

  it('checks every 5 seconds and stops after 12 checks', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-19T11:36:00Z'));
    resetAnalysisPollCountsForTests();

    for (let count = 0; count < ANALYSIS_POLL_MAX; count += 1) {
      expect(
        shouldPollAnalysis({
          ...running,
          pollCount: getAnalysisPollCount('pred_001'),
        }),
      ).toBe(true);
      recordAnalysisPoll('pred_001');
      vi.advanceTimersByTime(ANALYSIS_POLL_INTERVAL_MS);
    }

    expect(getAnalysisPollCount('pred_001')).toBe(12);
    expect(
      shouldPollAnalysis({
        ...running,
        pollCount: getAnalysisPollCount('pred_001'),
      }),
    ).toBe(false);
    expect(
      analysisPollLimitReached('running', getAnalysisPollCount('pred_001')),
    ).toBe(true);
  });

  it('stops on deadline, leaving the screen, hidden tab, or prediction change', () => {
    vi.useFakeTimers();
    expect(shouldPollAnalysis({ ...running, deadlineReached: true })).toBe(
      false,
    );
    expect(shouldPollAnalysis({ ...running, screenActive: false })).toBe(false);
    expect(shouldPollAnalysis({ ...running, tabHidden: true })).toBe(false);
    expect(shouldPollAnalysis({ ...running, predictionInvalid: true })).toBe(
      false,
    );
    expect(
      shouldPollAnalysis({ ...running, predictionPublished: false }),
    ).toBe(false);
  });
});
