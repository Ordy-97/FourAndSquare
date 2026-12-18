import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import type { AdventureLevel, LevelNodePosition } from '../model/types.js';
import { PawnMarker } from './PawnMarker.js';
import styles from './LevelNode.module.scss';

export interface LevelNodeProps {
  readonly level: AdventureLevel;
  readonly position: LevelNodePosition;
  readonly isUnlocked: boolean;
  readonly isActive: boolean;
  readonly stars: number;
  readonly onSelect: (level: AdventureLevel) => void;
  readonly isLastLevel?: boolean;
  readonly isPressed?: boolean;
}

function LevelStars({
  stars,
  levelNumber,
}: {
  readonly stars: number;
  readonly levelNumber: number;
}): ReactNode {
  return (
    <Box
      className={styles.starRow}
      data-testid="level-stars-row"
      data-test-rating={`star-rating-${levelNumber}`}
    >
      <Box sx={{ display: 'flex', gap: 0.25 }} data-testid={`star-rating-${levelNumber}`}>
        {[1, 2, 3].map((starIdx) =>
          starIdx <= stars ? (
            <StarIcon
              key={starIdx}
              sx={{ fontSize: 16 }}
              className={styles.starFilled}
              data-testid="star-filled"
            />
          ) : (
            <StarBorderIcon
              key={starIdx}
              sx={{ fontSize: 16 }}
              className={styles.starEmpty}
              data-testid="star-empty"
            />
          ),
        )}
      </Box>
    </Box>
  );
}

function LevelButtonContent({
  isUnlocked,
  isLastLevel,
  levelNumber,
}: {
  readonly isUnlocked: boolean;
  readonly isLastLevel: boolean;
  readonly levelNumber: number;
}): ReactNode {
  if (!isUnlocked) {
    return <LockOutlinedIcon fontSize="small" data-testid={`lock-icon-${levelNumber}`} />;
  }
  if (isLastLevel) {
    return <EmojiEventsIcon fontSize="medium" data-testid={`trophy-icon-${levelNumber}`} />;
  }
  return (
    <Typography variant="body1" sx={{ fontWeight: 800 }}>
      {levelNumber}
    </Typography>
  );
}

interface NodeClassOptions {
  readonly isUnlocked: boolean;
  readonly isActive: boolean;
  readonly stars: number;
  readonly isLastLevel: boolean;
  readonly isPressed: boolean;
  readonly isRectangular: boolean;
}

function computeNodeClasses(options: NodeClassOptions): string {
  const { isUnlocked, isActive, stars, isLastLevel, isPressed, isRectangular } = options;
  const isCompleted = isUnlocked && !isActive && stars > 0;
  const classes = [styles.levelButton];
  if (!isUnlocked) classes.push(styles.locked);
  if (isActive) classes.push(styles.active);
  if (isCompleted) classes.push(styles.completed);
  if (isLastLevel) classes.push(styles.finalLevel);
  if (isRectangular && !isLastLevel) classes.push(styles.rectangular);
  if (isPressed) classes.push(styles.pressed);
  return classes.join(' ');
}

export function LevelNode(props: LevelNodeProps): ReactNode {
  const { level, position, isUnlocked, isActive, stars, onSelect } = props;
  const isLast = props.isLastLevel ?? false;
  const isRectangular = level.config.nbRow !== level.config.nbCol;
  const buttonClasses = computeNodeClasses({
    isUnlocked,
    isActive,
    stars,
    isLastLevel: isLast,
    isPressed: props.isPressed ?? false,
    isRectangular,
  });

  return (
    <Box
      className={styles.levelNodeWrapper}
      style={{ top: position.yOffsetPx, left: `${position.xPercent}%` }}
      sx={{ zIndex: isActive ? 2 : 1 }}
    >
      {isActive && <PawnMarker />}
      <ButtonBase
        disabled={!isUnlocked}
        onClick={() => onSelect(level)}
        className={buttonClasses}
        sx={{ borderRadius: isRectangular && !isLast ? '22px !important' : '50% !important' }}
        data-testid={`level-node-${level.number}`}
        data-level-id={level.id}
        data-rectangular={isRectangular ? 'true' : undefined}
        aria-label={`Niveau ${level.number}`}
      >
        <LevelButtonContent
          isUnlocked={isUnlocked}
          isLastLevel={isLast}
          levelNumber={level.number}
        />
      </ButtonBase>
      {isUnlocked && stars > 0 && <LevelStars stars={stars} levelNumber={level.number} />}
    </Box>
  );
}
