import type { ReactNode } from 'react';
import { AppProviders } from './app/providers/AppProviders.js';
import { AppRouter } from './app/router/index.js';

export function App(): ReactNode {
  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  );
}
