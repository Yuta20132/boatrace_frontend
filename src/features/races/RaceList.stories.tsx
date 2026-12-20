import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router';
import type { RaceSummary } from './api';
import { RaceList } from './RaceList';

const futureClose = new Date(Date.now() + 60 * 60 * 1000).toISOString();
const pastClose = new Date(Date.now() - 60 * 60 * 1000).toISOString();

const races: RaceSummary[] = [
  {
    race_id: '48199',
    stadium_number: 24,
    stadium_name: '大村',
    race_number: 10,
    closing_at_utc: pastClose,
    race_status: '販売中',
    prediction_status: 'ready',
  },
  {
    race_id: '48201',
    stadium_number: 24,
    stadium_name: '大村',
    race_number: 12,
    closing_at_utc: futureClose,
    race_status: '販売中',
    prediction_status: 'pending',
  },
  {
    race_id: '99001',
    stadium_number: 99,
    stadium_name: '仮置き場',
    race_number: 1,
    closing_at_utc: futureClose,
    race_status: '販売中',
    prediction_status: 'unavailable',
  },
];

const meta = {
  title: 'races/RaceList',
  component: RaceList,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof RaceList>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Ready: Story = {
  args: {
    races,
    listDate: '2026-12-19',
    listStadium: 'all',
  },
};

export const EmptyDay: Story = {
  args: {
    races: [],
    listDate: '2026-12-18',
    listStadium: '24',
  },
};

export const AfterDeadline: Story = {
  args: {
    races: races.map((race) => ({ ...race, closing_at_utc: pastClose })),
    listDate: '2026-12-19',
    listStadium: '24',
  },
};
