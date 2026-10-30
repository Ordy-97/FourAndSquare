export interface BoardPalette {
  readonly gridLine: string;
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
  readonly visualAids1: string;
  readonly visualAids2: string;
  readonly hintRing: string;
}

export interface DotRenderContext {
  readonly ctx: CanvasRenderingContext2D;
  readonly playerRadius: number;
  readonly emptyRadius: number;
  readonly palette: BoardPalette;
}
