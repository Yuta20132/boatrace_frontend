import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithMantine } from '../../test/render';
import { ResultSection } from './ResultSection';
import type { RaceResult } from './api';

const pendingResult: RaceResult = {
  race_id: '48201',
  status: 'pending',
  entries: [],
  payouts: [],
  refund_entries: [],
};

const tieResult: RaceResult = {
  race_id: '48201',
  status: 'confirmed',
  winning_technique: '逃げ',
  entries: [
    { entry_number: 1, finish_order: 1, start_timing: 0.12 },
    { entry_number: 2, finish_order: 2, start_timing: 0.15 },
    { entry_number: 3, finish_order: 2, start_timing: 0.14 },
    { entry_number: 4, finish_order: 4, start_timing: 0.16 },
    { entry_number: 5, finish_order: 5, start_timing: 0.17 },
    { entry_number: 6, finish_order: 6, start_timing: 0.18 },
  ],
  payouts: [
    { bet_type: 'trifecta', combination: '1-2-3', payout_yen: 2140 },
    { bet_type: 'trifecta', combination: '1-3-2', payout_yen: 1980 },
  ],
  refund_entries: [4],
};

describe('ResultSection', () => {
  it('shows 結果待ち for an unconfirmed result', () => {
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
    expect(screen.getByLabelText('的中組番')).toHaveTextContent('1-2-3');
    expect(screen.getByLabelText('的中組番')).toHaveTextContent('1-3-2');
    expect(screen.getAllByText(/順位未確認/)).toHaveLength(2);
    expect(screen.getByText('4号艇を返還')).toBeInTheDocument();
    expect(screen.queryByText('F.00')).not.toBeInTheDocument();
  });
});
