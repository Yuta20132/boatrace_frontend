import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithMantine } from '../../test/render';
import { ResultSection } from './ResultSection';
import type { RaceResult } from './api';

const pendingResult: RaceResult = {
  status: 'pending',
  entries: [],
  payouts: [],
  refund_entries: [],
};

const tieResult: RaceResult = {
  status: 'confirmed',
  entries: [
    { entry_number: 1, finish_place_provisional: 1, race_st_provisional: 0.12, winning_move_provisional: '逃げ' },
    { entry_number: 2, finish_place_provisional: 2, race_st_provisional: 0.15, winning_move_provisional: null },
    { entry_number: 3, finish_place_provisional: 2, race_st_provisional: 0.14, winning_move_provisional: null },
    { entry_number: 4, finish_place_provisional: 4, race_st_provisional: 0.16, winning_move_provisional: null },
    { entry_number: 5, finish_place_provisional: 5, race_st_provisional: 0.17, winning_move_provisional: null },
    { entry_number: 6, finish_place_provisional: 6, race_st_provisional: 0.18, winning_move_provisional: null },
  ],
  payouts: [
    { combination_provisional: [1, 2, 3], amount_provisional: 2140 },
    { combination_provisional: [1, 3, 2], amount_provisional: 1980 },
  ],
  refund_entries: [4],
};

describe('ResultSection', () => {
  it('shows 結果待ち for an unconfirmed result and keeps result keys provisional', () => {
    renderWithMantine(
      <ResultSection result={pendingResult} rankedTrifectas={null} />,
    );
    expect(screen.getByText('結果待ち')).toBeInTheDocument();
  });

  it('shows every tied winning combination, refunds, and 順位未確認 without 120 ranks', () => {
    renderWithMantine(
      <ResultSection result={tieResult} rankedTrifectas={null} />,
    );
    expect(screen.getByLabelText('確定結果の内容')).toBeInTheDocument();
    expect(screen.getByText(/API契約ではありません/)).toBeInTheDocument();
    expect(screen.getByLabelText('的中組番')).toHaveTextContent('1-2-3');
    expect(screen.getByLabelText('的中組番')).toHaveTextContent('1-3-2');
    expect(screen.getAllByText(/順位未確認/)).toHaveLength(2);
    expect(screen.getByText('4号艇を返還')).toBeInTheDocument();
    expect(screen.queryByText('F.00')).not.toBeInTheDocument();
  });
});
