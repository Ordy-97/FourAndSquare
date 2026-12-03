import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import '../../../shared/i18n/index.js';
import { GuidedStageIndicator } from './GuidedStageIndicator.js';

describe('GuidedStageIndicator', () => {
  it('renders stage 1/3 with stage attributes and accessible label', () => {
    render(<GuidedStageIndicator stageIndex={0} totalStages={3} />);
    const indicator = screen.getByTestId('guided-stage-indicator');
    expect(indicator.getAttribute('data-stage-index')).toBe('0');
    expect(indicator.getAttribute('data-total-stages')).toBe('3');
    expect(indicator.getAttribute('aria-label')).toContain('1');
    expect(screen.getByText('1/3')).toBeTruthy();
  });

  it('updates counter as stageIndex advances to 2/3 and 3/3', () => {
    const { rerender } = render(<GuidedStageIndicator stageIndex={1} totalStages={3} />);
    expect(screen.getByTestId('guided-stage-indicator').getAttribute('data-stage-index')).toBe('1');
    expect(screen.getByText('2/3')).toBeTruthy();

    rerender(<GuidedStageIndicator stageIndex={2} totalStages={3} completed />);
    expect(screen.getByTestId('guided-stage-indicator').getAttribute('data-stage-index')).toBe('2');
    expect(screen.getByText('3/3')).toBeTruthy();
  });
});
