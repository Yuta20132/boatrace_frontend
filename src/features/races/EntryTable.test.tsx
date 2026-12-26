import { screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { renderWithMantine } from '../../test/render';
import type { RaceEntry } from './api';
import { EntryTable } from './EntryTable';

function renderEntryTable(
  ui: Parameters<typeof renderWithMantine>[0],
  initialEntry = '/',
) {
  return renderWithMantine(
    <MemoryRouter initialEntries={[initialEntry]}>{ui}</MemoryRouter>,
  );
}

const entries: RaceEntry[] = [
  {
    entry_number: 1,
    racer_name: '山田太郎',
    racer_number: '4001',
    average_st: 0.15,
    exhibition_st: 0.12,
    exhibition_course: 1,
    exhibition_time_sec: 6.72,
  },
  {
    entry_number: 2,
    racer_name: '佐藤花子',
    racer_number: '4002',
    average_st: 0.16,
    exhibition_st: -0.02,
    exhibition_course: 2,
    exhibition_time_sec: 6.8,
  },
  {
    entry_number: 3,
    racer_name: '鈴木一郎',
    racer_number: '4003',
    average_st: 0.14,
    exhibition_st: 0,
    exhibition_course: 3,
    exhibition_time_sec: 6.72,
  },
  {
    entry_number: 4,
    racer_name: '高橋次郎',
    racer_number: '4004',
    average_st: 0.18,
    exhibition_st: null,
    exhibition_course: null,
    exhibition_time_sec: 6.75,
  },
  {
    entry_number: 5,
    racer_name: '伊藤三郎',
    racer_number: '4005',
    average_st: 0.17,
    exhibition_st: null,
    exhibition_course: null,
    exhibition_time_sec: null,
  },
  {
    entry_number: 6,
    racer_name: '渡辺四郎',
    racer_number: '4006',
    average_st: 0.19,
    exhibition_st: 0.11,
    exhibition_course: 6,
    exhibition_time_sec: 6.79,
  },
];

describe('EntryTable', () => {
  it('compares six boats and keeps missing, zero, withdrawn, and unpublished distinct', () => {
    renderEntryTable(
      <EntryTable
        entries={entries}
        conditions={{
          is_cancelled: false,
          has_stabilizer: false,
          is_fixed_entry: false,
          withdrawn_entries: [4],
        }}
        firstPlaceProbabilities={[0.52, 0.15, 0.18, 0.08, 0.04, 0.03]}
      />,
    );

    expect(screen.getByLabelText('1号艇')).toBeVisible();
    expect(screen.getByLabelText('6号艇')).toBeVisible();
    expect(screen.getByRole('link', { name: '山田太郎' })).toBeVisible();
    expect(screen.getByRole('link', { name: '山田太郎' })).toHaveAttribute(
      'href',
      '/racers/4001',
    );
    expect(screen.getByRole('link', { name: '4001' })).toHaveAttribute(
      'href',
      '/racers/4001',
    );
    expect(screen.getByText('F.02')).toBeVisible();
    expect(screen.getByText('0.00')).toBeVisible();
    expect(screen.getAllByText('—').length).toBeGreaterThan(0);
    expect(screen.getByText('欠場')).toBeVisible();
    expect(screen.getAllByText('6.72')).toHaveLength(2);
    expect(screen.queryByText('最速')).toBeNull();
    expect(screen.getByText('52.0%')).toBeVisible();
    expect(screen.getByText('3.0%')).toBeVisible();
  });

  it('marks unpublished boat rows separately from withdrawn boats', () => {
    renderEntryTable(
      <EntryTable
        entries={entries.filter((entry) => entry.entry_number !== 5)}
        conditions={{
          is_cancelled: false,
          has_stabilizer: false,
          is_fixed_entry: false,
          withdrawn_entries: [4],
        }}
        firstPlaceProbabilities={[0.52, 0.15, 0.18, 0.08, 0.04, 0.03]}
      />,
    );

    expect(screen.getByLabelText('5号艇')).toBeVisible();
    expect(screen.getByText('未掲載')).toBeVisible();
    expect(screen.getByText('欠場')).toBeVisible();
    expect(screen.getByText('3.0%')).toBeVisible();
  });

  it('highlights tied fastest times when all six times are present', () => {
    const complete = entries.map((entry) =>
      entry.entry_number === 5
        ? { ...entry, exhibition_time_sec: 6.81, exhibition_st: 0.14 }
        : entry.entry_number === 4
          ? { ...entry, exhibition_time_sec: 6.75 }
          : entry,
    );

    renderEntryTable(
      <EntryTable
        entries={complete}
        firstPlaceProbabilities={[0.52, 0.15, 0.18, 0.08, 0.04, 0.03]}
      />,
    );

    expect(screen.getAllByText('最速')).toHaveLength(2);
  });

  it('keeps the mock scenario on the racer links', () => {
    renderEntryTable(
      <EntryTable
        entries={entries}
        firstPlaceProbabilities={[0.52, 0.15, 0.18, 0.08, 0.04, 0.03]}
      />,
      '/races/48201?tab=overview&scenario=before_exhibition',
    );

    expect(screen.getByRole('link', { name: '山田太郎' })).toHaveAttribute(
      'href',
      '/racers/4001?scenario=before_exhibition',
    );
  });
});
