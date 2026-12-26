import type { RaceDetail } from './api';
import { withdrawnBoatNumbers } from './entryDisplay';

export function unavailablePredictionReason(detail: RaceDetail): string {
  const warnings = (detail.warnings ?? []).filter(
    (item) => item.trim().length > 0,
  );
  if (warnings.length > 0) {
    return warnings.join(' ');
  }
  if (detail.conditions.is_cancelled === true) {
    return 'このレースは中止のため、予測は利用できません。';
  }
  const withdrawn = withdrawnBoatNumbers(detail.conditions);
  if (withdrawn.length > 0) {
    return `${withdrawn.map((entryNumber) => `${entryNumber}号艇`).join('、')}が欠場のため、予測は利用できません。`;
  }
  return 'このレースの予測は利用できません。';
}
