import { useEffect, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import { useTranslation } from 'react-i18next';
import { GameModal } from '@fourandsquare/ui';
import { getBoardAudio } from '../../../board/index.js';
import { SHOP_UNLOCK_LEVEL, useEconomyStore } from '../../../economy/index.js';
import { useSettingsStore } from '../../../settings/index.js';
import type { AdventureLevel } from '../../model/types.js';
import { LevelModalFooter } from './LevelModalFooter.js';
import { LevelModalObjectiveBox } from './LevelModalObjectiveBox.js';
import { LevelModalStarsBlock } from './LevelModalStarsBlock.js';
import { LevelModalBonusSection } from './LevelModalBonusSection.js';
import { useBonusEquipmentStore } from '../../services/bonusEquipmentStore.js';

export interface LevelModalProps {
  readonly level: AdventureLevel | null;
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onStart?: (level: AdventureLevel) => void;
  readonly onOpenLounge?: () => void;
  readonly lives?: number;
  readonly countdown?: string | null;
  readonly readOnly?: boolean;
  readonly onReviewRule?: () => void;
}

const PAPER_SX = {
  animation: 'fasScaleIn 140ms ease-out forwards',
  position: 'relative' as const,
};

const CLOSE_BTN_SX = {
  position: 'absolute' as const,
  top: 12,
  right: 12,
  color: 'text.secondary',
  zIndex: 1,
};

const CHIP_SX = { fontWeight: 600, fontSize: '0.75rem' };

function CloseIconButton({ onClose }: { readonly onClose: () => void }): ReactNode {
  const { t } = useTranslation();
  return (
    <IconButton
      size="small"
      onClick={onClose}
      aria-label={t('common.close', 'Fermer')}
      data-testid="close-dialog-button"
      sx={CLOSE_BTN_SX}
    >
      <CloseIcon fontSize="small" />
    </IconButton>
  );
}

function LevelModalHeader({
  level,
  onClose,
}: {
  readonly level: AdventureLevel;
  readonly onClose: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      <CloseIconButton onClose={onClose} />
      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1, mt: 0.5 }}>
        <Chip
          label={t(level.nameKey)}
          variant="outlined"
          size="small"
          color="primary"
          data-testid="level-modal-chapter-chip"
          sx={CHIP_SX}
        />
      </Box>
      <Typography
        id="level-modal-title"
        variant="h6"
        component="h2"
        sx={{ fontWeight: 'bold', textAlign: 'center', mb: 1 }}
        data-testid="level-modal-title"
      >
        {t('adventure.levelTitle', { number: level.number })}
      </Typography>
    </>
  );
}

function useLevelModalEffects(
  open: boolean,
  level: AdventureLevel | null,
  isShopUnlocked: boolean,
): void {
  useEffect(() => {
    const audio = getBoardAudio();
    if (!open) return;
    if (useSettingsStore.getState().soundEnabled) {
      audio.stop?.('dialogOpen');
      audio.play('dialogOpen');
    }
    return () => {
      audio.stop?.('dialogOpen');
    };
  }, [open]);

  useEffect(() => {
    if (!open || !level) return;
    if (isShopUnlocked || level.number >= SHOP_UNLOCK_LEVEL) {
      void useBonusEquipmentStore.getState().initForLevel(level);
    } else {
      useBonusEquipmentStore.getState().clear();
    }
  }, [open, level, isShopUnlocked]);
}

export function LevelModal(props: LevelModalProps): ReactNode {
  const { level, open, onClose, onStart, onOpenLounge, lives, countdown, readOnly, onReviewRule } =
    props;
  const isShopUnlocked = useEconomyStore((s) => s.isShopUnlocked);
  useLevelModalEffects(open, level, isShopUnlocked);

  if (!level) return null;

  return (
    <GameModal
      open={open}
      onClose={onClose}
      variant="default"
      paperSx={PAPER_SX}
      aria-labelledby="level-modal-title"
      data-testid="objective-dialog"
      paperDataTestId="objective-dialog-paper"
    >
      <LevelModalHeader level={level} onClose={onClose} />
      <LevelModalObjectiveBox level={level} />
      <LevelModalStarsBlock level={level} open={open} />
      <LevelModalBonusSection level={level} />
      <LevelModalFooter
        level={level}
        lives={lives}
        countdown={countdown}
        readOnly={readOnly}
        onReviewRule={onReviewRule}
        onClose={onClose}
        onStart={onStart}
        onOpenLounge={onOpenLounge}
      />
    </GameModal>
  );
}
