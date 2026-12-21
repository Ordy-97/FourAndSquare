import { useEffect } from 'react';
import { useAccountStore } from '../../modules/account/index.js';
import { useAdsStartupConsent } from '../../modules/ads/index.js';
import { useCosmeticsStore } from '../../modules/cosmetics/index.js';
import { useLeagueStore } from '../../modules/league/index.js';
import { isFeatureEnabled } from '../../shared/config/index.js';

export function useAccountAndLeagueBootstrap(): void {
  useAdsStartupConsent();
  const accountUserId = useAccountStore((s) => s.session?.userId ?? null);
  useEffect(() => {
    void useAccountStore.getState().bootstrap();
    if (isFeatureEnabled('cosmetics')) {
      void useCosmeticsStore.getState().load();
    }
  }, []);
  useEffect(() => {
    void useLeagueStore.getState().load();
  }, [accountUserId]);
}

export function useScrollToTopExceptMap(pathname: string): void {
  useEffect(() => {
    if (pathname === '/') return;
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
    if (typeof document !== 'undefined') {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [pathname]);
}
