import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router';
import type { RaceSummary } from './api';
import { RaceList } from './RaceList';

const futureClose = new Date(Date.now() + 60 * 60 * 1000).toISOString();
const pastClose = new Date(Date.now() - 60 * 60 * 1000).toISOString();

const races: RaceSummary[] = [
  {
    race_id: '48199',
    race_date: '2026-12-19',
    stadium_number: 24,
    race_number: 10,
    closed_at_utc: pastClose,
    race_status: 'closed',
    prediction_status: 'ready',
  },
  {
    race_id: '48201',
    race_date: '2026-12-19',
    stadium_number: 24,
    race_number: 12,
    closed_at_utc: futureClose,
    race_status: 'open',
    prediction_status: 'pending',
  },
  {
    race_id: '99001',
    race_date: '2026-12-19',
    stadium_number: 23,
    race_number: 1,
    closed_at_utc: futureClose,
    race_status: 'open',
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
    stadiums: [
      { stadium_number: 24, stadium_name: '大村' },
      { stadium_number: 23, stadium_name: '唐津' },
    ],
    listDate: '2026-12-19',
    listStadium: 'all',
  },
};

export const EmptyDay: Story = {
  args: {
    races: [],
    stadiums: [{ stadium_number: 24, stadium_name: '大村' }],
    listDate: '2026-12-18',
    listStadium: '24',
  },
};

export const AfterDeadline: Story = {
  args: {
    races: races.map((race) => ({ ...race, closed_at_utc: pastClose })),
    stadiums: [
      { stadium_number: 24, stadium_name: '大村' },
      { stadium_number: 23, stadium_name: '唐津' },
    ],
    listDate: '2026-12-19',
    listStadium: '24',
  },
};
