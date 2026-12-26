import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithMantine } from '../../test/render';
import { PaperComparison } from './PaperComparison';

describe('PaperComparison', () => {
  it('shows an empty pending state instead of an error', () => {
    renderWithMantine(<PaperComparison items={[]} />);
    expect(
      screen.getByText('公開済みの仮想購入はありません。予測待ち、または公開前です。'),
    ).toBeVisible();
  });
});
