export type PlayerId = 'player1' | 'player2';

export interface Point {
  readonly row: number;
  readonly col: number;
}

export type CellState = PlayerId | 'neutral' | 'inactive' | 'empty';

export interface Grid {
  readonly nbRow: number;
  readonly nbCol: number;
  readonly cells: readonly (readonly CellState[])[];
}
