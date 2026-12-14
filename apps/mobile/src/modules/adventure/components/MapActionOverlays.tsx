import type { ReactNode } from 'react';
import type { AdventureLevel } from '../model/types.js';
import { FloatingPlayButton } from './FloatingPlayButton.js';
import { LevelModal } from './LevelModal/index.js';
import { MapAnchorFab } from './MapAnchorFab.js';

export interface MapActionOverlaysProps {
  readonly isFarFromActive: boolean;
  readonly hideFloatingActions?: boolean;
  readonly direction: 'up' | 'down';
  readonly onScrollToActive: () => void;
  readonly activeLevel: AdventureLevel | null;
  readonly selectedLevel: AdventureLevel | null;
  readonly isLastLevelCompleted: boolean;
  readonly isObjectiveOpen: boolean;
  readonly lives: number;
  readonly onOpenObjective: (level: AdventureLevel) => void;
  readonly onCloseObjective: () => void;
  readonly onStartLevel: (level: AdventureLevel) => void;
  readonly onOpenLounge: () => void;
}

export function MapActionOverlays(props: MapActionOverlaysProps): ReactNode {
  const {
    isFarFromActive,
    hideFloatingActions = false,
    direction,
    onScrollToActive,
    activeLevel,
    selectedLevel,
    isLastLevelCompleted,
    isObjectiveOpen,
    lives,
    onOpenObjective,
    onCloseObjective,
    onStartLevel,
    onOpenLounge,
  } = props;

  return (
    <>
      <MapAnchorFab
        visible={!hideFloatingActions && isFarFromActive}
        direction={direction}
        onClick={onScrollToActive}
      />
      <FloatingPlayButton
        level={hideFloatingActions || isLastLevelCompleted ? null : activeLevel}
        onClick={() => {
          if (activeLevel) onOpenObjective(activeLevel);
        }}
      />
      <LevelModal
        level={selectedLevel}
        open={isObjectiveOpen}
        lives={lives}
        onClose={onCloseObjective}
        onStart={onStartLevel}
        onOpenLounge={onOpenLounge}
      />
    </>
  );
}
