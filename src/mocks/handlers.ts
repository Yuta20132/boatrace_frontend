import { http, HttpResponse } from 'msw';
import predictionFixture from './fixtures/prediction-pred_001-limit-1.json';

const stadiums = [
  { stadium_number: 24, name: '大村' },
];

const races = [
  {
    race_id: '48201',
    stadium_number: 24,
    stadium_name: '大村',
    race_number: 12,
    closing_at_utc: '2026-12-19T11:40:00Z',
    race_status: '販売中',
    prediction_status: 'ready',
  },
];

const raceDetail = {
  race_id: '48201',
  stadium_number: 24,
  stadium_name: '大村',
  race_number: 12,
  closing_at_utc: '2026-12-19T11:40:00Z',
  race_status: '販売中',
  prediction_status: 'ready',
  prediction_id: 'pred_001',
  entries: [
    {
      entry_number: 1,
      racer_name: '山田太郎',
      racer_number: '4001',
      average_st: 0.15,
      exhibition_st: 0.12,
      exhibition_course: 1,
      exhibition_time_sec: 6.72,
    },
    {
      entry_number: 2,
      racer_name: '佐藤花子',
      racer_number: '4002',
      average_st: 0.16,
      exhibition_st: -0.02,
      exhibition_course: 2,
      exhibition_time_sec: 6.8,
    },
    {
      entry_number: 3,
      racer_name: '鈴木一郎',
      racer_number: '4003',
      average_st: 0.14,
      exhibition_st: 0,
      exhibition_course: 3,
      exhibition_time_sec: 6.75,
    },
    {
      entry_number: 4,
      racer_name: '高橋次郎',
      racer_number: '4004',
      average_st: 0.18,
      exhibition_st: null,
      exhibition_course: null,
      exhibition_time_sec: null,
    },
    {
      entry_number: 5,
      racer_name: '伊藤三郎',
      racer_number: '4005',
      average_st: 0.17,
      exhibition_st: 0.14,
      exhibition_course: 5,
      exhibition_time_sec: 6.81,
    },
    {
      entry_number: 6,
      racer_name: '渡辺四郎',
      racer_number: '4006',
      average_st: 0.19,
      exhibition_st: 0.11,
      exhibition_course: 6,
      exhibition_time_sec: 6.79,
    },
  ],
  weather: {
    wind_speed_mps: 3,
    wave_height_cm: 2,
    water_temperature_c: 14.5,
  },
  prediction: {
    prediction_id: 'pred_001',
    trifectas: predictionFixture.data.trifectas,
    first_place_probabilities: predictionFixture.data.first_place_probabilities,
  },
  analysis: {
    status: 'ready',
    payload: {
      summary: '1号艇の1着確率が高い。',
      observations: ['展示タイムは1号艇が速い。'],
      limitations: ['本番進入は未確定。'],
    },
  },
};

export const handlers = [
  http.get('/api/v1/stadiums', () =>
    HttpResponse.json({ data: stadiums, meta: {} }),
  ),
  http.get('/api/v1/races', ({ request }) => {
    const url = new URL(request.url);
    const stadiumNumber = url.searchParams.get('stadium_number');
    const filtered =
      stadiumNumber === null
        ? races
        : races.filter((race) => String(race.stadium_number) === stadiumNumber);

    return HttpResponse.json({
      data: filtered,
      meta: { date: url.searchParams.get('date') },
    });
  }),
  http.get('/api/v1/races/:raceId', ({ params }) => {
    if (params.raceId !== '48201') {
      return HttpResponse.json(
        { error: { code: 'not_found', message: '対象が見つかりません。' } },
        { status: 404 },
      );
    }
    return HttpResponse.json({
      data: raceDetail,
      meta: { as_of: null },
    });
  }),
  http.get('/api/v1/races/:raceId/predictions', () =>
    HttpResponse.json({
      data: { prediction_id: 'pred_001', prediction_status: 'ready' },
      meta: {},
    }),
  ),
  http.get('/api/v1/predictions/:predictionId', ({ request, params }) => {
    if (params.predictionId !== 'pred_001') {
      return HttpResponse.json(
        { error: { code: 'not_found', message: '対象が見つかりません。' } },
        { status: 404 },
      );
    }

    const limit = Number(new URL(request.url).searchParams.get('limit') ?? '5');
    return HttpResponse.json({
      ...predictionFixture,
      meta: { ...predictionFixture.meta, limit },
    });
  }),
  http.get('/api/v1/predictions/:predictionId/analysis', () =>
    HttpResponse.json({
      data: raceDetail.analysis,
      meta: {},
    }),
  ),
  http.get('/api/v1/predictions/:predictionId/evidence', () =>
    HttpResponse.json({
      data: [
        {
          evidence_id: 'ev_001',
          metric: 'exhibition_time_sec',
          entry_number: 1,
          value: 6.72,
          unit: 'sec',
          available_at_utc: '2026-12-19T11:20:00Z',
        },
      ],
      meta: {},
    }),
  ),
  http.get('/api/v1/races/:raceId/odds', () =>
    HttpResponse.json({
      data: {
        items: [{ combination: [1, 3, 2], odds: 8.4 }],
        source_updated_at_utc: '2026-12-19T11:30:00Z',
        fetched_at_utc: '2026-12-19T11:36:00Z',
        is_closing: false,
      },
      meta: {},
    }),
  ),
  http.get('/api/v1/races/:raceId/result', () =>
    HttpResponse.json({
      data: {
        status: 'pending',
        entries: [],
        payouts: [],
        refund_entries: [],
      },
      meta: {},
    }),
  ),
];
