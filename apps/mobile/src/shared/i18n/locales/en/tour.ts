export const enTour = {
  buttons: {
    next: 'Next',
    prev: 'Previous',
    done: 'Finish',
    skip: 'Skip',
  },
  progress: '{{current}} of {{total}}',
  level1: {
    reminder: {
      title: 'Objective Reminder',
      description:
        'Tap this bar at any time to review your level objectives and victory conditions.',
    },
    aids: {
      title: 'Visual Aids',
      description:
        'These dashed lines indicate squares in progress. Connect all 4 corners to score!',
    },
    hint: {
      title: 'Hint Ring',
      description:
        'This pulsating ring suggests a recommended move when you hesitate. Tap this point!',
    },
  },
  shopUnlock: {
    title: 'The Shop is now open!',
    description:
      'Well done on clearing level 17! Visit The Counter here to buy tactical bonuses and refill your lives.',
  },
} as const;
