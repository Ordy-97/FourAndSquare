export const hudSxKeyframes = {
  pulseBounce: {
    '@keyframes hudPulseBounce': {
      '0%, 100%': { transform: 'scale(1)' },
      '50%': { transform: 'scale(1.08)' },
    },
  },
  rotateIcon: {
    '@keyframes hudRotateIcon': {
      '0%': { transform: 'rotate(0deg)' },
      '100%': { transform: 'rotate(360deg)' },
    },
  },
  orbitGlow: {
    '@keyframes hudOrbitGlow': {
      '0%, 100%': {
        boxShadow: '0 0 10px rgba(251, 191, 36, 0.45), inset 0 1px 2px rgba(255, 255, 255, 0.35)',
      },
      '50%': {
        boxShadow: '0 0 18px rgba(251, 191, 36, 0.8), inset 0 1px 3px rgba(255, 255, 255, 0.5)',
      },
    },
  },
  floatUpFade: {
    '@keyframes hudFloatUpFade': {
      '0%': {
        opacity: 0,
        transform: 'translateY(6px) scale(0.6)',
      },
      '35%': {
        opacity: 1,
        transform: 'translateY(-16px) scale(1.2)',
      },
      '100%': {
        opacity: 0,
        transform: 'translateY(-38px) scale(0.9)',
      },
    },
  },
  elasticScore: {
    '@keyframes hudElasticScore': {
      '0%': { transform: 'scale(1)' },
      '30%': { transform: 'scale(1.35)' },
      '60%': { transform: 'scale(0.92)' },
      '100%': { transform: 'scale(1)' },
    },
  },
} as const;
