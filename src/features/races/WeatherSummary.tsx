import { IconWind, IconRipple, IconTemperature } from '@tabler/icons-react';
import { Group, Text } from '@mantine/core';
import { formatWeatherValue } from '../../lib/formatters';
import type { RaceDetail, RaceWeather } from './api';

type Tide = NonNullable<RaceDetail['tides']>[number];
const hour = (point: Tide) => (new Date(point.target_at_utc).getUTCHours() + 9) % 24;
function TideChart({ label, points }: { label: string; points: Tide[] }) {
  const sorted = [...points].sort((a, b) => hour(a) - hour(b));
  const low = sorted.reduce((a, b) => (a.height_cm <= b.height_cm ? a : b));
  const high = sorted.reduce((a, b) => (a.height_cm >= b.height_cm ? a : b));
  const x = (h: number) => 14 + h * 14;
  const y = (v: number) =>
    49 -
    ((v - (low.height_cm + high.height_cm) / 2) * 76) /
      Math.max(1, high.height_cm - low.height_cm);
  return (
    <figure style={{ margin: '10px 0', fontSize: 12 }}>
      <figcaption>
        {label}　最高 {hour(high)}時 {high.height_cm}cm ／ 最低 {hour(low)}時 {low.height_cm}cm
      </figcaption>
      <svg
        viewBox="0 0 350 114"
        role="img"
        aria-label={label + ' 毎時の潮位'}
        style={{ width: '100%', maxHeight: 180 }}
      >
        {[0, 6, 12, 18, 23].map((h) => (
          <g key={h}>
            <line x1={x(h)} x2={x(h)} y1="5" y2="93" stroke="#d9e6f0" />
            <text x={x(h)} y="109" fontSize="10" textAnchor="middle" fill="#516580">
              {h}時
            </text>
          </g>
        ))}
        <path
          d={sorted
            .map(
              (p, i) =>
                (i && hour(p) === hour(sorted[i - 1]) + 1 ? 'L' : 'M') +
                x(hour(p)) +
                ' ' +
                y(p.height_cm),
            )
            .join(' ')}
          stroke="#1167bf"
          strokeWidth="2"
          fill="none"
        />
        {sorted.map((p) => (
          <circle
            key={p.target_at_utc}
            cx={x(hour(p))}
            cy={y(p.height_cm)}
            r="3"
            fill="#1256ab"
          >
            <title>
              {hour(p)}時 {p.height_cm}cm
            </title>
          </circle>
        ))}
      </svg>
    </figure>
  );
}
export function WeatherSummary({
  weather,
  tides,
}: {
  weather: RaceWeather | null | undefined;
  tides?: RaceDetail['tides'];
}) {
  const groups = new Map<string, Tide[]>();
  for (const t of tides ?? []) {
    const label = [
      t.station_code,
      t.tide_kind === 'predicted' ? '天文潮位' : '実測潮位',
      t.datum ?? '基準面不明',
    ].join(' / ');
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label)!.push(t);
  }
  const wind = weather?.relative_wind_direction;
  const arrow =
    wind === '追い風' ? '→' : wind === '向かい風' ? '←' : wind === '横風' ? '↕' : '';
  return (
    <div>
      <Group gap="sm" aria-label="気象">
        <Text>
          <IconWind size={18} aria-hidden="true" />
          風速 {formatWeatherValue(weather?.wind_speed_mps, 'm/s')}
        </Text>
        <Text>
          <IconRipple size={18} aria-hidden="true" />
          波高 {formatWeatherValue(weather?.wave_height_cm, 'cm')}
        </Text>
        <Text>
          <IconTemperature size={18} aria-hidden="true" />
          水温 {formatWeatherValue(weather?.water_temperature_c, '℃')}
        </Text>
        {weather?.weather_label && <Text>{weather.weather_label}</Text>}
        {weather?.air_temperature_c != null && <Text>気温 {weather.air_temperature_c}℃</Text>}
        <Text size="sm" c="blue.9">
          進行方向 →　風向 {wind ?? '—'} {arrow}
        </Text>
      </Group>
      <details style={{ marginTop: 8, color: '#365674', fontSize: 13 }}>
        <summary style={{ cursor: 'pointer' }}>当日の潮位（日本時間）</summary>
        {groups.size ? (
          <>
            <p>最高・最低は掲載された毎時値の範囲です。正確な満潮・干潮時刻とは異なります。</p>
            {Array.from(groups, ([label, points]) => (
              <TideChart key={label} label={label} points={points} />
            ))}
          </>
        ) : (
          <p>この場の潮位データは未取得です。</p>
        )}
      </details>
    </div>
  );
}
