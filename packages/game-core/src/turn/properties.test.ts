import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import {
  applyMove,
  createGame,
  createPoint,
  getCell,
  isCellFree,
  legalMoves,
  pointToKey,
} from '../index.js';

describe('property-based tests (fast-check)', () => {
  it('simulates 500 random games verifying scores, termination, and dot legality', () => {
    fc.assert(
      fc.property(
        fc.record({
          nbRow: fc.integer({ min: 3, max: 4 }),
          nbCol: fc.integer({ min: 3, max: 4 }),
          only: fc.boolean(),
          mode: fc.constantFrom('normal', 'fat', 'targetScore'),
          totalPoint: fc.integer({ min: 0, max: 2 }),
          seedNumbers: fc.array(fc.integer({ min: 0, max: 1_000_000 }), {
            minLength: 30,
            maxLength: 50,
          }),
        }),
        ({ nbRow, nbCol, only, mode, totalPoint, seedNumbers }) => {
          const rows = Math.max(nbRow, nbCol);
          const cols = Math.min(nbRow, nbCol);
          let state = createGame({
            nbRow: rows,
            nbCol: cols,
            only,
            mode,
            totalPoint,
            victoryCondition: mode === 'fat' ? 'fat' : 'maxSquares',
            inactiveDots: [createPoint(0, 0)],
          });

          const playedPoints = new Set<string>();
          let step = 0;

          while (!state.endResult.isGameOver) {
            const moves = legalMoves(state);
            if (moves.length === 0) {
              break;
            }

            const rand = seedNumbers[step % seedNumbers.length] ?? 0;
            const chosenMove = moves[rand % moves.length] ?? moves[0];
            if (!chosenMove) {
              break;
            }

            // Invariant 1: no point placed on occupied or inactive dot
            expect(isCellFree(state.grid, chosenMove)).toBe(true);
            expect(getCell(state.grid, chosenMove)).toBe('empty');
            const key = pointToKey(chosenMove);
            expect(playedPoints.has(key)).toBe(false);
            playedPoints.add(key);

            state = applyMove(state, chosenMove).state;

            // Invariant 2: scores strictly equal to owned squares count
            const p1Sq = state.completedSquares.filter((s) => s.completedBy === 'player1').length;
            const p2Sq = state.completedSquares.filter((s) => s.completedBy === 'player2').length;
            expect(state.scores.player1).toBe(p1Sq);
            expect(state.scores.player2).toBe(p2Sq);

            step += 1;
            if (step > 60) {
              break;
            }
          }

          // Invariant 3: game always terminates
          expect(state.endResult.isGameOver).toBe(true);
        },
      ),
      { numRuns: 500 },
    );
  });
});
