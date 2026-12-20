/**
 * Mock-only timing for the prediction_changed scenario. After the first
 * latest detail of a visit, the current prediction becomes pred_002.
 * A later analysis response for pred_001 is delayed so the screen can
 * ignore it. These timings are not the API contract.
 *
 * The mock worker resets on a full page load. Status and detail polling
 * must not restart the visit clock.
 */
export const PREDICTION_CHANGED_SWITCH_AFTER_MS = 4_000;
export const PRED_001_DELAYED_ANALYSIS_MS = 6_000;
export const PRED_001_STALE_SUMMARY = '古い予測の解説。';
export const PRED_002_SUMMARY = '新しい予測の解説。';

let startedAtMs = 0;

export function resetPredictionChangedState(): void {
  startedAtMs = 0;
}

export function touchPredictionChangedVisit(nowMs: number = Date.now()): void {
  if (!startedAtMs) {
    startedAtMs = nowMs;
  }
}

export function currentPredictionChangedId(nowMs: number = Date.now()): string {
  if (!startedAtMs) {
    touchPredictionChangedVisit(nowMs);
  }
  return nowMs - startedAtMs >= PREDICTION_CHANGED_SWITCH_AFTER_MS
    ? 'pred_002'
    : 'pred_001';
}
