import { describe, expect, it } from 'vitest';
import {
  DESIGN_COMMENTARY_HIDDEN_AS_OF_UTC,
  DESIGN_PREDICTION_AT_UTC,
  DESIGN_REFERENCE_AS_OF_UTC,
} from '../lib/asOf';
import { analysisForScenario } from './analysisFixtures';
import { applyAsOfToAnalysis, applyAsOfToDetail } from './asOfView';
import { raceDetailForScenario } from './raceFixtures';

describe('as_of mock views', () => {
  it('keeps latest ready commentary when as_of is omitted', () => {
    const detail = applyAsOfToDetail(raceDetailForScenario('ready'), null);
    expect(detail.race.prediction_status).toBe('ready');
    expect(detail.analysis?.payload?.summary).toBe('1号艇の1着確率が高い。');
  });

  it('hides commentary published after 20:35:08 and keeps the prediction', () => {
    const detail = applyAsOfToDetail(
      raceDetailForScenario('historical'),
      DESIGN_COMMENTARY_HIDDEN_AS_OF_UTC,
    );
    expect(detail.race.prediction_status).toBe('ready');
    expect(detail.prediction?.prediction_id).toBe('pred_001');
    expect(detail.analysis?.status).toBe('running');
    expect(detail.analysis?.payload).toBeNull();
  });

  it('shows commentary at 20:36:00 and hides the prediction at 20:35:00', () => {
    const later = applyAsOfToDetail(
      raceDetailForScenario('historical'),
      DESIGN_REFERENCE_AS_OF_UTC,
    );
    expect(later.analysis?.payload?.summary).toBe('1号艇の1着確率が高い。');

    const beforePrediction = applyAsOfToDetail(
      raceDetailForScenario('historical'),
      DESIGN_PREDICTION_AT_UTC,
    );
    expect(beforePrediction.race.prediction_status).toBe('pending');
    expect(beforePrediction.prediction).toBeNull();
    expect(beforePrediction.analysis).toBeNull();
  });

  it('does not return a later analysis payload for an earlier as_of', () => {
    const analysis = applyAsOfToAnalysis(
      analysisForScenario('ready', 'pred_001'),
      DESIGN_COMMENTARY_HIDDEN_AS_OF_UTC,
      'pred_001',
    );
    expect(analysis?.status).toBe('running');
    expect(analysis?.payload).toBeNull();
  });
});
