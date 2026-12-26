import { ApiError } from './errors';

export type ApiSuccess<T> = {
  data: T;
  meta: Record<string, unknown>;
};

export type ApiFailure = {
  error: {
    code?: string;
    message?: string;
  };
};

const API_PREFIX = '/api/v1';

function mockScenarioParam(): string | null {
  if (import.meta.env.VITE_USE_MOCKS !== 'true' || typeof window === 'undefined') {
    return null;
  }
  return new URLSearchParams(window.location.search).get('scenario');
}

export async function apiGet<T>(
  path: string,
  options: {
    searchParams?: Record<string, string | number | null | undefined>;
    signal?: AbortSignal;
  } = {},
): Promise<ApiSuccess<T>> {
  const url = new URL(`${API_PREFIX}${path}`, window.location.origin);

  for (const [key, value] of Object.entries(options.searchParams ?? {})) {
    if (value === null || value === undefined || value === '') {
      continue;
    }
    url.searchParams.set(key, String(value));
  }

  const scenario = mockScenarioParam();
  if (scenario) {
    url.searchParams.set('scenario', scenario);
  }

  const response = await fetch(url, {
    method: 'GET',
    signal: options.signal,
    headers: { Accept: 'application/json' },
  });

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const failure = payload as ApiFailure | null;
    throw new ApiError(
      response.status,
      failure?.error?.message ?? `HTTP ${response.status}`,
      failure?.error?.code ?? null,
    );
  }

  return payload as ApiSuccess<T>;
}

export async function apiGetJson<T>(
  path: string,
  options: {
    searchParams?: Record<string, string | number | null | undefined>;
    signal?: AbortSignal;
  } = {},
): Promise<T> {
  const url = new URL(`${API_PREFIX}${path}`, window.location.origin);

  for (const [key, value] of Object.entries(options.searchParams ?? {})) {
    if (value === null || value === undefined || value === '') {
      continue;
    }
    url.searchParams.set(key, String(value));
  }

  const scenario = mockScenarioParam();
  if (scenario) {
    url.searchParams.set('scenario', scenario);
  }

  const response = await fetch(url, {
    method: 'GET',
    signal: options.signal,
    headers: { Accept: 'application/json' },
  });

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const failure = payload as ApiFailure | null;
    throw new ApiError(
      response.status,
      failure?.error?.message ?? `HTTP ${response.status}`,
      failure?.error?.code ?? null,
    );
  }

  return payload as T;
}
