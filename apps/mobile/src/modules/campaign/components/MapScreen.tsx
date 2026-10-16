import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PaletteIcon from '@mui/icons-material/Palette';
import StarIcon from '@mui/icons-material/Star';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { AppScreen, OfflineChip } from '../../../shared/ui/index.js';

function CampaignLevelCard(): ReactNode {
  const { t } = useTranslation();
  return (
    <Card sx={{ bgcolor: 'background.paper' }}>
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, p: 2.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h3" sx={{ color: 'primary.main' }}>
            {t('map.currentLevel')}
          </Typography>
          <Box sx={{ display: 'flex', gap: 0.5, color: 'warning.main' }}>
            <StarIcon fontSize="small" />
            <StarIcon fontSize="small" />
            <StarIcon fontSize="small" />
          </Box>
        </Box>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {t('map.campaignProgress')}
        </Typography>
        <Button
          variant="contained"
          color="primary"
          size="large"
          fullWidth
          startIcon={<PlayArrowIcon />}
        >
          {t('map.play')}
        </Button>
      </CardContent>
    </Card>
  );
}

function ThemeDevCard(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <Card sx={{ bgcolor: 'background.paper' }}>
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, p: 2 }}>
        <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
          {t('common.devTheme')}
        </Typography>
        <Button
          variant="outlined"
          color="primary"
          startIcon={<PaletteIcon />}
          onClick={() => {
            void navigate('/theme');
          }}
        >
          {t('common.openThemeDev')}
        </Button>
      </CardContent>
    </Card>
  );
}

export function MapScreen(): ReactNode {
  const { t } = useTranslation();
  return (
    <AppScreen statusBarContent={<OfflineChip />}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <Box>
          <Typography variant="h2" component="h1" sx={{ color: 'text.primary' }}>
            {t('map.title')}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('map.subtitle')}
          </Typography>
        </Box>
        <CampaignLevelCard />
        <ThemeDevCard />
      </Box>
    </AppScreen>
  );
}
