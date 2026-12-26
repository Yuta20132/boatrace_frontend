import {
  DESIGN_COMMENTARY_PUBLISHED_AT_UTC,
  DESIGN_PREDICTION_PUBLISHED_AT_UTC,
  isPublishedBy,
  parseAsOfParam,
} from '../lib/asOf';
import type { Analysis } from '../features/analysis/api';
import type { RaceDetail } from '../features/races/api';

export function asOfFromRequest(request: Request): string | null {
  return parseAsOfParam(new URL(request.url).searchParams.get('as_of'));
}

export function predictionPublishedBy(asOf: string | null): boolean {
  return isPublishedBy(DESIGN_PREDICTION_PUBLISHED_AT_UTC, asOf);
}

export function commentaryPublishedBy(asOf: string | null): boolean {
  return isPublishedBy(DESIGN_COMMENTARY_PUBLISHED_AT_UTC, asOf);
}

export function applyAsOfToDetail(
  detail: RaceDetail,
  asOf: string | null,
): RaceDetail {
  if (!asOf) {
    return detail;
  }

  if (detail.race.prediction_status === 'unavailable') {
    return detail;
  }

  if (
    !predictionPublishedBy(asOf) ||
    detail.race.prediction_status === 'pending'
  ) {
    if (
      detail.race.prediction_status === 'pending' &&
      !detail.prediction
    ) {
      return detail;
    }
    return {
      ...detail,
      race: { ...detail.race, prediction_status: 'pending' },
      prediction: null,
      analysis: null,
    };
  }

  if (!commentaryPublishedBy(asOf) && detail.prediction) {
    return {
      ...detail,
      analysis: {
        prediction_id: detail.prediction.prediction_id,
        status: 'running',
        payload: null,
      },
    };
  }

  return detail;
}

export function applyAsOfToAnalysis(
  analysis: Analysis | null,
  asOf: string | null,
  predictionId: string,
): Analysis | null {
  if (!asOf) {
    return analysis;
  }
  if (!predictionPublishedBy(asOf)) {
    return null;
  }
  if (!commentaryPublishedBy(asOf)) {
    return {
      prediction_id: predictionId,
      status: 'running',
      payload: null,
    };
  }
  return analysis;
}
