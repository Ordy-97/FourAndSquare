import { describe, expect, it } from 'vitest';
import { buildFeedbackContext } from './feedbackContextBuilder.js';

describe('feedbackContextBuilder', () => {
  it('assembles automatic gameplay and environment context without PII', () => {
    const ctx = buildFeedbackContext(
      {
        screen: 'adventure_play',
        levelId: 'level-12',
        chapterId: 'chapter-2',
        iaLevel: 5,
        aiStyle: 'blocker',
        consecutiveFailures: 2,
        levelStars: 3,
      },
      {
        appVersion: '2.1.0',
        detectPlatform: () => 'android',
        detectLanguage: () => 'fr',
        detectTheme: () => 'dark',
      },
    );

    expect(ctx).toEqual({
      screen: 'adventure_play',
      levelId: 'level-12',
      chapterId: 'chapter-2',
      iaLevel: 5,
      aiStyle: 'blocker',
      consecutiveFailures: 2,
      levelStars: 3,
      appVersion: '2.1.0',
      platform: 'android',
      language: 'fr',
      theme: 'dark',
    });
  });

  it('omits optional gameplay fields on non-level screens like settings', () => {
    const ctx = buildFeedbackContext(
      { screen: 'settings' },
      {
        appVersion: '1.0.0',
        detectPlatform: () => 'web',
        detectLanguage: () => 'en',
        detectTheme: () => 'light',
      },
    );
    expect(ctx).toEqual({
      screen: 'settings',
      appVersion: '1.0.0',
      platform: 'web',
      language: 'en',
      theme: 'light',
    });
  });
});
