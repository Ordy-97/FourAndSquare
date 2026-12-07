import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import BlockIcon from '@mui/icons-material/Block';
import type { BonusId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { SHOP_UNLOCK_LEVEL, useEconomyStore } from '../../../economy/index.js';
import type { AdventureLevel } from '../../model/types.js';
import { useBonusEquipmentStore } from '../../services/bonusEquipmentStore.js';
import { getBonusNameKey } from '../../services/bonusUi.js';
import { getShopIntroStage, setShopIntroStage } from '../../../../shared/tutorial/index.js';
import { BonusPickerModal } from './BonusPickerModal.js';
import { BonusSlotButton } from './BonusSlotButton.js';
import { EquipGuideBanner } from './EquipGuideBanner.js';

export interface LevelModalBonusSectionProps {
  readonly level: AdventureLevel;
}

function PureTrialView(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        my: 1,
        p: 1.5,
        borderRadius: 2,
        bgcolor: 'action.disabledBackground',
        textAlign: 'center',
      }}
    >
      <Chip
        icon={<BlockIcon />}
        label={t('adventure.bonuses.pureTrial')}
        color="default"
        size="small"
        data-testid="pure-trial-chip"
      />
    </Box>
  );
}

function BonusSectionHeader({
  pityBonusOffered,
}: {
  readonly pityBonusOffered: BonusId | null;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
      <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
        {t('adventure.bonuses.sectionTitle')}
      </Typography>
      {pityBonusOffered && (
        <Chip
          size="small"
          color="secondary"
          data-testid="pity-bonus-chip"
          label={t('adventure.bonuses.pityOffered', { name: t(getBonusNameKey(pityBonusOffered)) })}
          sx={{ fontWeight: 600, height: 22 }}
        />
      )}
    </Box>
  );
}

function BonusSlotsRow({
  equippedSlots,
  inventory,
  onSelectSlot,
}: {
  readonly equippedSlots: readonly [BonusId | null, BonusId | null];
  readonly inventory: Record<BonusId, number>;
  readonly onSelectSlot: (slot: 0 | 1) => void;
}): ReactNode {
  return (
    <Box sx={{ display: 'flex', gap: 1 }}>
      <BonusSlotButton
        slotIndex={0}
        bonusId={equippedSlots[0]}
        count={equippedSlots[0] ? (inventory[equippedSlots[0]] ?? 0) : 0}
        onClick={() => onSelectSlot(0)}
      />
      <BonusSlotButton
        slotIndex={1}
        bonusId={equippedSlots[1]}
        count={equippedSlots[1] ? (inventory[equippedSlots[1]] ?? 0) : 0}
        onClick={() => onSelectSlot(1)}
      />
    </Box>
  );
}

export function LevelModalBonusSection({ level }: LevelModalBonusSectionProps): ReactNode {
  const [pickerSlot, setPickerSlot] = useState<0 | 1 | null>(null);
  const [showEquipGuide, setShowEquipGuide] = useState(() => getShopIntroStage() === 'equip_next');
  const isShopUnlocked = useEconomyStore((s) => s.isShopUnlocked);
  const inventory = useEconomyStore((s) => s.bonusInventory);
  const equippedSlots = useBonusEquipmentStore((s) => s.equippedSlots);
  const pityBonusOffered = useBonusEquipmentStore((s) => s.pityBonusOffered);
  const equipSlot = useBonusEquipmentStore((s) => s.equipSlot);

  if (!isShopUnlocked && level.number < SHOP_UNLOCK_LEVEL) return null;
  if (level.config.bonusPolicy?.pure) return <PureTrialView />;

  const onSelectBonus = (slot: 0 | 1, bonusId: BonusId | null) => {
    void equipSlot(slot, bonusId);
    if (showEquipGuide && bonusId) {
      setShowEquipGuide(false);
      void setShopIntroStage('done');
    }
  };

  return (
    <Box sx={{ my: 1.5 }} data-testid="level-modal-bonus-section">
      {showEquipGuide && <EquipGuideBanner />}
      <BonusSectionHeader pityBonusOffered={pityBonusOffered} />
      <BonusSlotsRow
        equippedSlots={equippedSlots}
        inventory={inventory}
        onSelectSlot={setPickerSlot}
      />
      {pickerSlot !== null && (
        <BonusPickerModal
          open
          onClose={() => setPickerSlot(null)}
          targetSlotIndex={pickerSlot}
          level={level}
          currentEquipped={equippedSlots}
          onSelectBonus={onSelectBonus}
        />
      )}
    </Box>
  );
}
