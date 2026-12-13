import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import Filter2OutlinedIcon from '@mui/icons-material/Filter2Outlined';
import HourglassBottomOutlinedIcon from '@mui/icons-material/HourglassBottomOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import { FAT_SQUARES_TO_WIN, isSquareMatchingShape } from '@fourandsquare/game-core';
import { MaxSquaresProgress } from './MaxSquaresProgress.js';
import { SquaresRowProgress } from './SquaresRowProgress.js';
import type { ObjectiveProgressContext, ObjectiveRenderer, VisualObjectiveType } from './types.js';

function IconCounter({
  icon,
  label,
  testId,
}: {
  readonly icon: ReactNode;
  readonly label: string;
  readonly testId: string;
}): ReactNode {
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4 }} data-testid={testId}>
      {icon}
      <Typography variant="caption" sx={{ fontWeight: 700 }}>
        {label}
      </Typography>
    </Box>
  );
}

function renderCapture(ctx: ObjectiveProgressContext): ReactNode {
  const target =
    ctx.config.objective?.type === 'capture'
      ? ctx.config.objective.goldCount
      : (ctx.config.capture?.goldCount ?? 1);
  const current = ctx.gameState.capturedGold?.player1?.length ?? 0;
  return (
    <IconCounter
      icon={<AutoAwesomeIcon sx={{ fontSize: '0.95rem', color: 'warning.main' }} />}
      label={ctx.t('adventure.play.objectiveVisual.goldenCapture', { current, target })}
      testId="objective-capture-counter"
    />
  );
}

function resolveShapeLabel(
  ctx: ObjectiveProgressContext,
  shape: 'tilted' | 'size3',
  current: number,
  target: number,
): string {
  const hasExtraTotal = ctx.config.totalPoint > target;
  if (hasExtraTotal) {
    const key =
      shape === 'tilted'
        ? 'adventure.play.objectiveVisual.shapeTiltedWithTotal'
        : 'adventure.play.objectiveVisual.shapeSize3WithTotal';
    return ctx.t(key, { current, target, score: ctx.p1Squares, total: ctx.config.totalPoint });
  }
  const key =
    shape === 'tilted'
      ? 'adventure.play.objectiveVisual.shapeTilted'
      : 'adventure.play.objectiveVisual.shapeSize3';
  return ctx.t(key, { current, target });
}

function renderShape(ctx: ObjectiveProgressContext): ReactNode {
  const shapeObj = ctx.config.objective?.type === 'shape' ? ctx.config.objective : ctx.config.shape;
  const shape = shapeObj?.shape ?? 'tilted';
  const target = shapeObj?.count ?? 1;
  const current = ctx.gameState.completedSquares.filter(
    (sq) => sq.completedBy === 'player1' && isSquareMatchingShape(sq, shape),
  ).length;
  return (
    <IconCounter
      icon={<CategoryOutlinedIcon sx={{ fontSize: '0.95rem', color: 'primary.main' }} />}
      label={resolveShapeLabel(ctx, shape, current, target)}
      testId="objective-shape-counter"
    />
  );
}

function renderDoubleSquare(ctx: ObjectiveProgressContext): ReactNode {
  const obj =
    ctx.config.objective?.type === 'doubleSquare' ? ctx.config.objective : ctx.config.doubleSquare;
  const target = obj?.count ?? 1;
  const current = ctx.gameState.doubleSquareMoves?.player1 ?? 0;
  return (
    <IconCounter
      icon={<Filter2OutlinedIcon sx={{ fontSize: '0.95rem', color: 'primary.main' }} />}
      label={ctx.t('adventure.play.objectiveVisual.doubleSquare', { current, target })}
      testId="objective-double-counter"
    />
  );
}

function renderSurvive(ctx: ObjectiveProgressContext): ReactNode {
  const obj = ctx.config.objective?.type === 'survive' ? ctx.config.objective : ctx.config.survive;
  const target = obj?.turns ?? 1;
  return (
    <IconCounter
      icon={<HourglassBottomOutlinedIcon sx={{ fontSize: '0.95rem', color: 'primary.main' }} />}
      label={ctx.t('adventure.play.objectiveVisual.survive', {
        current: ctx.gameState.movesCount,
        target,
      })}
      testId="objective-survive-counter"
    />
  );
}

export const OBJECTIVE_PROGRESS_REGISTRY: Readonly<Record<VisualObjectiveType, ObjectiveRenderer>> =
  {
    targetScore: (ctx) => (
      <SquaresRowProgress
        current={ctx.p1Squares}
        target={ctx.config.totalPoint > 0 ? ctx.config.totalPoint : 1}
        goldSlots={ctx.goldSlots}
        hasPointToHit={Boolean(ctx.config.pointToHit)}
      />
    ),
    fat: (ctx) => (
      <SquaresRowProgress
        current={ctx.p1Squares}
        target={ctx.config.totalPoint > 0 ? ctx.config.totalPoint : FAT_SQUARES_TO_WIN}
        goldSlots={ctx.goldSlots}
        isFat
        fatLabel={ctx.t('adventure.play.objectiveVisual.fatBadge')}
      />
    ),
    maxSquares: (ctx) => <MaxSquaresProgress p1={ctx.p1Squares} p2={ctx.p2Squares} />,
    capture: renderCapture,
    shape: renderShape,
    doubleSquare: renderDoubleSquare,
    survive: renderSurvive,
    noConcede: (ctx) => (
      <IconCounter
        icon={<ShieldOutlinedIcon sx={{ fontSize: '0.95rem', color: 'primary.main' }} />}
        label={
          ctx.config.totalPoint > 0
            ? ctx.t('adventure.play.objectiveVisual.noConcede', {
                current: ctx.p1Squares,
                target: ctx.config.totalPoint,
              })
            : ctx.t('adventure.play.objectiveVisual.noConcedeBlock')
        }
        testId="objective-noconcede-counter"
      />
    ),
  };
