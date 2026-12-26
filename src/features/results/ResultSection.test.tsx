import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithMantine } from '../../test/render';
import { ResultSection } from './ResultSection';
import type { RaceResult } from './api';

function renderResult(ui: ReactElement) {
  return renderWithMantine(
    <MemoryRouter initialEntries={['/races/48201?tab=result&scenario=result_tie']}>
      {ui}
    </MemoryRouter>,
  );
}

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
    renderResult(
      <ResultSection raceEntries={[]} result={pendingResult} rankedTrifectas={null} />,
    );
    expect(screen.getByText('結果待ち')).toBeInTheDocument();
  });

  it('orders boats by finish, breaking ties by boat number and placing unranked boats last', () => {
    const result = {
      ...tieResult,
      entries: [
        { entry_number: 1, finish_order: null, course: null },
        { entry_number: 5, finish_order: 2, course: 3 },
        { entry_number: 2, finish_order: 2, course: 1 },
        { entry_number: 4, finish_order: 1, course: 2 },
      ],
    };
    const raceEntries = [
      { entry_number: 2, racer_name: '佐藤花子', exhibition_course: 2 },
      { entry_number: 4, racer_number: '4004', racer_name: '高橋次郎' },
      { entry_number: 5, racer_name: '伊藤三郎' },
    ];
    renderResult(
      <ResultSection raceEntries={raceEntries} result={result} rankedTrifectas={null} />,
    );
    expect(screen.getByRole('columnheader', { name: '選手名' })).toBeInTheDocument();
    for (const name of ['高橋次郎', '4004']) {
      expect(screen.getByRole('link', { name })).toHaveAttribute(
        'href',
        '/racers/4004?scenario=result_tie',
      );
    }
    expect(screen.queryByRole('link', { name: '佐藤花子' })).not.toBeInTheDocument();
    const rows = screen.getAllByRole('row').slice(1);
    expect(screen.getByRole('columnheader', { name: '進入コース' })).toBeInTheDocument();
    expect(rows.map((row) => row.children[3]?.textContent)).toEqual([
      '2', '1', '3', '—',
    ]);
    expect(rows.map((row) => row.children[2]?.textContent)).toEqual([
      '高橋次郎 (4004)', '佐藤花子', '伊藤三郎', '—',
    ]);
    expect(rows.map((row) => row.children[1]?.textContent)).toEqual([
      '4', '2', '5', '1',
    ]);
  });

  it('shows race times in finish order and marks missing times', () => {
    const result = {
      ...tieResult,
      entries: [
        { entry_number: 1, finish_order: 2, race_time_sec: 125.035 },
        { entry_number: 2, finish_order: 1, race_time_sec: 109.8 },
        { entry_number: 3, finish_order: null, race_time_sec: null },
      ],
    };
    renderResult(
      <ResultSection raceEntries={[]} result={result} rankedTrifectas={null} />,
    );
    const header = screen.getByRole('columnheader', { name: 'レースタイム' });
    const index = screen.getAllByRole('columnheader').indexOf(header);
    const rows = screen.getAllByRole('row').slice(1);
    expect(rows.map((row) => row.children[index]?.textContent)).toEqual([
      '1:49.8', '2:05.035', '—',
    ]);
  });

  it('shows Japanese bet names with each payout', () => {
    const payouts = [
      ['trifecta', '1-2-3', '3連単'],
      ['trio', '1=2=3', '3連複'],
      ['exacta', '1-2', '2連単'],
      ['quinella', '1=2', '2連複'],
      ['quinella_place', '1=2', '拡連複'],
      ['win', '1', '単勝'],
      ['place', '1', '複勝'],
    ] as const;
    const result = {
      ...tieResult,
      payouts: payouts.map(([bet_type, combination]) => ({
        bet_type,
        combination,
        payout_yen: 300,
      })),
    };
    renderResult(
      <ResultSection raceEntries={[]} result={result} rankedTrifectas={null} />,
    );
    for (const [, combination, label] of payouts) {
      expect(screen.getByText(`${label} ${combination} 300円`)).toBeInTheDocument();
    }
  });

  it('shows every tied winning combination, refunds, and 順位未確認 without 120 ranks', () => {
    renderResult(
      <ResultSection raceEntries={[]} result={tieResult} rankedTrifectas={null} />,
    );
    expect(screen.getByLabelText('確定結果の内容')).toBeInTheDocument();
    expect(screen.getByLabelText('的中組番')).toHaveTextContent('1-2-3');
    expect(screen.getByLabelText('的中組番')).toHaveTextContent('1-3-2');
    expect(screen.getAllByText(/順位未確認/)).toHaveLength(2);
    expect(screen.getByText('4号艇を返還')).toBeInTheDocument();
    expect(screen.queryByText('F.00')).not.toBeInTheDocument();
  });
});
