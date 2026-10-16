import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { AppScreen, OfflineChip, Logo } from '../../../shared/ui/index.js';
import { PaletteSection } from './PaletteSection.js';

function TypographySection(): ReactNode {
  const { t } = useTranslation();
  return (
    <Card sx={{ bgcolor: 'background.paper' }}>
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, p: 2 }}>
        <Typography variant="h3">{t('theme.typographySection')}</Typography>
        <Typography variant="h1">Outfit H1 Display</Typography>
        <Typography variant="h2">Outfit H2 Title</Typography>
        <Typography variant="h3">Outfit H3 Subheading</Typography>
        <Typography variant="subtitle1">Inter Subtitle 1 (SemiBold)</Typography>
        <Typography variant="body1">Inter Body 1: Le jeu de stratégie carré.</Typography>
        <Typography variant="body2">
          Inter Body 2: Reliez 4 points pour former un carré droit (cœur, œil, accès, façade).
        </Typography>
        <Typography variant="caption">
          Inter Caption: Accents français testés : é, è, ê, à, â, ç, œ, Œ.
        </Typography>
      </CardContent>
    </Card>
  );
}

function ComponentsSection(): ReactNode {
  const { t } = useTranslation();
  return (
    <Card sx={{ bgcolor: 'background.paper' }}>
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, p: 2 }}>
        <Typography variant="h3">{t('theme.componentsSection')}</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Logo size={36} />
          <Logo size={48} />
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
          <Button variant="contained" color="primary">
            Primary Contained
          </Button>
          <Button variant="contained" color="secondary">
            Secondary Coral
          </Button>
          <Button variant="outlined" color="primary">
            Outlined
          </Button>
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <Chip label="Default Chip" />
          <Chip label="Primary Chip" color="primary" />
          <Chip label="Secondary Chip" color="secondary" />
          <OfflineChip />
        </Box>
      </CardContent>
    </Card>
  );
}

export function ThemeDevScreen(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <AppScreen statusBarContent={<OfflineChip />}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Button
            variant="text"
            color="primary"
            startIcon={<ArrowBackIcon />}
            onClick={() => {
              void navigate('/');
            }}
          >
            {t('common.back')}
          </Button>
        </Box>
        <Box>
          <Typography variant="h1" sx={{ color: 'primary.main', mb: 0.5 }}>
            {t('theme.title')}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('theme.subtitle')}
          </Typography>
        </Box>
        <PaletteSection />
        <TypographySection />
        <ComponentsSection />
      </Box>
    </AppScreen>
  );
}
