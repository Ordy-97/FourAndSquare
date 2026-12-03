import { useEffect, useRef, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { HUD_TIMINGS } from './hudConfig.js';
import { hudSxKeyframes } from './hudKeyframes.js';
import { ScoreBurstParticles } from './ScoreBurstParticles.js';

export interface ScoreBurstEffectProps {
  readonly score: number;
  readonly isHuman: boolean;
  readonly testIdPrefix?: string;
}

function useScoreBurst(score: number, isHuman: boolean) {
  const prevScoreRef = useRef(score);
  const [isBursting, setIsBursting] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    if (score > prevScoreRef.current && isHuman) {
      setIsBursting(true);
      setBurstKey((k) => k + 1);
      const timer = setTimeout(() => setIsBursting(false), HUD_TIMINGS.burstDurationMs);
      prevScoreRef.current = score;
      return () => clearTimeout(timer);
    }
    prevScoreRef.current = score;
    return undefined;
  }, [score, isHuman]);

  return { isBursting, burstKey };
}

export function ScoreBurstEffect({
  score,
  isHuman,
  testIdPrefix = 'salon-hud',
}: ScoreBurstEffectProps): ReactNode {
  const { isBursting, burstKey } = useScoreBurst(score, isHuman);
  const bounceSx =
    isHuman && isBursting
      ? { animation: `hudElasticScore ${HUD_TIMINGS.bounceDurationMs}ms ease-out` }
      : undefined;

  return (
    <Box sx={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
      {isHuman && isBursting && <ScoreBurstParticles key={burstKey} />}
      <Typography
        variant="h6"
        sx={{
          fontWeight: 900,
          lineHeight: 1,
          ...bounceSx,
          ...hudSxKeyframes.elasticScore,
          '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
        }}
        data-testid={`${testIdPrefix}-player-score`}
      >
        {score}
      </Typography>
    </Box>
  );
}
