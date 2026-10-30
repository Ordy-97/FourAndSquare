import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { useTranslation } from 'react-i18next';
import type { SalonConfig } from '../model/index.js';
import { SalonConfigForm } from './SalonConfigForm.js';

export interface SalonSetupViewProps {
  readonly config: SalonConfig;
  readonly onStartGame: (config: SalonConfig) => void;
}

const setupPaperSx = {
  p: 2.5,
  borderRadius: 3,
  maxWidth: 480,
  mx: 'auto',
  width: '100%',
  bgcolor: 'background.paper',
  boxShadow: 1,
} as const;

function SetupHeader(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ mb: 2, textAlign: 'center' }}>
      <Typography
        variant="h5"
        component="h1"
        sx={{ fontWeight: 800, mb: 0.5 }}
        data-testid="salon-setup-title"
      >
        {t('lounge.title')}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {t('lounge.subtitle')}
      </Typography>
    </Box>
  );
}

export function SalonSetupView({ config, onStartGame }: SalonSetupViewProps): ReactNode {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<SalonConfig>(config);

  useEffect(() => {
    setDraft(config);
  }, [config]);

  return (
    <Box sx={{ p: 2, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column' }}>
      <SetupHeader />
      <Paper elevation={0} sx={setupPaperSx}>
        <SalonConfigForm config={draft} onChange={setDraft} />
        <Box sx={{ mt: 3 }}>
          <Button
            variant="contained"
            color="primary"
            size="large"
            fullWidth
            startIcon={<PlayArrowIcon />}
            onClick={() => onStartGame(draft)}
            data-testid="salon-start-game-btn"
            sx={{ py: 1.5, fontWeight: 800, fontSize: '1.05rem', minHeight: 48 }}
          >
            {t('lounge.play')}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}
