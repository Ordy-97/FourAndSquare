import type { GameSessionEvent, PlayerController } from './types.js';

interface MoveSummary {
  readonly player: string;
  readonly controller: PlayerController;
  readonly squaresCount: number;
}

function summarizeEvents(events: readonly GameSessionEvent[]): MoveSummary[] {
  const hasStonePlaced = events.some((e) => e.type === 'stonePlaced');
  const moves: MoveSummary[] = [];
  let currentMove: { player: string; controller: PlayerController; squaresCount: number } | null =
    null;

  for (const event of events) {
    if (event.type === 'stonePlaced') {
      if (currentMove) moves.push(currentMove);
      currentMove = {
        player: event.player,
        controller: event.controller,
        squaresCount: 0,
      };
    } else if (event.type === 'squareFormed') {
      if (!hasStonePlaced) {
        moves.push({
          player: event.player,
          controller: event.controller,
          squaresCount: 1,
        });
      } else if (!currentMove) {
        currentMove = {
          player: event.player,
          controller: event.controller,
          squaresCount: 1,
        };
      } else {
        currentMove.squaresCount += 1;
      }
    }
  }

  if (currentMove) {
    moves.push(currentMove);
  }

  return moves;
}

export function computeComboChain(events: readonly GameSessionEvent[]): number {
  if (events.length === 0) return 0;
  const moves = summarizeEvents(events);
  if (moves.length === 0) return 0;

  const lastMove = moves[moves.length - 1];
  if (!lastMove || lastMove.squaresCount === 0 || lastMove.controller !== 'human') {
    return 0;
  }

  let chain = 1;
  const targetPlayer = lastMove.player;

  for (let i = moves.length - 2; i >= 0; i -= 1) {
    const prev = moves[i];
    if (prev && prev.player === targetPlayer && prev.squaresCount > 0) {
      chain += 1;
    } else {
      break;
    }
  }

  return chain;
}
