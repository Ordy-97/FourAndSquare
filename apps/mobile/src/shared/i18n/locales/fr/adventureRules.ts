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
        sentence: 'Point barré : contourne-le !',
      },
      nested_big_squares: {
        title: 'Grands carrés & imbriqués',
        sentence: 'Grands carrés permis, même à l’intérieur !',
      },
      move_limit: {
        title: 'Coups limités',
        sentence: 'Ferme tes carrés avant 0 coup !',
      },
      sprint_timer: {
        title: 'Temps max (Contre la montre)',
        sentence: 'Remplis l’objectif avant que le chrono global arrive à zéro.',
      },
      chrono_turn: {
        title: 'Temps limité par joueur',
        sentence: 'Joue avant la fin du chrono à chacun de tes tours.',
      },
      golden_dot: {
        title: 'Point doré',
        sentence: 'Un carré contenant un point doré compte pour 2 !',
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
      rectangular_grid: {
        title: 'Grille rectangulaire',
        sentence: 'Joue sur un couloir vertical : la tactique change d’angle !',
      },
      square_sizes: {
        title: 'Tailles de carrés',
        sentence:
          'Seules les tailles autorisées comptent (ou valent plus de points) ; les autres restent grises.',
      },
    },
  },
} as const;
