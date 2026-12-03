export const enAdventurePlay = {
  movesCount: 'Turns: {{count}} / {{max}}',
  totalTime: 'Time remaining: {{time}}',
  tideTurns: 'Tide in {{count}}',
  phase: 'Phase {{number}}',
  guidedStageProgress: 'Step {{current}} of {{total}}',
  turnPills: {
    you: 'You',
    opponentRed: 'Red',
  },
  opponentIntro: {
    title: 'You vs Red',
    subtitle: 'Outscore the AI on the board',
    skip: 'Tap to start',
  },
  objectiveVisual: {
    fatBadge: 'FAT Mode',
    goldenCapture: '{{current}}/{{target}} gold',
    shapeTilted: '{{current}}/{{target}} tilted',
    shapeSize3: '{{current}}/{{target}} size 3',
    doubleSquare: '{{current}}/{{target}} doubles',
    survive: '{{current}}/{{target}} turns',
    noConcede: 'No concede ({{current}}/{{target}})',
    movesShort: '{{remaining}}/{{max}} moves',
    timeShort: '{{seconds}} s',
  },
} as const;
