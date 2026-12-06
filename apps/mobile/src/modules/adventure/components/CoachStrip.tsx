import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { keyframes } from '@mui/material/styles';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { useTranslation } from 'react-i18next';
import { MascotAvatar, type MascotExpression } from './MascotAvatar.js';
import styles from './MascotAvatar.module.scss';

export interface CoachStripProps {
  readonly messageKey?: string | null;
  readonly completedRecently?: boolean;
  readonly completedMessageKey?: string | null;
  readonly expression?: MascotExpression;
  readonly showMascot?: boolean;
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
  gap: 0.75,
  maxWidth: '100%',
  minWidth: 0,
  animation: `${fadeSlideIn} 200ms ease-out`,
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
} as const;

const STRIP_SX = {
  minHeight: 48,
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 0.75,
  px: 1,
  py: 0.25,
  boxSizing: 'border-box',
} as const;

const BUBBLE_TEXT_SX = {
  fontSize: 'clamp(0.76rem, 3.1vw, 0.875rem)',
  lineHeight: 1.22,
  whiteSpace: 'normal',
  overflowWrap: 'break-word',
  textAlign: 'left',
} as const;

function CompletedCoachView({
  completedMessageKey,
  showMascot,
}: {
  readonly completedMessageKey?: string | null;
  readonly showMascot: boolean;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box key={completedMessageKey ?? 'done'} sx={ANIMATED_ROW_SX}>
      {showMascot && <MascotAvatar expression="happy" size={38} testId="coach-mascot" />}
      <Box className={styles.mascotBubble}>
        <CheckCircleOutlineIcon
          color="success"
          fontSize="small"
          data-testid="coach-checkmark"
          aria-label="Succès"
        />
        {completedMessageKey && (
          <Typography
            variant="body2"
            sx={{ ...BUBBLE_TEXT_SX, fontWeight: 800, color: 'success.main' }}
          >
            {t(completedMessageKey)}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

function MessageCoachView({
  messageKey,
  expression,
  showMascot,
}: {
  readonly messageKey: string;
  readonly expression?: MascotExpression;
  readonly showMascot: boolean;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box key={messageKey} sx={ANIMATED_ROW_SX}>
      {showMascot && (
        <MascotAvatar expression={expression ?? 'encouraging'} size={38} testId="coach-mascot" />
      )}
      <Box className={styles.mascotBubble}>
        <Typography
          variant="body2"
          sx={{ ...BUBBLE_TEXT_SX, fontWeight: 700, color: 'text.primary' }}
        >
          {t(messageKey)}
        </Typography>
      </Box>
    </Box>
  );
}

function CoachContent(props: CoachStripProps): ReactNode {
  const showMascot = props.showMascot ?? true;
  if (props.completedRecently) {
    return (
      <CompletedCoachView completedMessageKey={props.completedMessageKey} showMascot={showMascot} />
    );
  }
  if (props.messageKey) {
    return (
      <MessageCoachView
        messageKey={props.messageKey}
        expression={props.expression}
        showMascot={showMascot}
      />
    );
  }
  if (!showMascot) return null;
  return (
    <MascotAvatar expression={props.expression ?? 'neutral'} size={38} testId="coach-mascot" />
  );
}

export function CoachStrip(props: CoachStripProps): ReactNode {
  const completedMsg = props.completedRecently
    ? (props.completedMessageKey ?? undefined)
    : undefined;
  return (
    <Box
      role="status"
      aria-live="polite"
      data-testid="coach-strip"
      data-coach-message={props.messageKey ?? undefined}
      data-coach-completed={props.completedRecently ? 'true' : undefined}
      data-coach-completed-message={completedMsg}
      sx={STRIP_SX}
    >
      <CoachContent {...props} />
    </Box>
  );
}
