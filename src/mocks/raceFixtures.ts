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

const readyEntries: RaceEntry[] = [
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
    exhibition_course: 4,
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
  stadium_name: string;
};

const mockRaceMeta: Record<string, MockRaceMeta> = {
  [DESIGN_RACE_ID]: {
    race_number: 12,
    stadium_number: 24,
    stadium_name: '大村',
  },
  [ALTERNATE_RACE_ID]: {
    race_number: 11,
    stadium_number: 24,
    stadium_name: '大村',
  },
  [CLOSED_PENDING_RACE_ID]: {
    race_number: 10,
    stadium_number: 24,
    stadium_name: '大村',
  },
  [FICTIONAL_STADIUM_RACE_ID]: {
    race_number: 1,
    stadium_number: FICTIONAL_STADIUM_NUMBER,
    stadium_name: FICTIONAL_STADIUM_NAME,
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

const baseSummary: Omit<RaceSummary, 'closing_at_utc'> = {
  race_id: DESIGN_RACE_ID,
  stadium_number: 24,
  stadium_name: '大村',
  race_number: 12,
  race_status: '販売中',
  prediction_status: 'ready',
};

function currentSummary(
  scenario?: MockScenario,
  raceId: string = DESIGN_RACE_ID,
): RaceSummary {
  const meta = mockRaceMeta[raceId] ?? mockRaceMeta[DESIGN_RACE_ID];
  const summary: RaceSummary = {
    ...baseSummary,
    race_id: raceId,
    race_number: meta.race_number,
    stadium_number: meta.stadium_number,
    stadium_name: meta.stadium_name,
    closing_at_utc: closingAtUtcForRace(raceId, scenario ?? 'ready'),
  };
  if (scenario === 'historical' || scenario === 'result_confirmed') {
    return {
      ...summary,
      race_status: '確定',
    };
  }
  if (scenario === 'result_tie') {
    return {
      ...summary,
      race_status: '確定',
    };
  }
  return summary;
}

function withExhibitionCleared(entries: RaceEntry[]): RaceEntry[] {
  return entries.map((entry) => ({
    ...entry,
    exhibition_st: null,
    exhibition_course: null,
    exhibition_time_sec: null,
  }));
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
      race_status: '中止',
      prediction_status: 'unavailable',
    };
  }
  return summary;
}

function warningsForScenario(scenario: MockScenario): string[] | null {
  if (scenario === 'withdrawn') {
    return ['4号艇が欠場したため、このレースの予測は利用できません。'];
  }
  if (scenario === 'cancelled') {
    return ['レースが中止のため、このレースの予測は利用できません。'];
  }
  return null;
}

export function raceDetailForScenario(
  scenario: MockScenario,
  raceId: string = DESIGN_RACE_ID,
  asOf: string | null = null,
): RaceDetail {
  const summary = raceSummaryForScenario(scenario, raceId);
  const predictionId = predictionIdForScenario(scenario, asOf);

  if (scenario === 'before_exhibition') {
    return {
      ...summary,
      prediction_id: null,
      entries: withExhibitionCleared(readyEntries),
      weather: {
        wind_speed_mps: 3,
        wave_height_cm: 2,
        water_temperature_c: 14.5,
      },
      conditions_provisional: {
        cancelled: false,
        stabilizer: false,
        entry_fixed: false,
      },
      prediction: null,
      analysis: null,
      warnings_provisional: warningsForScenario(scenario),
    };
  }

  if (scenario === 'withdrawn') {
    return {
      ...summary,
      prediction_id: null,
      entries: readyEntries.map((entry) => {
        if (entry.entry_number === 4) {
          return {
            ...entry,
            withdrawn_provisional: true,
            exhibition_st: null,
            exhibition_course: null,
            exhibition_time_sec: null,
          };
        }
        if (entry.entry_number === 5) {
          return {
            ...entry,
            exhibition_st: null,
            exhibition_course: null,
            exhibition_time_sec: null,
          };
        }
        return entry;
      }),
      weather: {
        wind_speed_mps: 3,
        wave_height_cm: 2,
        water_temperature_c: 14.5,
      },
      conditions_provisional: {
        cancelled: false,
        stabilizer: true,
        entry_fixed: true,
      },
      prediction: null,
      analysis: null,
      warnings_provisional: warningsForScenario(scenario),
    };
  }

  if (scenario === 'cancelled') {
    return {
      ...summary,
      prediction_id: null,
      entries: readyEntries,
      weather: {
        wind_speed_mps: 3,
        wave_height_cm: 2,
        water_temperature_c: 14.5,
      },
      conditions_provisional: {
        cancelled: true,
        stabilizer: false,
        entry_fixed: false,
      },
      prediction: null,
      analysis: null,
      warnings_provisional: warningsForScenario(scenario),
    };
  }

  if (scenario === 'conditions_unfetched') {
    return {
      ...summary,
      prediction_id: predictionId,
      entries: readyEntries.map((entry) => ({
        entry_number: entry.entry_number,
        racer_name: entry.racer_name,
        racer_number: entry.racer_number,
        average_st: entry.average_st,
        exhibition_st: entry.exhibition_st,
        exhibition_course: entry.exhibition_course,
        exhibition_time_sec: entry.exhibition_time_sec,
      })),
      weather: {
        wind_speed_mps: null,
        wave_height_cm: null,
        water_temperature_c: null,
      },
      prediction: {
        prediction_id: predictionId,
        trifectas: topPredictionTrifectas(5),
        first_place_probabilities:
          predictionFixture.data.first_place_probabilities,
      },
      analysis: detailAnalysisForScenario(scenario, predictionId),
      warnings_provisional: warningsForScenario(scenario),
    };
  }

  const analysisScenario =
    scenario === 'prediction_changed' ? 'analysis_running' : scenario;

  return {
    ...summary,
    prediction_id: predictionId,
    entries:
      raceId === FICTIONAL_STADIUM_RACE_ID
        ? readyEntries.map((entry) => ({
            ...entry,
            racer_number: String(4100 + entry.entry_number),
            racer_name: `仮置き選手${entry.entry_number}`,
          }))
        : readyEntries,
    weather: {
      wind_speed_mps: 3,
      wave_height_cm: 2,
      water_temperature_c: 14.5,
    },
    conditions_provisional: {
      cancelled: false,
      stabilizer: true,
      entry_fixed: false,
    },
    prediction: {
      prediction_id: predictionId,
      trifectas: topPredictionTrifectas(5),
      first_place_probabilities: predictionFixture.data.first_place_probabilities,
    },
    analysis: detailAnalysisForScenario(analysisScenario, predictionId),
    warnings_provisional: warningsForScenario(scenario),
  };
}
