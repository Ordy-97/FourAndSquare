import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import { ColorSwatch } from './ColorSwatch.js';

export function PaletteSection(): ReactNode {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Typography variant="h3" sx={{ color: 'text.primary' }}>
        {t('theme.paletteSection')}
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
        <ColorSwatch
          name={t('theme.primaryColor')}
          hex={theme.palette.primary.main}
          bgValue="var(--mui-palette-primary-main)"
          textValue="var(--mui-palette-primary-contrastText)"
        />
        <ColorSwatch
          name={t('theme.secondaryColor')}
          hex={theme.palette.secondary.main}
          bgValue="var(--mui-palette-secondary-main)"
          textValue="var(--mui-palette-secondary-contrastText)"
        />
        <ColorSwatch
          name="Background Default"
          hex={theme.palette.background.default}
          bgValue="var(--mui-palette-background-default)"
          textValue="var(--mui-palette-text-primary)"
        />
        <ColorSwatch
          name="Background Paper"
          hex={theme.palette.background.paper}
          bgValue="var(--mui-palette-background-paper)"
          textValue="var(--mui-palette-text-primary)"
        />
      </Box>
    </Box>
  );
}
