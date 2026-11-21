export const enShop = {
  title: 'The Shop',
  subtitle: 'Strategic bonuses and lives',
  coins: 'Coins',
  sectionBonuses: 'Single Bonuses',
  sectionPacks: 'Value Packs (−15%)',
  sectionLives: 'Lives',
  owned: 'Owned: {{count}}',
  buy: 'Buy',
  purchased: 'Purchased!',
  purchaseSuccess: '{{name}} successfully added!',
  insufficientFunds: 'Insufficient coins',
  maxLivesReached: 'Lives already full (5/5)',
  backButton: 'Back',
  lockedTitle: 'Shop locked',
  lockedDescription:
    'Complete Chapter 3 (level 22) to unlock The Counter and its strategic bonuses.',
  lockedBackButton: 'Back to map',
  items: {
    hint: {
      title: 'Magnifier',
      description: 'Reveals the optimal tactical move.',
    },
    undo: {
      title: 'Undo',
      description: 'Reverts the last move and AI reply.',
    },
    hourglass: {
      title: 'Hourglass',
      description: 'Adds 10 seconds to the timer.',
    },
    lock: {
      title: 'Lock',
      description: 'Permanently blocks a free dot.',
    },
    replay: {
      title: 'Replay',
      description: 'Allows playing 2 consecutive moves.',
    },
    hintPack: {
      title: '3 Magnifiers Pack',
      description: '3 Magnifier bonuses (−15%)',
    },
    undoPack: {
      title: '3 Undos Pack',
      description: '3 Undo bonuses (−15%)',
    },
    hourglassPack: {
      title: '3 Hourglasses Pack',
      description: '3 Hourglass bonuses (−15%)',
    },
    lockPack: {
      title: '3 Locks Pack',
      description: '3 Lock bonuses (−15%)',
    },
    replayPack: {
      title: '3 Replays Pack',
      description: '3 Replay bonuses (−15%)',
    },
    life1: {
      title: '1 Life',
      description: 'Immediately restores 1 life.',
    },
    lifeFull: {
      title: 'Full Lives Refill (5)',
      description: 'Completely restores all 5 lives.',
    },
  },
} as const;
