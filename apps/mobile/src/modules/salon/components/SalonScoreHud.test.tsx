import { describe, expect, it } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { parseLevelConfig, type GameState } from '@fourandsquare/game-core';
import '../../../shared/i18n/index.js';
import type { SalonConfig } from '../model/index.js';
import { PlayerReplayBadge } from './PlayerReplayBadge.js';
import { SalonScoreHud } from './SalonScoreHud.js';
import { ScoreBurstEffect } from './ScoreBurstEffect.js';

function createMockGameState(overrides?: Partial<GameState>): GameState {
  const config = parseLevelConfig({ nbRow: 5, nbCol: 5 });
  return {
    config,
    scores: { player1: 2, player2: 1 },
    endResult: { isGameOver: false, isVictory: false },
    activePlayer: 'player1',
    movesCount: 3,
    grid: { nbRow: 5, nbCol: 5, cells: [] },
    completedSquares: [],
    ...overrides,
  };
}

const mockLocalConfig: SalonConfig = {
  matchType: 'local',
  localMode: 'normal',
  chronoSeconds: 10,
  targetScore: null,
  aiLevel: 'beginner',
  aiChronoSeconds: null,
  gridSize: 5,
  player1Name: 'Alice',
  player2Name: 'Bob',
};

const mockAiConfig: SalonConfig = {
  matchType: 'ai',
  localMode: 'normal',
  chronoSeconds: 10,
  targetScore: null,
  aiLevel: 'moyen',
  aiChronoSeconds: null,
  gridSize: 5,
  player1Name: 'Alice',
};

describe('SalonScoreHud', () => {
  it('renders custom player names and scores in local mode', () => {
    const state = createMockGameState();
    render(
      <SalonScoreHud
        state={state}
        config={mockLocalConfig}
        isBonusTurn={false}
        isChrono={false}
        turnDurationMs={10000}
      />,
    );

    expect(screen.getByTestId('salon-hud-p1-name').textContent).toContain('Alice');
    expect(screen.getByTestId('salon-hud-p2-name').textContent).toContain('Bob');
  });

  it('renders fiery REJOUER badge for human player in bonus turn', () => {
    render(<PlayerReplayBadge isHuman={true} />);
    const badge = screen.getByTestId('salon-hud-replay-badge');
    expect(badge.textContent).toMatch(/REJOUER/i);
  });

  it('renders sober Rejouer badge for AI player in bonus turn', () => {
    render(<PlayerReplayBadge isHuman={false} />);
    const badge = screen.getByTestId('salon-hud-replay-badge');
    expect(badge.textContent).toBe('Rejouer');
  });

  it('triggers burst celebration on score increment for human player', () => {
    const { rerender } = render(<ScoreBurstEffect score={1} isHuman={true} />);
    expect(screen.queryByText('+1')).toBeNull();

    act(() => {
      rerender(<ScoreBurstEffect score={2} isHuman={true} />);
    });

    expect(screen.getByText('+1')).toBeTruthy();
  });

  it('does not trigger burst celebration on score increment for AI player', () => {
    const { rerender } = render(<ScoreBurstEffect score={1} isHuman={false} />);
    expect(screen.queryByText('+1')).toBeNull();

    act(() => {
      rerender(<ScoreBurstEffect score={2} isHuman={false} />);
    });

    expect(screen.queryByText('+1')).toBeNull();
  });

  it('renders AI opponent without crash when config is AI mode', () => {
    const state = createMockGameState({ activePlayer: 'player2' });
    render(
      <SalonScoreHud
        state={state}
        config={mockAiConfig}
        isBonusTurn={true}
        isChrono={false}
        turnDurationMs={10000}
      />,
    );

    expect(screen.getByTestId('salon-hud-p2-name').textContent).toContain('IA');
    expect(screen.getByTestId('salon-hud-replay-badge').textContent).toBe('Rejouer');
  });
});
