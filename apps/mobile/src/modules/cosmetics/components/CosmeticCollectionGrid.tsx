import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { useTranslation } from 'react-i18next';
import { getCosmeticArtUrl } from '../data/cosmeticAssets.js';
import type { CosmeticCatalogItem, CosmeticsData } from '../model/schema.js';
import { isItemEquipped } from '../store/cosmeticsStore.js';

function CosmeticStatusChip({
  source,
  isOwned,
  equipped,
}: {
  readonly source: string;
  readonly isOwned: boolean;
  readonly equipped: boolean;
}): ReactNode {
  const { t } = useTranslation();
  if (equipped) {
    return (
      <Chip
        size="small"
        color="primary"
        icon={<CheckCircleRoundedIcon />}
        label={t('cosmetics.equippedBadge')}
      />
    );
  }
  if (isOwned) return null;
  const sourceText = t(`cosmetics.sources.${source}`, { defaultValue: source });
  return (
    <Stack direction="row" spacing={0.4} alignItems="center">
      <LockOutlinedIcon sx={{ fontSize: 13, color: 'text.secondary' }} />
      <Typography variant="caption" color="text.secondary">
        {sourceText}
      </Typography>
    </Stack>
  );
}

const CARD_BUTTON_SX = {
  textAlign: 'left',
  borderRadius: '14px',
  width: '100%',
  height: '100%',
  display: 'block',
} as const;

function CosmeticItemCardBody(p: {
  readonly item: CosmeticCatalogItem;
  readonly isOwned: boolean;
  readonly equipped: boolean;
}): ReactNode {
  const { t } = useTranslation();
  const rarityColor =
    p.item.rarity === 'legendary' ? 'warning' : p.item.rarity === 'rare' ? 'info' : 'default';
  return (
    <Stack spacing={0.75} alignItems="center" textAlign="center">
      <Box
        component="img"
        src={getCosmeticArtUrl(p.item.asset)}
        alt={t(p.item.nameKey)}
        sx={{ width: 48, height: 48, objectFit: 'contain' }}
      />
      <Typography variant="body2" fontWeight={800} sx={{ lineHeight: 1.2 }}>
        {t(p.item.nameKey)}
      </Typography>
      <Chip size="small" color={rarityColor} label={t(`cosmetics.rarities.${p.item.rarity}`)} />
      <CosmeticStatusChip source={p.item.source} isOwned={p.isOwned} equipped={p.equipped} />
    </Stack>
  );
}

function CosmeticItemCard({
  item,
  isOwned,
  equipped,
  onSelect,
}: {
  readonly item: CosmeticCatalogItem;
  readonly isOwned: boolean;
  readonly equipped: boolean;
  readonly onSelect: () => void;
}): ReactNode {
  return (
    <ButtonBase
      onClick={onSelect}
      disabled={!isOwned}
      data-testid={`cosmetic-card-${item.id}`}
      data-owned={isOwned ? 'true' : 'false'}
      data-equipped={equipped ? 'true' : 'false'}
      sx={CARD_BUTTON_SX}
    >
      <Paper
        sx={{
          p: 1.5,
          borderRadius: '14px',
          height: '100%',
          opacity: isOwned ? 1 : 0.65,
          borderWidth: equipped ? 2 : 1,
          borderStyle: 'solid',
          borderColor: equipped ? 'primary.main' : 'divider',
        }}
      >
        <CosmeticItemCardBody item={item} isOwned={isOwned} equipped={equipped} />
      </Paper>
    </ButtonBase>
  );
}

export function CosmeticCollectionGrid({
  items,
  data,
  onToggle,
}: {
  readonly items: readonly CosmeticCatalogItem[];
  readonly data: CosmeticsData;
  readonly onToggle: (item: CosmeticCatalogItem) => void;
}): ReactNode {
  const { t } = useTranslation();
  if (items.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary" textAlign="center" py={3}>
        {t('cosmetics.emptyCategory')}
      </Typography>
    );
  }
  const sorted = [...items].sort((a, b) => Number(b.id in data.owned) - Number(a.id in data.owned));
  return (
    <Box
      sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.25 }}
      data-testid="cosmetic-collection-grid"
    >
      {sorted.map((item) => (
        <CosmeticItemCard
          key={item.id}
          item={item}
          isOwned={item.id in data.owned}
          equipped={isItemEquipped(data, item)}
          onSelect={() => onToggle(item)}
        />
      ))}
    </Box>
  );
}
