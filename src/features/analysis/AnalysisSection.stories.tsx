import type { Meta, StoryObj } from '@storybook/react-vite';
import { AnalysisSection } from './AnalysisSection';

const payload = {
  summary: '1号艇の1着確率が高い。',
  observations: [
    {
      text: '展示タイムは1号艇が速い。',
      evidence_ids: ['ev_001'],
    },
  ],
  limitations: ['本番進入は未確定。'],
};

const meta = {
  title: 'analysis/AnalysisSection',
  component: AnalysisSection,
  args: {
    onOpenEvidence: () => undefined,
  },
} satisfies Meta<typeof AnalysisSection>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Ready: Story = {
  args: {
    predictionPublished: true,
    status: 'ready',
    payload,
    failed: false,
    limitReached: false,
  },
};

export const Generating: Story = {
  args: {
    predictionPublished: true,
    status: 'running',
    payload: null,
    failed: false,
    limitReached: false,
  },
};

export const Failed: Story = {
  args: {
    predictionPublished: true,
    status: 'failed',
    payload: null,
    failed: true,
    limitReached: false,
  },
};

export const Waiting: Story = {
  args: {
    predictionPublished: false,
    status: null,
    payload: null,
    failed: false,
    limitReached: false,
  },
};
