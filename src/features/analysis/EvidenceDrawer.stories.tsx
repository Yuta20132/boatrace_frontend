import type { Meta, StoryObj } from '@storybook/react-vite';
import { EvidenceDrawer } from './EvidenceDrawer';

const meta = {
  title: 'analysis/EvidenceDrawer',
  component: EvidenceDrawer,
} satisfies Meta<typeof EvidenceDrawer>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Ready: Story = {
  args: {
    opened: true,
    onClose: () => undefined,
    evidenceIds: ['ev_001'],
    evidenceList: [
      {
        evidence_id: 'ev_001',
        metric: 'exhibition_time_sec',
        entry_number: 1,
        value: 6.72,
        unit: 'sec',
        source_table: 'entry_previews',
        fetch_id: '900101',
        available_at_utc: '2026-12-19T11:20:00Z',
      },
    ],
    loading: false,
    failed: false,
  },
};

export const FetchFailed: Story = {
  args: {
    opened: true,
    onClose: () => undefined,
    evidenceIds: ['ev_001'],
    evidenceList: null,
    loading: false,
    failed: true,
    onRetry: () => undefined,
  },
};
