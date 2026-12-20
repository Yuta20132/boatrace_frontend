export const scenarios = [
  'before_exhibition',
  'analysis_running',
  'prediction_changed',
  'withdrawn',
  'historical',
  'odds_missing',
  'result_tie',
  'offline',
] as const;

export type ScenarioName = (typeof scenarios)[number];

export const defaultScenario: ScenarioName | 'ready' = 'ready';

export const phase2MockScenarios = [
  'ready',
  'before_exhibition',
  'withdrawn',
  'conditions_unfetched',
  'cancelled',
] as const;

export const phase3MockScenarios = [
  'ready',
  'odds_missing',
  'offline',
] as const;

export const phase4MockScenarios = [
  'ready',
  'analysis_running',
  'analysis_failed',
  'analysis_fallback',
  'evidence_missing',
] as const;

export const phase5MockScenarios = [
  'ready',
  'historical',
  'result_tie',
  'result_confirmed',
] as const;
