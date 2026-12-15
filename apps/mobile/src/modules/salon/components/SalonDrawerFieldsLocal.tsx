import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import {
  SALON_CHRONO_OPTIONS,
  SALON_LOCAL_MODES,
  SALON_SCORE_OPTIONS,
  type SalonConfig,
  type SalonLocalMode,
} from '../model/index.js';
import { SalonGridSizeField } from './SalonGridSizeField.js';

interface DrawerFieldsLocalProps {
  readonly draft: SalonConfig;
  readonly onChange: (updater: (prev: SalonConfig) => SalonConfig) => void;
}

function LocalModeSection({
  mode,
  onSelect,
}: {
  readonly mode: SalonLocalMode;
  readonly onSelect: (m: SalonLocalMode) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box>
      <Typography variant="caption" sx={{ fontWeight: 700, mb: 0.75, display: 'block' }}>
        {t('lounge.mode')}
      </Typography>
      <ToggleButtonGroup
        exclusive
        size="small"
        fullWidth
        value={mode}
        onChange={(_, val: SalonLocalMode | null) => {
          if (val) onSelect(val);
        }}
      >
        {SALON_LOCAL_MODES.map((m) => (
          <ToggleButton key={m} value={m} sx={{ textTransform: 'none', py: 0.75 }}>
            {t(`lounge.mode${m === 'chronoTurn' ? 'Chrono' : m === 'fat' ? 'Fat' : 'Normal'}`)}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
}

function LocalChronoSection({
  seconds,
  onSelect,
}: {
  readonly seconds: number;
  readonly onSelect: (sec: number) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box>
      <Typography variant="caption" sx={{ fontWeight: 700, mb: 0.75, display: 'block' }}>
        {t('lounge.turnTime')}
      </Typography>
      <ToggleButtonGroup
        exclusive
        size="small"
        fullWidth
        value={seconds}
        onChange={(_, val: number | null) => {
          if (val) onSelect(val);
        }}
      >
        {SALON_CHRONO_OPTIONS.map((sec) => (
          <ToggleButton key={sec} value={sec} sx={{ py: 0.5 }}>
            {t('lounge.turnTimeSeconds', { count: sec })}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
}

function LocalScoreSection({
  target,
  onSelect,
}: {
  readonly target: number | null;
  readonly onSelect: (score: number | null) => void;
}): ReactNode {
  const { t } = useTranslation();
  const currentValue = target === null ? 'unlimited' : String(target);
  return (
    <Box>
      <Typography variant="caption" sx={{ fontWeight: 700, mb: 0.75, display: 'block' }}>
        {t('lounge.targetScore')}
      </Typography>
      <ToggleButtonGroup
        exclusive
        size="small"
        fullWidth
        value={currentValue}
        onChange={(_, val: string | null) => {
          if (val) onSelect(val === 'unlimited' ? null : Number(val));
        }}
      >
        {SALON_SCORE_OPTIONS.map((score) => {
          const optVal = score === null ? 'unlimited' : String(score);
          return (
            <ToggleButton key={optVal} value={optVal} sx={{ py: 0.5 }}>
              {score === null ? t('lounge.scoreUnlimited') : score}
            </ToggleButton>
          );
        })}
      </ToggleButtonGroup>
    </Box>
  );
}

export function SalonDrawerFieldsLocal({ draft, onChange }: DrawerFieldsLocalProps): ReactNode {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <LocalModeSection
        mode={draft.localMode}
        onSelect={(m) => onChange((prev) => ({ ...prev, localMode: m }))}
      />
      {draft.localMode === 'chronoTurn' && (
        <LocalChronoSection
          seconds={draft.chronoSeconds}
          onSelect={(s) => onChange((prev) => ({ ...prev, chronoSeconds: s }))}
        />
      )}
      {draft.localMode !== 'fat' && (
        <LocalScoreSection
          target={draft.targetScore}
          onSelect={(s) => onChange((prev) => ({ ...prev, targetScore: s }))}
        />
      )}
      <SalonGridSizeField
        value={draft.gridSize}
        draft={draft}
        onChange={(size) => onChange((prev) => ({ ...prev, gridSize: size }))}
        onUpdateConfig={onChange}
      />
    </Box>
  );
}
