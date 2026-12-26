import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithMantine } from '../../test/render';
import { RaceConditions } from './RaceConditions';

describe('RaceConditions', () => {
  it('does not call an unfetched condition なし', () => {
    renderWithMantine(<RaceConditions conditions={null} />);

    expect(screen.getByText('中止 未取得')).toBeVisible();
    expect(screen.getByText('欠場 未取得')).toBeVisible();
    expect(screen.getByText('安定板 未取得')).toBeVisible();
    expect(screen.getByText('進入固定 未取得')).toBeVisible();
    expect(screen.queryByText(/なし/)).toBeNull();
  });

  it('distinguishes cancelled, withdrawn, stabilizer, and entry-fixed', () => {
    renderWithMantine(
      <RaceConditions
        conditions={{
          is_cancelled: true,
          has_stabilizer: true,
          is_fixed_entry: false,
          withdrawn_entries: [4],
        }}
      />,
    );

    expect(screen.getByText('中止 あり')).toBeVisible();
    expect(screen.getByText('欠場 4号艇')).toBeVisible();
    expect(screen.getByText('安定板 あり')).toBeVisible();
    expect(screen.getByText('進入固定 なし')).toBeVisible();
  });
});
