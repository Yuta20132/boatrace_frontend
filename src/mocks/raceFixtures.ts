import predictionFixture from './fixtures/prediction-pred_001-limit-1.json';
import { detailAnalysisForScenario } from './analysisFixtures';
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
  'historical',
  'result_tie',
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
    value === 'historical' ||
    value === 'result_tie'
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

const mockRaceNumbers: Record<string, number> = {
  [DESIGN_RACE_ID]: 12,
  [ALTERNATE_RACE_ID]: 11,
};

export function isMockRaceId(raceId: string): boolean {
  return raceId in mockRaceNumbers;
}

const baseSummary: Omit<RaceSummary, 'closing_at_utc'> = {
  race_id: DESIGN_RACE_ID,
  stadium_number: 24,
  stadium_name: '大村',
  race_number: 12,
  race_status: '販売中',
  prediction_status: 'ready',
};

function currentSummary(scenario?: MockScenario): RaceSummary {
  if (scenario === 'historical') {
    return {
      ...baseSummary,
      closing_at_utc: '2026-12-19T11:40:00.000Z',
      race_status: '確定',
    };
  }
  if (scenario === 'result_tie') {
    return {
      ...baseSummary,
      closing_at_utc: mockClosingAtUtc(),
      race_status: '確定',
    };
  }
  return { ...baseSummary, closing_at_utc: mockClosingAtUtc() };
}

function withExhibitionCleared(entries: RaceEntry[]): RaceEntry[] {
  return entries.map((entry) => ({
    ...entry,
    exhibition_st: null,
    exhibition_course: null,
    exhibition_time_sec: null,
  }));
}

export function raceSummaryForScenario(
  scenario: MockScenario,
  raceId: string = DESIGN_RACE_ID,
): RaceSummary {
  const summary = {
    ...currentSummary(scenario),
    race_id: raceId,
    race_number: mockRaceNumbers[raceId] ?? 12,
  };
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

export function raceDetailForScenario(
  scenario: MockScenario,
  raceId: string = DESIGN_RACE_ID,
): RaceDetail {
  const summary = raceSummaryForScenario(scenario, raceId);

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
    };
  }

  if (scenario === 'conditions_unfetched') {
    return {
      ...summary,
      prediction_id: 'pred_001',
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
        prediction_id: 'pred_001',
        trifectas: topPredictionTrifectas(5),
        first_place_probabilities:
          predictionFixture.data.first_place_probabilities,
      },
      analysis: detailAnalysisForScenario(scenario, 'pred_001'),
    };
  }

  return {
    ...summary,
    prediction_id: 'pred_001',
    entries: readyEntries,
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
      prediction_id: 'pred_001',
      trifectas: topPredictionTrifectas(5),
      first_place_probabilities: predictionFixture.data.first_place_probabilities,
    },
    analysis: detailAnalysisForScenario(scenario, 'pred_001'),
  };
}
