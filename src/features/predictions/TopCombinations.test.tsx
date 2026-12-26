import { screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { renderWithMantine } from '../../test/render';
import { TopCombinations } from './TopCombinations';

describe('TopCombinations', () => {
  it('shows unrounded percents and a path to all 120 combinations', () => {
    renderWithMantine(
      <MemoryRouter>
        <TopCombinations
          trifectas={[
            { combination: [1, 3, 2], probability: 0.084 },
            { combination: [1, 2, 3], probability: 0.05 },
            { combination: [1, 3, 4], probability: 0.04 },
            { combination: [2, 1, 3], probability: 0.03 },
            { combination: [3, 1, 2], probability: 0.02 },
          ]}
          allCombinationsTo="/races/48201?tab=trifectas"
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: '上位5組' })).toBeInTheDocument();
    const first = screen.getAllByRole('listitem')[0];
    expect(first).toHaveTextContent('1-3-2');
    expect(first).toHaveTextContent('8.4%');
    expect(screen.getByText(/上位5組の合計を100%にはしていません/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '全120組を見る' })).toHaveAttribute(
      'href',
      '/races/48201?tab=trifectas',
    );
  });
});
