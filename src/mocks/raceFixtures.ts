import { mockHistory } from './entryHistory';
import predictionFixture from './fixtures/prediction-pred_001-limit-1.json';
import { detailAnalysisForScenario } from './analysisFixtures';
import { currentPredictionChangedId } from './predictionChanged';
import { topPredictionTrifectas } from './predictionCatalog';
import type { RaceDetail, RaceEntry, RaceSummary } from '../features/races/api';
import { shiftJapanDate, todayInJapan } from '../lib/datetime';

export const MOCK_SCENARIOS = [
  'ready',
  'before_exhibition',
  'withdrawn',
  'conditions_unfetched',
  'cancelled',
  'odds_missing',
  'offline',
  'analysis_running',
  'analysis_failed',
  'analysis_fallback',
  'evidence_missing',
  'evidence_error',
  'historical',
  'result_tie',
  'result_confirmed',
  'prediction_changed',
  'list_error',
  'refresh_fail',
] as const;

export type MockScenario = (typeof MOCK_SCENARIOS)[number];

export function parseMockScenario(value: string | null): MockScenario {
  if (
    value === 'before_exhibition' ||
    value === 'withdrawn' ||
    value === 'conditions_unfetched' ||
    value === 'cancelled' ||
    value === 'odds_missing' ||
    value === 'offline' ||
    value === 'analysis_running' ||
    value === 'analysis_failed' ||
    value === 'analysis_fallback' ||
    value === 'evidence_missing' ||
    value === 'evidence_error' ||
    value === 'historical' ||
    value === 'result_tie' ||
    value === 'result_confirmed' ||
    value === 'prediction_changed' ||
    value === 'list_error' ||
    value === 'refresh_fail'
  ) {
    return value;
  }
  return 'ready';
}

/**
 * Mock-only closing time. The design example is 20:40 JST on 2026-12-19.
 * Commentary polling stops at the deadline, so the mock keeps that clock
 * time on a still-open Japan date. This is not the API contract.
 */
export function mockClosingAtUtc(now: Date = new Date()): string {
  const japanToday = todayInJapan(now);
  const closeToday = new Date(`${japanToday}T20:40:00+09:00`);
  const closingDate =
    now.getTime() < closeToday.getTime()
      ? japanToday
      : shiftJapanDate(japanToday, 1);
  return `${closingDate}T11:40:00.000Z`;
}

