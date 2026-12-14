import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import AcUnitIcon from '@mui/icons-material/AcUnit';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import LocalFireDepartmentOutlinedIcon from '@mui/icons-material/LocalFireDepartmentOutlined';
import { useTranslation } from 'react-i18next';
import styles from './DailyChallengeMapCard.module.scss';

export function DailyCardFlameRow(props: {
  readonly lit: boolean;
  readonly streak: number;
  readonly freezes: number;
  readonly showMelt: boolean;
}): ReactNode {
  const { lit, streak, freezes, showMelt } = props;
  const color = lit ? 'festive.mango.main' : 'text.secondary';
  return (
    <Box
      data-testid="daily-card-flame-row"
      data-flame-state={lit ? 'lit' : 'outline'}
      sx={{ display: 'inline-flex', alignItems: 'center', gap: '3px', lineHeight: 1 }}
    >
      {lit ? (
        <LocalFireDepartmentIcon sx={{ fontSize: 14, color }} />
      ) : (
        <LocalFireDepartmentOutlinedIcon sx={{ fontSize: 14, color }} />
      )}
      <Typography
        variant="caption"
        data-testid="daily-card-streak-count"
        sx={{ fontWeight: 800, fontSize: '0.62rem', lineHeight: 1, color }}
      >
        {streak}
      </Typography>
      {(freezes > 0 || showMelt) && (
        <AcUnitIcon
          data-testid={showMelt ? 'daily-freeze-melt-flake' : 'daily-card-freeze-icon'}
          className={showMelt ? styles.meltFlake : undefined}
          sx={{ fontSize: 12, color: 'festive.lagoon.main' }}
        />
      )}
    </Box>
  );
}

export function StreakSavedBubble({ visible }: { readonly visible: boolean }): ReactNode {
  const { t } = useTranslation();
  if (!visible) return null;
  return (
    <Paper
      elevation={3}
      data-testid="daily-streak-saved-bubble"
      sx={{
        position: 'absolute',
        right: '100%',
        top: 6,
        mr: 1,
        px: 1.1,
        py: 0.45,
        borderRadius: '12px',
        border: '1.5px solid',
        borderColor: 'festive.lagoon.main',
        bgcolor: 'background.paper',
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
      }}
    >
      <AcUnitIcon sx={{ fontSize: 14, color: 'festive.lagoon.main' }} />
      <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.primary' }}>
        {t('daily.card.streakSaved')}
      </Typography>
    </Paper>
  );
}
