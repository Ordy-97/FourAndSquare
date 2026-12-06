export const enAdventureRules = {
  welcome: {
    title: 'Welcome to FourAndSquare!',
    subtitle: "I'm your coach, follow me step by step!",
    play: 'Play',
    start: "Let's go!",
  },
  newRule: {
    badge: 'New rule',
    next: 'Next',
    gotIt: 'Got it',
    reviewBtn: 'Review rule',
    variants: {
      race_target: {
        title: 'Square Race',
        sentence: 'Close the target number of squares before the AI.',
      },
      max_squares: {
        title: 'Square Majority',
        sentence: 'Finish the match with more squares than the AI.',
      },
      no_concede: {
        title: 'Shutout Defense',
        sentence: 'Stop the AI from closing a single square.',
      },
      obstacles: {
        title: 'Blocked Dots',
        sentence: 'Crossed dots are blocked: build another square nearby to work around them.',
      },
      nested_big_squares: {
        title: 'Big & nested squares',
        sentence: 'Big squares (2×2, 3×3) count too, and you can still close a square inside one!',
      },
      move_limit: {
        title: 'Limited Moves',
        sentence: 'Complete your goal before running out of moves.',
      },
      sprint_timer: {
        title: 'Beat the Clock',
        sentence: 'Complete your goal before the timer hits zero.',
      },
      chrono_turn: {
        title: 'Turn Timer',
        sentence: 'Play fast: each turn has a countdown.',
      },
      golden_dot: {
        title: 'Golden Dot',
        sentence: 'Include golden dots inside your squares to score.',
      },
      ice: {
        title: 'Frozen Dots',
        sentence: 'Close a square next to ice to melt it.',
      },
      tide: {
        title: 'Rising Tide',
        sentence: 'Water gradually shrinks the playable board.',
      },
      neutral: {
        title: 'Common Stones',
        sentence: 'Grey stones count as corners for both players.',
      },
      shape_tilted: {
        title: 'Tilted Squares',
        sentence: 'Connect 4 diagonal dots to form a tilted square.',
      },
      shape_size3: {
        title: 'Large 3×3 Squares',
        sentence: 'Build big 3×3 squares across the grid.',
      },
      double_square: {
        title: 'Double Square',
        sentence: 'Place one dot that closes two squares at once.',
      },
      survive: {
        title: 'Survival',
        sentence: 'Stay in the match for the required turns.',
      },
      bonuses: {
        title: 'Strategic Bonuses',
        sentence: 'Tap a bonus below the board to turn the tide.',
      },
    },
  },
} as const;
