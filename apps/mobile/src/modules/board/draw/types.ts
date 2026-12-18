import type { PlayerId, Point } from '@fourandsquare/game-core';
import type { PointAnimation, PointShakeAnimation } from '../animations/index.js';

export interface BoardPalette {
  readonly gridLine: string;
  readonly boardBackdrop?: string;
  readonly dotEmpty: string;
  readonly dotInactive: string;
  readonly dotToHit: string;
  readonly dotPressed: string;
  readonly player1: string;
  readonly player2: string;
  readonly player2InnerDot: string;
  readonly dotEmptyBorder: string;
  readonly cellFill1: string;
  readonly cellFill2: string;
  readonly squareFill1: string;
  readonly squareFill2: string;
  readonly squareBorder1: string;
  readonly squareBorder2: string;
  readonly uncountedSquareBorder?: string;
  readonly uncountedSquareFill?: string;
  readonly visualAids1: string;
  readonly visualAids2: string;
  readonly hintRing: string;
  readonly dotNeutral: string;
  readonly dotNeutralBorder: string;
  readonly comboShadow?: string;
}

export interface DotRenderContext {
  readonly ctx: CanvasRenderingContext2D;
  readonly playerRadius: number;
  readonly emptyRadius: number;
  readonly palette: BoardPalette;
}

export interface DrawDotsOptions {
  readonly palette: BoardPalette;
  readonly pressedPoint?: Point | null;
  readonly pointToHit?: Point | null;
  readonly goldDots?: readonly Point[];
  readonly iceDots?: readonly Point[];
  readonly pendingThaw?: boolean;
  readonly submergedDots?: readonly Point[];
  readonly submergedPlayerDots?: readonly { readonly point: Point; readonly player: PlayerId }[];
  readonly warningDots?: readonly Point[];
  readonly pendingPoints?: readonly Point[];
  readonly animations?: readonly (PointAnimation | PointShakeAnimation)[];
}
