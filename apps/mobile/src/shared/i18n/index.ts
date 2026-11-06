import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { resources } from './resources.js';

function extractLanguage(candidate: unknown): 'fr' | 'en' {
  if (typeof candidate !== 'object' || candidate === null) return 'fr';
  if ('language' in candidate && candidate.language === 'en') return 'en';
  return 'fr';
}

function readStoredLanguageRaw(): string | null {
  if (typeof window === 'undefined') return null;
  return (
    window.localStorage.getItem('CapacitorStorage.fourandsquare:settings:v1') ??
    window.localStorage.getItem('fourandsquare:settings:v1')
  );
}

function detectStoredLanguage(): 'fr' | 'en' {
  const raw = readStoredLanguageRaw();
  if (!raw) return 'fr';
  try {
    const parsed: unknown = JSON.parse(raw);
    const candidate =
      typeof parsed === 'object' && parsed !== null && 'data' in parsed
        ? (parsed as { data: unknown }).data
        : parsed;
    return extractLanguage(candidate);
  } catch {
    return 'fr';
  }
}

void i18n.use(initReactI18next).init({
  resources,
  lng: detectStoredLanguage(),
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export { i18n };
