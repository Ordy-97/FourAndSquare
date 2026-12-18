import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { useTranslation } from 'react-i18next';
import { getCosmeticArtUrl } from '../data/cosmeticAssets.js';
import type { CosmeticCatalogItem, CosmeticsData } from '../model/schema.js';
import { isItemEquipped } from '../store/cosmeticsStore.js';
import styles from './ProfileCard.module.scss';

const CARD_BTN_SX = {
  textAlign: 'left',
  borderRadius: '16px',
  width: '100%',
  height: '100%',
  display: 'block',
} as const;

function resolveGearCardClass(item: CosmeticCatalogItem, equipped: boolean): string {
  const list = [styles.gearCard];
  if (item.rarity === 'legendary') list.push(styles.gearCardLegendary);
  else if (item.rarity === 'rare') list.push(styles.gearCardRare);
  if (equipped) list.push(styles.gearCardEquipped);
  return list.join(' ');
}

function GearStatusFooter(p: {
  readonly source: string;
  readonly isOwned: boolean;
  readonly equipped: boolean;
}): ReactNode {
  const { t } = useTranslation();
  if (p.equipped) {
    return (
      <Box className={styles.gearEquippedBar}>
        <CheckCircleRoundedIcon sx={{ fontSize: 14 }} />
        <Typography variant="caption" fontWeight={900} sx={{ letterSpacing: '0.02em' }}>
          {t('cosmetics.equippedBadge')}
        </Typography>
      </Box>
    );
  }
  if (p.isOwned) return null;
  const sourceText = t(`cosmetics.sources.${p.source}`, { defaultValue: p.source });
  return (
    <Stack direction="row" spacing={0.4} alignItems="center" justifyContent="center" pb={1}>
      <LockOutlinedIcon sx={{ fontSize: 13, color: 'text.secondary' }} />
      <Typography variant="caption" color="text.secondary" fontWeight={700}>
        {sourceText}
      </Typography>
    </Stack>
  );
}

function CosmeticCardBody({ item }: { readonly item: CosmeticCatalogItem }): ReactNode {
  const { t } = useTranslation();
  const rarityColor =
    item.rarity === 'legendary' ? 'warning' : item.rarity === 'rare' ? 'info' : 'default';
  return (
    <Stack spacing={0.75} alignItems="center" textAlign="center" p={1.5}>
      <Box className={styles.gearPedestal}>
        <Box
          component="img"
          src={getCosmeticArtUrl(item.asset)}
          alt={t(item.nameKey)}
          sx={{ width: 42, height: 42, objectFit: 'contain' }}
        />
      </Box>
      <Typography variant="body2" fontWeight={800} sx={{ lineHeight: 1.2 }}>
        {t(item.nameKey)}
      </Typography>
      <Chip size="small" color={rarityColor} label={t(`cosmetics.rarities.${item.rarity}`)} />
    </Stack>
  );
}

function CosmeticItemCard(p: {
  readonly item: CosmeticCatalogItem;
  readonly isOwned: boolean;
  readonly equipped: boolean;
  readonly onSelect: () => void;
}): ReactNode {
  return (
    <ButtonBase
      onClick={p.onSelect}
      disabled={!p.isOwned}
      data-testid={`cosmetic-card-${p.item.id}`}
      data-owned={p.isOwned ? 'true' : 'false'}
      data-equipped={p.equipped ? 'true' : 'false'}
      sx={CARD_BTN_SX}
    >
      <Box
        className={resolveGearCardClass(p.item, p.equipped)}
        sx={{ opacity: p.isOwned ? 1 : 0.65 }}
      >
        <CosmeticCardBody item={p.item} />
        <GearStatusFooter source={p.item.source} isOwned={p.isOwned} equipped={p.equipped} />
      </Box>
    </ButtonBase>
  );
}

export function CosmeticCollectionGrid(p: {
  readonly items: readonly CosmeticCatalogItem[];
  readonly data: CosmeticsData;
  readonly onToggle: (item: CosmeticCatalogItem) => void;
}): ReactNode {
  const { t } = useTranslation();
  if (p.items.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary" textAlign="center" py={3}>
        {t('cosmetics.emptyCategory')}
      </Typography>
    );
  }
  const sorted = [...p.items].sort(
    (a, b) => Number(b.id in p.data.owned) - Number(a.id in p.data.owned),
  );
  return (
    <Box
      sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.25 }}
      data-testid="cosmetic-collection-grid"
    >
      {sorted.map((item) => (
        <CosmeticItemCard
          key={item.id}
          item={item}
          isOwned={item.id in p.data.owned}
          equipped={isItemEquipped(p.data, item)}
          onSelect={() => p.onToggle(item)}
        />
      ))}
    </Box>
  );
}
