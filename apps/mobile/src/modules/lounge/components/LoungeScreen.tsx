import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { useTranslation } from 'react-i18next';
import { AppScreen, OfflineChip, PlaceholderScreen } from '../../../shared/ui/index.js';

export function LoungeScreen(): ReactNode {
  const { t } = useTranslation();

  return (
    <AppScreen statusBarContent={<OfflineChip />}>
      <PlaceholderScreen
        icon={<GroupsOutlinedIcon sx={{ fontSize: 36 }} />}
        title={t('lounge.title')}
        subtitle={t('lounge.subtitle')}
        description={t('lounge.description')}
        extra={
          <Box sx={{ width: '100%', maxWidth: 320, mt: 1 }}>
            <Button
              variant="contained"
              color="primary"
              size="large"
              fullWidth
              startIcon={<PlayArrowIcon />}
            >
              {t('lounge.startLocalGame')}
            </Button>
          </Box>
        }
      />
    </AppScreen>
  );
}
