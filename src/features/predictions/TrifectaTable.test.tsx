import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithMantine } from '../../test/render';
import { TrifectaTable } from './TrifectaTable';
import type { TrifectaRow } from './combinations';

const rows: TrifectaRow[] = [
  { combination: [1, 3, 2], probability: 0.084, rank: 1, odds: 29.8 },
  { combination: [1, 2, 3], probability: 0.05, rank: 2, odds: null },
  { combination: [2, 1, 3], probability: 0.04, rank: 3, odds: 8.1 },
  { combination: [6, 5, 4], probability: 0.01, rank: 4, odds: 45.2 },
];

describe('TrifectaTable', () => {
  it('shows percents, keeps original rank when sorting by odds, and keeps odds matched', () => {
    renderWithMantine(<TrifectaTable rows={rows} />);

    const table = screen.getByRole('table', { name: '全組番' });
    expect(within(table).getByText('8.4%')).toBeInTheDocument();
    expect(screen.getByText('4組を表示')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '最新倍率で並べ替え' }));

    const bodyRows = within(table).getAllByRole('row').slice(1);
    expect(bodyRows.map((row) => row.getAttribute('data-combination'))).toEqual([
      '6-5-4',
      '1-3-2',
      '2-1-3',
      '1-2-3',
    ]);
    expect(within(bodyRows[1] as HTMLElement).getAllByRole('cell')[0]).toHaveTextContent('1');
    expect(within(bodyRows[1] as HTMLElement).getAllByRole('cell')[3]).toHaveTextContent('29.8');
    expect(within(bodyRows[3] as HTMLElement).getAllByRole('cell')[0]).toHaveTextContent('2');
    expect(within(bodyRows[3] as HTMLElement).getAllByRole('cell')[3]).toHaveTextContent('—');
  });

  it('searches combinations and filters by first-place boat', () => {
    renderWithMantine(<TrifectaTable rows={rows} />);

    fireEvent.change(screen.getByLabelText('組番を検索'), {
      target: { value: '1-3-2' },
    });
    expect(screen.getByText('1組を表示')).toBeInTheDocument();
    expect(screen.getByRole('table', { name: '全組番' }).querySelector('[data-combination="1-3-2"]')).not.toBeNull();

    fireEvent.change(screen.getByLabelText('組番を検索'), {
      target: { value: '' },
    });
    fireEvent.change(screen.getByLabelText('1着艇'), {
      target: { value: '1' },
    });
    expect(screen.getByText('2組を表示')).toBeInTheDocument();
    expect(screen.getByRole('table', { name: '全組番' }).querySelector('[data-combination="2-1-3"]')).toBeNull();
  });
});

it('sorts unrounded expected returns and keeps missing prices last both ways', () => {
  renderWithMantine(<TrifectaTable rows={rows} />);
  const sort = screen.getByRole('button', { name: '期待回収率で並べ替え' });
  const order = () => within(screen.getByRole('table')).getAllByRole('row').slice(1)
    .map((row) => row.getAttribute('data-combination'));
  expect(screen.getByText('250.3%')).toBeVisible();
  expect(screen.getByText('未算出')).toBeVisible();
  fireEvent.click(sort);
  expect(order()).toEqual(['1-3-2', '6-5-4', '2-1-3', '1-2-3']);
  fireEvent.click(sort);
  expect(order()).toEqual(['2-1-3', '6-5-4', '1-3-2', '1-2-3']);
});
