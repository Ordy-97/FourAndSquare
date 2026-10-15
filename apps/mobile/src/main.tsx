import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/outfit/600.css';
import '@fontsource/outfit/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import './shared/i18n/index.js';
import { AppProviders } from './app/providers/AppProviders.js';
import { AppRouter } from './app/router/index.js';
import { App } from './App.js';

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <AppProviders>
        <AppRouter>
          <App />
        </AppRouter>
      </AppProviders>
    </StrictMode>,
  );
}
