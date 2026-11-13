import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import type { SxProps, Theme } from '@mui/material/styles';

export type EarnedStars = 0 | 1 | 2 | 3;

export interface StarRatingProps {
  readonly earned: EarnedStars;
  readonly animate?: boolean;
  readonly className?: string;
}

const TOTAL_STARS = 3;
const STAR_FILLED_COLOR = '#F5C518';
const STAR_SIZE_PX = 36;
const STAGGER_MS = 150;

const CONTAINER_SX: SxProps<Theme> = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 1,
};

function getStarSx(isFilled: boolean, animate: boolean, index: number): SxProps<Theme> {
  const baseSx: SxProps<Theme> = {
    fontSize: STAR_SIZE_PX,
    width: STAR_SIZE_PX,
    height: STAR_SIZE_PX,
    color: isFilled ? STAR_FILLED_COLOR : 'action.disabled',
    transformOrigin: 'center',
  };

  if (!isFilled || !animate) {
    return baseSx;
  }

  return {
    ...baseSx,
    animation: 'fasStarPop 350ms ease both',
    animationDelay: `${index * STAGGER_MS}ms`,
  };
}

export function StarRating({ earned, animate = false, className }: StarRatingProps): ReactNode {
  const safeEarned = Math.max(0, Math.min(TOTAL_STARS, earned));

  return (
    <Box className={className} data-testid="star-rating" data-earned={safeEarned} sx={CONTAINER_SX}>
      {Array.from({ length: TOTAL_STARS }, (_, index) => {
        const isFilled = index < safeEarned;
        const IconComponent = isFilled ? StarIcon : StarBorderIcon;
        const starSx = getStarSx(isFilled, animate, index);
        const starClass = isFilled && animate ? 'fas-star-pop' : undefined;

        return (
          <Box
            component="span"
            key={index}
            data-testid={isFilled ? 'star-filled' : 'star-empty'}
            sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <IconComponent
              className={starClass}
              data-testid={`star-${index}-${isFilled ? 'earned' : 'empty'}`}
              data-filled={isFilled}
              data-animated={isFilled && animate}
              sx={starSx}
            />
          </Box>
        );
      })}
    </Box>
  );
}
