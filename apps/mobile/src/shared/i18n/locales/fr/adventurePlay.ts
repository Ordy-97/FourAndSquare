export const frAdventurePlay = {
  movesCount: 'Coups : {{count}} / {{max}}',
  totalTime: 'Temps restant : {{time}}',
  tideTurns: 'Marée dans {{count}}',
  phase: 'Phase {{number}}',
  guidedStageProgress: 'Étape {{current}} sur {{total}}',
  turnPills: {
    you: 'Toi',
    opponentRed: 'Rouge',
  },
  opponentIntro: {
    title: 'Toi contre Rouge',
    subtitle: "Pose tes points avant l'IA",
    skip: 'Toucher pour commencer',
  },
  objectiveVisual: {
    fatBadge: "Avant l'IA",
    goldenCapture: '{{current}}/{{target}} dorés',
    shapeTilted: '{{current}}/{{target}} inclinés',
    shapeSize3: '{{current}}/{{target}} grands',
    doubleSquare: '{{current}}/{{target}} doubles',
    survive: '{{current}}/{{target}} tours',
    noConcede: 'Sans concéder ({{current}}/{{target}})',
    movesShort: '{{remaining}}/{{max}} coups',
    timeShort: '{{seconds}} s',
  },
} as const;
