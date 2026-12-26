import { describe, expect, it } from 'vitest';
import { mapEvidenceIds } from './mapEvidence';

describe('mapEvidenceIds', () => {
  it('maps evidence ids to boat number, value, unit, and available time', () => {
    const resolved = mapEvidenceIds(
      ['ev_001'],
      [
        {
          evidence_id: 'ev_001',
          metric: 'exhibition_time_sec',
          entry_number: 1,
          value: 6.71,
          unit: 'sec',
          source_table: 'entry_previews',
          fetch_id: '900101',
          available_at_utc: '2026-12-19T11:20:00Z',
        },
      ],
    );

    expect(resolved).toEqual([
      {
        kind: 'found',
        evidence: {
          evidence_id: 'ev_001',
          metric: 'exhibition_time_sec',
          entry_number: 1,
          value: 6.71,
          unit: 'sec',
          source_table: 'entry_previews',
          fetch_id: '900101',
          available_at_utc: '2026-12-19T11:20:00Z',
        },
      },
    ]);
  });

  it('does not fill a missing id with another exhibition value', () => {
    const resolved = mapEvidenceIds(
      ['ev_missing'],
      [
        {
          evidence_id: 'ev_001',
          metric: 'exhibition_time_sec',
          entry_number: 1,
          value: 6.72,
          unit: 'sec',
          source_table: 'entry_previews',
          fetch_id: '900101',
          available_at_utc: '2026-12-19T11:20:00Z',
        },
      ],
    );

    expect(resolved).toEqual([{ kind: 'missing', evidenceId: 'ev_missing' }]);
  });
});
