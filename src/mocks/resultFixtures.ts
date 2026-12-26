import type { RaceResult } from '../features/results/api';

export const pendingResult: RaceResult = {
  race_id: '48201',
  status: 'pending',
  entries: [],
  payouts: [],
  refund_entries: [],
  winning_technique: null,
  confirmed_at_utc: null,
};

export const confirmedResult: RaceResult = {
  race_id: '48201',
  status: 'confirmed',
  winning_technique: '逃げ',
  confirmed_at_utc: '2026-12-19T12:00:00Z',
  entries: [
    { entry_number: 1, finish_order: 1, race_time_sec: 108.6, start_timing: 0.12, course: 1, status_code: null },
    { entry_number: 3, finish_order: 2, race_time_sec: 109.7, start_timing: 0.14, course: 3, status_code: null },
    { entry_number: 2, finish_order: 3, race_time_sec: 110.2, start_timing: 0.15, course: 2, status_code: null },
    { entry_number: 4, finish_order: 4, race_time_sec: 111.5, start_timing: 0.16, course: 4, status_code: null },
    { entry_number: 5, finish_order: 5, race_time_sec: 112.1, start_timing: 0.17, course: 5, status_code: null },
    { entry_number: 6, finish_order: 6, race_time_sec: 113.4, start_timing: 0.18, course: 6, status_code: null },
  ],
  payouts: [
    {
      bet_type: 'trifecta',
      combination: '1-3-2',
      payout_yen: 2980,
      popularity: 1,
    },
  ],
  refund_entries: [],
};

export const tiedResult: RaceResult = {
  race_id: '48201',
  status: 'confirmed',
  winning_technique: '逃げ',
  confirmed_at_utc: '2026-12-19T12:00:00Z',
  entries: [
    { entry_number: 1, finish_order: 1, race_time_sec: 108.6, start_timing: 0.12, course: 1, status_code: null },
    { entry_number: 2, finish_order: 2, race_time_sec: 109.7, start_timing: 0.15, course: 2, status_code: null },
    { entry_number: 3, finish_order: 2, race_time_sec: 109.7, start_timing: 0.14, course: 3, status_code: null },
    { entry_number: 4, finish_order: 4, race_time_sec: 111.5, start_timing: 0.16, course: 4, status_code: null },
    { entry_number: 5, finish_order: 5, race_time_sec: 112.1, start_timing: 0.17, course: 5, status_code: null },
    { entry_number: 6, finish_order: 6, race_time_sec: 113.4, start_timing: 0.18, course: 6, status_code: null },
  ],
  payouts: [
    {
      bet_type: 'trifecta',
      combination: '1-2-3',
      payout_yen: 2140,
      popularity: 2,
    },
    {
      bet_type: 'trifecta',
      combination: '1-3-2',
      payout_yen: 1980,
      popularity: 3,
    },
  ],
  refund_entries: [4],
};

export function resultForScenario(scenario: string): RaceResult {
  if (scenario === 'result_tie') {
    return tiedResult;
  }
  if (scenario === 'historical' || scenario === 'result_confirmed') {
    return confirmedResult;
  }
  return pendingResult;
}
