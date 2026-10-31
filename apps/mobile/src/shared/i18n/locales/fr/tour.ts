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
} as const;
