import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import StarIcon from '@mui/icons-material/Star';
import { useTranslation } from 'react-i18next';
import type { LevelRecord } from '../../economy/index.js';
import type { AdventureLevel } from '../model/types.js';

export interface PortalImprovableLevelsProps {
  readonly levels: readonly AdventureLevel[];
  readonly completedLevels?: Readonly<Record<string, LevelRecord>>;
  readonly onSelectLevel?: (level: AdventureLevel) => void;
}

const pillSx = {
  textTransform: 'none',
  py: 0.15,
  px: 0.8,
  fontSize: '0.7rem',
  minHeight: 24,
  borderRadius: 999,
  lineHeight: 1.2,
} as const;

function ImprovableLevelPill({
  level,
  stars,
  onSelect,
}: {
  readonly level: AdventureLevel;
  readonly stars: number;
  readonly onSelect: (level: AdventureLevel) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Button
      size="small"
      variant="outlined"
      color="primary"
      startIcon={<StarIcon sx={{ color: 'warning.main', fontSize: 13 }} />}
      onClick={() => onSelect(level)}
      data-testid={`improve-level-button-${level.number}`}
      sx={pillSx}
    >
      {t('adventure.portal.improveLevel', { number: level.number, stars })}
    </Button>
  );
}

export function PortalImprovableLevels(props: PortalImprovableLevelsProps): ReactNode {
  const { levels, completedLevels, onSelectLevel } = props;
  const { t } = useTranslation();

  if (!completedLevels || !onSelectLevel) return null;

  const improvable = levels.filter((lvl) => {
    const stars = completedLevels[String(lvl.number)]?.stars ?? 0;
    return stars === 1 || stars === 2;
  });

  if (improvable.length === 0) return null;

  return (
    <Box sx={{ mt: 1.25, pt: 1, borderTop: '1px dashed', borderColor: 'divider' }}>
      <Typography
        variant="caption"
        sx={{
          fontWeight: 700,
          color: 'text.secondary',
          display: 'block',
          mb: 0.5,
          fontSize: '0.7rem',
        }}
      >
        {t('adventure.portal.improvableTitle')}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 0.5 }}>
        {improvable.slice(-4).map((lvl) => (
          <ImprovableLevelPill
            key={lvl.id}
            level={lvl}
            stars={completedLevels[String(lvl.number)]?.stars ?? 0}
            onSelect={onSelectLevel}
          />
        ))}
      </Box>
    </Box>
  );
}
