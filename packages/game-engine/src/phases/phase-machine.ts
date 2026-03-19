import { GamePhase, type GamePhaseValue } from '../domain/types';

const PHASE_ORDER: Record<GamePhaseValue, GamePhaseValue> = {
  [GamePhase.SETUP]: GamePhase.FIRST_NIGHT,
  [GamePhase.FIRST_NIGHT]: GamePhase.DAY,
  [GamePhase.DAY]: GamePhase.VOTING,
  [GamePhase.VOTING]: GamePhase.NIGHT,
  [GamePhase.NIGHT]: GamePhase.DAY,
  [GamePhase.ENDED]: GamePhase.ENDED,
};

/**
 * Determine the next phase given the current phase.
 * Does not handle end-game detection — that is the caller's responsibility.
 */
export function nextPhase(current: GamePhaseValue): GamePhaseValue {
  return PHASE_ORDER[current];
}

/**
 * Check whether a transition from one phase to another is valid.
 */
export function isValidTransition(
  from: GamePhaseValue,
  to: GamePhaseValue,
): boolean {
  // Ended is terminal
  if (from === GamePhase.ENDED) return false;
  // Can always force-end
  if (to === GamePhase.ENDED) return true;
  return PHASE_ORDER[from] === to;
}
