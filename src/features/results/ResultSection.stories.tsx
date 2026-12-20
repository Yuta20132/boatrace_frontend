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
      status: 'confirmed',
      entries: [
        {
          entry_number: 1,
          finish_place_provisional: 1,
          race_st_provisional: 0.12,
          winning_move_provisional: '逃げ',
        },
        {
          entry_number: 3,
          finish_place_provisional: 2,
          race_st_provisional: 0.14,
          winning_move_provisional: null,
        },
        {
          entry_number: 2,
          finish_place_provisional: 3,
          race_st_provisional: 0.15,
          winning_move_provisional: null,
        },
        {
          entry_number: 4,
          finish_place_provisional: 4,
          race_st_provisional: 0.16,
          winning_move_provisional: null,
        },
        {
          entry_number: 5,
          finish_place_provisional: 5,
          race_st_provisional: 0.17,
          winning_move_provisional: null,
        },
        {
          entry_number: 6,
          finish_place_provisional: 6,
          race_st_provisional: 0.18,
          winning_move_provisional: null,
        },
      ],
      payouts: [{ combination_provisional: [1, 3, 2], amount_provisional: 2980 }],
      refund_entries: [],
    },
    rankedTrifectas: null,
  },
};
