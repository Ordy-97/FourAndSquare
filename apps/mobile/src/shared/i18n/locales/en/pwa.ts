export const enPwa = {
  topBarButton: 'Install',
  banner: {
    title: 'Install app',
    description: 'Fullscreen & instant launch',
    button: 'Install',
    dismiss: 'Dismiss',
  },
  dialog: {
    title: 'Install FourAndSquare',
    ios: {
      badge: 'iPhone / iPad · Safari',
      step1: 'Tap Share at the bottom of Safari.',
      step2: 'Select "Add to Home Screen".',
      step3: 'Tap "Add" to finish.',
    },
    android: {
      badge: 'Android · Chrome',
      step1: 'Tap the menu (⋮) at the top-right of Chrome.',
      step2: 'Tap "Install app".',
      step3: 'Confirm with "Install".',
    },
    desktop: {
      badge: 'Desktop · Chrome / Edge',
      step1: 'Click the Install icon in the address bar.',
      step2: 'Or open Chrome / Edge menu → "Install".',
      step3: 'Confirm installation.',
    },
    nativePromptButton: 'Install now',
    close: 'Got it',
  },
  settings: {
    title: 'App & Installation',
    installBtn: 'How to install the app',
    installedBadge: 'App installed (Standalone mode)',
    installDesc: 'Play fullscreen directly from your home screen.',
  },
  modal: {
    title: 'Install FourAndSquare',
    subtitle: 'Launch the game in one tap from your home screen.',
    perkOffline: 'Smoother',
    perkReminders: 'Reminders',
    perkSpeed: 'Faster',
    install: 'Install',
    notNow: 'Not now',
  },
} as const;
