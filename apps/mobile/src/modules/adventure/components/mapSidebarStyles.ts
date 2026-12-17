export const LEFT_RAIL_SX = {
  position: 'fixed' as const,
  top: 'calc(var(--safe-area-top, env(safe-area-inset-top, 0px)) + 82px)',
  left: { xs: 10, sm: 'calc(50% - 220px + 10px)' },
  zIndex: 990,
  display: 'flex',
  flexDirection: 'column' as const,
  alignItems: 'flex-start',
  gap: 1.25,
  maxWidth: 78,
} as const;

export const SIDEBAR_SX = {
  position: 'fixed' as const,
  top: 'calc(var(--safe-area-top, env(safe-area-inset-top, 0px)) + 82px)',
  right: { xs: 10, sm: 'calc(50% - 220px + 10px)' },
  zIndex: 1000,
  display: 'flex',
  flexDirection: 'column' as const,
  alignItems: 'center',
  gap: 0.75,
  p: 0.65,
  borderRadius: '14px',
  bgcolor: 'background.paper',
  border: '1.5px solid',
  borderColor: 'divider',
  boxShadow: 2,
} as const;
