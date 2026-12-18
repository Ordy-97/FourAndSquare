export const frTour = {
  buttons: {
    next: 'Suivant',
    prev: 'Précédent',
    done: 'Terminer',
    skip: 'Passer',
  },
  progress: '{{current}} sur {{total}}',
  level1: {
    reminder: {
      title: "Rappel d'objectif",
      description:
        'Touchez cette barre à tout moment pour consulter les objectifs détaillés et conditions de victoire.',
    },
    aids: {
      title: 'Aide visuelle',
      description:
        'Ces traits pointillés indiquent vos carrés en préparation. Reliez les 4 coins pour marquer !',
    },
    hint: {
      title: "Anneau d'aide",
      description:
        'Cet anneau pulsant vous suggère un coup recommandé lorsque vous hésitez. Touchez ce point !',
    },
  },
  shopUnlock: {
    title: 'La Boutique est ouverte !',
    description:
      'Bravo pour le niveau 17 ! Retrouve Le Comptoir ici pour acheter des bonus tactiques et recharger tes vies.',
  },
  mapWidgets: {
    sanctuary: {
      title: 'Accès rapide au Sanctuaire',
      description:
        'Suis l’avancée de ton monument du chapitre en cours et consulte ses pierres en surplus.',
    },
    daily: {
      title: 'Défi du jour',
      description:
        'Un puzzle inédit chaque jour : décroche les 3 étoiles pour gagner une pierre d’angle et entretenir ta série.',
    },
    league: {
      title: 'Ligue hebdomadaire',
      description:
        'Retrouve ta division, ton classement de la semaine et ta zone de promotion ou maintien.',
    },
    carnet: {
      title: 'Carnet des motifs',
      description:
        'Consulte tes figures géométriques découvertes et débloque de nouvelles pierres.',
    },
    shop: {
      title: 'Le Comptoir',
      description:
        'Accède directement à la boutique pour faire le plein de bonus tactiques et de vies.',
    },
  },
} as const;
