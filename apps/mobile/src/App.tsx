import type { ReactNode } from 'react';
import { AppProviders } from './app/providers/AppProviders.js';
import { AppRouter } from './app/router/index.js';
import { AppStartupSplashGate } from './app/startup/index.js';

export function App(): ReactNode {
  return (
    <AppProviders>
      <AppStartupSplashGate>
        <AppRouter />
      </AppStartupSplashGate>
    </AppProviders>
  );
}
