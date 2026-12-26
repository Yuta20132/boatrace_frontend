import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  analysisForScenario,
  resetAnalysisRunningCounter,
} from './analysisFixtures';
import { mockClosingAtUtc, raceDetailForScenario } from './raceFixtures';

describe('analysis mocks', () => {
  beforeEach(() => {
    resetAnalysisRunningCounter();
    vi.useRealTimers();
  });

  it('returns running twice and ready on the third analysis_running check', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-20T00:00:00Z'));

    expect(analysisForScenario('analysis_running', 'pred_001')?.status).toBe(
      'running',
    );
    vi.setSystemTime(new Date('2026-12-20T00:00:05Z'));
    expect(analysisForScenario('analysis_running', 'pred_001')?.status).toBe(
      'running',
    );
    vi.setSystemTime(new Date('2026-12-20T00:00:10Z'));
    expect(analysisForScenario('analysis_running', 'pred_001')?.status).toBe(
      'ready',
    );
  });

  it('keeps analysis_running generating on the race detail payload', () => {
    expect(raceDetailForScenario('analysis_running').analysis?.status).toBe(
      'running',
    );
    expect(raceDetailForScenario('analysis_failed').analysis?.status).toBe(
      'failed',
    );
    expect(raceDetailForScenario('analysis_fallback').analysis?.status).toBe(
      'fallback',
    );
    expect(
      raceDetailForScenario('evidence_missing').analysis?.payload
        ?.observations?.[0]?.evidence_ids,
    ).toEqual(['ev_missing']);
  });

  it('keeps the mock race open at 20:40 JST', () => {
    expect(mockClosingAtUtc(new Date('2026-12-20T10:00:00Z'))).toBe(
      '2026-12-20T11:40:00.000Z',
    );
    expect(mockClosingAtUtc(new Date('2026-12-20T12:00:00Z'))).toBe(
      '2026-12-21T11:40:00.000Z',
    );
  });
});
