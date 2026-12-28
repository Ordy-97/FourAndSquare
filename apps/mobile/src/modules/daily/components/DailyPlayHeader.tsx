import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import type { DailyFamilyId, LevelConfig } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { describeObjective } from '../../adventure/index.js';
import { formatDailyHeaderDate } from '../services/dailyLevelAdapter.js';
import { DailyFamilyRuleRow, DailyHeaderTopRow } from './DailyPlayHeaderRows.js';

export interface DailyPlayHeaderProps {
  readonly dateKey: string;
  readonly families: readonly DailyFamilyId[];
  readonly levelConfig: LevelConfig;
  readonly maxMoves: number;
  readonly movesCount: number;
  readonly canShowHint: boolean;
  readonly hintUsed: boolean;
  readonly onHint: () => void;
  readonly onBack: () => void;
  readonly onRestart: () => void;
}

const OBJECTIVE_BAR_SX = {
  display: 'flex',
  flexDirection: 'column',
  gap: 0.4,
  px: 1.25,
  py: 0.75,
  borderRadius: '12px',
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
} as const;

export function DailyPlayHeader(p: DailyPlayHeaderProps): ReactNode {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.startsWith('en') ? 'en' : 'fr';
  const dateLabel = formatDailyHeaderDate(p.dateKey, locale);
  const objDesc = describeObjective(p.levelConfig);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.6, mb: 0.5 }}>
      <DailyHeaderTopRow dateLabel={dateLabel} onBack={p.onBack} onRestart={p.onRestart} />
      <Box sx={OBJECTIVE_BAR_SX}>
        <Box
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}
        >
          <Typography
            variant="body2"
            data-testid="daily-objective-text"
            sx={{ fontWeight: 700, color: 'text.primary' }}
          >
            {t(objDesc.translationKey, objDesc.params)}
          </Typography>
          <Chip
            size="small"
            color={p.movesCount >= p.maxMoves ? 'warning' : 'primary'}
            variant="outlined"
            data-testid="daily-moves-counter"
            label={t('daily.screen.movesCounter', { moves: p.movesCount, maxMoves: p.maxMoves })}
            sx={{ fontWeight: 800, flexShrink: 0 }}
          />
        </Box>
        <DailyFamilyRuleRow
          families={p.families}
          canShowHint={p.canShowHint}
          hintUsed={p.hintUsed}
          onHint={p.onHint}
        />
      </Box>
    </Box>
  );
}
