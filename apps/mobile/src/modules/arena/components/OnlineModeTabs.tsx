import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Chip from '@mui/material/Chip';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import { useTranslation } from 'react-i18next';
import styles from './ArenaStyles.module.scss';

export type OnlineMode = 'friendly' | 'arena';

export interface OnlineModeTabsProps {
  readonly mode: OnlineMode;
  readonly isArenaUnlocked: boolean;
  readonly onChange: (mode: OnlineMode) => void;
}

const LOCK_CHIP_SX = {
  height: 18,
  fontSize: '0.62rem',
  fontWeight: 900,
  bgcolor: 'warning.light',
  color: 'var(--fas-arena-btn-gold-text)',
  border: 'none',
} as const;

function ArenaTabLabel({ unlocked }: { readonly unlocked: boolean }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, minWidth: 0 }}>
      {unlocked ? <ShieldOutlinedIcon fontSize="small" /> : <LockOutlinedIcon fontSize="small" />}
      <span>{t('arena.modeArena')}</span>
      {!unlocked && <Chip size="small" label={t('arena.chapter4Tag')} sx={LOCK_CHIP_SX} />}
    </Box>
  );
}

export function OnlineModeTabs({
  mode,
  isArenaUnlocked,
  onChange,
}: OnlineModeTabsProps): ReactNode {
  const { t } = useTranslation();
  const friendlyCls = `${styles.modePill} ${mode === 'friendly' ? styles.modePillFriendlyActive : ''}`;
  const arenaCls = `${styles.modePill} ${mode === 'arena' ? styles.modePillArenaActive : ''}`;
  return (
    <Box
      role="tablist"
      className={styles.modeSwitchTrack}
      data-testid="online-mode-tabs"
      sx={{ flexShrink: 0, scrollMarginTop: '72px' }}
    >
      <ButtonBase
        role="tab"
        aria-selected={mode === 'friendly'}
        data-testid="online-tab-friendly"
        className={friendlyCls}
        onClick={() => onChange('friendly')}
      >
        <GroupsOutlinedIcon fontSize="small" />
        <span>{t('arena.modeFriendly')}</span>
      </ButtonBase>
      <ButtonBase
        role="tab"
        aria-selected={mode === 'arena'}
        data-testid="online-tab-arena"
        className={arenaCls}
        onClick={() => onChange('arena')}
      >
        <ArenaTabLabel unlocked={isArenaUnlocked} />
      </ButtonBase>
    </Box>
  );
}
