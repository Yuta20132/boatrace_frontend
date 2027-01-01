import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { todayInJapan } from '../../lib/datetime';
import { renderWithMantine } from '../../test/render';
import { RaceFilters } from './RaceFilters';

describe('RaceFilters', () => {
  it('shows the selected date, stadium, update time, and reload', () => {
    renderWithMantine(
      <RaceFilters
        date="2026-12-19"
        stadium={24}
        stadiumName="大村"
        races={[{
          race_date: '2026-12-19',
          race_id: '48201',
          stadium_number: 24,
          race_number: 12,
          closed_at_utc: '2026-12-19T11:40:00Z',
          race_status: 'finished',
          prediction_status: 'ready',
        }]}
        stadiums={[{ stadium_number: 24, stadium_name: '大村' }]}
        updatedAtUtc="2026-12-19T11:36:00Z"
        onDateChange={() => undefined}
        onStadiumChange={() => undefined}
        onReload={() => undefined}
      />,
    );

    expect(screen.getByText(/日付/)).toHaveTextContent('2026');
    expect(screen.getByText('開催場 大村')).toBeVisible();
    expect(screen.getByRole('button', { name: /大村/ })).toHaveTextContent('受付終了');
    expect(screen.getByText(/更新時刻/)).toBeVisible();
    expect(screen.getByRole('button', { name: '再読み込み' })).toBeVisible();
    expect(screen.getByRole('button', { name: '前日' })).toBeVisible();
    expect(screen.getByRole('button', { name: '今日' })).toBeVisible();
    expect(screen.getByRole('button', { name: '翌日' })).toBeVisible();
  });

  it('moves the selected date with 前日, 今日, and 翌日', () => {
    const onDateChange = vi.fn();

    renderWithMantine(
      <RaceFilters
        date="2026-12-19"
        stadium={24}
        stadiumName="大村"
        races={[]}
        stadiums={[]}
        updatedAtUtc="2026-12-19T11:36:00Z"
        onDateChange={onDateChange}
        onStadiumChange={() => undefined}
        onReload={() => undefined}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: '前日' }));
    expect(onDateChange).toHaveBeenCalledWith('2026-12-18');

    fireEvent.click(screen.getByRole('button', { name: '翌日' }));
    expect(onDateChange).toHaveBeenCalledWith('2026-12-20');

    fireEvent.click(screen.getByRole('button', { name: '今日' }));
    expect(onDateChange).toHaveBeenCalledWith(todayInJapan());
  });
});
