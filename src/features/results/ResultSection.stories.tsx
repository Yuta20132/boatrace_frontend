import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router';
import { ResultSection } from './ResultSection';

const meta = {
  title: 'results/ResultSection',
  component: ResultSection,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
  args: {
    raceEntries: [
      { entry_number: 1, racer_number: '4001', racer_name: '山田太郎' },
      { entry_number: 2, racer_number: '4002', racer_name: '佐藤花子' },
      { entry_number: 3, racer_number: '4003', racer_name: '鈴木一郎' },
      { entry_number: 4, racer_number: '4004', racer_name: '高橋次郎' },
      { entry_number: 5, racer_number: '4005', racer_name: '伊藤三郎' },
      { entry_number: 6, racer_number: '4006', racer_name: '渡辺四郎' },
    ],
  },
} satisfies Meta<typeof ResultSection>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Pending: Story = {
  args: {
    result: {
      race_id: '48201',
      status: 'pending',
      entries: [],
      payouts: [],
      refund_entries: [],
    },
    rankedTrifectas: null,
  },
};

export const Confirmed: Story = {
  args: {
    result: {
      race_id: '48201',
      status: 'confirmed',
      winning_technique: '逃げ',
      entries: [
        { entry_number: 1, finish_order: 1, race_time_sec: 108.6, course: 1, start_timing: 0.12 },
        { entry_number: 3, finish_order: 2, race_time_sec: 109.7, course: 3, start_timing: 0.14 },
        { entry_number: 2, finish_order: 3, race_time_sec: 110.2, course: 2, start_timing: 0.15 },
        { entry_number: 4, finish_order: 4, race_time_sec: 111.5, course: 5, start_timing: 0.16 },
        { entry_number: 5, finish_order: 5, race_time_sec: 112.1, course: 4, start_timing: 0.17 },
        { entry_number: 6, finish_order: 6, race_time_sec: 113.4, course: 6, start_timing: 0.18 },
      ],
      payouts: [{ bet_type: 'trifecta', combination: '1-3-2', payout_yen: 2980 }],
      refund_entries: [],
    },
    rankedTrifectas: null,
  },
};
