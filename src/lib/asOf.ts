/**
 * Design-example publication times for Omura 12R.
 * Japan time is UTC+9, so 20:35:08 JST is 2026-12-19T11:35:08Z.
 * These instants are mock fixtures, not the API contract.
 */
export const DESIGN_PREDICTION_AT_UTC = '2026-12-19T11:35:00Z';
export const DESIGN_PREDICTION_PUBLISHED_AT_UTC = '2026-12-19T11:35:04Z';
export const DESIGN_COMMENTARY_HIDDEN_AS_OF_UTC = '2026-12-19T11:35:08Z';
export const DESIGN_COMMENTARY_PUBLISHED_AT_UTC = '2026-12-19T11:35:12Z';
export const DESIGN_REFERENCE_AS_OF_UTC = '2026-12-19T11:36:00Z';

export function parseAsOfParam(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  const trimmed = value.trim();
  if (!trimmed || !Number.isFinite(Date.parse(trimmed))) {
    return null;
  }
  return trimmed;
}

export function isPublishedBy(
  publishedAtUtc: string,
  asOf: string | null,
): boolean {
  if (!asOf) {
    return true;
  }
  const publishedMs = Date.parse(publishedAtUtc);
  const asOfMs = Date.parse(asOf);
  if (!Number.isFinite(publishedMs) || !Number.isFinite(asOfMs)) {
    return true;
  }
  return publishedMs <= asOfMs;
}

export function japanDateTimeLocalToUtcIso(value: string): string | null {
  if (!value) {
    return null;
  }
  const withSeconds = value.length === 16 ? `${value}:00` : value;
  const ms = Date.parse(`${withSeconds}+09:00`);
  if (!Number.isFinite(ms)) {
    return null;
  }
  return new Date(ms).toISOString().replace('.000Z', 'Z');
}

export function utcIsoToJapanDateTimeLocal(isoUtc: string): string {
  const date = new Date(isoUtc);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const lookup = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  return `${lookup.year}-${lookup.month}-${lookup.day}T${lookup.hour}:${lookup.minute}:${lookup.second}`;
}
