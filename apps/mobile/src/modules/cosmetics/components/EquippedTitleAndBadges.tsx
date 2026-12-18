import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { MAX_EQUIPPED_BADGES } from '../config/cosmeticsConfig.js';
import { findCatalogItem } from '../data/catalogLoader.js';
import { getCosmeticArtUrl } from '../data/cosmeticAssets.js';
import type { CosmeticCatalogItem } from '../model/schema.js';

export interface EquippedCosmeticSummary {
  readonly title?: string | null;
  readonly badges?: readonly string[];
}

function resolveBadgeItems(badges?: readonly string[]): readonly CosmeticCatalogItem[] {
  return (badges ?? [])
    .slice(0, MAX_EQUIPPED_BADGES)
    .map((id) => findCatalogItem(id))
    .filter((item): item is CosmeticCatalogItem => Boolean(item));
}

function TitleLabel({
  nameKey,
  inverted,
}: {
  readonly nameKey: string;
  readonly inverted: boolean;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Typography
      variant="caption"
      data-testid="equipped-title-label"
      sx={{
        fontSize: '0.68rem',
        fontWeight: 800,
        color: inverted ? 'warning.light' : 'primary.main',
        lineHeight: 1.1,
      }}
      noWrap
    >
      {t(nameKey)}
    </Typography>
  );
}

export function EquippedTitleAndBadges({
  equipped,
  inverted = false,
}: {
  readonly equipped?: EquippedCosmeticSummary | null;
  readonly inverted?: boolean;
}): ReactNode {
  const { t } = useTranslation();
  const titleItem = equipped?.title ? findCatalogItem(equipped.title) : undefined;
  const badgeItems = resolveBadgeItems(equipped?.badges);
  if (!titleItem && badgeItems.length === 0) return null;

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, flexWrap: 'wrap', mt: 0.15 }}>
      {titleItem && <TitleLabel nameKey={titleItem.nameKey} inverted={inverted} />}
      {badgeItems.map((item) => (
        <Box
          key={item.id}
          component="img"
          src={getCosmeticArtUrl(item.asset)}
          alt={t(item.nameKey)}
          title={t(item.nameKey)}
          data-testid={`equipped-mini-badge-${item.id}`}
          sx={{ width: 15, height: 15, objectFit: 'contain', flexShrink: 0 }}
        />
      ))}
    </Box>
  );
}
