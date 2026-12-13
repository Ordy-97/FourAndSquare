import { useEffect, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useTrackScreen } from '../../../hooks/useAnalytics.js';
import { MOTIF_CATALOG } from '../config/motifsConfig.js';
import { useMotifsStore } from '../store/motifsStore.js';
import { CarnetCard } from './CarnetCard.js';

function CarnetHeader(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
      <IconButton
        onClick={() => void navigate('/')}
        aria-label={t('motifs.backLabel')}
        data-testid="carnet-back-button"
        sx={{ minWidth: 44, minHeight: 44 }}
      >
        <ArrowBackIcon />
      </IconButton>
      <MenuBookOutlinedIcon color="primary" />
      <Typography variant="h6" component="h1" sx={{ fontWeight: 800 }}>
        {t('motifs.title')}
      </Typography>
    </Box>
  );
}

export function CarnetScreen(): ReactNode {
  useTrackScreen('carnet');
  const data = useMotifsStore((s) => s.data);
  const isLoaded = useMotifsStore((s) => s.isLoaded);
  const load = useMotifsStore((s) => s.load);

  useEffect(() => {
    if (!isLoaded) void load();
  }, [isLoaded, load]);

  return (
    <Container maxWidth="xs" sx={{ py: 2, px: 1.5 }} data-testid="carnet-screen">
      <CarnetHeader />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>
        {MOTIF_CATALOG.map((entry) => (
          <CarnetCard
            key={entry.id}
            entry={entry}
            count={data.counts[entry.id]}
            tier={data.tier[entry.id]}
          />
        ))}
      </Box>
    </Container>
  );
}
