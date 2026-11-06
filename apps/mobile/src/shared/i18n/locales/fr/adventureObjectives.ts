export const frAdventureObjectives = {
  solo: 'Formez {{totalPoint}} carré en {{coups}} coups maximum.',
  soloFree: 'Formez {{totalPoint}} carré pour terminer le niveau.',
  duel: 'Formez {{totalPoint}} carrés avant votre adversaire.',
  puzzleBlock: "Bloquez l'adversaire et gagnez sans concéder de carré !",
  puzzleEfficiency: 'Complétez le puzzle en formant {{totalPoint}} carrés en {{coups}} coups max.',
  sprint: 'Formez {{totalPoint}} carrés avant la fin du chrono de {{totalTime}} s !',
  chronoTurn: 'Duel chrono ({{turnTimer}} s par tour) : formez {{totalPoint}} carrés.',
  chronoTurnMaxSquares:
    "Duel chrono ({{turnTimer}} s par tour) : faites plus de carrés que l'adversaire.",
  fat: 'Mode FAT : soyez le premier à former {{totalPoint}} carrés !',
  obstacles: 'Contournez les points bloqués et formez {{totalPoint}} carrés.',
  endurance: 'Formez un maximum de carrés dans la limite des {{coups}} coups alloués.',
  noConcede: "Gagnez la partie sans concéder aucun carré à l'adversaire !",
  pointToHit: 'Formez {{totalPoint}} carrés contenant le point doré.',
  pointToHitCoups: 'Formez {{totalPoint}} carrés contenant le point doré en {{coups}} coups max.',
  maxSquares: "Faites plus de carrés que l'adversaire.",
} as const;

export const frAdventureObjectivesShort = {
  sprint: '{{totalPoint}} carrés · {{totalTime}} s',
  maxSquares: "Plus de carrés que l'IA",
  noConcede: 'Sans concéder de point',
  chronoTurn: '{{totalPoint}} carrés · {{turnTimer}} s/tour',
  chronoTurnMaxSquares: 'Plus de carrés · {{turnTimer}} s/tour',
  puzzleBlock: 'Sans concéder de point',
  puzzleEfficiency: '{{totalPoint}} carrés · {{coups}} coups',
  fat: 'Mode FAT · {{totalPoint}} carrés',
  obstacles: 'Points bloqués · {{totalPoint}} carrés',
  pointToHit: 'Point doré · {{totalPoint}} carrés',
  solo: '{{totalPoint}} carrés · {{coups}} coups',
  soloFree: '{{totalPoint}} carrés',
  duel: 'Premier à {{totalPoint}} carrés',
} as const;
