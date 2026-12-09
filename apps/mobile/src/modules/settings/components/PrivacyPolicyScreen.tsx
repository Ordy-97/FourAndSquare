import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useTrackScreen } from '../../../hooks/useAnalytics.js';
import { SUPPORT_EMAIL } from '../../../shared/config/index.js';
import { SETTINGS_CARD_SX, SETTINGS_CONTAINER_SX, SETTINGS_TITLE_SX } from './settingsLayoutSx.js';

function PrivacyHeader(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 2,
        py: 1.5,
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
      }}
    >
      <IconButton
        aria-label={t('privacy.backLabel')}
        onClick={() => void navigate('/settings')}
        sx={{ minWidth: 44, minHeight: 44 }}
        data-testid="privacy-back-btn"
      >
        <ArrowBackIcon />
      </IconButton>
      <Typography variant="h6" component="h1" sx={{ fontWeight: 700 }}>
        {t('privacy.title')}
      </Typography>
    </Box>
  );
}

function PrivacyDataCollectedCard(): ReactNode {
  const { t } = useTranslation();
  const items = t('privacy.sections.dataCollected.items', {
    returnObjects: true,
  }) as readonly string[];

  return (
    <Card variant="outlined" sx={SETTINGS_CARD_SX}>
      <CardContent>
        <Typography variant="subtitle1" sx={SETTINGS_TITLE_SX}>
          {t('privacy.sections.dataCollected.title')}
        </Typography>
        <List dense disablePadding sx={{ mt: 0.5 }}>
          {items.map((item) => (
            <ListItem key={item} disableGutters sx={{ py: 0.25 }}>
              <ListItemText
                primary={`• ${item}`}
                primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
              />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );
}

function PrivacyTextSection({
  title,
  body,
}: {
  readonly title: string;
  readonly body: string;
}): ReactNode {
  return (
    <Card variant="outlined" sx={SETTINGS_CARD_SX}>
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
        <Typography variant="subtitle1" sx={SETTINGS_TITLE_SX}>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {body}
        </Typography>
      </CardContent>
    </Card>
  );
}

export function PrivacyPolicyScreen(): ReactNode {
  useTrackScreen('privacy_policy');
  const { t } = useTranslation();

  return (
    <Box
      data-testid="privacy-policy-screen"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100dvh',
        bgcolor: 'background.default',
      }}
    >
      <PrivacyHeader />
      <Container maxWidth="sm" sx={SETTINGS_CONTAINER_SX}>
        <Typography variant="caption" color="text.secondary">
          {t('privacy.updatedAt')}
        </Typography>
        <Typography variant="body2" color="text.primary">
          {t('privacy.intro')}
        </Typography>
        <PrivacyDataCollectedCard />
        <PrivacyTextSection
          title={t('privacy.sections.purposes.title')}
          body={t('privacy.sections.purposes.body')}
        />
        <PrivacyTextSection
          title={t('privacy.sections.retentionAndSharing.title')}
          body={t('privacy.sections.retentionAndSharing.body')}
        />
        <PrivacyTextSection
          title={t('privacy.sections.rightsAndDeletion.title')}
          body={t('privacy.sections.rightsAndDeletion.body', { email: SUPPORT_EMAIL })}
        />
      </Container>
    </Box>
  );
}
