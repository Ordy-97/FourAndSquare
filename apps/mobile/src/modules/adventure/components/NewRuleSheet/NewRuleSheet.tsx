import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Typography from '@mui/material/Typography';
import CheckIcon from '@mui/icons-material/Check';
import { useTranslation } from 'react-i18next';
import type { RuleVariantId } from '../../services/ruleVariants.js';
import { MascotAvatar } from '../MascotAvatar.js';
import { NewRuleMiniGrid } from './NewRuleMiniGrid.js';

export interface NewRuleSheetProps {
  readonly variantId: RuleVariantId | null;
  readonly open: boolean;
  readonly onConfirm: () => void;
}

const CONFIRM_BTN_SX = {
  minHeight: 48,
  borderRadius: '14px',
  fontWeight: 900,
  textTransform: 'none',
} as const;

const CONTENT_SX = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 1.75,
  py: 2.5,
  textAlign: 'center',
} as const;

function NewRuleBadgeHeader(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <MascotAvatar expression="neutral" size={44} testId="new-rule-mascot" />
      <Chip
        size="small"
        color="primary"
        label={t('adventure.newRule.badge')}
        sx={{ fontWeight: 800 }}
      />
    </Box>
  );
}

function NewRuleContent({
  variantId,
  onConfirm,
}: {
  readonly variantId: RuleVariantId;
  readonly onConfirm: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <DialogContent sx={CONTENT_SX}>
      <NewRuleBadgeHeader />
      <Typography variant="h6" sx={{ fontWeight: 900 }}>
        {t(`adventure.newRule.variants.${variantId}.title`)}
      </Typography>
      <NewRuleMiniGrid variant={variantId} />
      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
        {t(`adventure.newRule.variants.${variantId}.sentence`)}
      </Typography>
      <Button
        variant="contained"
        fullWidth
        startIcon={<CheckIcon />}
        data-testid="new-rule-confirm-btn"
        onClick={onConfirm}
        sx={CONFIRM_BTN_SX}
      >
        {t('adventure.newRule.gotIt')}
      </Button>
    </DialogContent>
  );
}

export function NewRuleSheet({ variantId, open, onConfirm }: NewRuleSheetProps): ReactNode {
  if (!variantId) return null;
  return (
    <Dialog
      open={open}
      onClose={onConfirm}
      maxWidth="xs"
      fullWidth
      data-testid="new-rule-sheet"
      data-rule-variant={variantId}
    >
      <NewRuleContent variantId={variantId} onConfirm={onConfirm} />
    </Dialog>
  );
}
