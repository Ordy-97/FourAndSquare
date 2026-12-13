import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MascotAvatar } from './MascotAvatar.js';

describe('MascotAvatar poses', () => {
  it('renders lookAt, point, and cheer poses with matching data-expression and pose SVG nodes', () => {
    render(
      <>
        <MascotAvatar expression="lookAt" testId="m-lookat" />
        <MascotAvatar expression="point" testId="m-point" />
        <MascotAvatar expression="cheer" testId="m-cheer" />
      </>,
    );

    expect(screen.getByTestId('m-lookat').getAttribute('data-expression')).toBe('lookAt');
    expect(screen.getByTestId('mascot-pose-lookat')).toBeTruthy();

    expect(screen.getByTestId('m-point').getAttribute('data-expression')).toBe('point');
    expect(screen.getByTestId('mascot-pose-point')).toBeTruthy();

    expect(screen.getByTestId('m-cheer').getAttribute('data-expression')).toBe('cheer');
    expect(screen.getByTestId('mascot-pose-cheer')).toBeTruthy();
  });
});
