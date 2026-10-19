import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createGame } from '@fourandsquare/game-core';
import '../../../shared/i18n/index.js';
import { PlaygroundScoreCard } from './PlaygroundScoreCard.js';

describe('PlaygroundScoreCard GameOver Display Tests', () => {
  it('displays "Défaite !" with error chip when AI wins against player', () => {
    const base = createGame({ nbRow: 4, nbCol: 4 });
    const defeatState = {
      ...base,
      scores: { player1: 0, player2: 2 },
      endResult: { isGameOver: true, winner: 'player2' as const, isVictory: false },
    };

    render(
      <PlaygroundScoreCard
        state={defeatState}
        vsAi={true}
        isBonusTurn={false}
        isChrono={false}
        aiThinking={false}
      />,
    );

    const chip = screen.getByTestId('game-over-chip');
    expect(chip.textContent).toBe('Défaite !');
    expect(chip.className).toContain('MuiChip-colorError');
  });

  it('displays "Victoire !" with success chip when player wins against AI', () => {
    const base = createGame({ nbRow: 4, nbCol: 4 });
    const winState = {
      ...base,
      scores: { player1: 3, player2: 1 },
      endResult: { isGameOver: true, winner: 'player1' as const, isVictory: true },
    };

    render(
      <PlaygroundScoreCard
        state={winState}
        vsAi={true}
        isBonusTurn={false}
        isChrono={false}
        aiThinking={false}
      />,
    );

    const chip = screen.getByTestId('game-over-chip');
    expect(chip.textContent).toBe('Victoire !');
    expect(chip.className).toContain('MuiChip-colorSuccess');
  });

  it('displays "Victoire : Joueur 2 !" with success chip in local 2-player mode', () => {
    const base = createGame({ nbRow: 4, nbCol: 4 });
    const p2WinState = {
      ...base,
      scores: { player1: 0, player2: 2 },
      endResult: { isGameOver: true, winner: 'player2' as const, isVictory: false },
    };

    render(
      <PlaygroundScoreCard
        state={p2WinState}
        vsAi={false}
        isBonusTurn={false}
        isChrono={false}
        aiThinking={false}
      />,
    );

    const chip = screen.getByTestId('game-over-chip');
    expect(chip.textContent).toBe('Victoire : Joueur 2 !');
    expect(chip.className).toContain('MuiChip-colorSuccess');
  });

  it('displays "Match nul !" when game ends in a draw', () => {
    const base = createGame({ nbRow: 4, nbCol: 4 });
    const drawState = {
      ...base,
      scores: { player1: 1, player2: 1 },
      endResult: { isGameOver: true, winner: 'draw' as const, isVictory: false },
    };

    render(
      <PlaygroundScoreCard
        state={drawState}
        vsAi={true}
        isBonusTurn={false}
        isChrono={false}
        aiThinking={false}
      />,
    );

    const chip = screen.getByTestId('game-over-chip');
    expect(chip.textContent).toBe('Match nul !');
  });
});
