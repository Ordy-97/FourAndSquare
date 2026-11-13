import { forwardRef, type ReactElement, type ReactNode, type Ref } from 'react';
import Dialog from '@mui/material/Dialog';
import Zoom from '@mui/material/Zoom';
import type { SxProps, Theme } from '@mui/material/styles';
import type { TransitionProps } from '@mui/material/transitions';

export type GameModalVariant = 'default' | 'victory' | 'defeat' | 'unlock';

export interface GameModalProps {
  readonly open: boolean;
  readonly onClose?: (event?: object, reason?: 'backdropClick' | 'escapeKeyDown') => void;
  readonly variant?: GameModalVariant;
  readonly children?: ReactNode;
  readonly paperSx?: SxProps<Theme>;
  readonly 'aria-labelledby'?: string;
  readonly 'aria-describedby'?: string;
  readonly className?: string;
  readonly id?: string;
  readonly 'data-testid'?: string;
  readonly paperDataTestId?: string;
  readonly onClick?: (event: React.MouseEvent) => void;
}

const GameModalTransition = forwardRef(function GameModalTransition(
  props: TransitionProps & { readonly children: ReactElement },
  ref: Ref<unknown>,
) {
  return <Zoom ref={ref} timeout={{ enter: 140, exit: 80 }} {...props} />;
});

function getVariantBorderTop(variant: GameModalVariant) {
  return (theme: Theme): string | undefined => {
    switch (variant) {
      case 'victory':
        return `3px solid ${theme.palette.success.main}`;
      case 'defeat':
        return `3px solid ${theme.palette.error.main}`;
      case 'unlock':
        return `3px solid ${theme.palette.warning.main}`;
      case 'default':
      default:
        return undefined;
    }
  };
}

const BACKDROP_SX = {
  backdropFilter: 'blur(5px)',
  WebkitBackdropFilter: 'blur(5px)',
  bgcolor: 'rgba(0, 0, 0, 0.65)',
};

function getPaperSx(variant: GameModalVariant, extraSx?: SxProps<Theme>): SxProps<Theme> {
  const base: SxProps<Theme> = {
    borderRadius: '20px',
    p: '24px 20px',
    maxWidth: '340px',
    width: '100%',
    m: 2,
    bgcolor: 'background.paper',
    boxShadow: 'none',
    borderTop: getVariantBorderTop(variant),
  };
  if (!extraSx) return base;
  return [base, ...(Array.isArray(extraSx) ? extraSx : [extraSx])];
}

export function GameModal({
  open,
  onClose,
  variant = 'default',
  children,
  paperSx,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  className,
  id,
  'data-testid': testId = 'game-modal',
  paperDataTestId,
  onClick,
}: GameModalProps): ReactNode {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      TransitionComponent={GameModalTransition}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      id={id}
      className={className}
      data-testid={testId}
      data-variant={variant}
      slotProps={{ backdrop: { sx: BACKDROP_SX } }}
      onClick={onClick}
      PaperProps={{
        sx: getPaperSx(variant, paperSx),
        'data-testid': paperDataTestId,
        style: { overflow: 'hidden' },
        onClick,
      }}
    >
      {children}
    </Dialog>
  );
}
