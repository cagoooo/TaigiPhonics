import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './styles/desktop-ux.css';
import App from './App';
import { ErrorBoundary, attemptChunkSelfHeal, isChunkLoadError } from './components/ErrorBoundary';

// 開發環境（localhost）主動解除舊 Service Worker，避免 Vite HMR 快取衝突
if (
  'serviceWorker' in navigator &&
  (import.meta.env.DEV || ['localhost', '127.0.0.1'].includes(window.location.hostname))
) {
  navigator.serviceWorker.getRegistrations().then((regs) => {
    regs.forEach((r) => void r.unregister());
  });
}

window.addEventListener(
  'error',
  (event) => {
    const msg = `${event.message || ''} ${(event.error as Error | undefined)?.message || ''}`;
    if (isChunkLoadError(msg)) void attemptChunkSelfHeal();
  },
  true,
);

window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason as { message?: string } | string | undefined;
  const msg = typeof reason === 'string' ? reason : reason?.message || '';
  if (isChunkLoadError(msg)) void attemptChunkSelfHeal();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
