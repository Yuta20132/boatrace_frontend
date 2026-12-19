import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithMantine } from '../../test/render';
import { AnalysisSection } from './AnalysisSection';

const payload = {
  summary: '<b>1号艇の1着確率が高い。</b>',
  observations: [
    {
      text: '展示タイムは1号艇が速い。',
      evidence_ids: ['ev_001'],
    },
  ],
  limitations: ['本番進入は未確定。'],
};

describe('AnalysisSection', () => {
  it('places commentary under the documented labels and renders text as text', () => {
    renderWithMantine(
      <AnalysisSection
        predictionPublished
        status="ready"
        payload={payload}
        failed={false}
        limitReached={false}
        onOpenEvidence={vi.fn()}
      />,
    );

    expect(screen.getByRole('heading', { name: '予測の要約' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '確認できた事実' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '不足している情報' })).toBeInTheDocument();
    expect(screen.getByText('<b>1号艇の1着確率が高い。</b>')).toBeInTheDocument();
    expect(screen.queryByText('1号艇の1着確率が高い。')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '根拠を見る' })).toBeInTheDocument();
  });

  it('labels fallback commentary and keeps failure inside the commentary area', () => {
    renderWithMantine(
      <AnalysisSection
        predictionPublished
        status="fallback"
        payload={payload}
        failed={false}
        limitReached={false}
        onOpenEvidence={vi.fn()}
      />,
    );
    expect(screen.getByText('固定ルールによる要約')).toBeInTheDocument();
  });

  it('shows commentary failure only in the commentary labels', () => {
    renderWithMantine(
      <AnalysisSection
        predictionPublished
        status="failed"
        payload={null}
        failed={false}
        limitReached={false}
        onOpenEvidence={vi.fn()}
      />,
    );
    expect(screen.getByText('解説を取得できません')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: '予測の要約' })).not.toBeInTheDocument();
  });

  it('shows waiting, generating, and recheck without calling the limit a failure', () => {
    renderWithMantine(
      <AnalysisSection
        predictionPublished={false}
        status={null}
        payload={null}
        failed={false}
        limitReached={false}
        onOpenEvidence={vi.fn()}
      />,
    );
    expect(screen.getByText('解説待ち')).toBeInTheDocument();
  });

  it('shows generating commentary', () => {
    renderWithMantine(
      <AnalysisSection
        predictionPublished
        status="running"
        payload={null}
        failed={false}
        limitReached={false}
        onOpenEvidence={vi.fn()}
      />,
    );
    expect(screen.getByText('解説を生成中')).toBeInTheDocument();
  });

  it('offers a recheck after the poll limit', () => {
    renderWithMantine(
      <AnalysisSection
        predictionPublished
        status="running"
        payload={null}
        failed={false}
        limitReached
        onRecheck={vi.fn()}
        onOpenEvidence={vi.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: '解説を再確認' })).toBeInTheDocument();
    expect(screen.queryByText('解説を取得できません')).not.toBeInTheDocument();
  });
});
