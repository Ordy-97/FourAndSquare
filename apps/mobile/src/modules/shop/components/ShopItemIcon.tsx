import type { ReactNode } from 'react';
import type { SxProps, Theme } from '@mui/material/styles';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import UndoOutlinedIcon from '@mui/icons-material/UndoOutlined';
import HourglassTopOutlinedIcon from '@mui/icons-material/HourglassTopOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import BoltOutlinedIcon from '@mui/icons-material/BoltOutlined';
import FavoriteOutlinedIcon from '@mui/icons-material/FavoriteOutlined';
import VolunteerActivismOutlinedIcon from '@mui/icons-material/VolunteerActivismOutlined';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';

export function ShopItemIcon({
  name,
  fontSize = 'medium',
  sx,
}: {
  readonly name: string;
  readonly fontSize?: 'small' | 'medium' | 'large';
  readonly sx?: SxProps<Theme>;
}): ReactNode {
  switch (name) {
    case 'Search':
      return <SearchOutlinedIcon fontSize={fontSize} sx={sx} />;
    case 'Undo':
      return <UndoOutlinedIcon fontSize={fontSize} sx={sx} />;
    case 'Hourglass':
      return <HourglassTopOutlinedIcon fontSize={fontSize} sx={sx} />;
    case 'Lock':
      return <LockOutlinedIcon fontSize={fontSize} sx={sx} />;
    case 'Replay':
      return <BoltOutlinedIcon fontSize={fontSize} sx={sx} />;
    case 'Favorite':
      return <FavoriteOutlinedIcon fontSize={fontSize} color="error" sx={sx} />;
    case 'VolunteerActivism':
      return <VolunteerActivismOutlinedIcon fontSize={fontSize} color="error" sx={sx} />;
    default:
      return <HelpOutlineOutlinedIcon fontSize={fontSize} sx={sx} />;
  }
}
