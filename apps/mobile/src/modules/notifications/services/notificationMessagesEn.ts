import type { ConcretePushScenario } from './notificationMessages.js';
import type { NotificationTemplate } from './notificationMessagesFr.js';

type TupleEntry = readonly [string, string, string, string];

function list(entries: readonly TupleEntry[]): readonly NotificationTemplate[] {
  return entries.map(([key, title, body, url]) => ({ key, title, body, url }));
}

export const EN_PUSH_CATALOG: Readonly<
  Record<ConcretePushScenario, readonly NotificationTemplate[]>
> = {
  streak_at_risk: list([
    ['streak_1', '{{streak}}-win streak active', 'Play a quick match to keep it alive?', '/#/'],
    ['streak_2', 'Streak on the line', 'Lock in win #{{streakNext}} in 2 minutes.', '/#/'],
    ['streak_3', 'Stay on a roll', 'Don’t let your {{streak}}-win streak cool down.', '/#/'],
  ]),
  lives_full: list([
    ['lives_1', 'Full lives!', 'All {{lives}} lives are ready for the board.', '/#/'],
    ['lives_2', 'Fully charged', 'Jump back into Level {{level}} now.', '/#/'],
    ['lives_3', 'Ready for a rematch', 'Your lives are full and waiting.', '/#/'],
  ]),
  arena_unlocked: list([
    ['arena_1', 'Quick Arena duel?', '2 minutes to challenge a friend with stakes.', '/#/arena'],
    ['arena_2', 'Arena awaits', 'Share a room code and claim the pot.', '/#/arena'],
    ['arena_3', 'Call out a friend', 'Prove your square strategy in live Arena.', '/#/arena'],
  ]),
  level_progress: list([
    ['level_1', 'Level {{level}}', 'Ready to crack Level {{level}} today?', '/#/'],
    ['level_2', 'Next up: Level {{level}}', 'A few sharp dots and the board is yours.', '/#/'],
    ['level_3', 'Daily board', 'Level {{level}} is waiting for your move.', '/#/'],
  ]),
  comeback_3d: list([
    ['back3_1', 'The grid misses you', 'Got 2 minutes for a quick match?', '/#/'],
    ['back3_2', 'Quick brain break?', 'Connect a few squares tonight.', '/#/'],
    ['back3_3', '{{days}} days away!', 'Come back and claim a quick victory.', '/#/'],
  ]),
  comeback_7d: list([
    ['back7_1', 'Ready for a comeback?', 'A quick puzzle to jump right back in.', '/#/'],
    [
      'back7_2',
      'Resume at Level {{level}}',
      'Your board progress is right where you left it.',
      '/#/',
    ],
    ['back7_3', '2-minute strategy', 'Shake off the rust with a fast duel.', '/#/'],
  ]),
  daily_challenge: list([
    [
      'daily_chal_1',
      'Today’s Daily Challenge is ready',
      'A fresh solo puzzle is waiting for you!',
      '/#/daily',
    ],
    [
      'daily_chal_2',
      'New Daily Challenge',
      'Find the optimal line before midnight UTC.',
      '/#/daily',
    ],
    [
      'daily_chal_3',
      'Your daily grid is live',
      'Solve today’s puzzle to extend your streak!',
      '/#/daily',
    ],
  ]),
  daily_general: list([
    ['daily_1', 'Strategy break', 'Got 2 minutes to connect some squares?', '/#/'],
    ['daily_2', 'Time for a match', 'A quick puzzle to unwind tonight?', '/#/'],
    ['daily_3', 'Your move', 'Set the trap and close your squares.', '/#/'],
  ]),
};
