export const frAccount = {
  title: 'Compte et sauvegarde',
  linkGoogle: 'Lier avec Google',
  signInWithGoogle: 'Se connecter avec Google',
  alreadyHaveAccount: 'J’ai déjà un compte',
  signOut: 'Se déconnecter',
  later: 'Plus tard',
  status: {
    signedOut:
      'Non connecté · Connecte-toi avec Google pour sauvegarder et participer aux classements.',
    anonymous: 'Compte local protégé automatiquement dès qu’un réseau est disponible.',
    offlinePending: 'Hors ligne : ta progression sera synchronisée automatiquement.',
    linked: 'Compte lié à Google.',
    linkedWithEmail: 'Compte lié à Google ({{email}}).',
    lastSync: 'Dernière sauvegarde en ligne : {{time}}',
    syncing: 'Sauvegarde en ligne…',
    syncNow: 'Sauvegarder maintenant',
  },
  confirm: {
    existingTitle: 'Reprendre un compte existant ?',
    existingBody:
      'Tu vas te connecter avec Google. Si une sauvegarde en ligne existe déjà sur ce compte, tu pourras choisir laquelle garder.',
    existingCta: 'Continuer avec Google',
    signOutTitle: 'Se déconnecter de Google ?',
    signOutBody:
      'La progression locale sur cet appareil sera effacée pour repartir sur un nouveau compte anonyme, afin de ne pas mélanger les sauvegardes.',
    signOutCta: 'Effacer et se déconnecter',
    cancel: 'Annuler',
  },
  feedback: {
    linkedSuccess: 'Compte lié à Google ! Ta progression est protégée.',
    linkFailed: 'La liaison Google a été interrompue. Réessaie plus tard.',
    syncSuccess: 'Sauvegarde en ligne mise à jour.',
    syncFailed: 'Sauvegarde en ligne indisponible pour le moment.',
    signedOut: 'Déconnecté. Un nouveau compte local a été préparé.',
    callbackLoading: 'Finalisation de la connexion Google…',
    callbackError: 'Connexion Google impossible pour le moment.',
    backHome: 'Retour à l’accueil',
  },
  prompts: {
    title: 'Protège ta progression',
    chapter1: 'Ton Observatoire grandit. Protège-le en un tap.',
    streak7: '7 jours de suite ! Ne perds pas ta série.',
    leaguePromotion: 'Garde ta place, même sur un autre appareil.',
    arenaOpen: 'Tes pièces sont en jeu : sécurise ton compte.',
    linkedShield: 'Bouclier verrouillé !',
  },
} as const;
