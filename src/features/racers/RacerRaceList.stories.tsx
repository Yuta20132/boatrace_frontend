import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router';
import { RacerRaceList } from './RacerRaceList';

const meta = {
  title: 'racers/RacerRaceList',
  component: RacerRaceList,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof RacerRaceList>;

export default meta;

type Story = StoryObj<typeof meta>;

export const EnteredRaces: Story = {
  args: {
    races: [
      {
        race_id: '48201',
        meeting_date_provisional: '2026-12-19',
        stadium_number: 24,
        stadium_name: '大村',
        race_number: 12,
      },
      {
        race_id: '48200',
        meeting_date_provisional: '2026-12-20',
        stadium_number: 24,
        stadium_name: '大村',
        race_number: 11,
      },
      {
        race_id: '48201',
        meeting_date_provisional: '2026-12-20',
        stadium_number: 24,
        stadium_name: '大村',
        race_number: 12,
      },
    ],
  },
};
