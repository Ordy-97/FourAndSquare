import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import GroupAddOutlinedIcon from '@mui/icons-material/GroupAddOutlined';
import SportsEsportsOutlinedIcon from '@mui/icons-material/SportsEsportsOutlined';
import { useTranslation } from 'react-i18next';
import styles from './ArenaStyles.module.scss';

export function ModeSegmentedSwitch({
  tab,
  onChange,
}: {
  readonly tab: 'create' | 'join';
  readonly onChange: (t: 'create' | 'join') => void;
}): ReactNode {
  const { t } = useTranslation();
  const cls = (a: boolean) =>
    a ? `${styles.segmentedOption} ${styles.segmentedOptionActive}` : styles.segmentedOption;
  return (
    <Box role="tablist" className={styles.segmentedTrack}>
      <Box
        component="button"
        type="button"
        role="tab"
        aria-selected={tab === 'create'}
        data-testid="arena-tab-create"
        onClick={() => onChange('create')}
        className={cls(tab === 'create')}
      >
        <SportsEsportsOutlinedIcon fontSize="small" />
        {t('arena.tabsCreate')}
      </Box>
      <Box
        component="button"
        type="button"
        role="tab"
        aria-selected={tab === 'join'}
        data-testid="arena-tab-join"
        onClick={() => onChange('join')}
        className={cls(tab === 'join')}
      >
        <GroupAddOutlinedIcon fontSize="small" />
        {t('arena.tabsJoin')}
      </Box>
    </Box>
  );
}
