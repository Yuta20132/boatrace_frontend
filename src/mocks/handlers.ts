import { delay, http, HttpResponse } from 'msw';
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
import {
  oddsItemsForScenario,
  trifectasForPrediction,
} from './predictionCatalog';
import {
  currentPredictionChangedId,
  PRED_001_DELAYED_ANALYSIS_MS,
  resetPredictionChangedState,
  touchPredictionChangedVisit,
} from './predictionChanged';
import { mockRacesForDate } from './raceListFixtures';
import { mockRacerByNumber } from './racerFixtures';
import {
  FICTIONAL_STADIUM_NAME,
  FICTIONAL_STADIUM_NUMBER,
  isMockRaceId,
  parseMockScenario,
  raceDetailForScenario,
  raceSummaryForScenario,
} from './raceFixtures';
import { resetRefreshFailCounts, shouldFailRefresh } from './refreshFail';
import { resultForScenario } from './resultFixtures';

const stadiums = [
  { stadium_number: 24, name: '大村' },
  {
    stadium_number: FICTIONAL_STADIUM_NUMBER,
    name: FICTIONAL_STADIUM_NAME,
  },
];

const KNOWN_PREDICTION_IDS = new Set(['pred_001', 'pred_002']);

function scenarioFrom(request: Request) {
  return parseMockScenario(new URL(request.url).searchParams.get('scenario'));
}

function unavailableResponse() {
  return HttpResponse.json(
    { error: { code: 'unavailable', message: '一時的に取得できません。' } },
    { status: 503 },
  );
}

function notFoundResponse() {
  return HttpResponse.json(
    { error: { code: 'not_found', message: '対象が見つかりません。' } },
    { status: 404 },
  );
}

function maybeRefreshFail(scenario: string, key: string) {
  return scenario === 'refresh_fail' && shouldFailRefresh(key);
}

export function resetMockHandlerState(): void {
  resetAnalysisRunningCounter();
  resetPredictionChangedState();
  resetRefreshFailCounts();
}

