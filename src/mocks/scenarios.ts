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
