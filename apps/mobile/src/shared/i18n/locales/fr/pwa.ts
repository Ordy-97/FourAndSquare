export const frPwa = {
  topBarButton: 'Installer',
  banner: {
    title: 'Installer l’app',
    description: 'Plein écran & accès direct',
    button: 'Installer',
    dismiss: 'Ignorer',
  },
  dialog: {
    title: 'Installer FourAndSquare',
    ios: {
      badge: 'iPhone / iPad · Safari',
      step1: 'Ouvre le menu Partager en bas de Safari.',
      step2: 'Choisis « Sur l’écran d’accueil ».',
      step3: 'Valide avec « Ajouter ».',
    },
    android: {
      badge: 'Android · Chrome',
      step1: 'Ouvre le menu (⋮) en haut à droite de Chrome.',
      step2: 'Appuie sur « Installer l’application ».',
      step3: 'Confirme avec « Installer ».',
    },
    desktop: {
      badge: 'Ordinateur · Chrome / Edge',
      step1: 'Clique sur l’icône Installer dans la barre d’adresse.',
      step2: 'Ou ouvre le menu Chrome / Edge → « Installer ».',
      step3: 'Confirme l’installation.',
    },
    nativePromptButton: 'Installer maintenant',
    close: 'J’ai compris',
  },
  settings: {
    title: 'Application & Installation',
    installBtn: 'Comment installer l’application',
    installedBadge: 'Application installée (Mode autonome)',
    installDesc: 'Joue en plein écran directement depuis ton écran d’accueil.',
  },
  modal: {
    title: 'Installe FourAndSquare',
    subtitle: 'Lance le jeu en un tap depuis ton écran d’accueil.',
    perkOffline: 'Plus fluide',
    perkReminders: 'Rappels',
    perkSpeed: 'Plus rapide',
    install: 'Installer',
    notNow: 'Pas maintenant',
  },
} as const;
