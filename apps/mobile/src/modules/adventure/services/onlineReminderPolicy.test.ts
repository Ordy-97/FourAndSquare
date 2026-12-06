import { describe, expect, it } from 'vitest';
import { evaluateOnlineReminder } from './onlineReminderPolicy.js';

describe('evaluateOnlineReminder', () => {
  it('returns friendly for 3-star victory >= level 2 when arena locked and never played online', () => {
    expect(
      evaluateOnlineReminder({
        isVictory: true,
        starsEarned: 3,
        levelNumber: 2,
        hasPlayedOnlineMatch: false,
        isArenaUnlocked: false,
        promptShownThisSession: false,
      }),
    ).toBe('friendly');
  });

  it('returns arena when arena unlocked, and returns null once online played or session capped', () => {
    expect(
      evaluateOnlineReminder({
        isVictory: true,
        starsEarned: 3,
        levelNumber: 12,
        hasPlayedOnlineMatch: false,
        isArenaUnlocked: true,
        promptShownThisSession: false,
      }),
    ).toBe('arena');

    expect(
      evaluateOnlineReminder({
        isVictory: true,
        starsEarned: 3,
        levelNumber: 4,
        hasPlayedOnlineMatch: true,
        isArenaUnlocked: true,
        promptShownThisSession: false,
      }),
    ).toBeNull();

    expect(
      evaluateOnlineReminder({
        isVictory: true,
        starsEarned: 3,
        levelNumber: 4,
        hasPlayedOnlineMatch: false,
        isArenaUnlocked: false,
        promptShownThisSession: true,
      }),
    ).toBeNull();

    expect(
      evaluateOnlineReminder({
        isVictory: true,
        starsEarned: 2,
        levelNumber: 4,
        hasPlayedOnlineMatch: false,
        isArenaUnlocked: false,
        promptShownThisSession: false,
      }),
    ).toBeNull();
  });
});
