export interface RandomPort {
  next(): number;
}

export interface ClockPort {
  now(): number;
}

export type PlayerId = 'player1' | 'player2';

export interface Point {
  readonly row: number;
  readonly col: number;
}
