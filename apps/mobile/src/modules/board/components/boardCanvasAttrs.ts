import type { Point } from '@fourandsquare/game-core';
import type { BoardAnimation } from '../animations/index.js';
import { resolveTacticalLabelText } from '../draw/index.js';

function getActiveComboText(animations?: readonly BoardAnimation[]): string | undefined {
  if (!animations) return undefined;
  const now = Date.now();
  const combo = animations.find(
    (a): a is Extract<BoardAnimation, { type: 'combo_indicator' }> =>
      a.type === 'combo_indicator' && now < a.startMs + a.durationMs,
  );
  return combo ? `Combo x${combo.count}` : undefined;
}

function getActiveTacticalText(
  animations?: readonly BoardAnimation[],
  hasCombo?: boolean,
): string | undefined {
  if (!animations || hasCombo) return undefined;
  const now = Date.now();
  const tactical = animations.find(
    (a): a is Extract<BoardAnimation, { type: 'tactical_label' }> =>
      a.type === 'tactical_label' && now < a.startMs + a.durationMs,
  );
  return tactical ? resolveTacticalLabelText(tactical.labelType) : undefined;
}

function getActiveSquareSizeText(animations?: readonly BoardAnimation[]): string | undefined {
  if (!animations) return undefined;
  const now = Date.now();
  const sizeAnim = animations.find(
    (a): a is Extract<BoardAnimation, { type: 'square_size_label' }> =>
      a.type === 'square_size_label' && now < a.startMs + a.durationMs,
  );
  return sizeAnim ? `${sizeAnim.square.size}×${sizeAnim.square.size}` : undefined;
}

function getActiveReaction(animations?: readonly BoardAnimation[]) {
  if (!animations) return undefined;
  const now = Date.now();
  for (let i = animations.length - 1; i >= 0; i -= 1) {
    const a = animations[i];
    if (a && a.type === 'reaction_label' && now < a.startMs + a.durationMs) return a;
  }
  return undefined;
}

function formatPointListAttr(points?: readonly Point[] | null): string | undefined {
  if (!points || points.length === 0) return undefined;
  return points.map((p) => `${p.row},${p.col}`).join(';');
}

export function resolveCanvasAttrs(props: {
  readonly animations?: readonly BoardAnimation[];
  readonly hintPoint?: Point | null;
  readonly hintSquare?: readonly Point[] | null;
  readonly pulsingCells?: readonly Point[];
  readonly pendingPoints?: readonly Point[];
  readonly lastAiMove?: Point | null;
}) {
  const comboText = getActiveComboText(props.animations);
  const reaction = getActiveReaction(props.animations);
  return {
    comboText,
    squareSizeText: getActiveSquareSizeText(props.animations),
    tacticalText: getActiveTacticalText(props.animations, Boolean(comboText)),
    reactionKind: reaction?.kind,
    reactionLabel: reaction?.text,
    hintCoord: props.hintPoint ? `${props.hintPoint.row},${props.hintPoint.col}` : undefined,
    hintSquareAttr: formatPointListAttr(props.hintSquare),
    pulsingAttr: formatPointListAttr(props.pulsingCells),
    pendingAttr: formatPointListAttr(props.pendingPoints),
    lastAiMoveAttr: props.lastAiMove
      ? `${props.lastAiMove.row},${props.lastAiMove.col}`
      : undefined,
  };
}