export const readyEntries: RaceEntry[] = [
  {
    entry_number: 1,
    racer_name: '山田太郎',
    racer_number: '4001',
    ...mockHistory(1),
    rank_label: 'A1',
    branch_label: '長崎',
    age: 34,
    weight_kg: 52.5,
    flying_count: 0,
    late_count: 0,
    national_win_rate: 6.85,
    national_top_2_percent: 48.32,
    national_top_3_percent: 67.41,
    local_win_rate: 7.12,
    local_top_2_percent: 55.00,
    local_top_3_percent: 72.50,
    motor_number: 17,
    motor_top_2_percent: 38.52,
    motor_top_3_percent: 56.40,
    boat_number: 42,
    boat_top_2_percent: 33.33,
    boat_top_3_percent: 50.00,
    exhibition_weight_kg: 52.2,
    weight_adjustment_kg: 0,
    tilt_deg: -0.5,
    parts_changed_count: 0,
    average_st: 0.15,
    exhibition_st: 0.12,
    exhibition_course: 1,
    exhibition_time_sec: 6.72,
  },
  {
    entry_number: 2,
    racer_name: '佐藤花子',
    racer_number: '4002',
    ...mockHistory(2),
    rank_label: 'A2',
    branch_label: '福岡',
    age: 29,
    weight_kg: 47,
    flying_count: 1,
    late_count: 0,
    national_win_rate: 5.9,
    national_top_2_percent: 39.52,
    national_top_3_percent: 60.18,
    local_win_rate: 5.25,
    local_top_2_percent: 31.25,
    local_top_3_percent: 56.25,
    motor_number: 35,
    motor_top_2_percent: 41.20,
    motor_top_3_percent: 59.22,
    boat_number: 63,
    boat_top_2_percent: 36.66,
    boat_top_3_percent: 52.21,
    exhibition_weight_kg: 46.5,
    weight_adjustment_kg: 0.5,
    tilt_deg: 0,
    parts_changed_count: 1,
    average_st: 0.16,
    exhibition_st: -0.02,
    exhibition_course: 2,
    exhibition_time_sec: 6.8,
  },
  {
    entry_number: 3,
    racer_name: '鈴木一郎',
    racer_number: '4003',
    ...mockHistory(3),
    rank_label: 'A1',
    branch_label: '佐賀',
    age: 41,
    weight_kg: 52,
    flying_count: 0,
    late_count: 0,
    national_win_rate: 6.64,
    national_top_2_percent: 47.55,
    national_top_3_percent: 66.4,
    local_win_rate: 6.95,
    local_top_2_percent: 50,
    local_top_3_percent: 70,
    motor_number: 23,
    motor_top_2_percent: 29.55,
    motor_top_3_percent: 42.25,
    boat_number: 11,
    boat_top_2_percent: 42.31,
    boat_top_3_percent: 60.11,
    exhibition_weight_kg: 52,
    weight_adjustment_kg: 0,
    tilt_deg: 0.5,
    parts_changed_count: 0,
    average_st: 0.14,
    exhibition_st: 0,
    exhibition_course: 3,
    exhibition_time_sec: 6.72,
  },
  {
    entry_number: 4,
    racer_name: '高橋次郎',
    racer_number: '4004',
    ...mockHistory(4),
    rank_label: 'B1',
    branch_label: '山口',
    age: 36,
    weight_kg: 53.4,
    flying_count: 0,
    late_count: 1,
    national_win_rate: 4.90,
    national_top_2_percent: 29.54,
    national_top_3_percent: 44.37,
    local_win_rate: 4.82,
    local_top_2_percent: 28.5,
    local_top_3_percent: 40,
    motor_number: 51,
    motor_top_2_percent: 37.5,
    motor_top_3_percent: 57.24,
    boat_number: 37,
    boat_top_2_percent: 33,
    boat_top_3_percent: 46.89,
    exhibition_weight_kg: 53.2,
    weight_adjustment_kg: 0,
    tilt_deg: -0.5,
    parts_changed_count: 0,
    average_st: 0.18,
    exhibition_st: null,
    exhibition_course: 4,
    exhibition_time_sec: 6.75,
  },
  {
    entry_number: 5,
    racer_name: '伊藤三郎',
    racer_number: '4005',
    ...mockHistory(5),
    rank_label: 'B1',
    branch_label: '東京',
    age: 25,
    weight_kg: 51.8,
    flying_count: 0,
    late_count: 0,
    national_win_rate: 4.21,
    national_top_2_percent: 23.66,
    national_top_3_percent: 38.7,
    local_win_rate: null,
    local_top_2_percent: null,
    local_top_3_percent: null,
    motor_number: 12,
    motor_top_2_percent: 32.71,
    motor_top_3_percent: 51.4,
    boat_number: 59,
    boat_top_2_percent: 32.92,
    boat_top_3_percent: 48.21,
    exhibition_weight_kg: 51.6,
    weight_adjustment_kg: 0.4,
    tilt_deg: 0,
    parts_changed_count: 2,
    average_st: 0.17,
    exhibition_st: 0.14,
    exhibition_course: 5,
    exhibition_time_sec: 6.81,
  },
  {
    entry_number: 6,
    racer_name: '渡辺四郎',
    racer_number: '4006',
    ...mockHistory(6),
    rank_label: 'B2',
    branch_label: '大阪',
    age: 22,
    weight_kg: 52,
    flying_count: 1,
    late_count: 0,
    national_win_rate: 3.54,
    national_top_2_percent: 12.7,
    national_top_3_percent: 29.11,
    local_win_rate: 3.4,
    local_top_2_percent: 0,
    local_top_3_percent: 20,
    motor_number: 66,
    motor_top_2_percent: 35.61,
    motor_top_3_percent: 50.4,
    boat_number: 27,
    boat_top_2_percent: 29.91,
    boat_top_3_percent: 42,
    exhibition_weight_kg: 52,
    weight_adjustment_kg: 0,
    tilt_deg: -0.5,
    parts_changed_count: 0,
    average_st: 0.19,
    exhibition_st: 0.11,
    exhibition_course: 6,
    exhibition_time_sec: 6.79,
  },
];

export const DESIGN_RACE_ID = '48201';
export const ALTERNATE_RACE_ID = '48200';
export const CLOSED_PENDING_RACE_ID = '48199';
export const FICTIONAL_STADIUM_RACE_ID = '99001';

