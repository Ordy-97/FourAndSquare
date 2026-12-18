import { z } from 'zod';
import { parseLevelConfig, type LevelConfig } from '@fourandsquare/game-core';

function tryNormalizeInvertedStars(val: unknown): Record<string, unknown> | null {
  if (!val || typeof val !== 'object') return null;
  const raw = val as Record<string, unknown>;
  const stars = raw.stars as { metric?: string; two?: number; three?: number } | undefined;
  if (
    stars?.metric === 'moves' &&
    stars.two !== undefined &&
    stars.three !== undefined &&
    stars.three >= stars.two
  ) {
    return {
      ...raw,
      stars: {
        metric: 'moves',
        two: Math.max(stars.two, stars.three),
        three: Math.min(stars.two, stars.three),
      },
    };
  }
  return null;
}

function forwardZodIssues(err: unknown, ctx: z.RefinementCtx): void {
  if (
    err &&
    typeof err === 'object' &&
    'issues' in err &&
    Array.isArray((err as { issues: unknown[] }).issues)
  ) {
    const issues = (err as { issues: { path: (string | number)[]; message: string }[] }).issues;
    for (const issue of issues) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: issue.message, path: issue.path });
    }
    return;
  }
  ctx.addIssue({
    code: z.ZodIssueCode.custom,
    message: err instanceof Error ? err.message : 'Invalid level config',
  });
}

export function parseConfigWithFallback(
  val: unknown,
  ctx: z.RefinementCtx,
): LevelConfig | typeof z.NEVER {
  try {
    return parseLevelConfig(val);
  } catch (err: unknown) {
    const normalized = tryNormalizeInvertedStars(val);
    if (normalized) {
      try {
        return parseLevelConfig(normalized);
      } catch {
        // fall through
      }
    }
    forwardZodIssues(err, ctx);
    return z.NEVER;
  }
}
