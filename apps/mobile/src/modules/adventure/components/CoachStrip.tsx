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
  animation: `${fadeSlideIn} 200ms ease-out`,
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
} as const;

const STRIP_SX = {
  height: 48,
  minHeight: 48,
  maxHeight: 48,
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 1,
  px: 1.5,
  overflow: 'hidden',
  boxSizing: 'border-box',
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
      {showMascot && <MascotAvatar expression="happy" size={44} testId="coach-mascot" />}
      <Box className={styles.mascotBubble}>
        <CheckCircleOutlineIcon
          color="success"
          fontSize="small"
          data-testid="coach-checkmark"
          aria-label="Succès"
        />
        {completedMessageKey && (
          <Typography variant="body2" sx={{ fontWeight: 800, color: 'success.main' }} noWrap>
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
        <MascotAvatar expression={expression ?? 'encouraging'} size={44} testId="coach-mascot" />
      )}
      <Box className={styles.mascotBubble}>
        <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }} noWrap>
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
  return showMascot ? (
    <MascotAvatar expression={props.expression ?? 'neutral'} size={44} testId="coach-mascot" />
  ) : null;
}

export function CoachStrip(props: CoachStripProps): ReactNode {
  const { messageKey, completedRecently, completedMessageKey } = props;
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
      <CoachContent {...props} />
    </Box>
  );
}
