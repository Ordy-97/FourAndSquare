/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

declare const __APP_VERSION__: string;

interface ImportMetaEnv {
  readonly VITE_APP_ENV?: string;
  readonly VITE_APP_VERSION?: string;
  readonly VITE_LINK_DOMAIN?: string;
  readonly VITE_SUPPORT_EMAIL?: string;
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_VAPID_PUBLIC_KEY?: string;
  readonly VITE_FEATURE_MOTIFS?: string;
  readonly VITE_FEATURE_SANCTUARIES?: string;
  readonly VITE_FEATURE_DISCOVERY?: string;
  readonly VITE_FEATURE_DAILY_PLUS?: string;
  readonly VITE_FEATURE_SQUARE_SIZES?: string;
  readonly VITE_FEATURE_ONLINE_TERRAINS?: string;
  readonly VITE_FEATURE_ACCOUNT?: string;
  readonly VITE_FEATURE_LEAGUE?: string;
  readonly VITE_FEATURE_EXPEDITIONS?: string;
  readonly VITE_FEATURE_COSMETICS?: string;
  readonly VITE_FEATURE_ADS?: string;
  readonly VITE_FEATURE_REWARDS?: string;
  readonly VITE_ADMOB_REWARDED_ID?: string;
  readonly VITE_ADMOB_INTERSTITIAL_ID?: string;
  readonly VITE_ADMOB_TEST_DEVICES?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module 'lottie-web/build/player/lottie_light.min.js' {
  import type { LottiePlayer } from 'lottie-web';
  const lottie: LottiePlayer;
  export default lottie;
}
