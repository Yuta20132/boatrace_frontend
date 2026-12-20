import { describe, expect, it } from 'vitest';
import type { RaceSummary } from './api';
import {
  predictionStatusLabel,
  raceStatusLabel,
  sortRacesForList,
} from './listDisplay';

const base: RaceSummary = {
  race_id: '48201',
  stadium_number: 24,
  stadium_name: '大村',
  race_number: 12,
  closing_at_utc: '2026-12-19T11:40:00.000Z',
  race_status: '販売中',
  prediction_status: 'ready',
};

describe('listDisplay', () => {
  it('shows Japanese prediction labels', () => {
    expect(predictionStatusLabel('ready')).toBe('公開済み');
    expect(predictionStatusLabel('pending')).toBe('予測待ち');
    expect(predictionStatusLabel('unavailable')).toBe('利用不可');
  });

  it('shows 結果待ち after the deadline when the result is not confirmed', () => {
    expect(
      raceStatusLabel(base, Date.parse('2026-12-19T11:40:00.000Z')),
    ).toBe('結果待ち');
    expect(
      raceStatusLabel(base, Date.parse('2026-12-19T11:39:59.000Z')),
    ).toBe('販売中');
    expect(
      raceStatusLabel({ ...base, race_status: '確定' }, Date.parse('2026-12-19T12:00:00Z')),
    ).toBe('確定');
  });

  it('sorts by deadline, then stadium number, then race number', () => {
    const sorted = sortRacesForList([
      { ...base, race_id: 'a', stadium_number: 99, race_number: 1, closing_at_utc: '2026-12-19T11:40:00.000Z' },
      { ...base, race_id: 'b', stadium_number: 24, race_number: 12, closing_at_utc: '2026-12-19T11:40:00.000Z' },
      { ...base, race_id: 'c', stadium_number: 24, race_number: 10, closing_at_utc: '2026-12-19T11:20:00.000Z' },
      { ...base, race_id: 'd', stadium_number: 24, race_number: 11, closing_at_utc: '2026-12-19T11:40:00.000Z' },
    ]);
    expect(sorted.map((race) => race.race_id)).toEqual(['c', 'd', 'b', 'a']);
  });
});
