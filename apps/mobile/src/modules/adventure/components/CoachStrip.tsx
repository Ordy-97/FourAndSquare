import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { useTranslation } from 'react-i18next';
import { MascotAvatar, type MascotExpression } from './MascotAvatar.js';
import styles from './MascotAvatar.module.scss';
import { ANIMATED_ROW_SX, BUBBLE_TEXT_SX, STRIP_SX } from './coachStripStyles.js';
import { formatCoachText } from './formatCoachText.js';

export interface CoachStripProps {
  readonly messageKey?: string | null;
  readonly messageParams?: Readonly<Record<string, string | number>>;
  readonly completedRecently?: boolean;
  readonly completedMessageKey?: string | null;
  readonly expression?: MascotExpression;
  readonly showMascot?: boolean;
}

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
            {formatCoachText(t(completedMessageKey))}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

function MessageCoachView({
  messageKey,
  messageParams,
  expression,
  showMascot,
}: {
  readonly messageKey: string;
  readonly messageParams?: Readonly<Record<string, string | number>>;
  readonly expression?: MascotExpression;
  readonly showMascot: boolean;
}): ReactNode {
  const { t } = useTranslation();
  const label = messageParams ? t(messageKey, messageParams) : t(messageKey);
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
          {formatCoachText(label)}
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
        messageParams={props.messageParams}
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
