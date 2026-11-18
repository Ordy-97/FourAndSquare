export const enPwa = {
  topBarButton: 'Install',
  banner: {
    title: 'Install app',
    description: 'Fullscreen & smooth experience',
    button: 'Install',
    dismiss: 'Dismiss',
  },
  dialog: {
    title: 'Install FourAndSquare',
    subtitle:
      'Add the game to your home screen to enjoy fullscreen, smooth play without browser bars.',
    benefits: {
      fullscreen: 'Fluid fullscreen (no address bar)',
      offline: 'Smooth, seamless experience',
      instant: 'Instant launch from home screen',
    },
    ios: {
      badge: 'On iPhone / iPad (Safari)',
      step1: 'Tap the Share button at the bottom of Safari.',
      step2: 'Scroll down and tap "Add to Home Screen".',
      step3: 'Tap "Add" in the top-right corner to finish.',
    },
    android: {
      badge: 'On Android (Chrome)',
      step1: 'Tap the menu (three dots) in the top-right corner.',
      step2: 'Select "Install app" or "Add to Home Screen".',
      step3: 'Confirm by tapping "Install".',
    },
    desktop: {
      badge: 'On Desktop (Chrome / Edge)',
      step1: 'Click the install icon in the address bar.',
      step2: 'Or open browser menu and click "Install".',
      step3: 'Confirm installation to your desktop.',
    },
    nativePromptButton: 'Install now',
    close: 'Got it',
  },
  settings: {
    title: 'App & Installation',
    installBtn: 'How to install the app',
    installedBadge: 'App installed (Standalone mode)',
    installDesc: 'Enjoy fullscreen and a smoother gaming experience',
  },
  modal: {
    title: 'Install FourAndSquare',
    subtitle: 'Launch the game in one tap for a smoother experience.',
    perkOffline: 'Smoother',
    perkReminders: 'Reminders',
    perkSpeed: 'Faster',
    install: 'Install',
    notNow: 'Not now',
  },
} as const;
