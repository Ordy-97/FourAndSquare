import type { ReactNode } from 'react';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import FavoriteIcon from '@mui/icons-material/Favorite';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import type { BonusId } from '@fourandsquare/game-core';
import type { ChestRewardContent } from '../model/index.js';

export interface LootRevealEntry {
  readonly id: string;
  readonly icon: ReactNode;
  readonly title: string;
  readonly subtitle?: string;
}

type TFunc = (k: string, opts?: Record<string, unknown>) => string;

function pushBonusEntries(
  entries: LootRevealEntry[],
  bonuses: ChestRewardContent['bonuses'],
  t: TFunc,
): void {
  for (const [bonusId, count] of Object.entries(bonuses) as [BonusId, number | undefined][]) {
    if (!count || count <= 0) continue;
    const name = t(`shop.items.${bonusId}.title`, { defaultValue: bonusId });
    const desc = t(`shop.items.${bonusId}.description`, { defaultValue: '' });
    entries.push({
      id: `bonus-${bonusId}`,
      icon: <AutoAwesomeOutlinedIcon sx={{ fontSize: 38, color: 'primary.main' }} />,
      title: `${name} ×${count}`,
      subtitle: desc || undefined,
    });
  }
}

export function buildLootEntries(
  contents: ChestRewardContent,
  t: TFunc,
): readonly LootRevealEntry[] {
  const entries: LootRevealEntry[] = [];
  if (contents.coins > 0) {
    entries.push({
      id: 'coins',
      icon: <MonetizationOnIcon sx={{ fontSize: 40, color: 'var(--fas-rewards-gold-border)' }} />,
      title: t('rewards.chestOpen.coinsTitle', { count: contents.coins }),
      subtitle:
        contents.frameFallbackCoins > 0
          ? t('rewards.chestOpen.frameFallbackTitle', { count: contents.frameFallbackCoins })
          : undefined,
    });
  }
  pushBonusEntries(entries, contents.bonuses, t);
  if (contents.lives > 0) {
    entries.push({
      id: 'life',
      icon: <FavoriteIcon sx={{ fontSize: 38, color: 'secondary.main' }} />,
      title: t('rewards.chestOpen.lifeTitle'),
    });
  }
  if (contents.frameId) {
    entries.push({
      id: 'frame',
      icon: <WorkspacePremiumIcon sx={{ fontSize: 40, color: 'var(--fas-rewards-gold-border)' }} />,
      title: t('rewards.chestOpen.frameTitle'),
      subtitle: t(`cosmetics.items.${contents.frameId}`, { defaultValue: contents.frameId }),
    });
  }
  return entries;
}
