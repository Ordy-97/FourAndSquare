// TODO(spec): Replace contact@fourandsquare.app with the final data controller email before Play Store submission
export const enPrivacy = {
  title: 'Privacy Policy',
  backLabel: 'Back to settings',
  updatedAt: 'Last updated: December 2026',
  intro:
    'FourAndSquare works without an account and offline by default. This page describes the technical data processed when online features or notifications are used.',
  sections: {
    dataCollected: {
      title: '1. Data Collected',
      items: [
        'Random local device identifier (device_id) used to associate save transfers, player feedback, and anonymous gameplay analytics.',
        'Usage analytics: level progression, app platform, display mode, and invite source, with zero third-party ad tracking.',
        'Online Arena profile (optional): chosen nickname and avatar when playing online matches.',
        'Push notification token (Web Push or Firebase Cloud Messaging) only if you opt in to reminders.',
      ],
    },
    purposes: {
      title: '2. Purposes',
      body: 'This data is used solely to run online duels, transfer your save across devices, deliver requested reminders, and improve level balancing.',
    },
    retentionAndSharing: {
      title: '3. Retention and Sharing',
      body: 'No personal data is sold or shared with advertising networks. Data is hosted on Supabase (PostgreSQL and Edge Functions) and, for Android notifications, routed through Firebase Cloud Messaging.',
    },
    rightsAndDeletion: {
      title: '4. Your Rights and Deletion',
      body: 'You can disable notifications or opt out of analytics at any time in Settings. To request full deletion of data tied to your device_id, contact contact@fourandsquare.app.',
    },
  },
} as const;
