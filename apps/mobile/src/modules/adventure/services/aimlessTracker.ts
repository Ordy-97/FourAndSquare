export interface AimlessTrackerState {
  readonly consecutiveAimless: number;
  readonly totalAimless: number;
  readonly isTriggered: boolean;
}

export const INITIAL_AIMLESS_STATE: AimlessTrackerState = {
  consecutiveAimless: 0,
  totalAimless: 0,
  isTriggered: false,
};

export function recordAimlessEvaluation(
  state: AimlessTrackerState,
  isProgress: boolean,
  threshold: number,
): { readonly nextState: AimlessTrackerState; readonly justTriggered: boolean } {
  if (isProgress) {
    return {
      nextState: {
        consecutiveAimless: 0,
        totalAimless: state.totalAimless,
        isTriggered: false,
      },
      justTriggered: false,
    };
  }
  const consecutiveAimless = state.consecutiveAimless + 1;
  const totalAimless = state.totalAimless + 1;
  const isTriggered = consecutiveAimless >= threshold;
  const justTriggered = isTriggered && !state.isTriggered;
  return {
    nextState: { consecutiveAimless, totalAimless, isTriggered },
    justTriggered,
  };
}
