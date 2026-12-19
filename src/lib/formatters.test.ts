import { describe, expect, it } from 'vitest';
import {
  combinationKey,
  formatAverageStartTiming,
  formatConditionFlag,
  formatExhibitionStartTiming,
  formatExhibitionTime,
  formatOdds,
  formatProbability,
  formatWeatherValue,
} from './formatters';
import { formatJapanDate, shiftJapanDate, todayInJapan } from './datetime';

describe('formatters', () => {
  it('formats probability as a percentage', () => {
    expect(formatProbability(0.084)).toBe('8.4%');
  });

  it('shows missing odds as an em dash', () => {
    expect(formatOdds(null)).toBe('—');
    expect(formatOdds(29.8)).toBe('29.8');
  });

  it('formats exhibition start timing', () => {
    expect(formatExhibitionStartTiming(-0.02)).toBe('F.02');
    expect(formatExhibitionStartTiming(0)).toBe('0.00');
    expect(formatExhibitionStartTiming(null)).toBe('—');
  });

  it('keeps average start timing separate from exhibition start timing', () => {
    expect(formatAverageStartTiming(0.15)).toBe('0.15');
    expect(formatAverageStartTiming(0)).toBe('0.00');
    expect(formatAverageStartTiming(null)).toBe('—');
    expect(formatAverageStartTiming(-0.02)).toBe('-0.02');
  });

  it('formats exhibition time to two decimal places', () => {
    expect(formatExhibitionTime(6.7)).toBe('6.70');
    expect(formatExhibitionTime(0)).toBe('0.00');
    expect(formatExhibitionTime(null)).toBe('—');
  });

  it('does not treat an unfetched condition as なし', () => {
    expect(formatConditionFlag(true)).toBe('あり');
    expect(formatConditionFlag(false)).toBe('なし');
    expect(formatConditionFlag(null)).toBe('未取得');
    expect(formatConditionFlag(undefined)).toBe('未取得');
  });

  it('keeps missing weather distinct from zero', () => {
    expect(formatWeatherValue(0, 'm/s')).toBe('0m/s');
    expect(formatWeatherValue(null, 'm/s')).toBe('—');
  });

  it('joins combinations with hyphens', () => {
    expect(combinationKey([1, 3, 2])).toBe('1-3-2');
  });
});

describe('datetime', () => {
  it('uses the Japan date across the UTC boundary', () => {
    expect(todayInJapan(new Date('2026-12-19T15:30:00Z'))).toBe('2026-12-20');
    expect(todayInJapan(new Date('2026-12-19T14:59:00Z'))).toBe('2026-12-19');
  });

  it('shifts Japan dates and formats the selected list date', () => {
    expect(shiftJapanDate('2026-12-19', -1)).toBe('2026-12-18');
    expect(shiftJapanDate('2026-12-19', 1)).toBe('2026-12-20');
    expect(formatJapanDate('2026-12-19')).toMatch(/2026/);
    expect(formatJapanDate('2026-12-19')).toMatch(/12/);
    expect(formatJapanDate('2026-12-19')).toMatch(/19/);
  });
});
