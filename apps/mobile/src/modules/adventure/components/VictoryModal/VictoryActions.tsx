import type { ReactNode } from 'react';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

export interface VictoryActionsProps {
  readonly onNext: () => void;
  readonly onReplay: () => void;
  readonly hasNextLevel?: boolean;
  readonly nextLevelTestId?: string;
  readonly replayTestId?: string;
}

function NextLevelOrNotice({
  hasNextLevel,
  onNext,
  nextLevelTestId,
}: {
  readonly hasNextLevel: boolean;
  readonly onNext: () => void;
  readonly nextLevelTestId?: string;
}): ReactNode {
  const { t } = useTranslation();
  if (hasNextLevel) {
    return (
      <Button
        variant="contained"
        color="primary"
        fullWidth
        onClick={onNext}
        data-testid={nextLevelTestId ?? 'result-next-level-button'}
        sx={{ borderRadius: '50px', height: '48px', fontWeight: 700, fontSize: '1rem' }}
      >
        {t('adventure.result.nextLevelButton', 'Next Level')}
      </Button>
    );
  }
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

export function VictoryActions(props: VictoryActionsProps): ReactNode {
  const { onNext, onReplay, hasNextLevel = true, nextLevelTestId, replayTestId } = props;
  const { t } = useTranslation();
  return (
    <>
      <NextLevelOrNotice
        hasNextLevel={hasNextLevel}
        onNext={onNext}
        nextLevelTestId={nextLevelTestId}
      />
      <Button
        variant={hasNextLevel ? 'outlined' : 'contained'}
        color="primary"
        fullWidth
        onClick={onReplay}
        data-testid={replayTestId ?? 'result-replay-button'}
        sx={{
          borderRadius: '50px',
          height: hasNextLevel ? '44px' : '48px',
          mt: hasNextLevel ? 1 : 0,
          fontWeight: 600,
        }}
      >
        {t('adventure.result.replayButton', 'Replay')}
      </Button>
    </>
  );
}
