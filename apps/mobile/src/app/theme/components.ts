import type { Components, Theme } from '@mui/material/styles';
import Grow from '@mui/material/Grow';

export const components: Components<Omit<Theme, 'components'>> = {
  MuiPaper: {
    styleOverrides: {
      root: ({ theme }) => ({
        ...theme.applyStyles('dark', {
          backgroundImage: 'none',
        }),
      }),
    },
  },
  MuiAppBar: {
    defaultProps: {
      elevation: 0,
    },
    styleOverrides: {
      root: {
        backgroundColor: 'var(--mui-palette-background-paper)',
        color: 'var(--mui-palette-text-primary)',
        borderBottom: '1px solid var(--mui-palette-divider)',
      },
    },
  },
  MuiButton: {
    defaultProps: {
      disableElevation: true,
    },
    styleOverrides: {
      root: {
        borderRadius: 12,
        minHeight: 44,
        padding: '10px 20px',
        fontWeight: 600,
        textTransform: 'none',
      },
      containedPrimary: ({ theme }) => ({
        boxShadow: '0 4px 12px rgba(46, 49, 146, 0.25)',
        '&:hover': {
          boxShadow: '0 6px 16px rgba(46, 49, 146, 0.35)',
        },
        ...theme.applyStyles('dark', {
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)',
          '&:hover': {
            boxShadow: '0 6px 16px rgba(110, 120, 255, 0.3)',
          },
        }),
      }),
      containedSecondary: ({ theme }) => ({
        boxShadow: '0 4px 12px rgba(242, 89, 75, 0.25)',
        '&:hover': {
          boxShadow: '0 6px 16px rgba(242, 89, 75, 0.35)',
        },
        ...theme.applyStyles('dark', {
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)',
          '&:hover': {
            boxShadow: '0 6px 16px rgba(255, 114, 101, 0.3)',
          },
        }),
      }),
    },
  },
  MuiBottomNavigation: {
    styleOverrides: {
      root: {
        height: 64,
        backgroundColor: 'var(--mui-palette-background-paper)',
        borderTop: '1px solid var(--mui-palette-divider)',
      },
    },
  },
  MuiBottomNavigationAction: {
    styleOverrides: {
      root: {
        minWidth: 0,
        minHeight: 48,
        padding: '6px 4px',
        color: 'var(--mui-palette-text-secondary)',
        '&.Mui-selected': {
          color: 'var(--mui-palette-primary-main)',
          '& .MuiBottomNavigationAction-label': {
            fontWeight: 700,
            fontSize: '0.75rem',
          },
        },
      },
      label: {
        fontSize: '0.75rem',
        fontWeight: 500,
      },
    },
  },
  MuiCard: {
    styleOverrides: {
      root: ({ theme }) => ({
        borderRadius: 14,
        border: '1px solid var(--mui-palette-divider)',
        boxShadow: '0 2px 8px rgba(26, 29, 32, 0.05)',
        ...theme.applyStyles('dark', {
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.35)',
          backgroundImage: 'none',
        }),
      }),
    },
  },
  MuiChip: {
    styleOverrides: {
      root: {
        borderRadius: 8,
        fontWeight: 600,
      },
    },
  },
  MuiLinearProgress: {
    styleOverrides: {
      root: {
        borderRadius: 6,
        height: 8,
        backgroundColor: 'var(--mui-palette-divider)',
      },
      bar: {
        borderRadius: 6,
      },
    },
  },
  MuiDialog: {
    defaultProps: {
      TransitionComponent: Grow,
      transitionDuration: { enter: 260, exit: 200 },
    },
    styleOverrides: {
      paper: {
        borderRadius: 16,
      },
    },
  },
  MuiCssBaseline: {
    styleOverrides: {
      html: {
        touchAction: 'manipulation',
        overscrollBehavior: 'none',
      },
      body: {
        touchAction: 'manipulation',
        overscrollBehavior: 'none',
        userSelect: 'none',
      },
    },
  },
};
