import type { ReactNode } from 'react';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import { useTranslation } from 'react-i18next';

export type OnlineMode = 'friendly' | 'arena';

export interface OnlineModeTabsProps {
  readonly mode: OnlineMode;
  readonly isArenaUnlocked: boolean;
  readonly onChange: (mode: OnlineMode) => void;
}

function ArenaTabIcon({ unlocked }: { readonly unlocked: boolean }): ReactNode {
  if (unlocked) return <ShieldOutlinedIcon fontSize="small" />;
  return (
    <Badge badgeContent={<LockOutlinedIcon sx={{ fontSize: 11 }} />} color="warning">
      <ShieldOutlinedIcon fontSize="small" />
    </Badge>
  );
}

function ArenaTabLabel({ unlocked }: { readonly unlocked: boolean }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
      <span>{t('arena.modeArena')}</span>
      {!unlocked && (
        <Chip
          size="small"
          color="warning"
          variant="outlined"
          label={t('arena.chapter4Tag')}
          sx={{ height: 18, fontSize: '0.64rem', fontWeight: 800 }}
        />
      )}
    </Box>
  );
}

export function OnlineModeTabs({
  mode,
  isArenaUnlocked,
  onChange,
}: OnlineModeTabsProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Paper
      variant="outlined"
      sx={{ borderRadius: 2, overflow: 'hidden', flexShrink: 0, scrollMarginTop: '72px' }}
    >
      <Tabs
        value={mode}
        variant="fullWidth"
        onChange={(_, val: OnlineMode) => onChange(val)}
        data-testid="online-mode-tabs"
      >
        <Tab
          value="friendly"
          icon={<GroupsOutlinedIcon fontSize="small" />}
          iconPosition="start"
          label={t('arena.modeFriendly')}
          data-testid="online-tab-friendly"
          sx={{ minHeight: 48, fontWeight: 800, textTransform: 'none' }}
        />
        <Tab
          value="arena"
          icon={<ArenaTabIcon unlocked={isArenaUnlocked} />}
          iconPosition="start"
          label={<ArenaTabLabel unlocked={isArenaUnlocked} />}
          data-testid="online-tab-arena"
          sx={{ minHeight: 48, fontWeight: 800, textTransform: 'none' }}
        />
      </Tabs>
    </Paper>
  );
}
