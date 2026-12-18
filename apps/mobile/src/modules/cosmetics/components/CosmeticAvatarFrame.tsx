import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';
import { getAvatarDataUri } from '../../../shared/ui/index.js';
import { findCatalogItem } from '../data/catalogLoader.js';
import { getCosmeticArtUrl } from '../data/cosmeticAssets.js';
import { resolveFrameAccentColor } from '../data/cosmeticThemes.js';

function FrameCrestBadge(p: {
  readonly asset: string;
  readonly alt: string;
  readonly ringColor: string;
  readonly badgeSize: number;
}): ReactNode {
  return (
    <Box
      component="img"
      src={getCosmeticArtUrl(p.asset)}
      alt={p.alt}
      data-testid="cosmetic-frame-crest"
      sx={{
        position: 'absolute',
        right: -3,
        bottom: -3,
        width: p.badgeSize,
        height: p.badgeSize,
        borderRadius: '50%',
        bgcolor: 'background.paper',
        border: `1.5px solid ${p.ringColor}`,
        p: '1px',
      }}
    />
  );
}

export function CosmeticAvatarFrame({
  avatarSeed,
  frameId,
  displayName,
  size = 44,
}: {
  readonly avatarSeed: string;
  readonly frameId?: string | null;
  readonly displayName: string;
  readonly size?: number;
}): ReactNode {
  const { t } = useTranslation();
  const frameItem = frameId ? findCatalogItem(frameId) : undefined;
  const ringColor = resolveFrameAccentColor(frameId);
  const badgeSize = Math.max(15, Math.round(size * 0.38));

  return (
    <Box sx={{ position: 'relative', flexShrink: 0, display: 'inline-flex' }}>
      <Avatar
        src={getAvatarDataUri(avatarSeed)}
        alt={displayName}
        sx={{
          width: size,
          height: size,
          border: frameItem ? `3px solid ${ringColor}` : '2px solid',
          borderColor: frameItem ? ringColor : 'divider',
          boxShadow: frameItem ? '0 0 0 2px var(--mui-palette-background-paper)' : 'none',
        }}
      />
      {frameItem && (
        <FrameCrestBadge
          asset={frameItem.asset}
          alt={t(frameItem.nameKey)}
          ringColor={ringColor}
          badgeSize={badgeSize}
        />
      )}
    </Box>
  );
}
