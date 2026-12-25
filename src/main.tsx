import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './glass.css';
import './liquid.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Register service worker for installable offline-capable PWA support
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  });
}

// The install event can fire before Settings is opened, so keep it.
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  (window as unknown as { bloomInstall?: Event }).bloomInstall = e;
});
