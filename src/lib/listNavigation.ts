const LIST_CONTEXT_KEY = 'boatrace.listContext';
const LIST_SCROLL_KEY = 'boatrace.listScroll';

export type ListContext = {
  date: string;
  stadium: string;
};

function canUseSessionStorage(): boolean {
  return typeof sessionStorage !== 'undefined';
}

export function rememberListContext(context: ListContext): void {
  if (!canUseSessionStorage()) {
    return;
  }
  sessionStorage.setItem(LIST_CONTEXT_KEY, JSON.stringify(context));
}

export function readListContext(): ListContext | null {
  if (!canUseSessionStorage()) {
    return null;
  }
  const raw = sessionStorage.getItem(LIST_CONTEXT_KEY);
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as ListContext;
    if (
      typeof parsed.date === 'string' &&
      parsed.date &&
      typeof parsed.stadium === 'string' &&
      parsed.stadium
    ) {
      return parsed;
    }
  } catch {
    return null;
  }
  return null;
}

export function rememberListScroll(listKey: string, scrollY: number): void {
  if (!canUseSessionStorage()) {
    return;
  }
  sessionStorage.setItem(
    LIST_SCROLL_KEY,
    JSON.stringify({ listKey, scrollY }),
  );
}

export function readListScroll(listKey: string): number | null {
  if (!canUseSessionStorage()) {
    return null;
  }
  const raw = sessionStorage.getItem(LIST_SCROLL_KEY);
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as { listKey?: string; scrollY?: number };
    if (parsed.listKey === listKey && typeof parsed.scrollY === 'number') {
      return parsed.scrollY;
    }
  } catch {
    return null;
  }
  return null;
}

export function listHref(context: ListContext | null, fallbackDate: string): string {
  const date = context?.date ?? fallbackDate;
  const stadium = context?.stadium ?? '24';
  return `/races?date=${encodeURIComponent(date)}&stadium=${encodeURIComponent(stadium)}`;
}
