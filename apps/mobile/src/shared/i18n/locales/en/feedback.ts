export const enFeedback = {
  sentiment: {
    prompt: 'Enjoying FourAndSquare?',
    thanks: 'Thanks!',
    options: {
      negative: 'Not really',
      neutral: 'It’s okay',
      positive: 'Love it!',
    },
  },
  sheet: {
    title: 'Share your feedback',
    subtitle: 'Help us improve FourAndSquare.',
    close: 'Close feedback sheet',
    categoriesLabel: 'What is this about?',
    messageLabel: 'Details (optional)',
    messagePlaceholder: 'Tell us a bit more...',
    charCounter: '{{count}}/{{max}}',
    submit: 'Send',
    sending: 'Sending...',
    sentConfirmation: 'Thanks, feedback sent',
    queuedConfirmation: 'Will be sent once you’re back online',
    errorConfirmation: 'Unable to send right now',
  },
  categories: {
    tooHard: 'Too hard',
    bug: 'Bug',
    economy: 'Economy / Lives',
    idea: 'Idea',
    other: 'Other',
  },
  difficulty: {
    chip: 'Level too hard?',
    reported: 'Noted, thanks',
  },
  settings: {
    entryTitle: 'Send feedback',
    entryDesc: 'Report a bug, difficulty, or share an idea',
  },
} as const;
