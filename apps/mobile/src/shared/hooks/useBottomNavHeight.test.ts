// @vitest-environment happy-dom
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

function clearAllVariables(): void {
  const style = document.documentElement.style;
  style.removeProperty('--bottom-nav-actual-height');
  style.removeProperty('--bottom-nav-total-height');
  style.removeProperty('--floating-cta-bottom');
  style.removeProperty('--map-anchor-bottom');
  style.removeProperty('--map-content-padding-bottom');
}

describe('useBottomNavHeight', () => {
  beforeEach(clearAllVariables);
  afterEach(() => {
    cleanup();
    clearAllVariables();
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

      const style = document.documentElement.style;
      expect(style.getPropertyValue('--bottom-nav-actual-height')).toBe('98px');
      expect(style.getPropertyValue('--bottom-nav-total-height')).toBe('98px');
      expect(style.getPropertyValue('--floating-cta-bottom')).toBe('110px');
      expect(style.getPropertyValue('--map-anchor-bottom')).toBe('164px');
      expect(style.getPropertyValue('--map-content-padding-bottom')).toBe('182px');
    } finally {
      HTMLElement.prototype.getBoundingClientRect = originalGetBoundingClientRect;
    }
  });

  it('resets CSS variables on unmount', () => {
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
      const style = document.documentElement.style;
      expect(style.getPropertyValue('--bottom-nav-actual-height')).toBe('84px');
      expect(style.getPropertyValue('--floating-cta-bottom')).toBe('96px');

      unmount();

      expect(style.getPropertyValue('--bottom-nav-actual-height')).toBe('0px');
      expect(style.getPropertyValue('--bottom-nav-total-height')).toBe('0px');
      expect(style.getPropertyValue('--floating-cta-bottom')).toBe('');
      expect(style.getPropertyValue('--map-anchor-bottom')).toBe('');
      expect(style.getPropertyValue('--map-content-padding-bottom')).toBe('');
    } finally {
      HTMLElement.prototype.getBoundingClientRect = originalGetBoundingClientRect;
    }
  });
});
