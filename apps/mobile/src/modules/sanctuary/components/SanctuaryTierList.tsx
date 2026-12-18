import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { ChapterSanctuary } from '../model/schema.js';
import { TierRow } from './SanctuaryTierRow.js';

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
