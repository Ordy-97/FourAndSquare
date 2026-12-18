import type { ReactNode } from 'react';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import CardGiftcardOutlinedIcon from '@mui/icons-material/CardGiftcardOutlined';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';

const PROFILE_BTN_SX = {
  color: 'primary.main',
  minWidth: 40,
  minHeight: 40,
  borderRadius: '10px',
} as const;

export function MapProfileSidebarItem(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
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
        <CardGiftcardOutlinedIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  );
}
