import type { TutorialStep } from '../model/types.js';
import type { CoachMachineEvent, CoachMachineState } from './coachMachineTypes.js';

export * from './coachMachineTypes.js';

export function initCoachMachine(params: {
  readonly steps: readonly TutorialStep[];
  readonly completedStepIds: readonly string[];
  readonly introBubbleKey?: string;
  readonly isIntroSeen?: boolean;
  readonly initialShowRing?: boolean;
}): CoachMachineState {
  const {
    steps,
    completedStepIds,
    introBubbleKey,
    isIntroSeen = false,
    initialShowRing = false,
  } = params;
  const remaining = steps.filter((s) => !completedStepIds.includes(s.id));
  const showIntro = remaining.length === 0 && Boolean(introBubbleKey) && !isIntroSeen;

  return {
    steps: remaining,
    currentStepIndex: 0,
    idleElapsedMs: 0,
    showRing: initialShowRing,
    showBubble: showIntro,
    completedRecently: false,
    shakingPoint: null,
    isPaused: false,
    introBubbleKey,
    showIntro,
  };
}

function handleMoveEvaluated(
  state: CoachMachineState,
  event: Extract<CoachMachineEvent, { type: 'MOVE_EVALUATED' }>,
): CoachMachineState {
  const currentStep = state.steps[state.currentStepIndex];
  if (!event.isHuman || !currentStep) {
    return state.showIntro ? { ...state, showIntro: false, showBubble: false } : state;
  }

  if (event.completesStep) {
    return {
      ...state,
      currentStepIndex: state.currentStepIndex + 1,
      completedRecently: true,
      idleElapsedMs: 0,
      showRing: false,
      showBubble: false,
      shakingPoint: null,
      showIntro: false,
    };
  }

  if (event.advances) {
    return {
      ...state,
      idleElapsedMs: 0,
      showRing: false,
      showBubble: false,
      shakingPoint: null,
      showIntro: false,
    };
  }

  return {
    ...state,
    shakingPoint: event.point,
    showRing: true,
    showBubble: false,
    idleElapsedMs: currentStep.idleMs,
    showIntro: false,
  };
}

function handleTick(
  state: CoachMachineState,
  event: Extract<CoachMachineEvent, { type: 'TICK' }>,
): CoachMachineState {
  const step = state.steps[state.currentStepIndex];
  if (state.isPaused || !step) return state;

  const nextElapsed = state.idleElapsedMs + event.deltaMs;
  return {
    ...state,
    idleElapsedMs: nextElapsed,
    showRing: nextElapsed >= step.idleMs,
    showBubble: nextElapsed >= step.bubbleMs,
  };
}

function handleInitialize(
  state: CoachMachineState,
  event: Extract<CoachMachineEvent, { type: 'INITIALIZE' }>,
): CoachMachineState {
  const remaining = state.steps.filter((s) => !event.completedStepIds.includes(s.id));
  const showIntro = remaining.length === 0 && Boolean(state.introBubbleKey) && !event.isIntroSeen;
  return {
    ...state,
    steps: remaining,
    currentStepIndex: 0,
    showIntro,
    showBubble: showIntro,
    idleElapsedMs: 0,
    showRing: Boolean(event.initialShowRing),
  };
}

export function coachReducer(
  state: CoachMachineState,
  event: CoachMachineEvent,
): CoachMachineState {
  switch (event.type) {
    case 'INITIALIZE':
      return handleInitialize(state, event);
    case 'PAUSE':
      return { ...state, isPaused: true };
    case 'RESUME':
      return { ...state, isPaused: false };
    case 'INTERACTION':
      return {
        ...state,
        idleElapsedMs: 0,
        showRing: false,
        showBubble: false,
        shakingPoint: null,
        showIntro: false,
      };
    case 'MOVE_EVALUATED':
      return handleMoveEvaluated(state, event);
    case 'COMPLETE_FLASH_EXPIRED':
      return { ...state, completedRecently: false };
    case 'TICK':
      return handleTick(state, event);
    default:
      return state;
  }
}

export function getCurrentStep(state: CoachMachineState): TutorialStep | null {
  return state.steps[state.currentStepIndex] ?? null;
}

export function getActiveBubbleKey(state: CoachMachineState): string | null {
  if (state.showIntro && state.introBubbleKey) return state.introBubbleKey;
  if (state.showBubble) return getCurrentStep(state)?.bubbleKey ?? null;
  return null;
}
