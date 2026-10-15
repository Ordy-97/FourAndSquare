# 2. Combo and Bonus Turn Rules Specification

Date: 2026-10-15

## Context

FourAndSquare rewards players whenever they complete a straight square (axis-aligned, 4 corners of their color).
Ambiguities existed regarding moves that complete multiple squares simultaneously (e.g. closing a shared edge completing two adjacent squares) and whether multiple bonus turns accumulate or chain.

## Decision

We formalized the combo and bonus turn rules as follows:

1. **Points per Square**:
   - Each completed square grants exactly +1 point to the player who completes it.
   - A single placed dot that closes 2 squares grants +2 points.

2. **One Bonus Turn per Move (Max 1)**:
   - A move that forms **at least one square** grants an extra turn (`extraTurn = true`).
   - Even if a move closes 2 or more squares simultaneously, it awards **exactly 1 bonus turn**, not 2.

3. **Chaining (Enchaînement)**:
   - If the move performed during a bonus turn forms another square, a new bonus turn is granted.
   - Chaining continues indefinitely as long as each consecutive move completes at least one square.
   - As soon as a move completes 0 squares, the turn ends and control switches to the opponent (or remains with player 1 in solo mode).

4. **Policy Isolation (`turn/bonusTurnPolicy.ts`)**:
   - The decision logic is encapsulated in a pure function `computeExtraTurn(squaresFormed)` inside `packages/game-core/src/turn/bonusTurnPolicy.ts`.
   - Any future addition (such as a distinct "combo bonus" rewarding double squares with extra score multipliers) will strictly require modifying only this policy file and its isolated test suite without altering the turn orchestration.

5. **Future Combo Bonus Decision**:
   - A combo bonus (e.g., scoring multipliers or special sound/visual effects for double squares) is explicitly deferred to Release 2. The core rule engine currently preserves +1 point per square and 1 bonus turn per move.

## Consequences

- Clear, deterministic gameplay mechanics without exponential turn stacking.
- High testability: bonus turn policy is isolated in its own file and covered with dedicated unit tests.
- Full compatibility with the existing level configurations and game modes.
