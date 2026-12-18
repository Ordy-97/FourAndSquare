import { lazy, Suspense, type ReactNode } from 'react';

const LazyDailyChallengeScreen = lazy(() =>
  import('./DailyChallengeScreen.js').then((m) => ({ default: m.DailyChallengeScreen })),
);

export function DailyChallengeScreen(): ReactNode {
  return (
    <Suspense fallback={null}>
      <LazyDailyChallengeScreen />
    </Suspense>
  );
}
