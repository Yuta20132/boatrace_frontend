import type { Meta, StoryObj } from '@storybook/react-vite';
import { TrifectaTable } from './TrifectaTable';

const rows = [
  { combination: [1, 3, 2], probability: 0.084, rank: 1, odds: 29.8 },
  { combination: [1, 2, 3], probability: 0.05, rank: 2, odds: null },
];

const meta = {
  title: 'predictions/TrifectaTable',
  component: TrifectaTable,
} satisfies Meta<typeof TrifectaTable>;

export default meta;

type Story = StoryObj<typeof meta>;

export const LatestOdds: Story = {
  args: {
    rows,
    oddsColumnHeading: '最新倍率',
    oddsSortLabel: '最新倍率で並べ替え',
  },
};

export const PredictionTimeOdds: Story = {
  args: {
    rows,
    oddsColumnHeading: '予測時点の倍率',
    oddsSortLabel: '予測時点の倍率で並べ替え',
  },
};
