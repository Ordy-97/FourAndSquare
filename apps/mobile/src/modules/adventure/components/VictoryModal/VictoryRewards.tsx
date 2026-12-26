import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import type { BonusId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { RewardedAdButton } from '../../../ads/index.js';
import type { VictoryRewardContext } from '../../../economy/index.js';
import { getBonusIcon, getBonusNameKey } from '../../services/bonusUi.js';
import { useResultSequenceStore } from '../../store/resultSequenceStore.js';
import { CoinsTile, StonesTile, XpTile } from './VictoryRewardTiles.js';

export interface VictoryRewardsProps {
  readonly xp?: number;
  readonly coins?: number;
  readonly baseCoins?: number;
  readonly stonesGained?: number;
  readonly bonusesOffered?: readonly { readonly id: BonusId; readonly count: number }[];
  readonly disableCoinsCountUp?: boolean;
  readonly levelId?: string;
  readonly resultId?: string;
  readonly victoryRewardContext?: VictoryRewardContext;
  readonly isRewardSequenceReady?: boolean;
}

function OfferedBonusChips({
  bonuses,
}: {
  readonly bonuses?: readonly { readonly id: BonusId; readonly count: number }[];
}): ReactNode {
  const { t } = useTranslation();
  if (!bonuses?.length) return null;
  return (
    <Box sx={{ display: 'flex', gap: 0.75, justifyContent: 'center', flexWrap: 'wrap', mt: 0.75 }}>
      {bonuses.map((b) => (
        <Chip
          key={b.id}
          data-testid={`result-bonus-${b.id}-chip`}
          icon={<Box sx={{ display: 'flex', ml: 0.5 }}>{getBonusIcon(b.id, 'small')}</Box>}
          label={`+${b.count} ${t(getBonusNameKey(b.id))}`}
          color="secondary"
          variant="filled"
          size="small"
        />
      ))}
    </Box>
  );
}

function RewardTilesRow(p: {
  readonly xp: number;
  readonly coins: number;
  readonly stonesGained: number;
  readonly disableCoinsCountUp?: boolean;
  readonly animateUpgrade?: boolean;
}): ReactNode {
  if (p.coins <= 0 && p.xp <= 0 && p.stonesGained <= 0) return null;
  return (
    <Box
      data-testid="result-rewards-row"
      sx={{ display: 'flex', gap: 0.75, justifyContent: 'center' }}
    >
      {p.coins > 0 && (
        <CoinsTile
          coins={p.coins}
          disableCountUp={p.disableCoinsCountUp}
          animateUpgrade={p.animateUpgrade}
        />
      )}
      {p.xp > 0 && <XpTile xp={p.xp} />}
      {p.stonesGained > 0 && <StonesTile stonesGained={p.stonesGained} />}
    </Box>
  );
}

function DoubleCoinsButton(p: {
  readonly props: VictoryRewardsProps;
  readonly baseCoins: number;
  readonly onApplied: (coinsAdded: number) => void;
}): ReactNode {
  const ready = p.props.isRewardSequenceReady ?? true;
  if (!ready || p.baseCoins <= 0 || !p.props.resultId || !p.props.victoryRewardContext) return null;
  return (
    <RewardedAdButton
      kind="doubleCoins"
      placement="victory_modal"
      levelId={p.props.levelId}
      resultId={p.props.resultId}
      victoryContext={p.props.victoryRewardContext}
      fullWidth
      borderRadius="50px"
      sx={{ mt: 1 }}
      onRewarded={(outcome) => {
        if (outcome.coinsAdded > 0) p.onApplied(outcome.coinsAdded);
      }}
    />
  );
}

function applyDoubledCoins(
  coinsAdded: number,
  disableCoinsCountUp: boolean | undefined,
  addLocal: (delta: number) => void,
): void {
  const seq = useResultSequenceStore.getState();
  if (seq.phase === 'ready' && seq.context?.isVictory && disableCoinsCountUp) {
    seq.dispatch({ type: 'ADD_DOUBLED_COINS', coinsAdded });
  } else {
    addLocal(coinsAdded);
  }
}

function hasAnyReward(coins: number, xp: number, stones: number, bonusCount: number): boolean {
  return coins > 0 || xp > 0 || stones > 0 || bonusCount > 0;
}

export function VictoryRewards(props: VictoryRewardsProps): ReactNode {
  const [localExtra, setLocalExtra] = useState(0);
  const [didDouble, setDidDouble] = useState(false);
  useEffect(() => {
    setLocalExtra(0);
    setDidDouble(false);
  }, [props.resultId]);

  const displayedCoins = (props.coins ?? 0) + localExtra;
  const baseCoins = props.baseCoins ?? props.coins ?? 0;
  const xp = props.xp ?? 0;
  const stones = props.stonesGained ?? 0;
  if (!hasAnyReward(displayedCoins, xp, stones, props.bonusesOffered?.length ?? 0)) return null;

  return (
    <Box sx={{ mb: 1.25 }}>
      <RewardTilesRow
        xp={xp}
        coins={displayedCoins}
        stonesGained={stones}
        disableCoinsCountUp={props.disableCoinsCountUp}
        animateUpgrade={didDouble}
      />
      <DoubleCoinsButton
        props={props}
        baseCoins={baseCoins}
        onApplied={(added) => {
          setDidDouble(true);
          applyDoubledCoins(added, props.disableCoinsCountUp, (d) => setLocalExtra((v) => v + d));
        }}
      />
      <OfferedBonusChips bonuses={props.bonusesOffered} />
    </Box>
  );
}
