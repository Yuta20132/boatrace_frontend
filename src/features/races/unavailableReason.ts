import type { RaceDetail } from './api';
import { withdrawnBoatNumbers } from './entryDisplay';

/**
 * warnings is named in the frontend design document, but the response
 * shape is not in this repository. warnings_provisional is mock-only and
 * is not the API contract. Existing cancelled and withdrawn provisional
 * conditions are used when that array is absent.
 */
export function unavailablePredictionReason(detail: RaceDetail): string {
  const warnings = (detail.warnings_provisional ?? []).filter(
    (item) => item.trim().length > 0,
  );
  if (warnings.length > 0) {
    return warnings.join(' ');
  }
  if (detail.conditions_provisional?.cancelled === true) {
    return 'このレースは中止のため、予測は利用できません。';
  }
  const withdrawn = withdrawnBoatNumbers(detail.entries);
  if (withdrawn.length > 0) {
    return `${withdrawn.map((entryNumber) => `${entryNumber}号艇`).join('、')}が欠場のため、予測は利用できません。`;
  }
  return 'このレースの予測は利用できません。';
}
