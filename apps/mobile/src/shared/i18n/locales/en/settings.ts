export const enSettings = {
  title: 'Settings',
  audio: {
    title: 'Audio & Haptics',
    sound: 'Sound effects',
    soundDesc: 'Enable game sounds',
    haptics: 'Vibrations',
    hapticsDesc: 'Enable haptic feedback on actions',
  },
  language: {
    title: 'Language',
    select: 'Select application language',
    fr: 'Français',
    en: 'English',
  },
  accessibility: {
    title: 'Accessibility',
    colorBlind: 'Color blind mode',
    colorBlindDesc: 'Enhances dot patterns and contrasts',
    reduceMotion: 'Reduce motion',
    reduceMotionDesc: 'Disables complex animated transitions',
  },
  walkthrough: {
    title: 'Walkthroughs & Tutorials',
    resetBtn: 'Replay walkthroughs',
    resetDesc: 'Resets all in-game hint bubbles and walkthroughs',
    resetSuccess: 'Walkthroughs reset successfully!',
  },
  about: {
    title: 'About',
    version: 'Version',
    versionValue: 'Release 1 (v1.0.0)',
    offlineMode: '100% Offline',
    license: 'FourAndSquare · All rights reserved',
  },
} as const;
