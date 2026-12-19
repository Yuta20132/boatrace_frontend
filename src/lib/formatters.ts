export function formatMissing(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === '') {
    return '—';
  }
  return String(value);
}

export function formatProbability(probability: number | null | undefined): string {
  if (probability === null || probability === undefined) {
    return '—';
  }
  return `${(probability * 100).toFixed(1)}%`;
}

export function formatAverageStartTiming(
  value: number | null | undefined,
): string {
  if (value === null || value === undefined) {
    return '—';
  }
  return value.toFixed(2);
}

export function formatExhibitionStartTiming(
  value: number | null | undefined,
): string {
  if (value === null || value === undefined) {
    return '—';
  }
  if (value < 0) {
    return `F.${Math.abs(value).toFixed(2).slice(2)}`;
  }
  return value.toFixed(2);
}

export function formatExhibitionTime(
  seconds: number | null | undefined,
): string {
  if (seconds === null || seconds === undefined) {
    return '—';
  }
  return seconds.toFixed(2);
}

export function formatOdds(odds: number | null | undefined): string {
  if (odds === null || odds === undefined) {
    return '—';
  }
  return odds.toFixed(1);
}

export function formatWeatherValue(
  value: number | null | undefined,
  unit: string,
): string {
  if (value === null || value === undefined) {
    return '—';
  }
  return `${value}${unit}`;
}

export function formatConditionFlag(
  value: boolean | null | undefined,
): string {
  if (value === true) {
    return 'あり';
  }
  if (value === false) {
    return 'なし';
  }
  return '未取得';
}

export function combinationKey(combination: readonly number[]): string {
  return combination.join('-');
}
