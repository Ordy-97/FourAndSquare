import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined';
import { useTranslation } from 'react-i18next';
import { FeedbackSheet } from './FeedbackSheet.js';

const ENTRY_BUTTON_SX = {
  justifyContent: 'space-between',
  textAlign: 'left',
  minHeight: 44,
  px: 1.25,
  py: 0.5,
  mb: 0.5,
  borderRadius: 2,
  textTransform: 'none',
} as const;

function FeedbackEntryButton({ onOpen }: { readonly onOpen: () => void }): ReactNode {
  const { t } = useTranslation();
  return (
    <Button
      variant="outlined"
      color="primary"
      fullWidth
      onClick={onOpen}
      data-testid="settings-feedback-button"
      sx={ENTRY_BUTTON_SX}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <RateReviewOutlinedIcon color="primary" fontSize="small" />
        <Box>
          <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
            {t('feedback.settings.entryTitle')}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
            {t('feedback.settings.entryDesc')}
          </Typography>
        </Box>
      </Box>
      <ChevronRightIcon color="action" fontSize="small" />
    </Button>
  );
}

export function SettingsFeedbackEntry(): ReactNode {
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <>
      <FeedbackEntryButton onOpen={() => setSheetOpen(true)} />
      <FeedbackSheet
        open={sheetOpen}
        trigger="manual"
        kind="manual"
        showSentimentRow
        contextInput={{ screen: 'settings' }}
        onClose={() => setSheetOpen(false)}
      />
    </>
  );
}
