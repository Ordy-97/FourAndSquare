import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { getAvatarDataUri } from '../avatar/avatarService.js';
import { PlayerReplayBadge } from './PlayerReplayBadge.js';
import { ScoreBurstEffect } from './ScoreBurstEffect.js';
import { getActivePillSx, getInactivePillSx, scoreBoxSx } from './pillStyles.js';

export interface PlayerScorePillProps {
  readonly isP1: boolean;
  readonly isHuman: boolean;
  readonly name: string;
  readonly score: number;
  readonly isActive: boolean;
  readonly showReplay: boolean;
  readonly avatarSeed?: string;
  readonly statusText?: string | null;
  readonly testIdPrefix?: string;
  readonly compact?: boolean;
}

function PillAvatar({ seed, name }: { readonly seed: string; readonly name: string }): ReactNode {
  return (
    <Box
      component="img"
      src={getAvatarDataUri(seed)}
      alt={name}
      sx={{
        width: 22,
        height: 22,
        borderRadius: '50%',
        flexShrink: 0,
        border: '1.5px solid rgba(255, 255, 255, 0.7)',
        bgcolor: 'rgba(255, 255, 255, 0.15)',
      }}
    />
  );
}

const pillNameSx = {
  fontWeight: 800,
  lineHeight: 1.15,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
} as const;

const pillStatusSx = {
  display: 'block',
  fontSize: '0.62rem',
  lineHeight: 1.1,
  opacity: 0.92,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
} as const;

function PillIdentity(props: {
  readonly name: string;
  readonly avatarSeed?: string;
  readonly statusText?: string | null;
  readonly testIdPrefix: string;
  readonly sideKey: 'p1' | 'p2';
}): ReactNode {
  const { name, avatarSeed, statusText, testIdPrefix, sideKey } = props;
  return (
    <>
      {avatarSeed && <PillAvatar seed={avatarSeed} name={name} />}
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography variant="body2" sx={pillNameSx} data-testid={`${testIdPrefix}-${sideKey}-name`}>
          {name}
        </Typography>
        {statusText && (
          <Typography
            variant="caption"
            sx={pillStatusSx}
            data-testid={`${testIdPrefix}-${sideKey}-status`}
          >
            {statusText}
          </Typography>
        )}
      </Box>
    </>
  );
}

export function PlayerScorePill(props: PlayerScorePillProps): ReactNode {
  const {
    isP1,
    isHuman,
    name,
    score,
    isActive,
    showReplay,
    avatarSeed,
    statusText,
    testIdPrefix = 'salon-hud',
    compact = false,
  } = props;
  const sideKey = isP1 ? 'p1' : 'p2';
  const pillSx = isActive ? getActivePillSx(isP1, isHuman, compact) : getInactivePillSx(compact);

  return (
    <Box
      sx={pillSx}
      data-testid={`${testIdPrefix}-${sideKey}`}
      data-active={isActive ? 'true' : 'false'}
      data-thinking={statusText ? 'true' : undefined}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0, flex: 1, mr: 0.5 }}>
        <PillIdentity
          name={name}
          avatarSeed={avatarSeed}
          statusText={statusText}
          testIdPrefix={testIdPrefix}
          sideKey={sideKey}
        />
        {showReplay && <PlayerReplayBadge isHuman={isHuman} testIdPrefix={testIdPrefix} />}
      </Box>
      <Box sx={scoreBoxSx}>
        <ScoreBurstEffect score={score} isHuman={isHuman} testIdPrefix={testIdPrefix} />
      </Box>
    </Box>
  );
}
