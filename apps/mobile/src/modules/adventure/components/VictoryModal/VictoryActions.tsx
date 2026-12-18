import type { ReactNode } from 'react';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

export interface VictoryActionsProps {
  readonly onNext: () => void;
  readonly onReplay: () => void;
  readonly onViewProgress?: () => void;
  readonly hasNextLevel?: boolean;
  readonly isLastLevel?: boolean;
  readonly nextLevelTestId?: string;
  readonly replayTestId?: string;
}

const ACTION_BTN_SX = {
  borderRadius: '50px',
  height: '44px',
  fontWeight: 700,
  fontSize: '0.95rem',
};

function ViewProgressButton({
  onClick,
  testId,
}: {
  readonly onClick: () => void;
  readonly testId?: string;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Button
      variant="contained"
      color="primary"
      fullWidth
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      data-testid={testId ?? 'result-view-progress-button'}
      sx={ACTION_BTN_SX}
    >
      {t('adventure.result.viewProgressButton', 'Voir ma progression')}
    </Button>
  );
}

interface NextLevelNoticeProps {
  readonly hasNextLevel: boolean;
  readonly isLastLevel?: boolean;
  readonly onNext: () => void;
  readonly onViewProgress?: () => void;
  readonly nextLevelTestId?: string;
}

function NewLevelsSoonNotice(): ReactNode {
  const { t } = useTranslation();
  return (
    <Typography
      variant="body2"
      data-testid="result-new-levels-soon"
      sx={{ fontWeight: 700, color: 'text.secondary', my: 0.5, textAlign: 'center' }}
    >
      {t('adventure.result.newLevelsSoon', 'Nouveaux niveaux bientôt')}
    </Typography>
  );
}

function NextLevelOrNotice(props: NextLevelNoticeProps): ReactNode {
  const { t } = useTranslation();
  const { hasNextLevel, isLastLevel, onNext, onViewProgress, nextLevelTestId } = props;

  if (isLastLevel) {
    return <ViewProgressButton onClick={onViewProgress ?? onNext} testId={nextLevelTestId} />;
  }
  if (hasNextLevel) {
    return (
      <Button
        variant="contained"
        color="primary"
        fullWidth
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
        data-testid={nextLevelTestId ?? 'result-next-level-button'}
        sx={ACTION_BTN_SX}
      >
        {t('adventure.result.nextLevelButton', 'Next Level')}
      </Button>
    );
  }
  return <NewLevelsSoonNotice />;
}

function ReplayActionButton({
  onReplay,
  primary,
  testId,
}: {
  readonly onReplay: () => void;
  readonly primary: boolean;
  readonly testId?: string;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Button
      variant={primary ? 'contained' : 'outlined'}
      color="primary"
      fullWidth
      onClick={(e) => {
        e.stopPropagation();
        onReplay();
      }}
      data-testid={testId ?? 'result-replay-button'}
      sx={{
        borderRadius: '50px',
        height: primary ? '44px' : '40px',
        mt: primary ? 0 : 0.75,
        fontWeight: 600,
      }}
    >
      {t('adventure.result.replayButton', 'Replay')}
    </Button>
  );
}

export function VictoryActions(props: VictoryActionsProps): ReactNode {
  const {
    onNext,
    onReplay,
    onViewProgress,
    hasNextLevel = true,
    isLastLevel = false,
    nextLevelTestId,
    replayTestId,
  } = props;
  const showPrimaryReplay = !hasNextLevel && !isLastLevel;
  return (
    <>
      <NextLevelOrNotice
        hasNextLevel={hasNextLevel}
        isLastLevel={isLastLevel}
        onNext={onNext}
        onViewProgress={onViewProgress}
        nextLevelTestId={nextLevelTestId}
      />
      <ReplayActionButton onReplay={onReplay} primary={showPrimaryReplay} testId={replayTestId} />
    </>
  );
}
