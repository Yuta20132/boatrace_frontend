import { describe, expect, it } from 'vitest';
import {
  DESIGN_COMMENTARY_HIDDEN_AS_OF_UTC,
  DESIGN_COMMENTARY_PUBLISHED_AT_UTC,
  DESIGN_PREDICTION_PUBLISHED_AT_UTC,
  DESIGN_REFERENCE_AS_OF_UTC,
  isPublishedBy,
  japanDateTimeLocalToUtcIso,
  parseAsOfParam,
  utcIsoToJapanDateTimeLocal,
} from './asOf';

describe('as_of helpers', () => {
  it('keeps a valid UTC as_of string and drops an invalid value', () => {
    expect(parseAsOfParam(DESIGN_COMMENTARY_HIDDEN_AS_OF_UTC)).toBe(
      DESIGN_COMMENTARY_HIDDEN_AS_OF_UTC,
    );
    expect(parseAsOfParam('')).toBeNull();
    expect(parseAsOfParam('not-a-time')).toBeNull();
  });

  it('hides commentary published at 20:35:12 when as_of is 20:35:08', () => {
    expect(
      isPublishedBy(
        DESIGN_PREDICTION_PUBLISHED_AT_UTC,
        DESIGN_COMMENTARY_HIDDEN_AS_OF_UTC,
      ),
    ).toBe(true);
    expect(
      isPublishedBy(
        DESIGN_COMMENTARY_PUBLISHED_AT_UTC,
        DESIGN_COMMENTARY_HIDDEN_AS_OF_UTC,
      ),
    ).toBe(false);
    expect(
      isPublishedBy(
        DESIGN_COMMENTARY_PUBLISHED_AT_UTC,
        DESIGN_REFERENCE_AS_OF_UTC,
      ),
    ).toBe(true);
  });

  it('treats latest mode as already published and converts Japan local time to UTC', () => {
    expect(isPublishedBy(DESIGN_COMMENTARY_PUBLISHED_AT_UTC, null)).toBe(true);
    expect(japanDateTimeLocalToUtcIso('2026-12-19T20:35:08')).toBe(
      DESIGN_COMMENTARY_HIDDEN_AS_OF_UTC,
    );
    expect(utcIsoToJapanDateTimeLocal(DESIGN_COMMENTARY_HIDDEN_AS_OF_UTC)).toBe(
      '2026-12-19T20:35:08',
    );
  });
});
