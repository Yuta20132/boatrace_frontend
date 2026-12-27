import { fireEvent, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { renderWithMantine } from '../../test/render';
import { WeatherSummary } from './WeatherSummary';

it('separates stations, datums and observed tides, preserving zero and gaps', () => {
  const point = {
    station_code: 'A', datum: 'DL', tide_kind: 'predicted',
    target_at_utc: '2026-12-18T15:00:00Z', height_cm: 0,
  };
  renderWithMantine(<WeatherSummary weather={null} tides={[
    point,
    { ...point, height_cm: -4, target_at_utc: '2026-12-18T17:00:00Z' },
    { ...point, station_code: 'B' },
    { ...point, datum: 'TP' },
    { ...point, tide_kind: 'observed' },
  ]} />);
  fireEvent.click(screen.getByText('当日の潮位（日本時間）'));
  expect(screen.getAllByRole('img')).toHaveLength(4);
  expect(screen.getByText(/最高 0時 0cm .*最低 2時 -4cm/)).toBeVisible();
  const graph = screen.getByRole('img', { name: 'A / 天文潮位 / DL 毎時の潮位' });
  expect(graph.querySelector('path')?.getAttribute('d')).not.toContain('L');
});
