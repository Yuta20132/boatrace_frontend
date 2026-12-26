import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  currentPredictionChangedId,
  PREDICTION_CHANGED_SWITCH_AFTER_MS,
  resetPredictionChangedState,
  touchPredictionChangedVisit,
} from './predictionChanged';
import { raceDetailForScenario } from './raceFixtures';

describe('prediction_changed mock', () => {
  afterEach(() => {
    resetPredictionChangedState();
    vi.useRealTimers();
  });

  it('switches from pred_001 to pred_002 after the visit delay', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-21T00:00:00Z'));
    touchPredictionChangedVisit();
    expect(currentPredictionChangedId()).toBe('pred_001');
    expect(
      raceDetailForScenario('prediction_changed').prediction?.prediction_id,
    ).toBe('pred_001');

    vi.setSystemTime(
      new Date(Date.now() + PREDICTION_CHANGED_SWITCH_AFTER_MS),
    );
    expect(currentPredictionChangedId()).toBe('pred_002');
    expect(
      raceDetailForScenario('prediction_changed').prediction?.prediction_id,
    ).toBe('pred_002');
  });
});
