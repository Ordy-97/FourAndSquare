import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckIcon from '@mui/icons-material/Check';
import { useTranslation } from 'react-i18next';
import type { RuleVariantId } from '../../services/ruleVariants.js';
import { MascotAvatar } from '../MascotAvatar.js';
import { formatCoachText } from '../formatCoachText.js';
import { NewRuleMiniGrid } from './NewRuleMiniGrid.js';

export interface NewRuleSheetProps {
  readonly variants: readonly RuleVariantId[];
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

function NewRuleBadgeHeader({ stepLabel }: { readonly stepLabel: string | null }): ReactNode {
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
      {stepLabel && (
        <Chip size="small" variant="outlined" label={stepLabel} sx={{ fontWeight: 800 }} />
      )}
    </Box>
  );
}

function NewRuleContent(p: {
  readonly variantId: RuleVariantId;
  readonly stepLabel: string | null;
  readonly isLast: boolean;
  readonly onAction: () => void;
}): ReactNode {
  const { t } = useTranslation();
  const label = p.isLast ? t('adventure.newRule.gotIt') : t('adventure.newRule.next');
  return (
    <DialogContent sx={CONTENT_SX}>
      <NewRuleBadgeHeader stepLabel={p.stepLabel} />
      <Typography variant="h6" sx={{ fontWeight: 900 }}>
        {t(`adventure.newRule.variants.${p.variantId}.title`)}
      </Typography>
      <NewRuleMiniGrid variant={p.variantId} />
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ fontWeight: 600, textWrap: 'balance', maxWidth: 280 }}
      >
        {formatCoachText(t(`adventure.newRule.variants.${p.variantId}.sentence`))}
      </Typography>
      <Button
        variant="contained"
        fullWidth
        startIcon={p.isLast ? <CheckIcon /> : undefined}
        endIcon={p.isLast ? undefined : <ArrowForwardIcon />}
        data-testid={p.isLast ? 'new-rule-confirm-btn' : 'new-rule-next-btn'}
        onClick={p.onAction}
        sx={CONFIRM_BTN_SX}
      >
        {label}
      </Button>
    </DialogContent>
  );
}

export function NewRuleSheet({ variants, open, onConfirm }: NewRuleSheetProps): ReactNode {
  const [slideIndex, setSlideIndex] = useState(0);
  const variantsKey = variants.join(',');
  useEffect(() => {
    setSlideIndex(0);
  }, [open, variantsKey]);

  const activeVariant = variants[slideIndex] ?? variants[0];
  if (!activeVariant) return null;
  const isLast = slideIndex >= variants.length - 1;
  const stepLabel = variants.length > 1 ? `${slideIndex + 1}/${variants.length}` : null;
  const handleAction = () => (isLast ? onConfirm() : setSlideIndex((i) => i + 1));

  return (
    <Dialog
      open={open}
      onClose={onConfirm}
      maxWidth="xs"
      fullWidth
      data-testid="new-rule-sheet"
      data-rule-variant={activeVariant}
    >
      <NewRuleContent
        variantId={activeVariant}
        stepLabel={stepLabel}
        isLast={isLast}
        onAction={handleAction}
      />
    </Dialog>
  );
}
