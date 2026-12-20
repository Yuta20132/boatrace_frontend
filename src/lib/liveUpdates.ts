import { deadlineReached } from '../features/analysis/analysisPoll';

/**
 * Design proposal: check prediction status every 15 seconds.
 * The assignment keeps this interval while the latest view is open and
 * before the deadline, including after the prediction is ready so a new
 * prediction_id can be noticed.
 */
export const PREDICTION_STATUS_POLL_INTERVAL_MS = 15_000;

/** Design proposal: refetch a ready race detail every 30 seconds. */
export const READY_DETAIL_REFETCH_INTERVAL_MS = 30_000;

export type LiveUpdateInput = {
  asOf: string | null;
  tabHidden: boolean;
  screenActive: boolean;
  closingAtUtc: string | null | undefined;
  nowMs?: number;
};

export function liveUpdatesAllowed(input: LiveUpdateInput): boolean {
  if (input.asOf) {
    return false;
  }
  if (input.tabHidden || !input.screenActive) {
    return false;
  }
  return !deadlineReached(input.closingAtUtc, input.nowMs);
}

export function shouldPollPredictionStatus(
  input: LiveUpdateInput & { predictionStatus: string | null },
): boolean {
  return (
    liveUpdatesAllowed(input) &&
    (input.predictionStatus === 'pending' || input.predictionStatus === 'ready')
  );
}

export function shouldRefetchReadyDetail(
  input: LiveUpdateInput & { predictionStatus: string | null },
): boolean {
  return liveUpdatesAllowed(input) && input.predictionStatus === 'ready';
}
