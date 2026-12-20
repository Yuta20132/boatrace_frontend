import type { RaceResult } from '../features/results/api';

/**
 * Result payloads are mock-only. status, entries, payouts, and
 * refund_entries follow the frontend proposal. Inner keys are provisional
 * and are not the API contract.
 */
export const pendingResult: RaceResult = {
  status: 'pending',
  entries: [],
  payouts: [],
  refund_entries: [],
};

export const confirmedResult: RaceResult = {
  status: 'confirmed',
  entries: [
    {
      entry_number: 1,
      finish_place_provisional: 1,
      race_st_provisional: 0.12,
      winning_move_provisional: '逃げ',
    },
    {
      entry_number: 3,
      finish_place_provisional: 2,
      race_st_provisional: 0.14,
      winning_move_provisional: null,
    },
    {
      entry_number: 2,
      finish_place_provisional: 3,
      race_st_provisional: 0.15,
      winning_move_provisional: null,
    },
    {
      entry_number: 4,
      finish_place_provisional: 4,
      race_st_provisional: 0.16,
      winning_move_provisional: null,
    },
    {
      entry_number: 5,
      finish_place_provisional: 5,
      race_st_provisional: 0.17,
      winning_move_provisional: null,
    },
    {
      entry_number: 6,
      finish_place_provisional: 6,
      race_st_provisional: 0.18,
      winning_move_provisional: null,
    },
  ],
  payouts: [{ combination_provisional: [1, 3, 2], amount_provisional: 2980 }],
  refund_entries: [],
};

export const tiedResult: RaceResult = {
  status: 'confirmed',
  entries: [
    {
      entry_number: 1,
      finish_place_provisional: 1,
      race_st_provisional: 0.12,
      winning_move_provisional: '逃げ',
    },
    {
      entry_number: 2,
      finish_place_provisional: 2,
      race_st_provisional: 0.15,
      winning_move_provisional: null,
    },
    {
      entry_number: 3,
      finish_place_provisional: 2,
      race_st_provisional: 0.14,
      winning_move_provisional: null,
    },
    {
      entry_number: 4,
      finish_place_provisional: 4,
      race_st_provisional: 0.16,
      winning_move_provisional: null,
    },
    {
      entry_number: 5,
      finish_place_provisional: 5,
      race_st_provisional: 0.17,
      winning_move_provisional: null,
    },
    {
      entry_number: 6,
      finish_place_provisional: 6,
      race_st_provisional: 0.18,
      winning_move_provisional: null,
    },
  ],
  payouts: [
    { combination_provisional: [1, 2, 3], amount_provisional: 2140 },
    { combination_provisional: [1, 3, 2], amount_provisional: 1980 },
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
