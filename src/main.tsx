import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'leaflet/dist/leaflet.css';
import './index.css';
import './talent.css';
import App from './App';
import { ensureOfflineSnapshot } from './utils/offlineCache';

// Save complete official Open Data snapshot into localStorage on first visit
ensureOfflineSnapshot();

// Register Service Worker in production builds for full offline page reloads
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// A stale tab may still reference chunks removed by a deployment. Retry only
// public entry routes once, never a dashboard with unsaved account changes.
window.addEventListener('vite:preloadError', (event) => {
  if (!navigator.onLine || !/^#\/(droits|amenagement)(\?|$)/.test(location.hash)) return;
  const key = 'qadirin-retry-' + location.hash.split('?')[0];
  try {
    if (Date.now() - Number(sessionStorage.getItem(key)) < 60000) return;
    sessionStorage.setItem(key, String(Date.now()));
  } catch { return; }
  event.preventDefault();
  location.reload();
});
