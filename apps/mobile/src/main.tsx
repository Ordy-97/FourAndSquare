import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/outfit/latin-600.css';
import '@fontsource/outfit/latin-ext-600.css';
import '@fontsource/outfit/latin-700.css';
import '@fontsource/outfit/latin-ext-700.css';
import '@fontsource/outfit/latin-800.css';
import '@fontsource/outfit/latin-ext-800.css';
import '@fontsource/outfit/latin-900.css';
import '@fontsource/outfit/latin-ext-900.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-ext-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-ext-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-ext-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/inter/latin-ext-700.css';
import 'driver.js/dist/driver.css';
import './global.css';
import './app/theme/index.scss';
import './shared/i18n/index.js';
import { registerAdsEconomyBridge, registerAdsPaidEventsBridge } from './modules/ads/index.js';
import { getBoardAudio } from './modules/board/index.js';
import { useSettingsStore } from './modules/settings/index.js';
import { captureAcquisitionSource } from './services/acquisitionSource.js';
import { isOptedOut } from './services/analyticsService.js';
import { capturePendingInviteRoom } from './shared/invite/index.js';
import { isNativePlatform } from './shared/platform/index.js';
import { App } from './App.js';

if (typeof window !== 'undefined') {
  if (
    window.location.pathname === '/auth/callback' &&
    !window.location.hash.startsWith('#/auth/callback')
  ) {
    window.location.hash = '#/auth/callback';
  }
  if (!isOptedOut()) {
    captureAcquisitionSource();
  }
  capturePendingInviteRoom();
  registerAdsEconomyBridge();
  registerAdsPaidEventsBridge();
  getBoardAudio();
  void useSettingsStore.getState().load();
  if (!isNativePlatform() && 'serviceWorker' in navigator) {
    void navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  }
}

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
