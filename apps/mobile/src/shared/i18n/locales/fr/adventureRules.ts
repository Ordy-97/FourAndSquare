export const frAdventureRules = {
  welcome: {
    title: 'Bienvenue dans FourAndSquare !',
    subtitle: 'Je suis ton coach, suis-moi pas à pas !',
    play: 'Jouer',
    start: "C'est parti !",
  },
  newRule: {
    badge: 'Nouvelle règle',
    next: 'Suivant',
    gotIt: 'Compris',
    reviewBtn: 'Revoir la règle',
    variants: {
      race_target: {
        title: 'Course aux carrés',
        sentence: "Ferme le nombre de carrés demandé avant l'IA.",
      },
      max_squares: {
        title: 'Majorité de carrés',
        sentence: "Termine la partie avec plus de carrés que l'IA.",
      },
      no_concede: {
        title: 'Défense parfaite',
        sentence: "Ne laisse l'IA fermer aucun carré.",
      },
      obstacles: {
        title: 'Points bloqués',
        sentence:
          "Les points marqués d'une croix sont bloqués : contourne-les pour former un autre carré.",
      },
      nested_big_squares: {
        title: 'Grands carrés & imbriqués',
        sentence:
          'Un grand carré (2×2, 3×3) compte aussi, et tu peux fermer un carré à l’intérieur !',
      },
      move_limit: {
        title: 'Coups limités',
        sentence: 'Atteins ton objectif avant de manquer de coups.',
      },
      sprint_timer: {
        title: 'Contre la montre',
        sentence: 'Remplis l’objectif avant que le chrono arrive à zéro.',
      },
      chrono_turn: {
        title: 'Chrono par tour',
        sentence: 'Joue vite : chaque tour a un temps limité.',
      },
      golden_dot: {
        title: 'Point doré',
        sentence: 'Inclus les points dorés dans tes carrés pour marquer.',
      },
      ice: {
        title: 'Points gelés',
        sentence: 'Ferme un carré autour pour faire fondre la glace.',
      },
      tide: {
        title: 'Marée montante',
        sentence: 'L’eau rétrécit peu à peu la grille jouable.',
      },
      neutral: {
        title: 'Pierres communes',
        sentence: 'Les pierres grises servent aux deux camps pour fermer un carré.',
      },
      shape_tilted: {
        title: 'Carrés inclinés',
        sentence: 'Relie 4 points en diagonale pour former un carré incliné.',
      },
      shape_size3: {
        title: 'Grands carrés 3×3',
        sentence: 'Forme de grands carrés de 3 cases de côté.',
      },
      double_square: {
        title: 'Doublé en un coup',
        sentence: 'Pose un pion qui ferme deux carrés simultanément.',
      },
      survive: {
        title: 'Survie',
        sentence: 'Tiens bon le nombre de tours demandé.',
      },
      bonuses: {
        title: 'Bonus stratégiques',
        sentence: 'Utilise tes bonus sous la grille pour renverser la partie.',
      },
    },
  },
} as const;
