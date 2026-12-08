import type { ConcreteScenario, MessageTemplate } from './messagesFr.ts';

export const EN_CATALOG: Readonly<Record<ConcreteScenario, readonly MessageTemplate[]>> = {
  streak_at_risk: [
    {
      key: 'streak_1',
      title: '{{streak}}-win streak active',
      body: 'Play a quick match to keep it alive?',
      url: '/#/',
    },
    {
      key: 'streak_2',
      title: 'Streak on the line',
      body: 'Lock in win #{{streakNext}} in 2 minutes.',
      url: '/#/',
    },
    {
      key: 'streak_3',
      title: 'Stay on a roll',
      body: 'Don’t let your {{streak}}-win streak cool down.',
      url: '/#/',
    },
  ],
  lives_full: [
    {
      key: 'lives_1',
      title: 'Full lives!',
      body: 'All {{lives}} lives are ready for the board.',
      url: '/#/',
    },
    {
      key: 'lives_2',
      title: 'Fully charged',
      body: 'Jump back into Level {{level}} now.',
      url: '/#/',
    },
    {
      key: 'lives_3',
      title: 'Ready for a rematch',
      body: 'Your lives are full and waiting.',
      url: '/#/',
    },
  ],
  arena_unlocked: [
    {
      key: 'arena_1',
      title: 'Quick Arena duel?',
      body: '2 minutes to challenge a friend with stakes.',
      url: '/#/arena',
    },
    {
      key: 'arena_2',
      title: 'Arena awaits',
      body: 'Share a room code and claim the pot.',
      url: '/#/arena',
    },
    {
      key: 'arena_3',
      title: 'Call out a friend',
      body: 'Prove your square strategy in live Arena.',
      url: '/#/arena',
    },
  ],
  level_progress: [
    {
      key: 'level_1',
      title: 'Level {{level}}',
      body: 'Ready to crack Level {{level}} today?',
      url: '/#/',
    },
    {
      key: 'level_2',
      title: 'Next up: Level {{level}}',
      body: 'A few sharp dots and the board is yours.',
      url: '/#/',
    },
    {
      key: 'level_3',
      title: 'Daily board',
      body: 'Level {{level}} is waiting for your move.',
      url: '/#/',
    },
  ],
  comeback_3d: [
    {
      key: 'back3_1',
      title: 'The grid misses you',
      body: 'Got 2 minutes for a quick match?',
      url: '/#/',
    },
    {
      key: 'back3_2',
      title: 'Quick brain break?',
      body: 'Connect a few squares tonight.',
      url: '/#/',
    },
    {
      key: 'back3_3',
      title: '{{days}} days away!',
      body: 'Come back and claim a quick victory.',
      url: '/#/',
    },
  ],
  comeback_7d: [
    {
      key: 'back7_1',
      title: 'Ready for a comeback?',
      body: 'A quick puzzle to jump right back in.',
      url: '/#/',
    },
    {
      key: 'back7_2',
      title: 'Resume at Level {{level}}',
      body: 'Your board progress is right where you left it.',
      url: '/#/',
    },
    {
      key: 'back7_3',
      title: '2-minute strategy',
      body: 'Shake off the rust with a fast duel.',
      url: '/#/',
    },
  ],
  daily_challenge: [
    {
      key: 'daily_chal_1',
      title: 'Today’s Daily Challenge is ready',
      body: 'A fresh solo puzzle is waiting for you!',
      url: '/#/daily',
    },
    {
      key: 'daily_chal_2',
      title: 'New Daily Challenge',
      body: 'Find the optimal line before midnight UTC.',
      url: '/#/daily',
    },
    {
      key: 'daily_chal_3',
      title: 'Your daily grid is live',
      body: 'Solve today’s puzzle to extend your streak!',
      url: '/#/daily',
    },
  ],
  daily_general: [
    {
      key: 'daily_1',
      title: 'Strategy break',
      body: 'Got 2 minutes to connect some squares?',
      url: '/#/',
    },
    {
      key: 'daily_2',
      title: 'Time for a match',
      body: 'A quick puzzle to unwind tonight?',
      url: '/#/',
    },
    {
      key: 'daily_3',
      title: 'Your move',
      body: 'Set the trap and close your squares.',
      url: '/#/',
    },
  ],
};
