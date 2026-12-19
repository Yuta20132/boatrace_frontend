import { describe, expect, it } from 'vitest';
import {
  combinationKey,
  formatExhibitionStartTiming,
  formatProbability,
} from './formatters';
import { todayInJapan } from './datetime';

describe('formatters', () => {
  it('formats probability as a percentage', () => {
    expect(formatProbability(0.084)).toBe('8.4%');
  });

  it('formats exhibition start timing', () => {
    expect(formatExhibitionStartTiming(-0.02)).toBe('F.02');
    expect(formatExhibitionStartTiming(0)).toBe('0.00');
    expect(formatExhibitionStartTiming(null)).toBe('—');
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
});
