export const STARTUP_SPLASH_DURATION_MS = 3000;

let startupSplashShown = false;

export function hasStartupSplashShown(): boolean {
  return startupSplashShown;
}

export function markStartupSplashShown(): void {
  startupSplashShown = true;
}

export function resetStartupSplashShown(): void {
  startupSplashShown = false;
}

export function isStartupSplashBypassedInDev(): boolean {
  return Boolean(
    import.meta.env.DEV &&
    typeof window !== 'undefined' &&
    (window as { readonly __FAS_SKIP_STARTUP_SPLASH__?: boolean }).__FAS_SKIP_STARTUP_SPLASH__,
  );
}
