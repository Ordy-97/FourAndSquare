import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CheckIcon from '@mui/icons-material/Check';
import { useTranslation } from 'react-i18next';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { getQuestDefinition, type QuestId } from '../config/index.js';

export interface VictoryQuestToastProps {
  readonly questIds?: readonly QuestId[];
}

const TOAST_SX = {
  position: 'fixed',
  top: 'calc(var(--safe-area-top, 0px) + 64px)',
  left: '50%',
  transform: 'translateX(-50%)',
  zIndex: 1550,
  pointerEvents: 'none',
  display: 'flex',
  alignItems: 'center',
  gap: 1.25,
  px: 2,
  py: 1,
  maxWidth: 'calc(100vw - 24px)',
  borderRadius: '16px',
  bgcolor: 'background.paper',
  border: '2px solid var(--fas-rewards-gold-border)',
  boxShadow: 'var(--fas-rewards-card-shadow)',
} as const;

const RING_SX = {
  width: 28,
  height: 28,
  borderRadius: '999px',
  border: '2.5px solid var(--fas-rewards-gold-border)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
} as const;

export function VictoryQuestToast({ questIds }: VictoryQuestToastProps): ReactNode {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);
  const firstId = questIds?.[0] ?? null;

  useEffect(() => {
    if (!firstId || !isFeatureEnabled('rewards')) {
      setVisible(false);
      return undefined;
    }
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 3000);
    return () => window.clearTimeout(timer);
  }, [firstId]);

  if (!visible || !firstId || !isFeatureEnabled('rewards')) return null;
  const def = getQuestDefinition(firstId);
  const title = t(`rewards.quests.items.${firstId}.title`, { n: def.target });
  return (
    <Box role="status" data-testid="victory-quest-toast" sx={TOAST_SX}>
      <Box sx={RING_SX}>
        <CheckIcon sx={{ fontSize: 16, color: 'var(--fas-rewards-gold-text)' }} />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" sx={{ fontWeight: 800, display: 'block', lineHeight: 1.2 }}>
          {t('rewards.quests.toastTitle')}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }} noWrap>
          {t('rewards.quests.toastBody', { title, coins: def.coins })}
        </Typography>
      </Box>
    </Box>
  );
}
