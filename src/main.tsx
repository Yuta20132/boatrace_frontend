import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HttpNetworkFrame } from 'msw/experimental';
import '@mantine/core/styles.css';
import './app/base.css';
import { App } from './app/App';

async function enableMocking() {
  if (import.meta.env.VITE_USE_MOCKS !== 'true') {
    return;
  }

  const { worker } = await import('./mocks/browser');
  await worker.start({
    onUnhandledFrame({ frame, defaults }) {
      if (
        frame instanceof HttpNetworkFrame &&
        new URL(frame.data.request.url).pathname.startsWith('/api/')
      ) {
        defaults.error();
      }
    },
  });
}

const root = document.getElementById('root');

if (!root) {
  throw new Error('root element is missing');
}

void enableMocking().then(() => {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
