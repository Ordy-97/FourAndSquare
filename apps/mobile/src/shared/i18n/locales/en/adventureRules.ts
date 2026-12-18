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
        sentence: 'Crossed dot: build around it!',
      },
      nested_big_squares: {
        title: 'Big & nested squares',
        sentence: 'Big squares count — even inside another!',
      },
      move_limit: {
        title: 'Limited Moves',
        sentence: 'Close your squares before running out!',
      },
      sprint_timer: {
        title: 'Max Level Time',
        sentence: 'Reach your goal before the match clock runs out.',
      },
      chrono_turn: {
        title: 'Turn Timer per Player',
        sentence: 'Play before your turn clock expires on every turn.',
      },
      golden_dot: {
        title: 'Golden Dot',
        sentence: 'A square containing a golden dot counts for 2!',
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
      rectangular_grid: {
        title: 'Rectangular Grid',
        sentence: 'Battle across a tall corridor grid with tighter lanes!',
      },
      square_sizes: {
        title: 'Weighted Square Sizes',
        sentence:
          'Only allowed square sizes score points (or award extra); excluded squares stay gray.',
      },
    },
  },
} as const;
