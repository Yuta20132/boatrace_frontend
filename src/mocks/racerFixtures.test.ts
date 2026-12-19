import { describe, expect, it } from 'vitest';
import { mockRacerByNumber } from './racerFixtures';

const now = new Date('2026-12-20T03:00:00Z');

describe('mockRacerByNumber', () => {
  it('returns name, registration number, and entered races from existing fixtures', () => {
    const racer = mockRacerByNumber('4001', now);

    expect(racer).toEqual({
      racer_name: '山田太郎',
      racer_number: '4001',
      races_provisional: [
        {
          race_id: '48201',
          meeting_date_provisional: '2026-12-19',
          stadium_number: 24,
          stadium_name: '大村',
          race_number: 12,
        },
        {
          race_id: '48200',
          meeting_date_provisional: '2026-12-20',
          stadium_number: 24,
          stadium_name: '大村',
          race_number: 11,
        },
        {
          race_id: '48201',
          meeting_date_provisional: '2026-12-20',
          stadium_number: 24,
          stadium_name: '大村',
          race_number: 12,
        },
      ],
    });
  });

  it('does not invent racers outside the fictional entry tables', () => {
    expect(mockRacerByNumber('4999', now)).toBeNull();
  });

  it('includes every existing fictional racer from the shared entry tables', () => {
    expect(mockRacerByNumber('4002', now)?.racer_name).toBe('佐藤花子');
    expect(mockRacerByNumber('4006', now)?.racer_name).toBe('渡辺四郎');
    expect(mockRacerByNumber('4004', now)?.races_provisional).toHaveLength(3);
  });
});
