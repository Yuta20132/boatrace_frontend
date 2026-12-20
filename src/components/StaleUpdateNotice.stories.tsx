import type { Meta, StoryObj } from '@storybook/react-vite';
import { StaleUpdateNotice } from './StaleUpdateNotice';

const meta = {
  title: 'components/StaleUpdateNotice',
  component: StaleUpdateNotice,
} satisfies Meta<typeof StaleUpdateNotice>;

export default meta;

type Story = StoryObj<typeof meta>;

export const UpdateFailed: Story = {
  args: {
    lastFetchedAtUtc: '2026-12-19T11:36:00Z',
    onRetry: () => undefined,
  },
};
