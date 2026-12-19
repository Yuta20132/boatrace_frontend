import { screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { renderWithMantine } from '../../test/render';
import { RaceList } from './RaceList';

describe('RaceList', () => {
  it('shows the empty-day message when the successful list is empty', () => {
    renderWithMantine(
      <MemoryRouter>
        <RaceList races={[]} />
      </MemoryRouter>,
    );

    expect(screen.getByText('この日は開催がありません')).toBeVisible();
  });
});
