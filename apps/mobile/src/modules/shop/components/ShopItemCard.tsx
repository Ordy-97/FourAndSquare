import type { ReactNode } from 'react';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import TollOutlinedIcon from '@mui/icons-material/TollOutlined';
import { useTranslation } from 'react-i18next';
import type { ShopItemConfig } from '../config/index.js';
import { isPurchaseDisabled } from '../services/index.js';
import { ShopItemIcon } from './ShopItemIcon.js';

export interface ShopItemCardProps {
  readonly item: ShopItemConfig;
  readonly walletCoins: number;
  readonly currentLives: number;
  readonly ownedCount: number | null;
  readonly onPurchase: (item: ShopItemConfig) => void;
  readonly isPurchasing?: boolean;
}

function ShopItemBadge({ item }: { readonly item: ShopItemConfig }): ReactNode {
  return (
    <Badge
      badgeContent={item.count > 1 ? `×${item.count}` : 0}
      color="secondary"
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
    >
      <Box
        sx={{
          width: 44,
          height: 44,
          borderRadius: 2,
          bgcolor: 'action.hover',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'primary.main',
        }}
      >
        <ShopItemIcon name={item.icon} fontSize="medium" />
      </Box>
    </Badge>
  );
}

function ShopItemDetails({
  item,
  ownedCount,
}: {
  readonly item: ShopItemConfig;
  readonly ownedCount: number | null;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography variant="subtitle2" fontWeight={700} noWrap>
          {t(item.titleKey)}
        </Typography>
        {item.discountPercent && (
          <Chip
            label={`−${item.discountPercent}%`}
            size="small"
            color="error"
            sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700 }}
          />
        )}
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
        {t(item.descriptionKey)}
      </Typography>
      {ownedCount !== null && (
        <Typography
          variant="caption"
          data-testid={`shop-owned-${item.id}`}
          sx={{ fontWeight: 600, color: 'primary.main', display: 'block', mt: 0.25 }}
        >
          {t('shop.owned', { count: ownedCount })}
        </Typography>
      )}
    </Box>
  );
}

function ShopItemBuyButton({
  item,
  disabled,
  onPurchase,
}: {
  readonly item: ShopItemConfig;
  readonly disabled: boolean;
  readonly onPurchase: (item: ShopItemConfig) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Button
      variant="contained"
      color="primary"
      size="small"
      disabled={disabled}
      onClick={() => onPurchase(item)}
      data-testid={`shop-buy-${item.id}`}
      aria-label={`${t(item.titleKey)} ${item.cost}`}
      startIcon={<TollOutlinedIcon sx={{ fontSize: 16 }} />}
      sx={{
        minHeight: 44,
        minWidth: 76,
        borderRadius: '50px',
        fontWeight: 700,
        whiteSpace: 'nowrap',
        px: 1.5,
      }}
    >
      {item.cost}
    </Button>
  );
}

export function ShopItemCard({
  item,
  walletCoins,
  currentLives,
  ownedCount,
  onPurchase,
  isPurchasing = false,
}: ShopItemCardProps): ReactNode {
  const disabled = isPurchaseDisabled(item, walletCoins, currentLives) || isPurchasing;

  return (
    <Card
      variant="outlined"
      data-testid={`shop-card-${item.id}`}
      sx={{
        p: 1.5,
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        borderRadius: 3,
        bgcolor: 'background.paper',
      }}
    >
      <ShopItemBadge item={item} />
      <ShopItemDetails item={item} ownedCount={ownedCount} />
      <ShopItemBuyButton item={item} disabled={disabled} onPurchase={onPurchase} />
    </Card>
  );
}
