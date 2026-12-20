const lastSuccessAt = new Map<string, number>();
const REFRESH_FAIL_GRACE_MS = 1_500;

export function resetRefreshFailCounts(): void {
  lastSuccessAt.clear();
}

/**
 * Mock-only: the first success for a key is returned, later calls fail
 * after a short grace period so React StrictMode double fetch still
 * succeeds. Used to show previous values after a 503. Not the API contract.
 */
export function shouldFailRefresh(
  key: string,
  nowMs: number = Date.now(),
): boolean {
  const previous = lastSuccessAt.get(key);
  if (previous === undefined || nowMs - previous < REFRESH_FAIL_GRACE_MS) {
    lastSuccessAt.set(key, previous ?? nowMs);
    return false;
  }
  return true;
}
