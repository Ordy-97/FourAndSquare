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
    <Box sx={{ mt: 2, pt: 1.5, borderTop: '1px dashed', borderColor: 'divider' }}>
      <Typography
        variant="caption"
        sx={{ fontWeight: 700, color: 'text.secondary', display: 'block', mb: 1 }}
      >
        {t('adventure.portal.improvableTitle')}
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
        {improvable.map((lvl) => {
          const stars = completedLevels[String(lvl.number)]?.stars ?? 0;
          return (
            <Button
              key={lvl.id}
              size="small"
              variant="outlined"
              color="primary"
              startIcon={<StarIcon sx={{ color: 'warning.main', fontSize: 16 }} />}
              onClick={() => onSelectLevel(lvl)}
              data-testid={`improve-level-button-${lvl.number}`}
              sx={{ textTransform: 'none', justifyContent: 'flex-start', py: 0.5 }}
            >
              {t('adventure.portal.improveLevel', { number: lvl.number, stars })}
            </Button>
          );
        })}
      </Box>
    </Box>
  );
}
