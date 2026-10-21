import type { ReactNode } from 'react';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Paper from '@mui/material/Paper';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import CardGiftcardOutlinedIcon from '@mui/icons-material/CardGiftcardOutlined';
import { useTranslation } from 'react-i18next';

interface SidebarItemProps {
  readonly title: string;
  readonly icon: ReactNode;
}

function SidebarItem({ title, icon }: SidebarItemProps): ReactNode {
  return (
    <Tooltip title={`${title} (Release 2)`} placement="left" arrow>
      <span>
        <IconButton disabled size="small" aria-label={title} sx={{ opacity: 0.6 }}>
          {icon}
        </IconButton>
      </span>
    </Tooltip>
  );
}

export function MapSidebar(): ReactNode {
  const { t } = useTranslation();

  return (
    <Paper
      elevation={2}
      sx={{
        position: 'fixed',
        top: 72,
        right: 12,
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        gap: 0.5,
        p: 0.5,
        borderRadius: 3,
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
      }}
    >
      <SidebarItem
        title={t('adventure.sidebar.starChest')}
        icon={<Inventory2OutlinedIcon fontSize="small" />}
      />
      <SidebarItem
        title={t('adventure.sidebar.missions')}
        icon={<AssignmentOutlinedIcon fontSize="small" />}
      />
      <SidebarItem
        title={t('adventure.sidebar.dailyGift')}
        icon={<CardGiftcardOutlinedIcon fontSize="small" />}
      />
    </Paper>
  );
}
