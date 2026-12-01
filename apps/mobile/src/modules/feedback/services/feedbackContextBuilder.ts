import { i18n } from '../../../shared/i18n/index.js';
import {
  FEEDBACK_APP_VERSION,
  type FeedbackPlatform,
  type FeedbackTheme,
} from '../config/feedbackConfig.js';
import type { FeedbackContext } from '../model/index.js';

export interface FeedbackContextInput {
  readonly screen: string;
  readonly levelId?: string;
  readonly chapterId?: string;
  readonly iaLevel?: number;
  readonly aiStyle?: string;
  readonly consecutiveFailures?: number;
  readonly levelStars?: number;
}

export interface FeedbackContextDeps {
  readonly detectPlatform?: () => FeedbackPlatform;
  readonly detectLanguage?: () => string;
  readonly detectTheme?: () => FeedbackTheme;
  readonly appVersion?: string;
}

export function detectFeedbackPlatform(): FeedbackPlatform {
  if (typeof window === 'undefined') return 'web';
  const cap = (window as { readonly Capacitor?: { readonly getPlatform?: () => string } })
    .Capacitor;
  const platform = cap?.getPlatform?.();
  if (platform === 'android' || platform === 'ios') return platform;
  return 'web';
}

export function detectFeedbackTheme(): FeedbackTheme {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.dataset.theme;
    if (attr === 'dark' || attr === 'light') return attr;
  }
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export function detectFeedbackLanguage(): string {
  return i18n.language || 'fr';
}

function omitUndefinedEntries(obj: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(obj).filter(([, value]) => value !== undefined));
}

export function buildFeedbackContext(
  input: FeedbackContextInput,
  deps?: FeedbackContextDeps,
): FeedbackContext {
  const platform = deps?.detectPlatform ? deps.detectPlatform() : detectFeedbackPlatform();
  const language = deps?.detectLanguage ? deps.detectLanguage() : detectFeedbackLanguage();
  const theme = deps?.detectTheme ? deps.detectTheme() : detectFeedbackTheme();
  const appVersion = deps?.appVersion ?? FEEDBACK_APP_VERSION;

  const optionalFields = omitUndefinedEntries({
    levelId: input.levelId,
    chapterId: input.chapterId,
    iaLevel: input.iaLevel,
    aiStyle: input.aiStyle,
    consecutiveFailures: input.consecutiveFailures,
    levelStars: input.levelStars,
  });

  return {
    screen: input.screen,
    ...optionalFields,
    appVersion,
    platform,
    language,
    theme,
  };
}
