import { describe, expect, it } from 'vitest';
import { raceDetailForScenario } from '../../mocks/raceFixtures';
import { unavailablePredictionReason } from './unavailableReason';

describe('unavailablePredictionReason', () => {
  it('uses provisional warnings for a withdrawn race', () => {
    expect(unavailablePredictionReason(raceDetailForScenario('withdrawn'))).toBe(
      '4号艇が欠場したため、このレースの予測は利用できません。',
    );
  });

  it('uses provisional warnings for a cancelled race', () => {
    expect(unavailablePredictionReason(raceDetailForScenario('cancelled'))).toBe(
      'レースが中止のため、このレースの予測は利用できません。',
    );
  });
});
