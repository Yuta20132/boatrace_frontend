import type { Meta, StoryObj } from '@storybook/react-vite';
import { BoatBadge } from './BoatBadge';

const meta = {
  title: 'components/BoatBadge',
  component: BoatBadge,
} satisfies Meta<typeof BoatBadge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Boat1: Story = {
  args: { entryNumber: 1 },
};
