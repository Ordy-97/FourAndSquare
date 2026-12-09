import { EN_COMEBACK_AND_DAILY_CATALOG } from './messagesComebackEn.ts';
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
  ...EN_COMEBACK_AND_DAILY_CATALOG,
};
