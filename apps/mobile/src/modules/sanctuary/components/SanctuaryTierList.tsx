import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import CheckIcon from '@mui/icons-material/Check';
import { useTranslation } from 'react-i18next';
import { findCatalogItem } from '../../cosmetics/index.js';
import type { ChapterSanctuary, SanctuaryTier } from '../model/schema.js';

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

function StepCircle({
  index,
  isBuilt,
  isCurrent,
}: {
  readonly index: number;
  readonly isBuilt: boolean;
  readonly isCurrent: boolean;
}): ReactNode {
  return (
    <Box
      sx={{
        width: 30,
        height: 30,
        flexShrink: 0,
        borderRadius: '50%',
        display: 'grid',
        placeItems: 'center',
        fontWeight: 800,
        fontSize: '13px',
        bgcolor: isBuilt
          ? 'success.light'
          : isCurrent
            ? 'primary.main'
            : 'action.disabledBackground',
        color: isBuilt ? 'success.dark' : isCurrent ? 'primary.contrastText' : 'text.secondary',
      }}
    >
      {isBuilt ? <CheckIcon sx={{ fontSize: 18 }} /> : index + 1}
    </Box>
  );
}

function TierStatusCell({
  tier,
  stones,
  isBuilt,
  isCurrent,
}: {
  readonly tier: SanctuaryTier;
  readonly stones: number;
  readonly isBuilt: boolean;
  readonly isCurrent: boolean;
}): ReactNode {
  const { t } = useTranslation();
  if (isBuilt)
    return (
      <Typography variant="caption" sx={{ fontWeight: 800, color: 'success.main' }}>
        {t('sanctuary.builtBadge')}
      </Typography>
    );
  if (!isCurrent)
    return (
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
        {t('sanctuary.tierCost', { cost: tier.cost })}
      </Typography>
    );
  const pct = Math.min(100, Math.round((stones / tier.cost) * 100));
  return (
    <Box>
      <Typography
        variant="caption"
        sx={{ fontWeight: 800, color: 'primary.main', display: 'block', mb: 0.4 }}
      >
        {t('sanctuary.stonesProgress', { current: stones, cost: tier.cost })}
      </Typography>
      <LinearProgress
        variant="determinate"
        value={pct}
        sx={{
          height: 6,
          borderRadius: '999px',
          bgcolor: 'action.hover',
          '& .MuiLinearProgress-bar': { bgcolor: 'festive.mango.main', borderRadius: '999px' },
        }}
      />
    </Box>
  );
}

function TierRow({
  tier,
  index,
  builtTiers,
  stones,
  accent,
}: {
  readonly tier: SanctuaryTier;
  readonly index: number;
  readonly builtTiers: number;
  readonly stones: number;
  readonly accent: string;
}): ReactNode {
  const { t } = useTranslation();
  const isBuilt = index < builtTiers;
  const isCurrent = index === builtTiers;
  return (
    <Box
      data-testid={`sanctuary-tier-row-${index + 1}`}
      data-state={isBuilt ? 'built' : isCurrent ? 'current' : 'locked'}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        px: 1.5,
        py: 1.25,
        borderRadius: '14px',
        bgcolor: 'background.paper',
        border: isCurrent ? `2px solid ${accent}` : '1px solid',
        borderColor: isCurrent ? accent : 'divider',
      }}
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

export function SanctuaryTierList({
  sanctuary,
  builtTiers,
  stones,
  colorKey,
}: {
  readonly sanctuary: ChapterSanctuary;
  readonly builtTiers: number;
  readonly stones: number;
  readonly colorKey: string;
}): ReactNode {
  const accent = `var(--mui-palette-chapters-${colorKey}-accent)`;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
      {sanctuary.tiers.map((tier, idx) => (
        <TierRow
          key={tier.nameKey}
          tier={tier}
          index={idx}
          builtTiers={builtTiers}
          stones={stones}
          accent={accent}
        />
      ))}
    </Box>
  );
}
