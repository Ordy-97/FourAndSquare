import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import {
  SALON_AI_LEVELS,
  SALON_CHRONO_OPTIONS,
  SALON_SCORE_OPTIONS,
  type SalonAiLevel,
  type SalonConfig,
} from '../model/index.js';
import { SalonGridSizeField } from './SalonGridSizeField.js';

interface DrawerFieldsAiProps {
  readonly draft: SalonConfig;
  readonly onChange: (updater: (prev: SalonConfig) => SalonConfig) => void;
}

function resolveLevelLabelKey(level: SalonAiLevel): string {
  if (level === 'beginner') return 'lounge.aiBeginner';
  if (level === 'moyen') return 'lounge.aiMoyen';
  if (level === 'hard') return 'lounge.aiHard';
  return 'lounge.aiEasy';
}

function AiLevelSection({
  value,
  onSelect,
}: {
  readonly value: SalonAiLevel;
  readonly onSelect: (l: SalonAiLevel) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box>
      <Typography variant="caption" sx={{ fontWeight: 700, mb: 0.75, display: 'block' }}>
        {t('lounge.aiLevel')}
      </Typography>
      <ToggleButtonGroup
        exclusive
        size="small"
        fullWidth
        value={value}
        onChange={(_, val: SalonAiLevel | null) => {
          if (val) onSelect(val);
        }}
      >
        {SALON_AI_LEVELS.map((level) => (
          <ToggleButton key={level} value={level} sx={{ textTransform: 'none', py: 0.75 }}>
            {t(resolveLevelLabelKey(level))}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
}

function AiChronoSection({
  value,
  onSelect,
}: {
  readonly value: number | null;
  readonly onSelect: (val: number | null) => void;
}): ReactNode {
  const { t } = useTranslation();
  const currentVal = value === null ? 'off' : String(value);
  return (
    <Box>
      <Typography variant="caption" sx={{ fontWeight: 700, mb: 0.75, display: 'block' }}>
        {t('lounge.turnTime')}
      </Typography>
      <ToggleButtonGroup
        exclusive
        size="small"
        fullWidth
        value={currentVal}
        onChange={(_, val: string | null) => {
          if (val) onSelect(val === 'off' ? null : Number(val));
        }}
      >
        <ToggleButton value="off" sx={{ py: 0.5 }}>
          {t('lounge.turnTimeOff')}
        </ToggleButton>
        {SALON_CHRONO_OPTIONS.map((sec) => (
          <ToggleButton key={sec} value={String(sec)} sx={{ py: 0.5 }}>
            {t('lounge.turnTimeSeconds', { count: sec })}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
}

function AiScoreSection({
  target,
  onSelect,
}: {
  readonly target: number | null;
  readonly onSelect: (val: number | null) => void;
}): ReactNode {
  const { t } = useTranslation();
  const currentVal = target === null ? 'unlimited' : String(target);
  return (
    <Box>
      <Typography variant="caption" sx={{ fontWeight: 700, mb: 0.75, display: 'block' }}>
        {t('lounge.targetScore')}
      </Typography>
      <ToggleButtonGroup
        exclusive
        size="small"
        fullWidth
        value={currentVal}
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

export function SalonDrawerFieldsAi({ draft, onChange }: DrawerFieldsAiProps): ReactNode {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <AiLevelSection
        value={draft.aiLevel}
        onSelect={(l) => onChange((prev) => ({ ...prev, aiLevel: l }))}
      />
      <AiChronoSection
        value={draft.aiChronoSeconds}
        onSelect={(s) => onChange((prev) => ({ ...prev, aiChronoSeconds: s }))}
      />
      <AiScoreSection
        target={draft.targetScore}
        onSelect={(s) => onChange((prev) => ({ ...prev, targetScore: s }))}
      />
      <SalonGridSizeField
        value={draft.gridSize}
        draft={draft}
        onChange={(size) => onChange((prev) => ({ ...prev, gridSize: size }))}
        onUpdateConfig={onChange}
      />
    </Box>
  );
}
