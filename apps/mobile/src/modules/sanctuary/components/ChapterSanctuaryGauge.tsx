import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { ChapterSanctuary as ChapterSanctuaryModel } from '../model/schema.js';

function GaugeBar({
  pct,
  accent,
  border,
}: {
  readonly pct: number;
  readonly accent: string;
  readonly border: string;
}): ReactNode {
  return (
    <Box sx={{ width: 26, height: 6, borderRadius: '999px', bgcolor: border, overflow: 'hidden' }}>
      <Box
        sx={{
          height: '100%',
          width: `${pct}%`,
          borderRadius: '999px',
          bgcolor: accent,
          transition: 'width 550ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />
    </Box>
  );
}

function GaugeSegments(opts: {
  readonly builtTiers: number;
  readonly stones: number;
  readonly nextTierCost: number;
  readonly accent: string;
  readonly border: string;
}): ReactNode {
  const { builtTiers, stones, nextTierCost, accent, border } = opts;
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
      {[0, 1, 2, 3].map((idx) => {
        const pct =
          idx < builtTiers
            ? 100
            : idx === builtTiers && nextTierCost > 0
              ? Math.min(100, Math.round((stones / nextTierCost) * 100))
              : 0;
        return <GaugeBar key={idx} pct={pct} accent={accent} border={border} />;
      })}
    </Box>
  );
}

export function SanctuaryGauge({
  builtTiers,
  stones = 0,
  nextTierCost = 0,
  tierLabel,
  accent,
  border,
  chapterNumber,
}: {
  readonly builtTiers: number;
  readonly stones?: number;
  readonly nextTierCost?: number;
  readonly tierLabel: string;
  readonly accent: string;
  readonly border: string;
  readonly chapterNumber: number;
}): ReactNode {
  return (
    <Box
      data-testid={`chapter-sanctuary-gauge-${chapterNumber}`}
      sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.75 }}
    >
      <GaugeSegments
        builtTiers={builtTiers}
        stones={stones}
        nextTierCost={nextTierCost}
        accent={accent}
        border={border}
      />
      <Typography
        variant="caption"
        sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '12px' }}
      >
        {tierLabel}
      </Typography>
    </Box>
  );
}

function formatTierSuffix(
  builtTiers: number,
  stones: number,
  nextCost: number,
  t: (k: string, o?: Record<string, unknown>) => string,
): string {
  if (stones <= 0) return '';
  if (builtTiers >= 4) return ` · ${t('sanctuary.surplusInline', { count: stones })}`;
  return nextCost > 0 ? ` · ${stones}/${nextCost}` : '';
}

export function formatChapterTierMeta(
  opts: {
    readonly sanctuary: ChapterSanctuaryModel;
    readonly builtTiers: number;
    readonly stones?: number;
  },
  t: (k: string, o?: Record<string, unknown>) => string,
) {
  const tierObj = opts.builtTiers > 0 ? opts.sanctuary.tiers[opts.builtTiers - 1] : null;
  const stones = opts.stones ?? 0;
  const nextCost = opts.builtTiers < 4 ? (opts.sanctuary.tiers[opts.builtTiers]?.cost ?? 0) : 0;
  const baseLabel = `${tierObj ? t(tierObj.nameKey) : t('sanctuary.ruinState')} · ${t('sanctuary.tierProgress', { tier: opts.builtTiers })}`;
  const suffix = formatTierSuffix(opts.builtTiers, stones, nextCost, t);
  return { stones, nextCost, tierLabel: `${baseLabel}${suffix}` };
}
