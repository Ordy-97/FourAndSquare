import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import TvOutlinedIcon from '@mui/icons-material/TvOutlined';
import { useTranslation } from 'react-i18next';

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
    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, opacity: 0.78 }}>
      {items.map((i) => (
        <Paper
          key={i.key}
          variant="outlined"
          sx={{ p: 1.25, borderRadius: 2, display: 'flex', alignItems: 'center', gap: 1 }}
        >
          {i.icon}
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 800, display: 'block' }}>
              {i.label}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {t('arena.comingSoonTitle')}
            </Typography>
          </Box>
        </Paper>
      ))}
    </Box>
  );
}
