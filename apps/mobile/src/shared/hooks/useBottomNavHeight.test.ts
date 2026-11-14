import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { createElement } from 'react';
import { useBottomNavHeight } from './useBottomNavHeight.js';

function TestComponent({ height }: { readonly height: number }) {
  const ref = useBottomNavHeight();
  return createElement('div', {
    ref,
    'data-testid': 'nav-element',
    style: { height: `${height}px` },
  });
}

describe('useBottomNavHeight', () => {
  beforeEach(() => {
    document.documentElement.style.removeProperty('--bottom-nav-actual-height');
    document.documentElement.style.removeProperty('--bottom-nav-total-height');
  });

  afterEach(() => {
    cleanup();
    document.documentElement.style.removeProperty('--bottom-nav-actual-height');
    document.documentElement.style.removeProperty('--bottom-nav-total-height');
  });

  it('measures element height and sets CSS variables', () => {
    const originalGetBoundingClientRect = HTMLElement.prototype.getBoundingClientRect;
    HTMLElement.prototype.getBoundingClientRect = vi.fn().mockReturnValue({
      height: 98,
      width: 400,
      top: 700,
      bottom: 798,
      left: 0,
      right: 400,
      x: 0,
      y: 700,
      toJSON: () => ({}),
    });

    try {
      render(createElement(TestComponent, { height: 98 }));

      expect(document.documentElement.style.getPropertyValue('--bottom-nav-actual-height')).toBe(
        '98px',
      );
      expect(document.documentElement.style.getPropertyValue('--bottom-nav-total-height')).toBe(
        '98px',
      );
    } finally {
      HTMLElement.prototype.getBoundingClientRect = originalGetBoundingClientRect;
    }
  });

  it('resets CSS variables to 0px on unmount', () => {
    const originalGetBoundingClientRect = HTMLElement.prototype.getBoundingClientRect;
    HTMLElement.prototype.getBoundingClientRect = vi.fn().mockReturnValue({
      height: 84,
      width: 400,
      top: 700,
      bottom: 784,
      left: 0,
      right: 400,
      x: 0,
      y: 700,
      toJSON: () => ({}),
    });

    try {
      const { unmount } = render(createElement(TestComponent, { height: 84 }));
      expect(document.documentElement.style.getPropertyValue('--bottom-nav-actual-height')).toBe(
        '84px',
      );

      unmount();

      expect(document.documentElement.style.getPropertyValue('--bottom-nav-actual-height')).toBe(
        '0px',
      );
      expect(document.documentElement.style.getPropertyValue('--bottom-nav-total-height')).toBe(
        '0px',
      );
    } finally {
      HTMLElement.prototype.getBoundingClientRect = originalGetBoundingClientRect;
    }
  });
});
