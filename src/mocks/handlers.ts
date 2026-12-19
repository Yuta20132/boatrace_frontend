import { http, HttpResponse } from 'msw';
import predictionFixture from './fixtures/prediction-pred_001-limit-1.json';
import { oddsItemsForScenario, trifectasForLimit } from './predictionCatalog';
import {
  parseMockScenario,
  raceDetailForScenario,
  raceSummaryForScenario,
} from './raceFixtures';

const stadiums = [{ stadium_number: 24, name: '大村' }];

function scenarioFrom(request: Request) {
  return parseMockScenario(new URL(request.url).searchParams.get('scenario'));
}

export const handlers = [
  http.get('/api/v1/stadiums', () =>
    HttpResponse.json({ data: stadiums, meta: {} }),
  ),
  http.get('/api/v1/races', ({ request }) => {
    const url = new URL(request.url);
    const stadiumNumber = url.searchParams.get('stadium_number');
    const races = [raceSummaryForScenario(scenarioFrom(request))];
    const filtered =
      stadiumNumber === null
        ? races
        : races.filter((race) => String(race.stadium_number) === stadiumNumber);

    return HttpResponse.json({
      data: filtered,
      meta: { date: url.searchParams.get('date') },
    });
  }),
  http.get('/api/v1/races/:raceId', ({ params, request }) => {
    if (params.raceId !== '48201') {
      return HttpResponse.json(
        { error: { code: 'not_found', message: '対象が見つかりません。' } },
        { status: 404 },
      );
    }
    return HttpResponse.json({
      data: raceDetailForScenario(scenarioFrom(request)),
      meta: { as_of: null },
    });
  }),
  http.get('/api/v1/races/:raceId/predictions', ({ request }) => {
    const summary = raceSummaryForScenario(scenarioFrom(request));
    return HttpResponse.json({
      data: {
        prediction_id:
          summary.prediction_status === 'ready' ? 'pred_001' : null,
        prediction_status: summary.prediction_status,
      },
      meta: {},
    });
  }),
  http.get('/api/v1/predictions/:predictionId', ({ request, params }) => {
    if (params.predictionId !== 'pred_001') {
      return HttpResponse.json(
        { error: { code: 'not_found', message: '対象が見つかりません。' } },
        { status: 404 },
      );
    }

    const limit = Number(new URL(request.url).searchParams.get('limit') ?? '5');
    return HttpResponse.json({
      data: {
        ...predictionFixture.data,
        trifectas: trifectasForLimit(limit),
      },
      meta: { ...predictionFixture.meta, limit },
    });
  }),
  http.get('/api/v1/predictions/:predictionId/analysis', ({ request }) => {
    const detail = raceDetailForScenario(scenarioFrom(request));
    return HttpResponse.json({
      data: detail.analysis,
      meta: {},
    });
  }),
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
  http.get('/api/v1/races/:raceId/odds', ({ request }) => {
    const scenario = scenarioFrom(request);
    if (scenario === 'offline') {
      return HttpResponse.json(
        { error: { code: 'unavailable', message: 'オッズを取得できません。' } },
        { status: 503 },
      );
    }

    return HttpResponse.json({
      data: {
        items: oddsItemsForScenario(scenario),
        source_updated_at_utc: '2026-12-19T11:30:00Z',
        fetched_at_utc: '2026-12-19T11:36:00Z',
        is_closing: false,
      },
      meta: {},
    });
  }),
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
