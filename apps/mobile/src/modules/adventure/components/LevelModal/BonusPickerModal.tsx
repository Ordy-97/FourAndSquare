import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import type { BonusId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { useEconomyStore } from '../../../economy/index.js';
import type { AdventureLevel } from '../../model/types.js';
import { isBonusAllowedForLevel } from '../../services/bonusEquipmentService.js';
import {
  ALL_BONUS_IDS,
  getBonusDescKey,
  getBonusIcon,
  getBonusNameKey,
} from '../../services/bonusUi.js';

export interface BonusPickerModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly targetSlotIndex: 0 | 1;
  readonly level: AdventureLevel;
  readonly currentEquipped: readonly [BonusId | null, BonusId | null];
  readonly onSelectBonus: (slotIndex: 0 | 1, bonusId: BonusId | null) => void;
}

interface BonusPickerItemProps {
  readonly id: BonusId;
  readonly allowed: boolean;
  readonly count: number;
  readonly isOtherSlot: boolean;
  readonly onSelect: (id: BonusId) => void;
}

function BonusPickerItem(props: BonusPickerItemProps): ReactNode {
  const { id, allowed, count, isOtherSlot, onSelect } = props;
  const { t } = useTranslation();
  const canSelect = allowed && count > 0 && !isOtherSlot;

  return (
    <ListItem disablePadding sx={{ mb: 1 }}>
      <ListItemButton
        disabled={!canSelect}
        onClick={() => onSelect(id)}
        data-testid={`bonus-picker-option-${id}`}
        sx={{ borderRadius: 2, minHeight: 48, border: '1px solid', borderColor: 'divider' }}
      >
        <ListItemIcon sx={{ minWidth: 40, color: canSelect ? 'primary.main' : 'text.disabled' }}>
          {getBonusIcon(id, 'medium')}
        </ListItemIcon>
        <ListItemText
          primary={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                {t(getBonusNameKey(id))}
              </Typography>
              <Chip size="small" label={`×${count}`} variant="outlined" sx={{ height: 20 }} />
            </Box>
          }
          secondary={t(getBonusDescKey(id))}
        />
        {!allowed ? (
          <Chip size="small" label={t('adventure.bonuses.notAllowed')} color="default" />
        ) : count <= 0 ? (
          <Chip size="small" label={t('adventure.bonuses.noStock')} color="default" />
        ) : isOtherSlot ? (
          <Chip size="small" label={t('adventure.bonuses.alreadyEquipped')} color="default" />
        ) : null}
      </ListItemButton>
    </ListItem>
  );
}

function BonusUnequipButton({ onUnequip }: { readonly onUnequip: () => void }): ReactNode {
  const { t } = useTranslation();
  return (
    <Button
      fullWidth
      variant="outlined"
      color="error"
      onClick={onUnequip}
      data-testid="bonus-picker-unequip-button"
      sx={{ mt: 1, minHeight: 44, borderRadius: 2 }}
    >
      {t('adventure.bonuses.unequip')}
    </Button>
  );
}

export function BonusPickerModal(props: BonusPickerModalProps): ReactNode {
  const { open, onClose, targetSlotIndex, level, currentEquipped, onSelectBonus } = props;
  const { t } = useTranslation();
  const inventory = useEconomyStore((s) => s.bonusInventory);
  const otherSlotBonus = currentEquipped[targetSlotIndex === 0 ? 1 : 0];
  const isCurrentlyEquipped = Boolean(currentEquipped[targetSlotIndex]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth data-testid="bonus-picker-modal">
      <DialogTitle sx={{ textAlign: 'center', fontWeight: 'bold', pb: 1 }}>
        {t('adventure.bonuses.pickerTitle')}
      </DialogTitle>
      <DialogContent sx={{ pt: 1 }}>
        <List disablePadding>
          {ALL_BONUS_IDS.map((id) => (
            <BonusPickerItem
              key={id}
              id={id}
              allowed={isBonusAllowedForLevel(level.config, id)}
              count={inventory[id] ?? 0}
              isOtherSlot={otherSlotBonus === id}
              onSelect={(bonusId) => {
                onSelectBonus(targetSlotIndex, bonusId);
                onClose();
              }}
            />
          ))}
        </List>
        {isCurrentlyEquipped && (
          <BonusUnequipButton
            onUnequip={() => {
              onSelectBonus(targetSlotIndex, null);
              onClose();
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
