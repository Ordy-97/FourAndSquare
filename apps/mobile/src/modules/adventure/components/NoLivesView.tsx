import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import { useTranslation } from 'react-i18next';
import { RewardedAdButton } from '../../ads/index.js';

const HEADER_ROW_SX = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 1,
  color: 'error.main',
  mb: 0.5,
} as const;

export interface NoLivesViewProps {
  readonly countdown: string | null;
  readonly onOpenLounge: () => void;
  readonly buttonBorderRadius?: string | number;
  readonly levelId?: string;
}

export function NoLivesView({
  countdown,
  onOpenLounge,
  buttonBorderRadius = '50px',
  levelId,
}: NoLivesViewProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ mt: 2, textAlign: 'center' }} data-testid="no-lives-container">
      <Box sx={HEADER_ROW_SX}>
        <FavoriteBorderIcon fontSize="small" />
        <Typography variant="body2" sx={{ fontWeight: 700 }}>
          {t('adventure.drawer.noLives')}
        </Typography>
      </Box>
      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5 }}>
        {t('adventure.drawer.nextLifeIn', { time: countdown ?? '--:--' })}
      </Typography>
      <RewardedAdButton
        kind="life"
        placement="no_lives"
        levelId={levelId}
        fullWidth
        borderRadius={buttonBorderRadius}
        sx={{ mb: 1 }}
      />
      <Button
        variant="outlined"
        color="primary"
        fullWidth
        startIcon={<GroupsOutlinedIcon />}
        onClick={onOpenLounge}
        data-testid="free-lounge-button"
        sx={{ borderRadius: buttonBorderRadius, height: 48, fontWeight: 700 }}
      >
        {t('adventure.drawer.freeLoungeButton')}
      </Button>
    </Box>
  );
}
