export interface ChapterGradientStop {
  readonly color: string;
  readonly positionPx: number;
}

export const DEFAULT_TRANSITION_ZONE_PX = 120;
export const DEFAULT_BAND_HEIGHT_PX = 600;
export const DEFAULT_NODE_STEP_Y_PX = 88;

export function estimateChapterBandHeight(
  levelCount: number,
  hasPortal: boolean,
  nodeStepY = DEFAULT_NODE_STEP_Y_PX,
): number {
  const trackHeight = levelCount * nodeStepY + 40;
  const portalHeight = hasPortal ? 132 : 0;
  const paddingAndHeader = 120;
  return trackHeight + portalHeight + paddingAndHeader;
}

export function getChapterColorVar(colorKey: string): string {
  return `var(--mui-palette-chapters-${colorKey}-bg)`;
}

export function buildChapterGradientStops(
  chapters: readonly { readonly colorKey: string }[],
  bandHeights: readonly number[],
  transitionZonePx = DEFAULT_TRANSITION_ZONE_PX,
): readonly ChapterGradientStop[] {
  if (chapters.length === 0) return [];

  const halfZone = Math.max(0, Math.round(transitionZonePx / 2));
  const stops: ChapterGradientStop[] = [];
  let cumulativeY = 0;

  for (let i = 0; i < chapters.length; i += 1) {
    const chapter = chapters[i];
    if (!chapter) continue;
    const color = getChapterColorVar(chapter.colorKey);
    const height = Math.max(0, bandHeights[i] ?? DEFAULT_BAND_HEIGHT_PX);

    if (i === 0) {
      stops.push({ color, positionPx: 0 });
      if (chapters.length === 1) {
        stops.push({ color, positionPx: height });
        break;
      }
      cumulativeY += height;
      stops.push({ color, positionPx: Math.max(0, cumulativeY - halfZone) });
    } else if (i === chapters.length - 1) {
      stops.push({ color, positionPx: cumulativeY + halfZone });
      cumulativeY += height;
      stops.push({ color, positionPx: cumulativeY });
    } else {
      stops.push({ color, positionPx: cumulativeY + halfZone });
      cumulativeY += height;
      stops.push({ color, positionPx: Math.max(0, cumulativeY - halfZone) });
    }
  }

  return Object.freeze(stops);
}

export function buildChapterGradient(
  chapters: readonly { readonly colorKey: string }[],
  bandHeights: readonly number[],
  transitionZonePx = DEFAULT_TRANSITION_ZONE_PX,
): string {
  const stops = buildChapterGradientStops(chapters, bandHeights, transitionZonePx);
  if (stops.length === 0) {
    return 'linear-gradient(180deg, transparent 0px, transparent 100%)';
  }

  const stopStrings = stops.map((s) => `${s.color} ${s.positionPx}px`).join(', ');
  return `linear-gradient(180deg, ${stopStrings})`;
}
