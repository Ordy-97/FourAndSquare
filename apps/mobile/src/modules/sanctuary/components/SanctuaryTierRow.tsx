import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { findCatalogItem } from '../../cosmetics/index.js';
import type { SanctuaryTier } from '../model/schema.js';
import { StepCircle, TierStatusCell } from './SanctuaryTierRowParts.js';

export interface TierRowProps {
  readonly tier: SanctuaryTier;
  readonly index: number;
  readonly builtTiers: number;
  readonly stones: number;
  readonly accent: string;
}

function formatRewardText(
  rewardId: string,
  secondaryRewardId: string | undefined,
  t: (key: string, opts?: Record<string, unknown>) => string,
): string {
  const formatOne = (id: string) => {
    const item = findCatalogItem(id);
    return item ? t(`cosmetics.typeLabels.${item.type}`, { name: t(item.nameKey) }) : id;
  };
  const main = formatOne(rewardId);
  return secondaryRewardId ? `${main} · ${formatOne(secondaryRewardId)}` : main;
}

function buildRowSx(isCurrent: boolean, accent: string) {
  return {
    display: 'flex',
    alignItems: 'center',
    gap: 1.5,
    px: 1.5,
    py: 1.25,
    borderRadius: '14px',
    bgcolor: 'background.paper',
    border: isCurrent ? `2px solid ${accent}` : '1px solid',
    borderColor: isCurrent ? accent : 'divider',
  } as const;
}

export function TierRow(props: TierRowProps): ReactNode {
  const { tier, index, builtTiers, stones, accent } = props;
  const { t } = useTranslation();
  const isBuilt = index < builtTiers;
  const isCurrent = index === builtTiers;
  return (
    <Box
      data-testid={`sanctuary-tier-row-${index + 1}`}
      data-state={isBuilt ? 'built' : isCurrent ? 'current' : 'locked'}
      sx={buildRowSx(isCurrent, accent)}
    >
      <StepCircle index={index} isBuilt={isBuilt} isCurrent={isCurrent} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
          {t(tier.nameKey)}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', lineHeight: 1.3 }}
        >
          {formatRewardText(tier.rewardId, tier.secondaryRewardId, t)}
        </Typography>
      </Box>
      <Box sx={{ flexShrink: 0, textAlign: 'right', minWidth: 82 }}>
        <TierStatusCell tier={tier} stones={stones} isBuilt={isBuilt} isCurrent={isCurrent} />
      </Box>
    </Box>
  );
}
