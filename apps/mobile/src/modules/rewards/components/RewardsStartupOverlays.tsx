import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { useRewardsStartupSequence } from '../hooks/useRewardsStartupSequence.js';
import { ChestReadyModal } from './ChestReadyModal.js';
import { DailyGiftModal } from './DailyGiftModal.js';

export interface RewardsStartupOverlaysProps {
  readonly enabled: boolean;
  readonly dailyGiftDoubleVideoSlot?: ReactNode;
}

export function RewardsStartupOverlays({
  enabled,
  dailyGiftDoubleVideoSlot,
}: RewardsStartupOverlaysProps): ReactNode {
  const navigate = useNavigate();
  const seq = useRewardsStartupSequence(enabled);

  return (
    <>
      <DailyGiftModal
        open={seq.step === 'dailyGift'}
        onClose={seq.dismissDailyGift}
        doubleVideoSlot={dailyGiftDoubleVideoSlot}
      />
      <ChestReadyModal
        open={seq.step === 'chestReady'}
        chest={seq.readyChest}
        nextOpening={seq.nextOpening}
        onOpenChest={(chestId) => {
          seq.dismissChestReady(chestId);
          void navigate(`/rewards/open/${chestId}`);
        }}
        onLater={seq.dismissChestReady}
      />
    </>
  );
}
