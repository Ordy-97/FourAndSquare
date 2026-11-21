import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import LockOpenOutlinedIcon from '@mui/icons-material/LockOpenOutlined';
import StarIcon from '@mui/icons-material/Star';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import { useTranslation } from 'react-i18next';
import type { LevelRecord } from '../../economy/index.js';
import type { AdventureLevel, Chapter } from '../model/types.js';
import { PortalImprovableLevels } from './PortalImprovableLevels.js';

export interface ChapterPortalProps {
  readonly chapter: Chapter;
  readonly isUnlocked: boolean;
  readonly totalStars: number;
  readonly coins: number;
  readonly completedLevels?: Readonly<Record<string, LevelRecord>>;
  readonly onBuy: (chapter: Chapter) => void;
  readonly onSelectLevel?: (level: AdventureLevel) => void;
  readonly improvableLevels?: readonly AdventureLevel[];
}

interface ActionButtonsProps {
  readonly totalStars: number;
  readonly starsNeeded: number;
  readonly coinsNeeded: number;
  readonly canAfford: boolean;
  readonly onBuy: () => void;
}

function PortalActionButtons(props: ActionButtonsProps): ReactNode {
  const { totalStars, starsNeeded, coinsNeeded, canAfford, onBuy } = props;
  const { t } = useTranslation();

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
      <Chip
        icon={<StarIcon sx={{ fontSize: 16 }} />}
        label={`${totalStars}/${starsNeeded}`}
        color={totalStars >= starsNeeded ? 'success' : 'default'}
        size="small"
        sx={{ fontWeight: 700, fontSize: '0.75rem', height: 28 }}
      />
      <Button
        size="small"
        variant="outlined"
        color="warning"
        startIcon={<MonetizationOnIcon sx={{ fontSize: 16 }} />}
        disabled={!canAfford}
        onClick={onBuy}
        data-testid="buy-chapter-button"
        sx={{
          textTransform: 'none',
          fontSize: '0.75rem',
          py: 0.25,
          px: 1,
          height: 28,
          whiteSpace: 'nowrap',
        }}
      >
        {t('adventure.portal.buyButton', { coins: coinsNeeded })}
      </Button>
    </Box>
  );
}

const cardSx = {
  p: 1.5,
  my: 1.5,
  mx: 'auto',
  maxWidth: 300,
  textAlign: 'center' as const,
  border: '1px solid',
  borderColor: 'warning.light',
  borderRadius: 2,
  bgcolor: 'background.paper',
};

function PortalLockedHeader({ chapterNumber }: { readonly chapterNumber: number }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.75, mb: 1 }}>
      <LockOutlinedIcon color="warning" sx={{ fontSize: 20 }} />
      <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.9rem' }}>
        {t('adventure.portal.title', { chapter: chapterNumber })}
      </Typography>
    </Box>
  );
}

function PortalLockedView(props: ChapterPortalProps): ReactNode {
  const { chapter, totalStars, coins, completedLevels, onBuy, onSelectLevel } = props;
  const req = chapter.unlockRequirement;
  const starsNeeded = req?.starsRequired ?? 0;
  const coinsNeeded = req?.coinsPrice ?? 0;

  return (
    <Card data-testid="chapter-portal-locked" sx={cardSx}>
      <PortalLockedHeader chapterNumber={chapter.number} />
      <PortalActionButtons
        totalStars={totalStars}
        starsNeeded={starsNeeded}
        coinsNeeded={coinsNeeded}
        canAfford={coins >= coinsNeeded}
        onBuy={() => onBuy(chapter)}
      />
      {totalStars < starsNeeded ? (
        <PortalImprovableLevels
          levels={props.improvableLevels ?? chapter.levels}
          completedLevels={completedLevels}
          onSelectLevel={onSelectLevel}
        />
      ) : null}
    </Card>
  );
}

export function ChapterPortal(props: ChapterPortalProps): ReactNode {
  const { t } = useTranslation();
  if (!props.chapter.unlockRequirement) return null;
  if (props.isUnlocked) {
    return (
      <Box
        sx={{ display: 'flex', justifyContent: 'center', my: 2 }}
        data-testid="chapter-portal-unlocked"
      >
        <Chip
          icon={<LockOpenOutlinedIcon />}
          color="success"
          variant="outlined"
          label={t('adventure.portal.unlocked', { chapter: props.chapter.number })}
        />
      </Box>
    );
  }
  return <PortalLockedView {...props} />;
}
