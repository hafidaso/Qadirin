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
