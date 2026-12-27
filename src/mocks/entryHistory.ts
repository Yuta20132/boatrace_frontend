import type { RaceEntry } from '../features/races/api';
import { BOAT_NUMBERS } from '../features/races/entryDisplay';
import { shiftJapanDate, todayInJapan } from '../lib/datetime';

const finishes = [
  [1, 1, 1, 1, 1, 1, 2, 2, 2, 3, 4, 5],
  [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 5, 6],
  [1, 1, 2, 2, 2, 3, 3, 4, 4, 4, 5, 6],
  [1, 1, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6],
  [1, 2, 2, 3, 3, 4, 4, 4, 5, 5, 6, 6],
  [2, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 6],
];
const methods = [
  ['逃げ', '逃げ', '逃げ', '逃げ', '逃げ', '抜き'],
  ['差し', '差し', 'まくり'],
  ['まくり', 'まくり差し'],
  ['まくり', '差し'],
  ['まくり差し'],
  [],
];

export function mockHistory(racer: number): Partial<RaceEntry> {
  const results = finishes.map((places) =>
    places.map((place) => Math.min(6, place + Math.floor((racer - 1) / 2))),
  );
  const frame_stats = results.map((places, index) => {
    const wins: Record<string, number> = {};
    places.forEach((place, i) => {
      if (place === 1) {
        const key = methods[index][i];
        wins[key] = (wins[key] ?? 0) + 1;
      }
    });
    return {
      entry_number: index + 1,
      starts: places.length,
      points: places.reduce((sum, place) => sum + [0, 10, 8, 6, 4, 2, 1][place], 0),
      top_two: places.filter((place) => place <= 2).length,
      top_three: places.filter((place) => place <= 3).length,
      wins,
    };
  });
  const meeting_starts = [0, 1, 2, 3].map((i) => {
    const lane = BOAT_NUMBERS[(racer + i) % 6];
    return {
      race_date: shiftJapanDate(todayInJapan(), [-3, -2, -2, -1][i]),
      race_number: [racer, racer, racer + 6, racer + 4][i],
      entry_number: lane,
      course: lane,
      st: [0.14, 0.12, 0.18, 0.09][i],
      finish: String(results[lane - 1][i]),
    };
  });
  const recent_starts = [...meeting_starts].reverse().map((s, i) => ({
    ...s,
    st_rank: 1 + ((i + racer) % 5),
    exhibition_st: i === 1 ? null : 0.1 + i * 0.01,
  }));
  for (let i = 4; i < 30; i++) {
    const lane = BOAT_NUMBERS[(i + racer) % 6];
    recent_starts.push({
      race_date: shiftJapanDate(todayInJapan(), -i - 4),
      race_number: (i % 12) + 1,
      entry_number: lane,
      course: lane,
      finish: String(results[lane - 1][i % 12]),
      st: 0.1 + (i % 7) * 0.02,
      st_rank: 1 + (i % 6),
      exhibition_st: i % 4 ? 0.12 : null,
    });
  }
  const i = racer - 1;
  return {
    water_records: Object.fromEntries(
      ['向かい風', '追い風', '横風', '無風', 'wind_low', 'wind_mid', 'wind_high',
       'wave_low', 'wave_mid', 'wave_high', 'day', 'night'].map((key, index) => [
        key, { starts: 18 + index, wins: (7 - racer + index) % 8, seconds: 4, thirds: 3 },
      ]),
    ),
    frame_stats,
    meeting_starts,
    recent_starts,
    lap_time_sec: [36.62, 36.88, 36.62, 37.13, 37.02, 37.25][i],
    turn_time_sec: [5.52, 5.59, 5.48, 5.76, 5.69, 5.81][i],
    straight_time_sec: [7.31, 7.27, 7.32, 7.41, 7.33, 7.45][i],
    exhibition_rating: [6, 5, 6, 4, 5, 3][i],
    rating_max: 7,
    start_type: racer <= 3 ? 'S' : 'D',
    motor_rating: ['A', 'B', 'A', 'C', 'B', 'C'][i],
    acceleration_rating: ['◎', '○', '◎', '△', '○', '△'][i],
    straight_rating: ['○', '◎', '○', '○', '△', '○'][i],
    turn_rating: ['○', '○', '◎', '△', '○', '△'][i],
    racer_comment: [
      '起こしが良く、出足に余裕がある。',
      '直線は良い。ターンの出口を調整したい。',
      '回り足が良く、乗りやすい。',
      '出足に重さが残る。',
      '乗り心地は上向いている。',
      null,
    ][i],
    inspection_time: [6.68, 6.72, 6.7, 6.75, 6.81, 6.77][i],
    inspection_rank: [3, 12, 6, 23, 38, 31][i],
    inspection_count: 48,
    standings: [
      {
        ranking: [2, 8, 4, 25, 32, 37][i],
        score_rate: [8.5, 7, 8, 5, 4.5, 4][i],
        points: [34, 28, 32, 20, 18, 16][i],
        penalty_points: 0,
        stage_label: null,
        remarks: null,
      },
    ],
    course_stats: {
      inside: 12,
      second: 12,
      escapes: [6, 5, 4, 3, 2, 2][i],
      allowed: [5, 6, 4, 7, 8, 6][i],
      passed: 2,
      swept: 2,
      swept_passed: 1,
    },
  };
}
