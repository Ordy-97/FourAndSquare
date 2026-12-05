import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import TvOutlinedIcon from '@mui/icons-material/TvOutlined';
import { useTranslation } from 'react-i18next';
import styles from './ArenaStyles.module.scss';

export function ComingSoonSection(): ReactNode {
  const { t } = useTranslation();
  const items = [
    {
      key: 'ranked',
      label: t('arena.rankedSoon'),
      icon: <EmojiEventsOutlinedIcon color="action" fontSize="small" />,
    },
    {
      key: 'fastv',
      label: t('arena.fasTvSoon'),
      icon: <TvOutlinedIcon color="action" fontSize="small" />,
    },
  ];
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, opacity: 0.86 }}>
      {items.map((i) => (
        <Box key={i.key} className={styles.comingSoonTile}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
            <span className={styles.trayIconBadge}>{i.icon}</span>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="caption" noWrap sx={{ fontWeight: 900, display: 'block' }}>
                {i.label}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap>
                {t('arena.comingSoonTitle')}
              </Typography>
            </Box>
          </Box>
        </Box>
      ))}
    </Box>
  );
}
