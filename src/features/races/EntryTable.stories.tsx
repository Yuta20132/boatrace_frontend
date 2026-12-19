import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router';
import type { RaceEntry } from './api';
import { EntryTable } from './EntryTable';

const entries: RaceEntry[] = [
  {
    entry_number: 1,
    racer_name: '山田太郎',
    racer_number: '4001',
    average_st: 0.15,
    exhibition_st: 0.12,
    exhibition_course: 1,
    exhibition_time_sec: 6.72,
    withdrawn_provisional: false,
  },
  {
    entry_number: 2,
    racer_name: '佐藤花子',
    racer_number: '4002',
    average_st: 0.16,
    exhibition_st: -0.02,
    exhibition_course: 2,
    exhibition_time_sec: 6.8,
    withdrawn_provisional: false,
  },
  {
    entry_number: 3,
    racer_name: '鈴木一郎',
    racer_number: '4003',
    average_st: 0.14,
    exhibition_st: 0,
    exhibition_course: 3,
    exhibition_time_sec: 6.72,
    withdrawn_provisional: false,
  },
  {
    entry_number: 4,
    racer_name: '高橋次郎',
    racer_number: '4004',
    average_st: 0.18,
    exhibition_st: null,
    exhibition_course: null,
    exhibition_time_sec: 6.75,
    withdrawn_provisional: false,
  },
  {
    entry_number: 5,
    racer_name: '伊藤三郎',
    racer_number: '4005',
    average_st: 0.17,
    exhibition_st: 0.14,
    exhibition_course: 5,
    exhibition_time_sec: 6.81,
    withdrawn_provisional: false,
  },
  {
    entry_number: 6,
    racer_name: '渡辺四郎',
    racer_number: '4006',
    average_st: 0.19,
    exhibition_st: 0.11,
    exhibition_course: 6,
    exhibition_time_sec: 6.79,
    withdrawn_provisional: false,
  },
];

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
    entries: entries.map((entry) => ({
      ...entry,
      exhibition_st: null,
      exhibition_course: null,
      exhibition_time_sec: null,
    })),
    firstPlaceProbabilities: null,
  },
};

export const Withdrawn: Story = {
  args: {
    entries: entries.map((entry) =>
      entry.entry_number === 4
        ? {
            ...entry,
            withdrawn_provisional: true,
            exhibition_st: null,
            exhibition_course: null,
            exhibition_time_sec: null,
          }
        : entry,
    ),
    firstPlaceProbabilities: [0.52, 0.15, 0.18, 0.08, 0.04, 0.03],
  },
};
