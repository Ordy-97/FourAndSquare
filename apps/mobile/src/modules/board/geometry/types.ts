export interface BoardLayout {
  readonly width: number;
  readonly height: number;
  readonly nbRow: number;
  readonly nbCol: number;
  readonly cellSize: number;
  readonly dotCellSize: number;
  readonly gridWidth: number;
  readonly gridHeight: number;
  readonly originX: number;
  readonly originY: number;
}

export interface PixelPoint {
  readonly x: number;
  readonly y: number;
}
