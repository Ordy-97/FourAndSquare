import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import BrushOutlinedIcon from '@mui/icons-material/BrushOutlined';
import EmojiEmotionsOutlinedIcon from '@mui/icons-material/EmojiEmotionsOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import { useTranslation } from 'react-i18next';
import { MAX_EQUIPPED_BADGES } from '../config/cosmeticsConfig.js';
import { findCatalogItem } from '../data/catalogLoader.js';
import { getCosmeticArtUrl } from '../data/cosmeticAssets.js';
import type { EquippedCosmetics } from '../model/schema.js';
import styles from './ProfileCard.module.scss';

function BadgeSocket({ badgeId }: { readonly badgeId?: string }): ReactNode {
  const { t } = useTranslation();
  const item = badgeId ? findCatalogItem(badgeId) : undefined;
  if (!item) {
    return (
      <Box className={`${styles.badgeSocket} ${styles.badgeSocketEmpty}`}>
        <WorkspacePremiumOutlinedIcon sx={{ fontSize: 18, color: 'text.disabled' }} />
        <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.62rem' }}>
          {t('cosmetics.none')}
        </Typography>
      </Box>
    );
  }
  return (
    <Box className={styles.badgeSocket} data-testid={`profile-badge-${item.id}`}>
      <Box
        component="img"
        src={getCosmeticArtUrl(item.asset)}
        alt={t(item.nameKey)}
        sx={{ width: 28, height: 28, objectFit: 'contain' }}
      />
      <Typography
        variant="caption"
        fontWeight={800}
        sx={{ fontSize: '0.65rem', lineHeight: 1.15, wordBreak: 'break-word' }}
      >
        {t(item.nameKey)}
      </Typography>
    </Box>
  );
}

function SetupMiniSlot({
  label,
  itemId,
  fallbackIcon,
}: {
  readonly label: string;
  readonly itemId: string | null | undefined;
  readonly fallbackIcon: ReactNode;
}): ReactNode {
  const { t } = useTranslation();
  const item = itemId ? findCatalogItem(itemId) : undefined;
  return (
    <Box className={styles.setupSlot}>
      {item ? (
        <Box
          component="img"
          src={getCosmeticArtUrl(item.asset)}
          alt={t(item.nameKey)}
          sx={{ width: 24, height: 24, objectFit: 'contain', flexShrink: 0 }}
        />
      ) : (
        fallbackIcon
      )}
      <Box sx={{ minWidth: 0 }}>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ fontSize: '0.62rem', display: 'block' }}
        >
          {label}
        </Typography>
        <Typography variant="caption" fontWeight={800} noWrap sx={{ display: 'block' }}>
          {item ? t(item.nameKey) : t('cosmetics.defaultLabel')}
        </Typography>
      </Box>
    </Box>
  );
}

export function ProfileLoadoutTray({
  equipped,
}: {
  readonly equipped: EquippedCosmetics;
}): ReactNode {
  const { t } = useTranslation();
  const slots = Array.from({ length: MAX_EQUIPPED_BADGES }, (_, i) => equipped.badges[i]);
  const activeMascotId = equipped.mascot[equipped.mascot.length - 1] ?? null;

  return (
    <Box className={styles.loadoutTray} data-testid="profile-loadout-tray">
      <Typography variant="caption" fontWeight={800} color="text.secondary">
        {t('cosmetics.loadout.badgesTitle', { count: equipped.badges.length })}
      </Typography>
      <Box className={styles.badgeGrid}>
        {slots.map((id, idx) => (
          <BadgeSocket key={id ?? `empty-${idx}`} badgeId={id} />
        ))}
      </Box>
      <Box className={styles.setupGrid}>
        <SetupMiniSlot
          label={t('cosmetics.loadout.gridThemeLabel')}
          itemId={equipped.gridTheme}
          fallbackIcon={<BrushOutlinedIcon sx={{ fontSize: 20, color: 'text.secondary' }} />}
        />
        <SetupMiniSlot
          label={t('cosmetics.loadout.mascotLabel')}
          itemId={activeMascotId}
          fallbackIcon={
            <EmojiEmotionsOutlinedIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
          }
        />
      </Box>
    </Box>
  );
}
