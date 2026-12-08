// TODO(spec): Remplacer contact@fourandsquare.app par l'adresse e-mail définitive du responsable de traitement avant soumission Play Store
export const frPrivacy = {
  title: 'Politique de confidentialité',
  backLabel: 'Retour aux paramètres',
  updatedAt: 'Dernière mise à jour : décembre 2026',
  intro:
    'FourAndSquare fonctionne sans création de compte et hors-ligne par défaut. Cette page détaille les données techniques collectées lorsque les fonctionnalités en ligne ou notifications sont utilisées.',
  sections: {
    dataCollected: {
      title: '1. Données collectées',
      items: [
        'Identifiant technique aléatoire d’appareil (device_id) généré localement pour rattacher la sauvegarde, les avis et les statistiques anonymes.',
        'Événements d’usage (analytics) : progression de niveau, plateforme, mode d’affichage et source d’invitation, sans publicité ni pistage inter-applications.',
        'Profil Arène en ligne (facultatif) : pseudonyme et avatar choisi lorsque tu joues en mode en ligne.',
        'Jeton de notification (Web Push ou Firebase Cloud Messaging) uniquement si tu actives les rappels.',
      ],
    },
    purposes: {
      title: '2. Finalités',
      body: 'Ces données servent exclusivement à faire fonctionner les duels en ligne, transférer ta progression entre appareils, envoyer les notifications sollicitées et améliorer l’équilibrage des niveaux.',
    },
    retentionAndSharing: {
      title: '3. Conservation et partage',
      body: 'Aucune donnée n’est vendue ni transmise à des réseaux publicitaires. Les données sont hébergées sur Supabase (infrastructure PostgreSQL et Edge Functions) et, pour les notifications Android, acheminées via Firebase Cloud Messaging.',
    },
    rightsAndDeletion: {
      title: '4. Tes droits et suppression',
      body: 'Tu peux désactiver les notifications ou révoquer la mesure d’audience à tout moment depuis les Paramètres. Pour demander la suppression complète des données liées à ton device_id, écris à contact@fourandsquare.app.',
    },
  },
} as const;
