import type { ReactNode } from 'react';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import UndoOutlinedIcon from '@mui/icons-material/UndoOutlined';
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ReplayOutlinedIcon from '@mui/icons-material/ReplayOutlined';
import FavoriteOutlinedIcon from '@mui/icons-material/FavoriteOutlined';
import VolunteerActivismOutlinedIcon from '@mui/icons-material/VolunteerActivismOutlined';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';

export function ShopItemIcon({
  name,
  fontSize = 'medium',
}: {
  readonly name: string;
  readonly fontSize?: 'small' | 'medium' | 'large';
}): ReactNode {
  switch (name) {
    case 'Search':
      return <SearchOutlinedIcon fontSize={fontSize} />;
    case 'Undo':
      return <UndoOutlinedIcon fontSize={fontSize} />;
    case 'Hourglass':
      return <HourglassEmptyOutlinedIcon fontSize={fontSize} />;
    case 'Lock':
      return <LockOutlinedIcon fontSize={fontSize} />;
    case 'Replay':
      return <ReplayOutlinedIcon fontSize={fontSize} />;
    case 'Favorite':
      return <FavoriteOutlinedIcon fontSize={fontSize} color="error" />;
    case 'VolunteerActivism':
      return <VolunteerActivismOutlinedIcon fontSize={fontSize} color="error" />;
    default:
      return <HelpOutlineOutlinedIcon fontSize={fontSize} />;
  }
}
