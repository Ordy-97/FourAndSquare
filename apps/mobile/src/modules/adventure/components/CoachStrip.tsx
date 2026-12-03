import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { keyframes } from '@mui/material/styles';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import SchoolIcon from '@mui/icons-material/School';
import { useTranslation } from 'react-i18next';

export interface CoachStripProps {
  readonly messageKey?: string | null;
  readonly completedRecently?: boolean;
  readonly completedMessageKey?: string | null;
}

const fadeSlideIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const ANIMATED_ROW_SX = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 1,
  maxWidth: '100%',
  animation: `${fadeSlideIn} 200ms ease-out`,
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
} as const;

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
  const { messageKey, completedRecently, completedMessageKey } = props;
  const { t } = useTranslation();

  return (
    <Box
      data-testid="coach-strip"
      data-coach-message={messageKey ?? undefined}
      data-coach-completed={completedRecently ? 'true' : undefined}
      data-coach-completed-message={
        completedRecently && completedMessageKey ? completedMessageKey : undefined
      }
      role="status"
      aria-live="polite"
      sx={STRIP_SX}
    >
      {completedRecently ? (
        <Box key={completedMessageKey ?? 'done'} sx={ANIMATED_ROW_SX}>
          <CheckCircleOutlineIcon
            color="success"
            fontSize="small"
            data-testid="coach-checkmark"
            aria-label="Succès"
          />
          {completedMessageKey && (
            <Typography variant="body2" sx={{ fontWeight: 700, color: 'success.main' }} noWrap>
              {t(completedMessageKey)}
            </Typography>
          )}
        </Box>
      ) : messageKey ? (
        <Box key={messageKey} sx={ANIMATED_ROW_SX}>
          <SchoolIcon color="primary" fontSize="small" data-testid="coach-icon" />
          <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }} noWrap>
            {t(messageKey)}
          </Typography>
        </Box>
      ) : null}
    </Box>
  );
}
