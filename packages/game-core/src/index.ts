export type { RandomPort, ClockPort, PlayerId, Point } from './types.js';

export function createPoint(
  row: number,
  col: number,
): { readonly row: number; readonly col: number } {
  return Object.freeze({ row, col });
}
