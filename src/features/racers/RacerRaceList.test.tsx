import { screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { renderWithMantine } from '../../test/render';
import { RacerRaceList } from './RacerRaceList';

describe('RacerRaceList', () => {
  it('lists the races that racer entered', () => {
    renderWithMantine(
      <MemoryRouter>
        <RacerRaceList
          races={[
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
          ]}
        />
      </MemoryRouter>,
    );

    expect(screen.getByLabelText('出走したレース')).toBeVisible();
    expect(screen.getByText('2026/12/19(土)')).toBeVisible();
    expect(screen.getByRole('link', { name: '12R' })).toHaveAttribute(
      'href',
      '/races/48201?tab=overview',
    );
    expect(screen.getByRole('link', { name: '11R' })).toHaveAttribute(
      'href',
      '/races/48200?tab=overview',
    );
  });

  it('shows an empty message when the racer entered no mock races', () => {
    renderWithMantine(
      <MemoryRouter>
        <RacerRaceList races={[]} />
      </MemoryRouter>,
    );

    expect(screen.getByText('出走したレースはありません')).toBeVisible();
  });
});
