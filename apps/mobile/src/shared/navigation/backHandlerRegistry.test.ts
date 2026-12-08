import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearBackHandlersForTest,
  registerBackHandler,
  resolveBackButtonAction,
  runTopBackHandler,
} from './backHandlerRegistry.js';

describe('backHandlerRegistry', () => {
  beforeEach(() => {
    clearBackHandlersForTest();
  });

  it('invokes handlers in LIFO order and stops when consumed', () => {
    const first = vi.fn(() => true);
    const second = vi.fn(() => true);
    const unregisterFirst = registerBackHandler('first', first);
    const unregisterSecond = registerBackHandler('second', second);

    expect(runTopBackHandler()).toBe(true);
    expect(second).toHaveBeenCalledTimes(1);
    expect(first).not.toHaveBeenCalled();

    unregisterSecond();
    expect(runTopBackHandler()).toBe(true);
    expect(first).toHaveBeenCalledTimes(1);

    unregisterFirst();
    expect(runTopBackHandler()).toBe(false);
  });

  it('falls through to lower handler when top handler returns false', () => {
    const bottom = vi.fn(() => true);
    const top = vi.fn(() => false);
    registerBackHandler('bottom', bottom);
    registerBackHandler('top', top);

    expect(runTopBackHandler()).toBe(true);
    expect(top).toHaveBeenCalledTimes(1);
    expect(bottom).toHaveBeenCalledTimes(1);
  });

  it('resolves back button priority: handler -> dialog -> router back -> exit', () => {
    expect(
      resolveBackButtonAction({
        hasActiveHandler: true,
        hasOpenDomDialog: true,
        pathname: '/daily',
      }),
    ).toBe('handler');
    expect(
      resolveBackButtonAction({
        hasActiveHandler: false,
        hasOpenDomDialog: true,
        pathname: '/settings',
      }),
    ).toBe('close_dialog');
    expect(
      resolveBackButtonAction({
        hasActiveHandler: false,
        hasOpenDomDialog: false,
        pathname: '/settings',
      }),
    ).toBe('navigate_back');
    expect(
      resolveBackButtonAction({ hasActiveHandler: false, hasOpenDomDialog: false, pathname: '/' }),
    ).toBe('exit_app');
  });
});
