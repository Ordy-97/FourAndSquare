export function computeMinPointsForSquares(nSquares: number, nbRow: number, nbCol: number): number {
  if (nSquares <= 0) return 0;
  if (nSquares === 1) return 4;
  if (nSquares === 2) return 6;
  if (nSquares === 3) return 8;

  const minDim = Math.min(nbRow, nbCol);
  if (minDim >= 3) {
    if (nSquares <= 5) return 9;
    return 9 + (nSquares - 5) * 2;
  }

  // When minDim === 2 (single line of unit squares)
  return 4 + (nSquares - 1) * 2;
}
