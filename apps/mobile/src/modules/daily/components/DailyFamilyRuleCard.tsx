import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import type { DailyFamilyId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import {
  formatDailyFamiliesLabel,
  formatDailyFamiliesRule,
  getDailyFamilyIcon,
} from '../config/dailyFamilyUi.js';
import { DailyFamilyMiniCanvas } from './DailyFamilyMiniCanvas.js';

export interface DailyFamilyRuleCardProps {
  readonly families: readonly DailyFamilyId[];
  readonly isDiscoveryDay: boolean;
  readonly onContinue: () => void;
}

const BACKDROP_SX = {
  position: 'fixed',
  inset: 0,
  zIndex: 1300,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  p: 2,
  bgcolor: 'action.focus',
} as const;

const CARD_SX = {
  width: '100%',
  maxWidth: 340,
  p: 2.5,
  borderRadius: '18px',
  border: '1.5px solid',
  borderColor: 'divider',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 1.5,
  textAlign: 'center',
  cursor: 'pointer',
} as const;

function RuleCardHeader({
  families,
  isDiscoveryDay,
}: {
  readonly families: readonly DailyFamilyId[];
  readonly isDiscoveryDay: boolean;
}): ReactNode {
  const { t } = useTranslation();
  const primary = families[0] ?? 'classicTight';
  const Icon = getDailyFamilyIcon(primary);
  return (
    <>
      {isDiscoveryDay && (
        <Chip
          icon={<AutoAwesomeIcon />}
          label={t('daily.ruleCard.badge')}
          color="warning"
          size="small"
          data-testid="daily-rule-discovery-badge"
          sx={{ fontWeight: 800 }}
        />
      )}
      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
        <Icon color="primary" />
        <Typography variant="h6" component="h2" sx={{ fontWeight: 800 }}>
          {formatDailyFamiliesLabel(families, t)}
        </Typography>
      </Box>
    </>
  );
}

function RuleCardInner(p: {
  readonly families: readonly DailyFamilyId[];
  readonly isDiscoveryDay: boolean;
  readonly onContinue: () => void;
}): ReactNode {
  const { t } = useTranslation();
  const primary = p.families[0] ?? 'classicTight';
  return (
    <Paper elevation={6} sx={CARD_SX}>
      <RuleCardHeader families={p.families} isDiscoveryDay={p.isDiscoveryDay} />
      <DailyFamilyMiniCanvas family={primary} />
      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
        {formatDailyFamiliesRule(p.families, t)}
      </Typography>
      <Button
        variant="contained"
        color="primary"
        fullWidth
        onClick={p.onContinue}
        data-testid="daily-rule-continue-btn"
        sx={{ minHeight: 44, fontWeight: 800 }}
      >
        {t('daily.ruleCard.continueBtn')}
      </Button>
    </Paper>
  );
}

export function DailyFamilyRuleCard(props: DailyFamilyRuleCardProps): ReactNode {
  const { t } = useTranslation();
  const primary = props.families[0] ?? 'classicTight';
  return (
    <Box
      role="dialog"
      aria-modal="true"
      aria-label={formatDailyFamiliesLabel(props.families, t)}
      data-testid="daily-family-rule-card"
      data-family={primary}
      sx={BACKDROP_SX}
      onClick={props.onContinue}
    >
      <RuleCardInner {...props} />
    </Box>
  );
}
