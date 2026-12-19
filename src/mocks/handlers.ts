import { http, HttpResponse } from 'msw';
import predictionFixture from './fixtures/prediction-pred_001-limit-1.json';
import {
  analysisForScenario,
  evidenceForScenario,
  resetAnalysisRunningCounter,
} from './analysisFixtures';
import {
  applyAsOfToAnalysis,
  applyAsOfToDetail,
  asOfFromRequest,
  predictionPublishedBy,
} from './asOfView';
import { oddsItemsForScenario, trifectasForLimit } from './predictionCatalog';
import { mockRacesForDate } from './raceListFixtures';
import { mockRacerByNumber } from './racerFixtures';
import {
  isMockRaceId,
  parseMockScenario,
  raceDetailForScenario,
  raceSummaryForScenario,
} from './raceFixtures';
import { resultForScenario } from './resultFixtures';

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
    const date = url.searchParams.get('date');
    const stadiumNumber = url.searchParams.get('stadium_number');
    const races = mockRacesForDate(
      date,
      stadiumNumber,
      scenarioFrom(request),
    );

    return HttpResponse.json({
      data: races,
      meta: { date },
    });
  }),
  http.get('/api/v1/racers/:racerNumber', ({ params }) => {
    const racer = mockRacerByNumber(String(params.racerNumber));
    if (!racer) {
      return HttpResponse.json(
        { error: { code: 'not_found', message: '対象が見つかりません。' } },
        { status: 404 },
      );
    }
    return HttpResponse.json({ data: racer, meta: {} });
  }),
  http.get('/api/v1/races/:raceId', ({ params, request }) => {
    const raceId = String(params.raceId);
    if (!isMockRaceId(raceId)) {
      return HttpResponse.json(
        { error: { code: 'not_found', message: '対象が見つかりません。' } },
        { status: 404 },
      );
    }
    const scenario = scenarioFrom(request);
    const asOf = asOfFromRequest(request);
    if (scenario === 'analysis_running' && !asOf) {
      resetAnalysisRunningCounter();
    }
    return HttpResponse.json({
      data: applyAsOfToDetail(raceDetailForScenario(scenario, raceId), asOf),
      meta: { as_of: asOf },
    });
  }),
  http.get('/api/v1/races/:raceId/predictions', ({ params, request }) => {
    const asOf = asOfFromRequest(request);
    const raceId = String(params.raceId);
    if (!isMockRaceId(raceId)) {
      return HttpResponse.json(
        { error: { code: 'not_found', message: '対象が見つかりません。' } },
        { status: 404 },
      );
    }
    const summary = raceSummaryForScenario(scenarioFrom(request), raceId);
    const published = predictionPublishedBy(asOf);
    const predictionStatus =
      !published && summary.prediction_status === 'ready'
        ? 'pending'
        : summary.prediction_status;
    return HttpResponse.json({
      data: {
        prediction_id: predictionStatus === 'ready' ? 'pred_001' : null,
        prediction_status: predictionStatus,
      },
      meta: { as_of: asOf },
    });
  }),
  http.get('/api/v1/predictions/:predictionId', ({ request, params }) => {
    if (params.predictionId !== 'pred_001') {
      return HttpResponse.json(
        { error: { code: 'not_found', message: '対象が見つかりません。' } },
        { status: 404 },
      );
    }

    const asOf = asOfFromRequest(request);
    if (!predictionPublishedBy(asOf)) {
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
      meta: { ...predictionFixture.meta, limit, as_of: asOf },
    });
  }),
  http.get('/api/v1/predictions/:predictionId/analysis', ({ request, params }) => {
    const predictionId = String(params.predictionId);
    if (predictionId !== 'pred_001') {
      return HttpResponse.json(
        { error: { code: 'not_found', message: '対象が見つかりません。' } },
        { status: 404 },
      );
    }
    const asOf = asOfFromRequest(request);
    return HttpResponse.json({
      data: applyAsOfToAnalysis(
        analysisForScenario(scenarioFrom(request), predictionId),
        asOf,
        predictionId,
      ),
      meta: { as_of: asOf },
    });
  }),
  http.get('/api/v1/predictions/:predictionId/evidence', ({ request, params }) => {
    if (params.predictionId !== 'pred_001') {
      return HttpResponse.json(
        { error: { code: 'not_found', message: '対象が見つかりません。' } },
        { status: 404 },
      );
    }
    const asOf = asOfFromRequest(request);
    return HttpResponse.json({
      data: evidenceForScenario(scenarioFrom(request)),
      meta: { as_of: asOf },
    });
  }),
  http.get('/api/v1/races/:raceId/odds', ({ request }) => {
    const scenario = scenarioFrom(request);
    const asOf = asOfFromRequest(request);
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
        fetched_at_utc: asOf ?? '2026-12-19T11:36:00Z',
        is_closing: false,
      },
      meta: { as_of: asOf },
    });
  }),
  http.get('/api/v1/races/:raceId/result', ({ request }) =>
    HttpResponse.json({
      data: resultForScenario(scenarioFrom(request)),
      meta: {},
    }),
  ),
];
