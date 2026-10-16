import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import { useTranslation } from 'react-i18next';
import { AppScreen, OfflineChip, PlaceholderScreen } from '../../../shared/ui/index.js';

export function SeasonScreen(): ReactNode {
  const { t } = useTranslation();

  return (
    <AppScreen statusBarContent={<OfflineChip />}>
      <PlaceholderScreen
        icon={<WorkspacePremiumOutlinedIcon sx={{ fontSize: 36 }} />}
        title={t('season.title')}
        subtitle={t('season.subtitle')}
        badge={
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Chip
              icon={<AccessTimeIcon />}
              label={t('season.timeRemaining')}
              size="small"
              variant="outlined"
            />
            <Chip label={t('season.currentTier')} size="small" color="primary" variant="outlined" />
          </Box>
        }
        description={t('season.description')}
        extra={
          <Card sx={{ width: '100%', maxWidth: 360, bgcolor: 'background.paper' }}>
            <CardContent
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                p: 2,
                '&:last-child': { pb: 2 },
              }}
            >
              <CardGiftcardIcon color="secondary" />
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                {t('season.nextReward')}
              </Typography>
            </CardContent>
          </Card>
        }
      />
    </AppScreen>
  );
}
