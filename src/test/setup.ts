import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { HttpNetworkFrame } from 'msw/experimental';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { resetMockHandlerState } from '../mocks/handlers';
import { server } from '../mocks/server';

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

Object.defineProperty(window, 'ResizeObserver', {
  writable: true,
  value: ResizeObserverStub,
});

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  }),
});

beforeAll(() => {
  server.listen({
    onUnhandledFrame({ frame, defaults }) {
      if (
        frame instanceof HttpNetworkFrame &&
        new URL(frame.data.request.url).pathname.startsWith('/api/')
      ) {
        defaults.error();
      }
    },
  });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  resetMockHandlerState();
});

afterAll(() => {
  server.close();
});
