const JAPAN_TIME_ZONE = 'Asia/Tokyo';

export function todayInJapan(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: JAPAN_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function shiftJapanDate(date: string, days: number): string {
  const utcNoon = new Date(`${date}T12:00:00+09:00`);
  utcNoon.setUTCDate(utcNoon.getUTCDate() + days);
  return todayInJapan(utcNoon);
}

export function formatJapanDate(date: string): string {
  const utcNoon = new Date(`${date}T12:00:00+09:00`);
  if (Number.isNaN(utcNoon.getTime())) {
    return date;
  }

  return new Intl.DateTimeFormat('ja-JP', {
    timeZone: JAPAN_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
  }).format(utcNoon);
}

export function formatJapanDateTime(isoUtc: string | null | undefined): string {
  if (!isoUtc) {
    return '—';
  }

  const date = new Date(isoUtc);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  return new Intl.DateTimeFormat('ja-JP', {
    timeZone: JAPAN_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
}

export function formatJapanTime(isoUtc: string | null | undefined): string {
  if (!isoUtc) {
    return '—';
  }

  const date = new Date(isoUtc);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  return new Intl.DateTimeFormat('ja-JP', {
    timeZone: JAPAN_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}
