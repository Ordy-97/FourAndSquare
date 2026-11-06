export const enAdventureObjectives = {
  solo: 'Form {{totalPoint}} square in {{coups}} turns maximum.',
  soloFree: 'Form {{totalPoint}} square to complete the level.',
  duel: 'Form {{totalPoint}} squares before your opponent.',
  puzzleBlock: 'Block the opponent and win without conceding a square!',
  puzzleEfficiency: 'Complete the puzzle by forming {{totalPoint}} squares in {{coups}} turns max.',
  sprint: 'Form {{totalPoint}} squares before the {{totalTime}}s timer expires!',
  chronoTurn: 'Turn timer duel ({{turnTimer}}s per turn): form {{totalPoint}} squares.',
  chronoTurnMaxSquares:
    'Turn timer duel ({{turnTimer}}s per turn): make more squares than your opponent.',
  fat: 'FAT Mode: be the first to form {{totalPoint}} squares!',
  obstacles: 'Navigate around blocked dots and form {{totalPoint}} squares.',
  endurance: 'Form as many squares as possible within the {{coups}} turn limit.',
  noConcede: 'Win the match without conceding any square to the opponent!',
  pointToHit: 'Form {{totalPoint}} squares containing the golden point.',
  pointToHitCoups:
    'Form {{totalPoint}} squares containing the golden point in {{coups}} turns max.',
  maxSquares: 'Make more squares than your opponent.',
} as const;

export const enAdventureObjectivesShort = {
  sprint: '{{totalPoint}} squares · {{totalTime}} s',
  maxSquares: 'More squares than the AI',
  noConcede: 'Without conceding any point',
  chronoTurn: '{{totalPoint}} squares · {{turnTimer}} s/turn',
  chronoTurnMaxSquares: 'More squares · {{turnTimer}} s/turn',
  puzzleBlock: 'Without conceding any point',
  puzzleEfficiency: '{{totalPoint}} squares · {{coups}} moves',
  fat: 'FAT Mode · {{totalPoint}} squares',
  obstacles: 'Blocked dots · {{totalPoint}} squares',
  pointToHit: 'Golden dot · {{totalPoint}} squares',
  solo: '{{totalPoint}} squares · {{coups}} moves',
  soloFree: '{{totalPoint}} squares',
  duel: 'First to {{totalPoint}} squares',
} as const;
