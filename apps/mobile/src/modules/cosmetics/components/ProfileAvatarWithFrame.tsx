import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';
import { getArenaAvatarDataUri } from '../../arena/index.js';
import { findCatalogItem } from '../data/catalogLoader.js';
import { getCosmeticArtUrl } from '../data/cosmeticAssets.js';

const FRAME_BADGE_SX = {
  position: 'absolute',
  right: -4,
  bottom: -4,
  width: 24,
  height: 24,
  borderRadius: '50%',
  bgcolor: 'background.paper',
  border: '1px solid var(--mui-palette-divider)',
  p: 0.25,
} as const;

export function ProfileAvatarWithFrame({
  avatarSeed,
  frameId,
  displayName,
}: {
  readonly avatarSeed: string;
  readonly frameId: string | null;
  readonly displayName: string;
}): ReactNode {
  const { t } = useTranslation();
  const frameItem = frameId ? findCatalogItem(frameId) : undefined;
  return (
    <Box sx={{ position: 'relative', flexShrink: 0 }}>
      <Avatar
        src={getArenaAvatarDataUri(avatarSeed)}
        alt={displayName}
        sx={{
          width: 60,
          height: 60,
          border: frameItem ? '3px solid var(--mui-palette-primary-main)' : '2px solid',
          borderColor: frameItem ? 'primary.main' : 'divider',
        }}
      />
      {frameItem && (
        <Box
          component="img"
          src={getCosmeticArtUrl(frameItem.asset)}
          alt={t(frameItem.nameKey)}
          sx={FRAME_BADGE_SX}
        />
      )}
    </Box>
  );
}
