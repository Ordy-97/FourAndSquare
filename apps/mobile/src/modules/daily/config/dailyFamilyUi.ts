import type { SvgIconComponent } from '@mui/icons-material';
import AcUnitIcon from '@mui/icons-material/AcUnit';
import AspectRatioIcon from '@mui/icons-material/AspectRatio';
import BlockIcon from '@mui/icons-material/Block';
import BoltIcon from '@mui/icons-material/Bolt';
import ChangeHistoryIcon from '@mui/icons-material/ChangeHistory';
import GpsFixedIcon from '@mui/icons-material/GpsFixed';
import GridOnIcon from '@mui/icons-material/GridOn';
import GroupWorkIcon from '@mui/icons-material/GroupWork';
import StarsIcon from '@mui/icons-material/Stars';
import ZoomOutMapIcon from '@mui/icons-material/ZoomOutMap';
import {
  getDailyFamilySpec,
  type DailyFamilyIconName,
  type DailyFamilyId,
} from '@fourandsquare/game-core';

const ICON_MAP: Readonly<Record<DailyFamilyIconName, SvgIconComponent>> = {
  grid: GridOnIcon,
  zoomOut: ZoomOutMapIcon,
  block: BlockIcon,
  gpsFixed: GpsFixedIcon,
  bolt: BoltIcon,
  stars: StarsIcon,
  aspectRatio: AspectRatioIcon,
  acUnit: AcUnitIcon,
  groupWork: GroupWorkIcon,
  diamond: ChangeHistoryIcon,
};

export function getDailyFamilyIcon(family: DailyFamilyId): SvgIconComponent {
  return ICON_MAP[getDailyFamilySpec(family).iconName];
}

export function formatDailyFamiliesLabel(
  families: readonly DailyFamilyId[],
  t: (key: string) => string,
): string {
  const joiner = t('daily.ruleCard.combinedJoiner');
  return families.map((fam) => t(getDailyFamilySpec(fam).nameKey)).join(joiner);
}

export function formatDailyFamiliesRule(
  families: readonly DailyFamilyId[],
  t: (key: string) => string,
): string {
  return families.map((fam) => t(getDailyFamilySpec(fam).ruleKey)).join(' ');
}
