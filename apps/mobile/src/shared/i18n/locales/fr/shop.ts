export const frShop = {
  title: 'Le Comptoir',
  subtitle: 'Bonus stratégiques et vies',
  coins: 'Pièces',
  sectionBonuses: 'Bonus unitaires',
  sectionPacks: 'Packs économiques (−15%)',
  sectionLives: 'Vies',
  owned: 'En stock : {{count}}',
  buy: 'Acheter',
  purchased: 'Acheté !',
  purchaseSuccess: '{{name}} ajouté avec succès !',
  insufficientFunds: 'Solde insuffisant',
  maxLivesReached: 'Vies déjà au maximum (5/5)',
  backButton: 'Retour',
  lockedTitle: 'Boutique verrouillée',
  lockedDescription:
    'Terminez le Chapitre 3 (niveau 22) pour débloquer Le Comptoir et ses bonus stratégiques.',
  lockedBackButton: 'Retour à la carte',
  items: {
    hint: {
      title: 'Loupe',
      description: 'Révèle le coup tactique optimal.',
    },
    undo: {
      title: 'Retour',
      description: 'Annule le dernier coup et la réplique adverse.',
    },
    hourglass: {
      title: 'Sablier',
      description: 'Ajoute 10 secondes au chronomètre.',
    },
    lock: {
      title: 'Verrou',
      description: 'Bloque définitivement un point libre.',
    },
    replay: {
      title: 'Rejeu',
      description: 'Permet de jouer 2 coups consécutifs.',
    },
    hintPack: {
      title: 'Pack 3 Loupes',
      description: '3 bonus Loupe (−15%)',
    },
    undoPack: {
      title: 'Pack 3 Retours',
      description: '3 bonus Retour (−15%)',
    },
    hourglassPack: {
      title: 'Pack 3 Sabliers',
      description: '3 bonus Sablier (−15%)',
    },
    lockPack: {
      title: 'Pack 3 Verrous',
      description: '3 bonus Verrou (−15%)',
    },
    replayPack: {
      title: 'Pack 3 Rejeux',
      description: '3 bonus Rejeu (−15%)',
    },
    life1: {
      title: '1 Vie',
      description: 'Recharge immédiate d’une vie.',
    },
    lifeFull: {
      title: 'Recharge Complète (5 vies)',
      description: 'Restaure intégralement vos 5 vies.',
    },
  },
} as const;
