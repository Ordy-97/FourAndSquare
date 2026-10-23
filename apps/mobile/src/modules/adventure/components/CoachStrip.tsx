import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import SchoolIcon from '@mui/icons-material/School';
import { useTranslation } from 'react-i18next';

export interface CoachStripProps {
  readonly messageKey?: string | null;
  readonly completedRecently?: boolean;
}

const STRIP_SX = {
  height: 40,
  minHeight: 40,
  maxHeight: 40,
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 1,
  px: 2,
  overflow: 'hidden',
  boxSizing: 'border-box',
} as const;

export function CoachStrip(props: CoachStripProps): ReactNode {
  const { messageKey, completedRecently } = props;
  const { t } = useTranslation();

  return (
    <Box
      data-testid="coach-strip"
      data-coach-message={messageKey ?? undefined}
      data-coach-completed={completedRecently ? 'true' : undefined}
      role="status"
      aria-live="polite"
      sx={STRIP_SX}
    >
      {completedRecently ? (
        <CheckCircleOutlineIcon
          color="success"
          fontSize="small"
          data-testid="coach-checkmark"
          aria-label="Succès"
        />
      ) : messageKey ? (
        <>
          <SchoolIcon color="primary" fontSize="small" data-testid="coach-icon" />
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: 'text.primary',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {t(messageKey)}
          </Typography>
        </>
      ) : null}
    </Box>
  );
}
