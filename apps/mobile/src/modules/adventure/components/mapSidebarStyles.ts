export const SIDEBAR_SX = {
  position: 'fixed' as const,
  top: 'calc(var(--safe-area-top, env(safe-area-inset-top, 0px)) + 72px)',
  right: { xs: 12, sm: 'calc(50% - 220px + 12px)' },
  zIndex: 1000,
  display: 'flex',
  flexDirection: 'column' as const,
  gap: 0.5,
  p: 0.5,
  borderRadius: 3,
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
};

export const CHIP_CONTAINER_SX = {
  position: 'absolute' as const,
  right: 'calc(100% + 8px)',
  top: '50%',
  transform: 'translateY(-50%)',
  pointerEvents: 'none' as const,
  zIndex: 10,
};

export const SOON_CHIP_SX = {
  height: 22,
  px: 0.5,
  fontSize: '0.68rem',
  fontWeight: 500,
  color: 'text.secondary',
  bgcolor: 'background.paper',
  borderColor: 'divider',
  opacity: 0.9,
  boxShadow: 'none',
  whiteSpace: 'nowrap',
  '& .MuiChip-label': { px: 0.75 },
  '& .MuiChip-icon': { ml: 0.5, mr: -0.25 },
};
