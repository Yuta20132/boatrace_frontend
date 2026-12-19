export const ANALYSIS_POLL_INTERVAL_MS = 5_000;
export const ANALYSIS_POLL_MAX = 12;

const pollCounts = new Map<string, number>();

export function getAnalysisPollCount(predictionId: string): number {
  return pollCounts.get(predictionId) ?? 0;
}

export function recordAnalysisPoll(predictionId: string): number {
  const next = getAnalysisPollCount(predictionId) + 1;
  pollCounts.set(predictionId, next);
  return next;
}

export function clearAnalysisPollCount(predictionId: string): void {
  pollCounts.delete(predictionId);
}

export function resetAnalysisPollCountsForTests(): void {
  pollCounts.clear();
}

export function deadlineReached(
  closingAtUtc: string | null | undefined,
  nowMs: number = Date.now(),
): boolean {
  if (!closingAtUtc) {
    return false;
  }
  const closingMs = Date.parse(closingAtUtc);
  return Number.isFinite(closingMs) && nowMs >= closingMs;
}

export type AnalysisPollInput = {
  predictionPublished: boolean;
  predictionInvalid: boolean;
  analysisStatus: string | null | undefined;
  pollCount: number;
  deadlineReached: boolean;
  screenActive: boolean;
  tabHidden: boolean;
  asOf: string | null;
};

export function shouldPollAnalysis(input: AnalysisPollInput): boolean {
  if (!input.predictionPublished) {
    return false;
  }
  if (input.predictionInvalid) {
    return false;
  }
  if (input.asOf) {
    return false;
  }
  if (input.deadlineReached) {
    return false;
  }
  if (!input.screenActive || input.tabHidden) {
    return false;
  }
  if (input.pollCount >= ANALYSIS_POLL_MAX) {
    return false;
  }
  return input.analysisStatus === 'pending' || input.analysisStatus === 'running';
}

export function analysisPollLimitReached(
  analysisStatus: string | null | undefined,
  pollCount: number,
): boolean {
  return (
    (analysisStatus === 'pending' || analysisStatus === 'running') &&
    pollCount >= ANALYSIS_POLL_MAX
  );
}
