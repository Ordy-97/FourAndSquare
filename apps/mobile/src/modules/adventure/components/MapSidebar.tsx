import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Fade from '@mui/material/Fade';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Tooltip from '@mui/material/Tooltip';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import CardGiftcardOutlinedIcon from '@mui/icons-material/CardGiftcardOutlined';
import { useTranslation } from 'react-i18next';

interface SidebarItemProps {
  readonly title: string;
  readonly icon: ReactNode;
  readonly onClick: () => void;
}

function SidebarItem({ title, icon, onClick }: SidebarItemProps): ReactNode {
  return (
    <Tooltip title={`${title} (Release 2)`} placement="left" arrow>
      <IconButton
        size="small"
        aria-label={title}
        aria-disabled="true"
        onClick={onClick}
        sx={{ opacity: 0.55, '&:hover': { opacity: 0.85 }, minWidth: 32, minHeight: 32 }}
      >
        {icon}
      </IconButton>
    </Tooltip>
  );
}

const SIDEBAR_SX = {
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

const CHIP_CONTAINER_SX = {
  position: 'absolute' as const,
  right: 'calc(100% + 8px)',
  top: '50%',
  transform: 'translateY(-50%)',
  pointerEvents: 'none' as const,
  zIndex: 10,
};

const SOON_CHIP_SX = {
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

function useComingSoonChip(delayMs = 2400) {
  const [showSoon, setShowSoon] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  const trigger = useCallback(() => {
    setShowSoon(true);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => {
      setShowSoon(false);
      timeoutRef.current = null;
    }, delayMs);
  }, [delayMs]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  return { showSoon, trigger };
}

function SidebarSoonChip({
  showSoon,
  label,
}: {
  readonly showSoon: boolean;
  readonly label: string;
}): ReactNode {
  if (!showSoon) return null;
  return (
    <Fade in={showSoon}>
      <Box sx={CHIP_CONTAINER_SX}>
        <Chip
          variant="outlined"
          icon={<AccessTimeIcon sx={{ fontSize: 13, color: 'text.disabled' }} />}
          label={label}
          size="small"
          data-testid="map-sidebar-soon-chip"
          sx={SOON_CHIP_SX}
        />
      </Box>
    </Fade>
  );
}

export function MapSidebar(): ReactNode {
  const { t } = useTranslation();
  const { showSoon, trigger } = useComingSoonChip();

  return (
    <Paper elevation={2} sx={SIDEBAR_SX} onClick={trigger} data-testid="map-sidebar">
      <SidebarSoonChip showSoon={showSoon} label={t('adventure.sidebar.availableSoon')} />
      <SidebarItem
        title={t('adventure.sidebar.starChest')}
        icon={<Inventory2OutlinedIcon fontSize="small" />}
        onClick={trigger}
      />
      <SidebarItem
        title={t('adventure.sidebar.missions')}
        icon={<AssignmentOutlinedIcon fontSize="small" />}
        onClick={trigger}
      />
      <SidebarItem
        title={t('adventure.sidebar.dailyGift')}
        icon={<CardGiftcardOutlinedIcon fontSize="small" />}
        onClick={trigger}
      />
    </Paper>
  );
}
