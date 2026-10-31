import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { Point, VisualAid } from '@fourandsquare/game-core';
import type { BoardLayout } from '../geometry/index.js';
import { pointToPixel } from '../geometry/index.js';

interface BoardTourAnchorsProps {
  readonly aids?: readonly VisualAid[];
  readonly hintPoint?: Point | null;
  readonly layout: BoardLayout;
}

interface Bounds {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

function computeAidsBounds(aids: readonly VisualAid[], layout: BoardLayout): Bounds | null {
  if (aids.length === 0) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const [p1, p2] of aids) {
    const pt1 = pointToPixel(p1, layout);
    const pt2 = pointToPixel(p2, layout);
    minX = Math.min(minX, pt1.x, pt2.x);
    maxX = Math.max(maxX, pt1.x, pt2.x);
    minY = Math.min(minY, pt1.y, pt2.y);
    maxY = Math.max(maxY, pt1.y, pt2.y);
  }

  const pad = 16;
  return {
    left: Math.max(0, minX - pad),
    top: Math.max(0, minY - pad),
    width: Math.max(48, maxX - minX + pad * 2),
    height: Math.max(48, maxY - minY + pad * 2),
  };
}

function computeHintBounds(
  hintPoint: Point | null | undefined,
  layout: BoardLayout,
): Bounds | null {
  if (!hintPoint) return null;
  const pix = pointToPixel(hintPoint, layout);
  const size = 48;
  return {
    left: pix.x - size / 2,
    top: pix.y - size / 2,
    width: size,
    height: size,
  };
}

export function BoardTourAnchors({
  aids = [],
  hintPoint,
  layout,
}: BoardTourAnchorsProps): ReactNode {
  const aidsBounds = computeAidsBounds(aids, layout);
  const hintBounds = computeHintBounds(hintPoint, layout);

  return (
    <>
      {aidsBounds && (
        <Box
          data-tour="step-2"
          sx={{
            position: 'absolute',
            left: aidsBounds.left,
            top: aidsBounds.top,
            width: aidsBounds.width,
            height: aidsBounds.height,
            pointerEvents: 'none',
            borderRadius: 1,
          }}
        />
      )}
      {hintBounds && (
        <Box
          data-tour="step-3"
          sx={{
            position: 'absolute',
            left: hintBounds.left,
            top: hintBounds.top,
            width: hintBounds.width,
            height: hintBounds.height,
            pointerEvents: 'none',
            borderRadius: '50%',
          }}
        />
      )}
    </>
  );
}
