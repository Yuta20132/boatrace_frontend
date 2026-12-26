import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithMantine } from '../../test/render';
import { EvidenceDrawer } from './EvidenceDrawer';

describe('EvidenceDrawer', () => {
  it('shows boat number, value, unit, and available time', () => {
    renderWithMantine(
      <EvidenceDrawer
        opened
        onClose={vi.fn()}
        evidenceIds={['ev_001']}
        evidenceList={[
          {
            evidence_id: 'ev_001',
            metric: 'exhibition_time_sec',
            entry_number: 1,
            value: 6.71,
            unit: 'sec',
            source_table: 'entry_previews',
            fetch_id: '900101',
            available_at_utc: '2026-12-19T11:20:00Z',
          },
        ]}
        loading={false}
        failed={false}
      />,
    );

    expect(screen.getByLabelText('1号艇')).toBeInTheDocument();
    expect(screen.getByText('値 6.71 sec')).toBeInTheDocument();
    expect(screen.getByText(/利用可能時刻/)).toBeInTheDocument();
  });

  it('shows missing evidence without filling the latest exhibition value', () => {
    renderWithMantine(
      <EvidenceDrawer
        opened
        onClose={vi.fn()}
        evidenceIds={['ev_missing']}
        evidenceList={[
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
        ]}
        loading={false}
        failed={false}
      />,
    );

    expect(screen.getByText('根拠を取得できません')).toBeInTheDocument();
    expect(screen.queryByText('値 6.72 sec')).not.toBeInTheDocument();
  });

  it('offers a retry when the evidence fetch failed', () => {
    const onRetry = vi.fn();
    renderWithMantine(
      <EvidenceDrawer
        opened
        onClose={vi.fn()}
        evidenceIds={['ev_001']}
        evidenceList={null}
        loading={false}
        failed
        onRetry={onRetry}
      />,
    );

    screen.getByRole('button', { name: '再試行' }).click();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
