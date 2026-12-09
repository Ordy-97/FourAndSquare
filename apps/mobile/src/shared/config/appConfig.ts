export const APP_ID = 'com.fourandsquare.game';
export const APP_NAME = 'FourAndSquare';

function readEnv(
  key: 'VITE_APP_VERSION' | 'VITE_LINK_DOMAIN' | 'VITE_SUPPORT_EMAIL',
): string | undefined {
  const raw = import.meta.env?.[key];
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeHost(rawDomain: string): string {
  return rawDomain.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
}

const injectedVersion = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '0.1.0';
export const APP_VERSION = readEnv('VITE_APP_VERSION') ?? injectedVersion;

export const LINK_DOMAIN = normalizeHost(readEnv('VITE_LINK_DOMAIN') ?? 'fourandsquare.fr');
export const LEGACY_WEB_HOSTS = ['four-and-square.vercel.app'] as const;
export const APP_BASE_URL = `https://${LINK_DOMAIN}`;
export const SUPPORT_EMAIL = readEnv('VITE_SUPPORT_EMAIL') ?? 'don6ordy@gmail.com';
export const PLAY_STORE_URL = `https://play.google.com/store/apps/details?id=${APP_ID}`;
