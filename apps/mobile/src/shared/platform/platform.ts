import { Capacitor } from '@capacitor/core';
import { checkIsStandalone } from '../pwa/displayMode.js';

export type AppPlatform = 'android_app' | 'pwa_ios' | 'pwa_android' | 'web';
export type OsPlatform = 'ios' | 'android' | 'desktop';

export interface PlatformEnv {
  readonly isNativePlatform?: boolean;
  readonly capacitorPlatform?: string;
  readonly isStandalone?: boolean;
  readonly userAgent?: string;
  readonly navigatorPlatform?: string;
  readonly maxTouchPoints?: number;
}

function readCapacitorNative(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

function readCapacitorPlatform(): string {
  try {
    return Capacitor.getPlatform();
  } catch {
    return 'web';
  }
}

export function isNativePlatform(env?: PlatformEnv): boolean {
  if (env?.isNativePlatform !== undefined) return env.isNativePlatform;
  return readCapacitorNative();
}

function getBrowserNavigator(): Navigator | undefined {
  return typeof window === 'undefined' ? undefined : window.navigator;
}

function pickUserAgent(env: PlatformEnv | undefined, nav: Navigator | undefined): string {
  if (env?.userAgent !== undefined) return env.userAgent.toLowerCase();
  return nav ? nav.userAgent.toLowerCase() : '';
}

function isIpadDesktopMode(env: PlatformEnv | undefined, nav: Navigator | undefined): boolean {
  const platform = env?.navigatorPlatform ?? (nav ? nav.platform : '');
  const touchPoints = env?.maxTouchPoints ?? (nav ? nav.maxTouchPoints : 0);
  return platform === 'MacIntel' && touchPoints > 1;
}

export function detectOsPlatform(env?: PlatformEnv): OsPlatform {
  const nav = getBrowserNavigator();
  const ua = pickUserAgent(env, nav);
  if (!ua && !nav) return 'desktop';
  if (/iphone|ipad|ipod/.test(ua) || isIpadDesktopMode(env, nav)) return 'ios';
  return /android/.test(ua) ? 'android' : 'desktop';
}

export function getPlatform(env?: PlatformEnv): AppPlatform {
  if (isNativePlatform(env)) {
    const capPlatform = env?.capacitorPlatform ?? readCapacitorPlatform();
    return capPlatform === 'ios' ? 'pwa_ios' : 'android_app';
  }

  const standalone = env?.isStandalone ?? checkIsStandalone();
  if (!standalone) return 'web';

  const os = detectOsPlatform(env);
  if (os === 'ios') return 'pwa_ios';
  if (os === 'android') return 'pwa_android';
  return 'web';
}
