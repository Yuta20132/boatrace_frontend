import { describe, expect, it } from 'vitest';
import {
  MOCK_ALTERNATE_MEETING_DATE,
  MOCK_DESIGN_MEETING_DATE,
  MOCK_EMPTY_MEETING_DATE,
  mockRacesForDate,
} from './raceListFixtures';

const now = new Date('2026-12-20T03:00:00Z');

describe('mockRacesForDate', () => {
  it('returns the fictional Omura 12R on the design date', () => {
    const races = mockRacesForDate(
      MOCK_DESIGN_MEETING_DATE,
      '24',
      'ready',
      now,
    );

    expect(races.map((race) => race.race_number)).toEqual([10, 12]);
    expect(races[1]?.race_id).toBe('48201');
    expect(races[1]?.stadium_number).toBe(24);
  });

  it('returns a different Omura list on the next meeting date', () => {
    const races = mockRacesForDate(
      MOCK_ALTERNATE_MEETING_DATE,
      '24',
      'ready',
      now,
    );

    expect(races.map((race) => race.race_number)).toEqual([10, 11, 12]);
  });

  it('returns an empty success list on the empty meeting date', () => {
    expect(
      mockRacesForDate(MOCK_EMPTY_MEETING_DATE, '24', 'ready', now),
    ).toEqual([]);
    expect(
      mockRacesForDate(MOCK_EMPTY_MEETING_DATE, null, 'ready', now),
    ).toEqual([]);
  });

  it('filters by optional stadium_number and omits it for all stadiums', () => {
    expect(
      mockRacesForDate(MOCK_DESIGN_MEETING_DATE, '1', 'ready', now),
    ).toEqual([]);
    expect(
      mockRacesForDate(MOCK_DESIGN_MEETING_DATE, null, 'ready', now).map(
        (race) => `${race.stadium_number}-${race.race_number}`,
      ),
    ).toEqual(['24-10', '24-12', '99-1']);
    expect(
      mockRacesForDate(MOCK_DESIGN_MEETING_DATE, '99', 'ready', now),
    ).toHaveLength(1);
  });

  it('returns Japan today so the first list load still has a meeting', () => {
    const races = mockRacesForDate('2026-12-20', '24', 'ready', now);
    expect(races.length).toBeGreaterThan(0);
  });
});