/**
 * Fictional stadium used only so a multi-stadium list can be sorted.
 * The number and name are provisional mock values, not the API contract.
 */
export const FICTIONAL_STADIUM_NUMBER = 99;
export const FICTIONAL_STADIUM_NAME = '仮置き場';

type MockRaceMeta = {
  race_number: number;
  stadium_number: number;
};

const mockRaceMeta: Record<string, MockRaceMeta> = {
  [DESIGN_RACE_ID]: {
    race_number: 12,
    stadium_number: 24,
  },
  [ALTERNATE_RACE_ID]: {
    race_number: 11,
    stadium_number: 24,
  },
  [CLOSED_PENDING_RACE_ID]: {
    race_number: 10,
    stadium_number: 24,
  },
  [FICTIONAL_STADIUM_RACE_ID]: {
    race_number: 1,
    stadium_number: FICTIONAL_STADIUM_NUMBER,
  },
};

export function isMockRaceId(raceId: string): boolean {
  return raceId in mockRaceMeta;
}

export function mockClosedPendingAtUtc(now: Date = new Date()): string {
  const japanToday = todayInJapan(now);
  return `${shiftJapanDate(japanToday, -1)}T11:10:00.000Z`;
}

export function mockFictionalClosingAtUtc(now: Date = new Date()): string {
  return new Date(Date.parse(mockClosingAtUtc(now)) - 20 * 60 * 1000).toISOString();
}

function closingAtUtcForRace(
  raceId: string,
  scenario: MockScenario,
  now: Date = new Date(),
): string {
  if (scenario === 'historical') {
    return '2026-12-19T11:40:00.000Z';
  }
  if (raceId === CLOSED_PENDING_RACE_ID) {
    return mockClosedPendingAtUtc(now);
  }
  if (raceId === FICTIONAL_STADIUM_RACE_ID) {
    return mockFictionalClosingAtUtc(now);
  }
  return mockClosingAtUtc(now);
}

function currentSummary(
  scenario?: MockScenario,
  raceId: string = DESIGN_RACE_ID,
): RaceSummary {
  const meta = mockRaceMeta[raceId] ?? mockRaceMeta[DESIGN_RACE_ID]!;
  const closedAtUtc = closingAtUtcForRace(raceId, scenario ?? 'ready');
  const closed = Date.now() >= Date.parse(closedAtUtc);
  const summary: RaceSummary = {
    race_id: raceId,
    race_date: todayInJapan(),
    stadium_number: meta.stadium_number,
    race_number: meta.race_number,
    closed_at_utc: closedAtUtc,
    race_status: closed ? 'closed' : 'open',
    prediction_status: 'ready',
  };
  if (scenario === 'historical' || scenario === 'result_confirmed' || scenario === 'result_tie') {
    return {
      ...summary,
      race_status: 'finished',
    };
  }
  return summary;
}

export function withoutExhibition(entry: RaceEntry): RaceEntry {
  return {
    ...entry,
    exhibition_st: null,
    exhibition_course: null,
    exhibition_time_sec: null,
    lap_time_sec: null,
    half_lap_time_sec: null,
    turn_time_sec: null,
    straight_time_sec: null,
    start_type: null,
    rating_max: null,
    exhibition_rating: null,
    exhibition_rating_mark: null,
    exhibition_weight_kg: null,
    weight_adjustment_kg: null,
    tilt_deg: null,
    parts_changed_count: null,
  };
}

function predictionIdForScenario(
  scenario: MockScenario,
  asOf: string | null = null,
): string {
  if (scenario === 'prediction_changed' && !asOf) {
    return currentPredictionChangedId();
  }
  return 'pred_001';
}

export function raceSummaryForScenario(
  scenario: MockScenario,
  raceId: string = DESIGN_RACE_ID,
): RaceSummary {
  const summary = currentSummary(scenario, raceId);
  if (scenario === 'before_exhibition') {
    return { ...summary, prediction_status: 'pending' };
  }
  if (scenario === 'withdrawn') {
    return { ...summary, prediction_status: 'unavailable' };
  }
  if (scenario === 'cancelled') {
    return {
      ...summary,
      race_status: 'cancelled',
      prediction_status: 'unavailable',
    };
  }
  return summary;
}

function warningsForScenario(scenario: MockScenario): string[] {
  if (scenario === 'withdrawn') {
    return ['4号艇が欠場したため、このレースの予測は利用できません。'];
  }
  if (scenario === 'cancelled') {
    return ['レースが中止のため、このレースの予測は利用できません。'];
  }
  return [];
}

