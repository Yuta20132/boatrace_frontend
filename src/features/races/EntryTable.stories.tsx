import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router';
import { readyEntries as entries, withoutExhibition } from '../../mocks/raceFixtures';
import { EntryTable } from './EntryTable';

const meta = {
  title: 'races/EntryTable',
  component: EntryTable,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof EntryTable>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Ready: Story = {
  args: {
    entries,
    firstPlaceProbabilities: [0.52, 0.15, 0.18, 0.08, 0.04, 0.03],
  },
};

export const BeforeExhibition: Story = {
  args: {
    entries: entries.map(withoutExhibition),
    firstPlaceProbabilities: null,
  },
};

export const Withdrawn: Story = {
  args: {
    entries: entries.map((entry) =>
      entry.entry_number === 4 ? withoutExhibition(entry) : entry,
    ),
    conditions: {
      is_cancelled: false,
      has_stabilizer: true,
      is_fixed_entry: true,
      withdrawn_entries: [4],
    },
    firstPlaceProbabilities: [0.52, 0.15, 0.18, 0.08, 0.04, 0.03],
  },
};
