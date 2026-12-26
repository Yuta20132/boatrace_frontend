import { screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { renderWithMantine } from '../../test/render';
import { RaceList } from './RaceList';

describe('RaceList', () => {
  it('shows the empty-day message when the successful list is empty', () => {
    renderWithMantine(
      <MemoryRouter>
        <RaceList
          races={[]}
          stadiums={[{ stadium_number: 24, stadium_name: '大村' }]}
          listDate="2026-12-19"
          listStadium="24"
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('この日は開催がありません')).toBeVisible();
  });

  it('shows 結果待ち after the deadline and Japanese prediction labels', () => {
    renderWithMantine(
      <MemoryRouter>
        <RaceList
          listDate="2026-12-19"
          listStadium="24"
          stadiums={[{ stadium_number: 24, stadium_name: '大村' }]}
          races={[
            {
              race_id: '48199',
              race_date: '2026-12-19',
              stadium_number: 24,
              race_number: 10,
              closed_at_utc: '2020-01-01T00:00:00Z',
              race_status: 'closed',
              prediction_status: 'ready',
            },
          ]}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('結果待ち')).toBeVisible();
    expect(screen.getByText('公開済み')).toBeVisible();
    expect(screen.getByText('大村')).toBeVisible();
  });
});
