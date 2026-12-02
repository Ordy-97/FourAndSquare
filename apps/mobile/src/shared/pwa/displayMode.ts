export type DisplayMode = 'standalone' | 'browser';

export function checkIsStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const isDisplayStandalone =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone)').matches;
  const isNavigatorStandalone =
    'standalone' in window.navigator &&
    Boolean((window.navigator as unknown as { standalone?: boolean }).standalone);
  return isDisplayStandalone || isNavigatorStandalone;
}

export function getDisplayMode(): DisplayMode {
  return checkIsStandalone() ? 'standalone' : 'browser';
}
