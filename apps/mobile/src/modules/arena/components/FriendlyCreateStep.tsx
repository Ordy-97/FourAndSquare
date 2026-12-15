import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StarsOutlinedIcon from '@mui/icons-material/StarsOutlined';
import { useTranslation } from 'react-i18next';
import type { TerrainSelectionValue } from '../../../shared/ui/index.js';
import { tactileCtaSx } from './arenaButtonSx.js';
import { StepHeading } from './ArenaCreateStepHeader.js';
import { RoomOptionsToggles } from './RoomOptionsToggles.js';
import styles from './ArenaStyles.module.scss';

export interface FriendlyCreateFormProps {
  readonly gridSize: 5 | 6 | 8;
  readonly terrain?: TerrainSelectionValue;
  readonly onTerrainChange?: (next: TerrainSelectionValue) => void;
  readonly turnSeconds: 10 | 15 | 20;
  readonly targetScore: 0 | 3 | 5 | 10;
  readonly busy: boolean;
  readonly isOnline: boolean;
  readonly errorCode: string | null;
  readonly onGridChange: (v: 5 | 6 | 8) => void;
  readonly onTimerChange: (v: 10 | 15 | 20) => void;
  readonly onTargetChange: (v: 0 | 3 | 5 | 10) => void;
  readonly onCreate: () => void;
}

function FriendlyCreateFooter(p: {
  readonly disabled: boolean;
  readonly errorCode: string | null;
  readonly onCreate: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      <Box className={styles.friendlyPerkStrip} data-testid="friendly-xp-cap-hint">
        <StarsOutlinedIcon fontSize="small" />
        <span>{t('arena.friendlyDailyXpCapHint')}</span>
      </Box>
      {p.errorCode && (
        <Alert severity="error">
          {t(`arena.errors.${p.errorCode}`, { defaultValue: t('arena.errors.GENERIC') })}
        </Alert>
      )}
      <Button
        variant="contained"
        size="large"
        fullWidth
        disabled={p.disabled}
        startIcon={<PlayArrowIcon />}
        data-testid="arena-create-room-btn"
        data-tier="friendly"
        onClick={p.onCreate}
        sx={tactileCtaSx('emerald', 52)}
      >
        {t('arena.createFriendlyButton')}
      </Button>
    </>
  );
}

export function FriendlyCreateStep(p: FriendlyCreateFormProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
      <StepHeading title={t('arena.friendlyCreateHeading')} />
      <RoomOptionsToggles
        gridSize={p.gridSize}
        terrain={p.terrain}
        allowCustom
        onTerrainChange={p.onTerrainChange}
        turnSeconds={p.turnSeconds}
        targetScore={p.targetScore}
        onGridChange={p.onGridChange}
        onTimerChange={p.onTimerChange}
        onTargetChange={p.onTargetChange}
      />
      <FriendlyCreateFooter
        disabled={p.busy || !p.isOnline}
        errorCode={p.errorCode}
        onCreate={p.onCreate}
      />
    </Box>
  );
}
