import { useEffect } from 'react';

export function usePreloadSecondaryRoutes(): void {
  useEffect(() => {
    if (!import.meta.env.PROD) return;
    const preload = () => {
      void Promise.all([
        import('../../modules/daily/index.js'),
        import('../../modules/arena/index.js'),
        import('../../modules/salon/index.js'),
        import('../../modules/shop/index.js'),
        import('../../modules/settings/index.js'),
        import('../../modules/motifs/index.js'),
        import('./SanctuaryRoute.js'),
      ]);
    };
    if (typeof requestIdleCallback === 'function') {
      const id = requestIdleCallback(preload, { timeout: 1500 });
      return () => cancelIdleCallback(id);
    }
    const timer = window.setTimeout(preload, 400);
    return () => window.clearTimeout(timer);
  }, []);
}
