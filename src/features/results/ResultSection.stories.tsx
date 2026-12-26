import type { Meta, StoryObj } from '@storybook/react-vite';
import { ResultSection } from './ResultSection';

const meta = {
  title: 'results/ResultSection',
  component: ResultSection,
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
        { entry_number: 1, finish_order: 1, start_timing: 0.12 },
        { entry_number: 3, finish_order: 2, start_timing: 0.14 },
        { entry_number: 2, finish_order: 3, start_timing: 0.15 },
        { entry_number: 4, finish_order: 4, start_timing: 0.16 },
        { entry_number: 5, finish_order: 5, start_timing: 0.17 },
        { entry_number: 6, finish_order: 6, start_timing: 0.18 },
      ],
      payouts: [{ bet_type: 'trifecta', combination: '1-3-2', payout_yen: 2980 }],
      refund_entries: [],
    },
    rankedTrifectas: null,
  },
};
