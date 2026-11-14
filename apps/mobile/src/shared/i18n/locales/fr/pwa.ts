export const frPwa = {
  topBarButton: 'Installer',
  banner: {
    title: 'Installer l’app',
    description: 'Plein écran & hors-ligne',
    button: 'Installer',
    dismiss: 'Ignorer',
  },
  dialog: {
    title: 'Installer FourAndSquare',
    subtitle:
      'Ajoutez le jeu à votre écran d’accueil pour jouer en plein écran, hors-ligne et sans barre de navigateur.',
    benefits: {
      fullscreen: 'Plein écran fluide (sans barre d’adresse)',
      offline: '100% Hors-ligne, jouable partout',
      instant: 'Lancement direct depuis l’accueil',
    },
    ios: {
      badge: 'Sur iPhone / iPad (Safari)',
      step1: 'Appuyez sur le bouton Partager en bas de l’écran Safari.',
      step2: 'Faites défiler le menu et appuyez sur « Sur l’écran d’accueil ».',
      step3: 'Appuyez sur « Ajouter » en haut à droite pour finaliser.',
    },
    android: {
      badge: 'Sur Android (Chrome)',
      step1: 'Appuyez sur le menu (les 3 points) en haut à droite.',
      step2: 'Sélectionnez « Installer l’application » ou « Ajouter à l’accueil ».',
      step3: 'Confirmez en appuyant sur « Installer ».',
    },
    desktop: {
      badge: 'Sur Ordinateur (Chrome / Edge)',
      step1: 'Cliquez sur l’icône d’installation dans la barre d’adresse.',
      step2: 'Ou ouvrez le menu du navigateur et cliquez sur « Installer ».',
      step3: 'Confirmez l’installation sur votre bureau.',
    },
    nativePromptButton: 'Installer maintenant',
    close: 'J’ai compris',
  },
  settings: {
    title: 'Application & Installation',
    installBtn: 'Comment installer l’application',
    installedBadge: 'Application installée (Mode autonome)',
    installDesc: 'Profitez du plein écran et de l’expérience 100% hors-ligne',
  },
  modal: {
    title: 'Installe FourAndSquare',
    subtitle: 'Lance le jeu en un tap, même sans connexion.',
    perkOffline: 'Hors ligne',
    perkReminders: 'Rappels',
    perkSpeed: 'Plus rapide',
    install: 'Installer',
    notNow: 'Pas maintenant',
  },
} as const;