function raceInfoFromSummary(summary: RaceSummary): RaceDetail['race'] {
  return {
    ...summary,
    title: '架空開催',
    distance_m: 1800,
  };
}

const weather = {
  weather_label: '晴れ',
  relative_wind_direction: '向かい風',
  air_temperature_c: 12.5,
  wind_speed_mps: 3,
  wave_height_cm: 2,
  water_temperature_c: 14.5,
};

export function raceDetailForScenario(
  scenario: MockScenario,
  raceId: string = DESIGN_RACE_ID,
  asOf: string | null = null,
): RaceDetail {
  const summary = raceSummaryForScenario(scenario, raceId);
  const predictionId = predictionIdForScenario(scenario, asOf);
  const race = raceInfoFromSummary(summary);

  if (scenario === 'before_exhibition') {
    return {
      race,
      entries: readyEntries.map(withoutExhibition),
      weather,
      conditions: {
        is_cancelled: false,
        has_stabilizer: false,
        is_fixed_entry: false,
        withdrawn_entries: [],
      },
      prediction: null,
      analysis: null,
      warnings: warningsForScenario(scenario),
    };
  }

  if (scenario === 'withdrawn') {
    return {
      race,
      entries: readyEntries.map((entry) =>
        [4, 5].includes(entry.entry_number) ? withoutExhibition(entry) : entry,
      ),
      weather,
      conditions: {
        is_cancelled: false,
        has_stabilizer: true,
        is_fixed_entry: true,
        withdrawn_entries: [4],
      },
      prediction: null,
      analysis: null,
      warnings: warningsForScenario(scenario),
    };
  }

  if (scenario === 'cancelled') {
    return {
      race,
      entries: readyEntries,
      weather,
      conditions: {
        is_cancelled: true,
        has_stabilizer: false,
        is_fixed_entry: false,
        withdrawn_entries: [],
      },
      prediction: null,
      analysis: null,
      warnings: warningsForScenario(scenario),
    };
  }

  if (scenario === 'conditions_unfetched') {
    return {
      race: { ...race, prediction_status: 'ready' },
      entries: readyEntries,
      weather: {
        wind_speed_mps: null,
        wave_height_cm: null,
        water_temperature_c: null,
      },
      conditions: {} as RaceDetail['conditions'],
      prediction: {
        prediction_id: predictionId,
        run_id: predictionFixture.data.run_id,
        prediction_at_utc: predictionFixture.data.prediction_at_utc,
        published_at_utc: predictionFixture.data.published_at_utc,
        top_trifectas: topPredictionTrifectas(5).map((item) => ({
          combination: item.combination as [number, number, number],
          probability: item.probability,
        })),
      },
      analysis: detailAnalysisForScenario(scenario, predictionId),
      warnings: [],
    };
  }

  const analysisScenario =
    scenario === 'prediction_changed' ? 'analysis_running' : scenario;

  return {
    race,
    tides: Array.from({ length: 24 }, (_, hour) => ({
      station_code: 'デモ', datum: 'DL', tide_kind: 'predicted',
      target_at_utc: new Date(Date.parse(race.race_date + 'T00:00:00+09:00') + hour*3600000).toISOString(),
      height_cm: Math.round(85 + 42 * Math.sin(hour * Math.PI / 6)),
    })),
    entries:
      raceId === FICTIONAL_STADIUM_RACE_ID
        ? readyEntries.map((entry) => ({
            ...entry,
            racer_number: String(4100 + entry.entry_number),
            racer_name: `仮置き選手${entry.entry_number}`,
          }))
        : readyEntries,
    weather,
    conditions: {
      is_cancelled: false,
      has_stabilizer: true,
      is_fixed_entry: false,
      withdrawn_entries: [],
    },
    prediction: {
      prediction_id: predictionId,
      run_id:
        predictionId === 'pred_002'
          ? 'v001_baseline_20261219_010100'
          : predictionFixture.data.run_id,
      prediction_at_utc: predictionFixture.data.prediction_at_utc,
      published_at_utc: predictionFixture.data.published_at_utc,
      top_trifectas: topPredictionTrifectas(5).map((item) => ({
        combination: item.combination as [number, number, number],
        probability: item.probability,
      })),
    },
    analysis: detailAnalysisForScenario(analysisScenario, predictionId),
    warnings: warningsForScenario(scenario),
  };
}
