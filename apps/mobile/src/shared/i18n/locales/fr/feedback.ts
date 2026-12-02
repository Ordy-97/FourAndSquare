export const frFeedback = {
  sentiment: {
    prompt: 'Tu t’amuses sur FourAndSquare ?',
    thanks: 'Merci !',
    options: {
      negative: 'Pas vraiment',
      neutral: 'Moyen',
      positive: 'Oui, beaucoup !',
    },
  },
  sheet: {
    title: 'Ton avis compte',
    subtitle: 'Aide-nous à améliorer FourAndSquare.',
    close: 'Fermer le panneau d’avis',
    categoriesLabel: 'De quoi s’agit-il ?',
    messageLabel: 'Précisions (facultatif)',
    messagePlaceholder: 'Décris ton retour en quelques mots...',
    charCounter: '{{count}}/{{max}}',
    submit: 'Envoyer',
    sending: 'Envoi...',
    sentConfirmation: 'Merci, c’est envoyé',
    queuedConfirmation: 'Envoyé dès que tu seras connecté',
    errorConfirmation: 'Envoi impossible pour le moment',
  },
  categories: {
    tooHard: 'Trop dur',
    bug: 'Bug',
    economy: 'Économie / Vies',
    idea: 'Idée',
    other: 'Autre',
  },
  difficulty: {
    chip: 'Niveau trop dur ?',
    reported: 'Noté, merci',
  },
  settings: {
    entryTitle: 'Donner mon avis',
    entryDesc: 'Signaler un bug, une difficulté ou proposer une idée',
  },
} as const;
