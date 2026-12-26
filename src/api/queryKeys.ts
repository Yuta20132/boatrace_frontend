type AsOf = string | null;

export const keys = {
  races: (date: string, stadium: number | null) =>
    ['races', date, stadium] as const,
  detail: (raceId: string, at: AsOf) => ['race', raceId, at] as const,
  status: (raceId: string, at: AsOf) =>
    ['prediction-status', raceId, at] as const,
  prediction: (id: string, at: AsOf, limit: number) =>
    ['prediction', id, at, limit] as const,
  analysis: (id: string, at: AsOf) => ['analysis', id, at] as const,
  evidence: (id: string, at: AsOf) => ['evidence', id, at] as const,
  odds: (raceId: string, at: AsOf) => ['odds', raceId, at] as const,
  result: (raceId: string) => ['result', raceId] as const,
  paper: (raceId: string, at: AsOf) => ['paper', raceId, at] as const,
  paperHistory: (
    startDate: string,
    endDate: string,
    strategy: string | null,
    at: AsOf,
  ) => ['paper-history', startDate, endDate, strategy, at] as const,
  racer: (racerNumber: string) => ['racer', racerNumber] as const,
};
