import type { CharacterAssignment, Seat } from '../domain/types';
import type { RoleDefinition } from '../scripts/contracts';

// ── Win Condition ──────────────────────────────────────

export type WinResult =
  | { winner: 'good'; reason: string }
  | { winner: 'evil'; reason: string }
  | { winner: null; reason: string };

/**
 * Check if the game has ended.
 *
 * Standard BOTC win conditions:
 * - Good wins: Demon is dead (and no Mastermind / Zombuul override)
 * - Evil wins: Only 2 alive players remain (including the demon)
 * - Special: Mastermind can extend by 1 day after demon execution
 */
export function checkWinCondition(
  seats: Seat[],
  assignments: CharacterAssignment[],
  allRoles: RoleDefinition[],
  options?: {
    /** Demon was executed (not night-killed) — relevant for Mastermind */
    demonExecuted?: boolean;
    /** Mastermind is in play and alive */
    mastermindAlive?: boolean;
    /** Zombuul's first-death protection used */
    zombuulProtectionUsed?: boolean;
  },
): WinResult {
  const alive = seats.filter((s) => s.alive);
  const aliveAssignments = assignments.filter((a) =>
    alive.some((s) => s.id === a.seatId),
  );

  // Find demon
  const roleMap = new Map(allRoles.map((r) => [r.id, r]));
  const demonAssignment = assignments.find((a) => {
    const role = roleMap.get(a.roleId);
    return role?.category === 'demon';
  });

  if (!demonAssignment) {
    return { winner: null, reason: 'No demon assigned' };
  }

  const demonSeat = seats.find((s) => s.id === demonAssignment.seatId);
  const demonAlive = demonSeat?.alive ?? false;

  // Special: Zombuul appears dead but isn't truly dead first time
  const isZombuul = demonAssignment.roleId === 'zombuul';
  if (isZombuul && !demonAlive && !options?.zombuulProtectionUsed) {
    // Zombuul's first death — they register as dead but game continues
    return { winner: null, reason: 'Zombuul first death — game continues' };
  }

  // Good wins: Demon is truly dead
  if (!demonAlive) {
    // Mastermind override: if demon was executed and Mastermind is alive, play 1 more day
    if (options?.demonExecuted && options?.mastermindAlive) {
      return { winner: null, reason: 'Mastermind extends game by 1 day' };
    }
    return { winner: 'good', reason: 'The Demon has been killed' };
  }

  // Evil wins: Only 2 alive players remain
  if (alive.length <= 2) {
    return { winner: 'evil', reason: 'Only 2 players remain alive — evil wins' };
  }

  // Game continues
  return { winner: null, reason: 'Game continues' };
}

/**
 * Check final-day execution result with Mastermind in play.
 * If Mastermind extended the game, the executed player's team loses.
 */
export function resolveMastermindDay(
  executedSeatId: string | null,
  assignments: CharacterAssignment[],
): WinResult {
  if (!executedSeatId) {
    // No execution on Mastermind day — evil wins
    return { winner: 'evil', reason: 'No execution on Mastermind day — evil wins' };
  }

  const assignment = assignments.find((a) => a.seatId === executedSeatId);
  if (!assignment) {
    return { winner: null, reason: 'Unknown seat executed' };
  }

  if (assignment.alignment === 'good') {
    return { winner: 'evil', reason: 'Good player executed on Mastermind day — evil wins' };
  } else {
    return { winner: 'good', reason: 'Evil player executed on Mastermind day — good wins' };
  }
}
