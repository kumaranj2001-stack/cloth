import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { ErrorBoundary } from './shared/ui/ErrorBoundary';

// Global uncaught error listener to avoid silent blank screens
if (typeof window !== 'undefined') {
  window.addEventListener('error', (event) => {
    console.error('[Curatech Global Error]', event.error || event.message);
  });
  window.addEventListener('unhandledrejection', (event) => {
    console.error('[Curatech Unhandled Promise Rejection]', event.reason);
  });
}

const rootElement = document.getElementById('root');

if (!rootElement) {
  const errMsg = 'Failed to locate root DOM element with id "root". The application cannot mount.';
  console.error(errMsg);
  const fallback = document.createElement('div');
  fallback.style.cssText = 'min-height:100vh;display:flex;align-items:center;justify-content:center;background:#F4F6F9;font-family:sans-serif;color:#DC2626;';
  fallback.innerHTML = `<h3>${errMsg}</h3>`;
  document.body.appendChild(fallback);
} else {
  createRoot(rootElement).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>,
  );
}
