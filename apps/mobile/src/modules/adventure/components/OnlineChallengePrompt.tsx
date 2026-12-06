import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import { useTranslation } from 'react-i18next';
import {
  hasPromptShownInSession,
  recordSessionPrompt,
} from '../../../shared/lib/sessionPromptArbiter.js';
import { hasPlayedOnlineMatch } from '../../../shared/tutorial/index.js';
import {
  evaluateOnlineReminder,
  type OnlineReminderKind,
} from '../services/onlineReminderPolicy.js';
import { MascotAvatar } from './MascotAvatar.js';

export interface OnlineChallengePromptProps {
  readonly kind: Exclude<OnlineReminderKind, null>;
  readonly onGoOnline: (tab: 'friendly' | 'arena') => void;
}

export interface OnlineReminderSlotParams {
  readonly isDialogOpen: boolean;
  readonly phase: string;
  readonly isVictory: boolean;
  readonly starsEarned: number;
  readonly levelNumber: number;
  readonly isArenaUnlocked: boolean;
  readonly suppress?: boolean;
  readonly onGoOnline: (tab: 'friendly' | 'arena') => void;
}

const CARD_SX = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 1,
  p: 1,
  mb: 1.5,
  borderRadius: 2,
  border: '1px solid',
  borderColor: 'primary.main',
} as const;

function pickReminderKind(params: OnlineReminderSlotParams): OnlineReminderKind {
  return evaluateOnlineReminder({
    isVictory: params.isVictory,
    starsEarned: params.starsEarned,
    levelNumber: params.levelNumber,
    hasPlayedOnlineMatch: hasPlayedOnlineMatch(),
    isArenaUnlocked: params.isArenaUnlocked,
    promptShownThisSession: hasPromptShownInSession(),
  });
}

export function useOnlineReminderSlot(params: OnlineReminderSlotParams): ReactNode {
  const [latchedKind, setLatchedKind] = useState<OnlineReminderKind>(null);
  const ready = params.isDialogOpen && params.phase === 'ready';

  useEffect(() => {
    if (!params.isDialogOpen) {
      setLatchedKind(null);
      return;
    }
    if (!ready || latchedKind !== null || params.suppress) return;
    const kind = pickReminderKind(params);
    if (!kind) return;
    recordSessionPrompt('onlineReminder');
    setLatchedKind(kind);
  }, [ready, latchedKind, params]);

  return latchedKind ? (
    <OnlineChallengePrompt kind={latchedKind} onGoOnline={params.onGoOnline} />
  ) : undefined;
}

export function OnlineChallengePrompt({ kind, onGoOnline }: OnlineChallengePromptProps): ReactNode {
  const { t } = useTranslation();
  const prefix = kind === 'arena' ? 'arena' : 'friendly';

  return (
    <Box data-testid="online-challenge-reminder" data-reminder-kind={kind} sx={CARD_SX}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
        <MascotAvatar expression="encouraging" size={32} />
        <Typography variant="caption" sx={{ fontWeight: 700, textAlign: 'left' }}>
          {t(`adventure.play.onlineReminder.${prefix}Prompt`)}
        </Typography>
      </Box>
      <Button
        size="small"
        variant="outlined"
        startIcon={<GroupsOutlinedIcon />}
        data-testid="online-challenge-cta"
        onClick={() => onGoOnline(kind)}
        sx={{ fontWeight: 800, textTransform: 'none', flexShrink: 0 }}
      >
        {t(`adventure.play.onlineReminder.${prefix}Cta`)}
      </Button>
    </Box>
  );
}
