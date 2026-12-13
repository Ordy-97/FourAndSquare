import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { createGame, createPoint, createSquare } from '@fourandsquare/game-core';
import { theme } from '../../../../app/theme/index.js';
import '../../../../shared/i18n/index.js';
import { adventureLevelSchema } from '../../model/schema.js';
import { ObjectiveProgress } from './ObjectiveProgress.js';
import { OBJECTIVE_PROGRESS_REGISTRY } from './objectiveRegistry.js';

function makeLevel(config: Record<string, unknown>) {
  return adventureLevelSchema.parse({
    id: 'level-test',
    number: 1,
    chapterId: 'chapter-1',
    nameKey: 'adventure.levels.1.name',
    config: { nbRow: 5, nbCol: 5, only: false, iaLevel: 3, mode: 'normal', ...config },
  });
}

function renderObj(lvl: ReturnType<typeof makeLevel>, state = createGame(lvl.config)) {
  return render(
    <ThemeProvider theme={theme}>
      <ObjectiveProgress level={lvl} gameState={state} isGameOver={false} />
    </ThemeProvider>,
  );
}

describe('ObjectiveProgress & registry', () => {
  it('registers all 8 visual objective types', () => {
    expect(Object.keys(OBJECTIVE_PROGRESS_REGISTRY).sort()).toEqual([
      'capture',
      'doubleSquare',
      'fat',
      'maxSquares',
      'noConcede',
      'shape',
      'survive',
      'targetScore',
    ]);
  });

  it('renders empty and filled square icons for targetScore <= 6 and counter for > 6', () => {
    const lvl3 = makeLevel({ only: true, totalPoint: 3, victoryCondition: 'targetScore' });
    const s0 = createGame(lvl3.config);
    const { rerender } = renderObj(lvl3, s0);
    expect(screen.getAllByTestId('objective-square-empty')).toHaveLength(3);
    expect(screen.queryAllByTestId('objective-square-filled')).toHaveLength(0);

    const sq = createSquare(createPoint(0, 0), 1, 'player1');
    rerender(
      <ThemeProvider theme={theme}>
        <ObjectiveProgress
          level={lvl3}
          gameState={{ ...s0, completedSquares: [sq] }}
          isGameOver={false}
        />
      </ThemeProvider>,
    );
    expect(screen.getAllByTestId('objective-square-filled')).toHaveLength(1);
    expect(screen.getAllByTestId('objective-square-empty')).toHaveLength(2);

    const lvl8 = makeLevel({ only: true, totalPoint: 8, victoryCondition: 'targetScore' });
    renderObj(lvl8);
    expect(screen.getByTestId('objective-squares-counter').textContent).toBe('0/8');
  });

  it('renders fat squares row, maxSquares camp differential, and constraint gauges', () => {
    const fatLvl = makeLevel({ mode: 'fat', victoryCondition: 'fat', totalPoint: 5 });
    renderObj(fatLvl);
    expect(screen.getAllByTestId('objective-square-empty')).toHaveLength(5);

    const maxLvl = makeLevel({ victoryCondition: 'maxSquares', coups: 10 });
    const base = createGame(maxLvl.config);
    const state = {
      ...base,
      movesCount: 2,
      completedSquares: [
        createSquare(createPoint(0, 0), 1, 'player1'),
        createSquare(createPoint(1, 1), 1, 'player1'),
        createSquare(createPoint(2, 2), 1, 'player2'),
      ],
    };
    renderObj(maxLvl, state);
    expect(screen.getByTestId('objective-max-p1').textContent).toBe('2');
    expect(screen.getByTestId('objective-max-p2').textContent).toBe('1');
    expect(screen.getByTestId('objective-max-diff').textContent).toBe('(+1)');
    expect(screen.getByTestId('moves-counter').textContent).toContain('8/10');
  });

  it('renders capture, shape, doubleSquare, survive, noConcede and uses describeObjectiveShort aria-label', () => {
    renderObj(
      makeLevel({
        objective: { type: 'capture', goldCount: 2 },
        modifiers: [{ type: 'gold', dots: [{ row: 0, col: 0 }] }],
      }),
    );
    expect(screen.getByTestId('objective-capture-counter')).toBeTruthy();

    renderObj(
      makeLevel({ objective: { type: 'shape', shape: 'tilted', count: 2 }, allowTilted: true }),
    );
    expect(screen.getByTestId('objective-shape-counter')).toBeTruthy();

    renderObj(makeLevel({ objective: { type: 'doubleSquare', count: 1 } }));
    expect(screen.getByTestId('objective-double-counter')).toBeTruthy();

    renderObj(makeLevel({ objective: { type: 'survive', turns: 8 } }));
    expect(screen.getByTestId('objective-survive-counter')).toBeTruthy();

    renderObj(makeLevel({ victoryCondition: 'noConcede', totalPoint: 1 }));
    expect(screen.getByTestId('objective-noconcede-counter')).toBeTruthy();

    const btn = screen.getAllByTestId('objective-reminder-line')[0];
    expect(btn?.getAttribute('aria-label')).toBeTruthy();
    if (btn) fireEvent.click(btn);
    expect(screen.getByTestId('objective-dialog')).toBeTruthy();
  });

  it('fills 2 gold slots per gold square on small targets, shows (+N x2) on counters, and tracks p2 gold score', () => {
    const goldMod = [{ type: 'gold' as const, dots: [{ row: 1, col: 1 }] }];
    const sq1 = createSquare(createPoint(0, 0), 1, 'player1');
    const sq2 = createSquare(createPoint(2, 2), 1, 'player2');
    const rowLvl = makeLevel({
      only: true,
      totalPoint: 4,
      victoryCondition: 'targetScore',
      modifiers: goldMod,
    });
    const { container } = renderObj(rowLvl, {
      ...createGame(rowLvl.config),
      completedSquares: [sq1],
      scores: { player1: 2, player2: 0 },
    });
    expect(screen.getByTestId('objective-squares-visual').getAttribute('data-gold-slots')).toBe(
      '2',
    );
    expect(container.querySelectorAll('[data-gold="true"]')).toHaveLength(2);

    const cntLvl = makeLevel({
      only: true,
      totalPoint: 8,
      victoryCondition: 'targetScore',
      modifiers: goldMod,
    });
    renderObj(cntLvl, {
      ...createGame(cntLvl.config),
      completedSquares: [sq1],
      scores: { player1: 2, player2: 0 },
    });
    expect(screen.getByTestId('objective-squares-counter').textContent).toBe('2/8(+1 ×2)');
    expect(screen.getByTestId('objective-gold-bonus-badge').textContent).toBe('(+1 ×2)');

    const maxLvl = makeLevel({ victoryCondition: 'maxSquares', coups: 10, modifiers: goldMod });
    renderObj(maxLvl, {
      ...createGame(maxLvl.config),
      completedSquares: [sq1, sq2],
      scores: { player1: 2, player2: 2 },
    });
    expect(screen.getByTestId('objective-max-p1').textContent).toBe('2');
    expect(screen.getByTestId('objective-max-p2').textContent).toBe('2');
    expect(screen.getByTestId('objective-max-diff').textContent).toBe('(0)');
  });
});
