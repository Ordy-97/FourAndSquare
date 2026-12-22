import type { ReactNode } from 'react';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { CosmeticAvatarFrame, useCosmeticsStore } from '../../cosmetics/index.js';

const PROFILE_BTN_SX = {
  color: 'primary.main',
  minWidth: 44,
  minHeight: 44,
  borderRadius: '10px',
  p: 0.5,
} as const;

export function MapProfileSidebarItem(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const equippedFrame = useCosmeticsStore((s) => s.data.equipped.frame);
  const avatarSeed = useCosmeticsStore((s) => s.data.equipped.avatar ?? 'fourandsquare');
  const displayName = t('cosmetics.defaultPlayerName');
  return (
    <Tooltip title={t('cosmetics.mapShortcutTooltip')} placement="left" arrow>
      <IconButton
        size="small"
        aria-label={t('cosmetics.openProfileAria')}
        onClick={(e) => {
          e.stopPropagation();
          void navigate('/profile');
        }}
        data-testid="map-profile-button"
        sx={PROFILE_BTN_SX}
      >
        <CosmeticAvatarFrame
          avatarSeed={avatarSeed}
          frameId={equippedFrame}
          displayName={displayName}
          size={30}
        />
      </IconButton>
    </Tooltip>
  );
}
