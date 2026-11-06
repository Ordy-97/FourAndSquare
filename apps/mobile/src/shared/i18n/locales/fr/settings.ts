export const frSettings = {
  title: 'Paramètres',
  audio: {
    title: 'Audio et vibrations',
    sound: 'Effets sonores',
    soundDesc: 'Activer les sons du jeu',
    haptics: 'Vibrations',
    hapticsDesc: 'Activer le retour haptique sur les actions',
  },
  language: {
    title: 'Langue',
    select: 'Choisir la langue de l’application',
    fr: 'Français',
    en: 'English',
  },
  accessibility: {
    title: 'Accessibilité',
    colorBlind: 'Mode daltonien',
    colorBlindDesc: 'Renforce les contrastes et repères des pions',
    reduceMotion: 'Réduire les animations',
    reduceMotionDesc: 'Désactive les transitions animées complexes',
  },
  walkthrough: {
    title: 'Visites guidées et didacticiel',
    resetBtn: 'Revoir les explications',
    resetDesc: 'Réinitialise les bulles d’aide et visites guidées du jeu',
    resetSuccess: 'Guides réinitialisés avec succès !',
  },
  about: {
    title: 'À propos',
    version: 'Version',
    versionValue: 'Release 1 (v1.0.0)',
    offlineMode: '100% Hors-ligne',
    license: 'FourAndSquare · Tous droits réservés',
  },
} as const;
