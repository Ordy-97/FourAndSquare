import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import { useTranslation } from 'react-i18next';
import { syncMetaAnalyticsConsent } from '../services/metaEventsBridge.js';
import { resolveAdsPort } from '../services/resolveAdsPort.js';

const CARD_SX = {
  borderRadius: 3,
  bgcolor: 'background.paper',
} as const;

const CONTENT_SX = {
  display: 'flex',
  flexDirection: 'column',
  gap: 0.75,
  p: 2,
  '&:last-child': { pb: 2 },
} as const;

export function SettingsAdsPrivacySection(): ReactNode {
  const { t } = useTranslation();
  const [opening, setOpening] = useState(false);
  const port = resolveAdsPort();

  if (!port.isAvailable()) return null;

  const handleOpen = (): void => {
    setOpening(true);
    void port
      .showPrivacyOptions()
      .then(() => syncMetaAnalyticsConsent())
      .finally(() => setOpening(false));
  };

  return (
    <Card variant="outlined" sx={CARD_SX} data-testid="settings-ads-privacy-section">
      <CardContent sx={CONTENT_SX}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
          {t('settings.adsPrivacy.title')}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {t('settings.adsPrivacy.desc')}
        </Typography>
        <Box>
          <Button
            variant="outlined"
            color="primary"
            size="small"
            startIcon={<TuneOutlinedIcon />}
            disabled={opening}
            onClick={handleOpen}
            data-testid="settings-ads-privacy-button"
            sx={{ minHeight: 44 }}
          >
            {t('settings.adsPrivacy.action')}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
