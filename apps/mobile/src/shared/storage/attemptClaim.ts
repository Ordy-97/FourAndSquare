export const MAX_CREDITED_ATTEMPT_IDS = 200;

export function hasClaimedAttempt(claimedIds: readonly string[], attemptId: string): boolean {
  if (!attemptId) return false;
  return claimedIds.includes(attemptId);
}

export function recordClaimedAttempt(
  claimedIds: readonly string[],
  attemptId: string,
  maxEntries: number = MAX_CREDITED_ATTEMPT_IDS,
): string[] {
  if (!attemptId || hasClaimedAttempt(claimedIds, attemptId)) {
    return [...claimedIds];
  }
  const next = [...claimedIds, attemptId];
  return next.length > maxEntries ? next.slice(next.length - maxEntries) : next;
}

export async function persistBeforeAnimate<T>(
  persist: () => Promise<T>,
  animate?: (result: T) => void | Promise<void>,
): Promise<T> {
  // Always commit rewards to storage before starting any animation so interruptions never lose progress.
  const result = await persist();
  if (animate) {
    try {
      await animate(result);
    } catch (error: unknown) {
      console.warn('[persistBeforeAnimate] Animation failed after persistence:', error);
    }
  }
  return result;
}
