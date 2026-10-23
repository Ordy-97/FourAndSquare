import { describe, expect, it } from 'vitest';
import type { TutorialStep } from '../model/types.js';
import {
  coachReducer,
  getActiveBubbleKey,
  getCurrentStep,
  initCoachMachine,
} from './coachMachine.js';

const mockStep1: TutorialStep = {
  id: 'step-1',
  intent: 'build',
  idleMs: 4000,
  bubbleMs: 8000,
  bubbleKey: 'adventure.tutorial.level1',
  completeWhen: 'squareFormed',
};

const mockStep2: TutorialStep = {
  id: 'step-2',
  intent: 'block',
  idleMs: 4000,
  bubbleMs: 8000,
  bubbleKey: 'adventure.tutorial.level4',
  completeWhen: 'blocked',
};

describe('Coach State Machine', () => {
  it('starts silent: neither ring nor bubble is shown initially', () => {
    const state = initCoachMachine({ steps: [mockStep1], completedStepIds: [] });
    expect(state.showRing).toBe(false);
    expect(state.showBubble).toBe(false);
    expect(getActiveBubbleKey(state)).toBeNull();
  });

  it('shows hint ring at 4s (idleMs) and bubble at 8s (bubbleMs)', () => {
    let state = initCoachMachine({ steps: [mockStep1], completedStepIds: [] });

    // After 3900ms: still nothing
    state = coachReducer(state, { type: 'TICK', deltaMs: 3900 });
    expect(state.showRing).toBe(false);
    expect(state.showBubble).toBe(false);

    // After reaching 4000ms: ring shown
    state = coachReducer(state, { type: 'TICK', deltaMs: 100 });
    expect(state.showRing).toBe(true);
    expect(state.showBubble).toBe(false);

    // After reaching 8000ms: bubble shown
    state = coachReducer(state, { type: 'TICK', deltaMs: 4000 });
    expect(state.showRing).toBe(true);
    expect(state.showBubble).toBe(true);
    expect(getActiveBubbleKey(state)).toBe('adventure.tutorial.level1');
  });

  it('resets timer and hides ring and bubble on human interaction', () => {
    let state = initCoachMachine({ steps: [mockStep1], completedStepIds: [] });
    state = coachReducer(state, { type: 'TICK', deltaMs: 8500 });
    expect(state.showRing).toBe(true);
    expect(state.showBubble).toBe(true);

    state = coachReducer(state, { type: 'INTERACTION' });
    expect(state.idleElapsedMs).toBe(0);
    expect(state.showRing).toBe(false);
    expect(state.showBubble).toBe(false);
  });

  it('shows ring immediately and shakes placed point on missed move (coup raté)', () => {
    let state = initCoachMachine({ steps: [mockStep1], completedStepIds: [] });

    // Human makes a move that does not advance the step
    state = coachReducer(state, {
      type: 'MOVE_EVALUATED',
      point: { row: 3, col: 3 },
      isHuman: true,
      advances: false,
      completesStep: false,
    });

    expect(state.showRing).toBe(true);
    expect(state.showBubble).toBe(false);
    expect(state.shakingPoint).toEqual({ row: 3, col: 3 });
  });

  it('advances to next step and shows completed flash on step completion', () => {
    let state = initCoachMachine({ steps: [mockStep1, mockStep2], completedStepIds: [] });
    expect(getCurrentStep(state)?.id).toBe('step-1');

    state = coachReducer(state, {
      type: 'MOVE_EVALUATED',
      point: { row: 1, col: 1 },
      isHuman: true,
      advances: true,
      completesStep: true,
    });

    expect(state.completedRecently).toBe(true);
    expect(getCurrentStep(state)?.id).toBe('step-2');
    expect(state.showRing).toBe(false);

    state = coachReducer(state, { type: 'COMPLETE_FLASH_EXPIRED' });
    expect(state.completedRecently).toBe(false);
  });

  it('skips remembered steps stored in persistent storage (étape mémorisée)', () => {
    const state = initCoachMachine({
      steps: [mockStep1, mockStep2],
      completedStepIds: ['step-1'],
    });

    expect(state.steps).toHaveLength(1);
    expect(getCurrentStep(state)?.id).toBe('step-2');
  });

  it('pauses timers in background and resumes properly (pause en arrière-plan)', () => {
    let state = initCoachMachine({ steps: [mockStep1], completedStepIds: [] });

    state = coachReducer(state, { type: 'TICK', deltaMs: 2000 });
    expect(state.idleElapsedMs).toBe(2000);

    // Pause when app goes to background
    state = coachReducer(state, { type: 'PAUSE' });
    expect(state.isPaused).toBe(true);

    // Ticks while paused are ignored
    state = coachReducer(state, { type: 'TICK', deltaMs: 5000 });
    expect(state.idleElapsedMs).toBe(2000);
    expect(state.showRing).toBe(false);

    // Resume when app is back in foreground
    state = coachReducer(state, { type: 'RESUME' });
    expect(state.isPaused).toBe(false);

    state = coachReducer(state, { type: 'TICK', deltaMs: 2500 });
    expect(state.idleElapsedMs).toBe(4500);
    expect(state.showRing).toBe(true);
  });

  it('handles intro message for Level 6 on first appearance and dismisses on move', () => {
    let state = initCoachMachine({
      steps: [],
      completedStepIds: [],
      introBubbleKey: 'adventure.tutorial.level6',
      isIntroSeen: false,
    });

    expect(state.showIntro).toBe(true);
    expect(state.showBubble).toBe(true);
    expect(getActiveBubbleKey(state)).toBe('adventure.tutorial.level6');

    state = coachReducer(state, {
      type: 'MOVE_EVALUATED',
      point: { row: 0, col: 0 },
      isHuman: true,
      advances: true,
      completesStep: false,
    });

    expect(state.showIntro).toBe(false);
    expect(state.showBubble).toBe(false);
  });
});
