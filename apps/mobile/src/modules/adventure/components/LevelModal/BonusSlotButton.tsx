import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import type { BonusId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { getBonusIcon, getBonusNameKey } from '../../services/bonusUi.js';

export interface BonusSlotButtonProps {
  readonly slotIndex: 0 | 1;
  readonly bonusId: BonusId | null;
  readonly count: number;
  readonly onClick: () => void;
}

export function BonusSlotButton(props: BonusSlotButtonProps): ReactNode {
  const { slotIndex, bonusId, count, onClick } = props;
  const { t } = useTranslation();

  return (
    <ButtonBase
      onClick={onClick}
      data-testid={`level-modal-bonus-slot-${slotIndex}`}
      sx={{
        flex: 1,
        minHeight: 48,
        p: 1,
        borderRadius: 2,
        border: '1px solid',
        borderColor: bonusId ? 'primary.main' : 'divider',
        bgcolor: bonusId ? 'action.selected' : 'action.hover',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1,
      }}
    >
      {bonusId ? (
        <>
          <Box sx={{ color: 'primary.main', display: 'flex' }}>
            {getBonusIcon(bonusId, 'small')}
          </Box>
          <Typography variant="caption" sx={{ fontWeight: 700 }}>
            {t(getBonusNameKey(bonusId))}
          </Typography>
          <Chip
            size="small"
            label={`×${count}`}
            variant="filled"
            color="primary"
            sx={{ height: 20 }}
          />
        </>
      ) : (
        <>
          <AddIcon fontSize="small" sx={{ color: 'text.secondary' }} />
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
            {t('adventure.bonuses.slotEmpty')}
          </Typography>
        </>
      )}
    </ButtonBase>
  );
}