export const handlers = [
  http.get('/api/v1/stadiums', () =>
    HttpResponse.json({ data: stadiums, meta: {} }),
  ),
  http.get('/api/v1/races', ({ request }) => {
    const url = new URL(request.url);
    const date = url.searchParams.get('date');
    const stadiumNumber = url.searchParams.get('stadium_number');
    const scenario = scenarioFrom(request);
    if (scenario === 'list_error') {
      return unavailableResponse();
    }
    if (maybeRefreshFail(scenario, `races:${date}:${stadiumNumber}`)) {
      return unavailableResponse();
    }
    const races = mockRacesForDate(date, stadiumNumber, scenario);

    return HttpResponse.json({
      data: races,
      meta: { date },
    });
  }),
  http.get('/api/v1/racers/:racerNumber', ({ params }) => {
    const racer = mockRacerByNumber(String(params.racerNumber));
    if (!racer) {
      return notFoundResponse();
    }
    return HttpResponse.json({ data: racer, meta: {} });
  }),
  http.get('/api/v1/races/:raceId', ({ params, request }) => {
    const raceId = String(params.raceId);
    if (!isMockRaceId(raceId)) {
      return notFoundResponse();
    }
    const scenario = scenarioFrom(request);
    const asOf = asOfFromRequest(request);
    if (scenario === 'analysis_running' && !asOf) {
      resetAnalysisRunningCounter();
    }
    if (scenario === 'prediction_changed' && !asOf) {
      touchPredictionChangedVisit();
    }
    if (maybeRefreshFail(scenario, `detail:${raceId}:${asOf ?? 'latest'}`)) {
      return unavailableResponse();
    }
    return HttpResponse.json({
      data: applyAsOfToDetail(
        raceDetailForScenario(scenario, raceId, asOf),
        asOf,
      ),
      meta: { as_of: asOf },
    });
  }),
  http.get('/api/v1/races/:raceId/predictions', ({ params, request }) => {
    const asOf = asOfFromRequest(request);
    const raceId = String(params.raceId);
    if (!isMockRaceId(raceId)) {
      return notFoundResponse();
    }
    const scenario = scenarioFrom(request);
    if (scenario === 'prediction_changed' && !asOf) {
      touchPredictionChangedVisit();
      const predictionId = currentPredictionChangedId();
      return HttpResponse.json({
        data: {
          prediction_id: predictionId,
          prediction_status: 'ready',
        },
        meta: { as_of: asOf },
      });
    }
    const summary = raceSummaryForScenario(scenario, raceId);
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
    const predictionId = String(params.predictionId);
    if (!KNOWN_PREDICTION_IDS.has(predictionId)) {
      return notFoundResponse();
    }

    const asOf = asOfFromRequest(request);
    if (!predictionPublishedBy(asOf)) {
      return notFoundResponse();
    }

    const limit = Number(new URL(request.url).searchParams.get('limit') ?? '5');
    return HttpResponse.json({
      data: {
        ...predictionFixture.data,
        prediction_id: predictionId,
        run_id:
          predictionId === 'pred_002'
            ? 'v001_baseline_20261219_010100'
            : predictionFixture.data.run_id,
        trifectas: trifectasForPrediction(predictionId, limit),
      },
      meta: { ...predictionFixture.meta, limit, as_of: asOf },
    });
  }),
  http.get('/api/v1/predictions/:predictionId/analysis', async ({ request, params }) => {
    const predictionId = String(params.predictionId);
    if (!KNOWN_PREDICTION_IDS.has(predictionId)) {
      return notFoundResponse();
    }
    const scenario = scenarioFrom(request);
    const asOf = asOfFromRequest(request);
    if (scenario === 'prediction_changed' && predictionId === 'pred_001' && !asOf) {
      await delay(PRED_001_DELAYED_ANALYSIS_MS);
    }
    return HttpResponse.json({
      data: applyAsOfToAnalysis(
        analysisForScenario(scenario, predictionId),
        asOf,
        predictionId,
      ),
      meta: { as_of: asOf },
    });
  }),
  http.get('/api/v1/predictions/:predictionId/evidence', ({ request, params }) => {
    const predictionId = String(params.predictionId);
    if (!KNOWN_PREDICTION_IDS.has(predictionId)) {
      return notFoundResponse();
    }
    const scenario = scenarioFrom(request);
    if (scenario === 'evidence_error') {
      return unavailableResponse();
    }
    const asOf = asOfFromRequest(request);
    return HttpResponse.json({
      data: evidenceForScenario(scenario, predictionId),
      meta: { as_of: asOf },
    });
  }),
  http.get('/api/v1/races/:raceId/odds', ({ request }) => {
    const scenario = scenarioFrom(request);
    const asOf = asOfFromRequest(request);
    const predictionAtUtc = new URL(request.url).searchParams.get(
      'prediction_at_utc',
    );
    if (scenario === 'offline') {
      return unavailableResponse();
    }

    const items = oddsItemsForScenario(scenario).map((item) => {
      if (!predictionAtUtc || item.odds === null) {
        return item;
      }
      return {
        ...item,
        odds: Number((item.odds + 1.1).toFixed(1)),
      };
    });

    return HttpResponse.json({
      data: {
        items,
        source_updated_at_utc: predictionAtUtc ?? '2026-12-19T11:30:00Z',
        fetched_at_utc: asOf ?? predictionAtUtc ?? '2026-12-19T11:36:00Z',
        is_closing: false,
      },
      meta: { as_of: asOf, prediction_at_utc: predictionAtUtc },
    });
  }),
  http.get('/api/v1/races/:raceId/result', ({ request }) =>
    HttpResponse.json({
      data: resultForScenario(scenarioFrom(request)),
      meta: {},
    }),
  ),
];
