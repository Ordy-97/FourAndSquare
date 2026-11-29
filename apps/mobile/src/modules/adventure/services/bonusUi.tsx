import type { ReactNode } from 'react';
import type { BonusId } from '@fourandsquare/game-core';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import LockIcon from '@mui/icons-material/Lock';
import RepeatIcon from '@mui/icons-material/Repeat';
import SearchIcon from '@mui/icons-material/Search';
import UndoIcon from '@mui/icons-material/Undo';

export const ALL_BONUS_IDS: readonly BonusId[] = ['hint', 'undo', 'hourglass', 'lock', 'replay'];

export type BonusIconSize = 'inherit' | 'small' | 'medium' | 'large';

export function getBonusIcon(id: BonusId, size: BonusIconSize = 'small'): ReactNode {
  switch (id) {
    case 'hint':
      return <SearchIcon fontSize={size} />;
    case 'undo':
      return <UndoIcon fontSize={size} />;
    case 'hourglass':
      return <HourglassEmptyIcon fontSize={size} />;
    case 'lock':
      return <LockIcon fontSize={size} />;
    case 'replay':
      return <RepeatIcon fontSize={size} />;
  }
}

export function getBonusNameKey(id: BonusId): string {
  return `adventure.bonuses.names.${id}`;
}

export function getBonusDescKey(id: BonusId): string {
  return `adventure.bonuses.descriptions.${id}`;
}
