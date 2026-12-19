import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithMantine } from '../../test/render';
import type { RaceEntry } from './api';
import { RaceConditions } from './RaceConditions';

const entries: RaceEntry[] = [1, 2, 3, 4, 5, 6].map((entryNumber) => ({
  entry_number: entryNumber,
  racer_name: `選手${entryNumber}`,
  racer_number: `400${entryNumber}`,
  average_st: 0.15,
  exhibition_st: 0.12,
  exhibition_course: entryNumber,
  exhibition_time_sec: 6.7,
}));

describe('RaceConditions', () => {
  it('does not call an unfetched condition なし', () => {
    renderWithMantine(<RaceConditions conditions={null} entries={entries} />);

    expect(screen.getByText('中止 未取得')).toBeVisible();
    expect(screen.getByText('欠場 未取得')).toBeVisible();
    expect(screen.getByText('安定板 未取得')).toBeVisible();
    expect(screen.getByText('進入固定 未取得')).toBeVisible();
    expect(screen.queryByText(/なし/)).toBeNull();
  });

  it('distinguishes cancelled, withdrawn, stabilizer, and entry-fixed', () => {
    const withdrawnEntries = entries.map((entry) => ({
      ...entry,
      withdrawn_provisional: entry.entry_number === 4,
    }));

    renderWithMantine(
      <RaceConditions
        conditions={{
          cancelled: true,
          stabilizer: true,
          entry_fixed: false,
        }}
        entries={withdrawnEntries}
      />,
    );

    expect(screen.getByText('中止 あり')).toBeVisible();
    expect(screen.getByText('欠場 4号艇')).toBeVisible();
    expect(screen.getByText('安定板 あり')).toBeVisible();
    expect(screen.getByText('進入固定 なし')).toBeVisible();
  });
});
