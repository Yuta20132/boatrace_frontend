import { describe, expect, it } from 'vitest';
import {
  PREDICTION_STATUS_POLL_INTERVAL_MS,
  READY_DETAIL_REFETCH_INTERVAL_MS,
  shouldPollPredictionStatus,
  shouldRefetchReadyDetail,
} from './liveUpdates';

const live = {
  asOf: null,
  tabHidden: false,
  screenActive: true,
  closingAtUtc: '2026-12-19T11:40:00.000Z',
  nowMs: Date.parse('2026-12-19T11:36:00.000Z'),
};

describe('liveUpdates', () => {
  it('uses the design proposal intervals', () => {
    expect(PREDICTION_STATUS_POLL_INTERVAL_MS).toBe(15_000);
    expect(READY_DETAIL_REFETCH_INTERVAL_MS).toBe(30_000);
  });

  it('polls prediction status while latest and before deadline', () => {
    expect(
      shouldPollPredictionStatus({ ...live, predictionStatus: 'pending' }),
    ).toBe(true);
    expect(
      shouldPollPredictionStatus({ ...live, predictionStatus: 'ready' }),
    ).toBe(true);
    expect(
      shouldPollPredictionStatus({ ...live, predictionStatus: 'unavailable' }),
    ).toBe(false);
    expect(
      shouldPollPredictionStatus({
        ...live,
        predictionStatus: 'pending',
        asOf: '2026-12-19T11:36:00Z',
      }),
    ).toBe(false);
    expect(
      shouldPollPredictionStatus({
        ...live,
        predictionStatus: 'pending',
        tabHidden: true,
      }),
    ).toBe(false);
    expect(
      shouldPollPredictionStatus({
        ...live,
        predictionStatus: 'pending',
        nowMs: Date.parse('2026-12-19T11:40:00.000Z'),
      }),
    ).toBe(false);
  });

  it('refetches a ready detail every 30 seconds until deadline, leave, past view, or hidden tab', () => {
    expect(
      shouldRefetchReadyDetail({ ...live, predictionStatus: 'ready' }),
    ).toBe(true);
    expect(
      shouldRefetchReadyDetail({ ...live, predictionStatus: 'pending' }),
    ).toBe(false);
    expect(
      shouldRefetchReadyDetail({
        ...live,
        predictionStatus: 'ready',
        screenActive: false,
      }),
    ).toBe(false);
  });
});
