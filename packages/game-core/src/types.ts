export interface RandomPort {
  next(): number;
}

export interface ClockPort {
  now(): number;
}

export type { PlayerId, Point } from './grid/index.js';
