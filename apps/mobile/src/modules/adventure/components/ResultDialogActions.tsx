import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useTranslation } from 'react-i18next';

export interface ResultActionProps {
  readonly hasNextLevel?: boolean;
  readonly onContinue: () => void;
  readonly onReplay: () => void;
  readonly onNextLevel?: () => void;
}

export function VictoryActions(props: ResultActionProps): ReactNode {
  const { hasNextLevel, onContinue, onReplay, onNextLevel } = props;
  const { t } = useTranslation();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, width: '100%', pt: 1 }}>
      {hasNextLevel && onNextLevel ? (
        <Button
          variant="contained"
          color="primary"
          onClick={onNextLevel}
          data-testid="result-next-level-button"
          fullWidth
          sx={{ fontWeight: 800 }}
        >
          {t('adventure.result.nextLevelButton')}
        </Button>
      ) : null}
      <Button
        variant={hasNextLevel ? 'outlined' : 'contained'}
        color="primary"
        onClick={onContinue}
        data-testid="result-continue-button"
        fullWidth
        sx={{ fontWeight: 800 }}
      >
        {t('adventure.result.continueButton')}
      </Button>
      <Button
        variant="text"
        color="inherit"
        onClick={onReplay}
        data-testid="result-replay-button"
        fullWidth
      >
        {t('adventure.result.replayButton')}
      </Button>
    </Box>
  );
}

export function DefeatActions({
  onContinue,
  onReplay,
}: {
  readonly onContinue: () => void;
  readonly onReplay: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, width: '100%', pt: 1 }}>
      <Button
        variant="contained"
        color="primary"
        onClick={onReplay}
        data-testid="result-retry-button"
        fullWidth
        sx={{ fontWeight: 800 }}
      >
        {t('adventure.result.retryButton')}
      </Button>
      <Button
        variant="outlined"
        color="inherit"
        onClick={onContinue}
        data-testid="result-continue-button"
        fullWidth
        sx={{ fontWeight: 700 }}
      >
        {t('adventure.result.continueButton')}
      </Button>
    </Box>
  );
}
