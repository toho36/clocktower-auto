import type { Seat } from '../domain/types';

// ── Nomination ─────────────────────────────────────────

export interface Nomination {
  id: string;
  nominatorSeatId: string;
  nomineeSeatId: string;
  votes: VoteRecord[];
  resolved: boolean;
  votesFor: number;
  votesAgainst: number;
}

export interface VoteRecord {
  seatId: string;
  vote: 'yes' | 'no';
}

let nominationCounter = 0;

export function createNomination(
  nominatorSeatId: string,
  nomineeSeatId: string,
): Nomination {
  nominationCounter += 1;
  return {
    id: `nom-${nominationCounter}`,
    nominatorSeatId,
    nomineeSeatId,
    votes: [],
    resolved: false,
    votesFor: 0,
    votesAgainst: 0,
  };
}

// ── Voting ─────────────────────────────────────────────

export function castVote(
  nomination: Nomination,
  seatId: string,
  vote: 'yes' | 'no',
): Nomination {
  if (nomination.resolved) {
    throw new Error('Cannot vote on a resolved nomination');
  }
  if (nomination.votes.some((v) => v.seatId === seatId)) {
    throw new Error(`Seat ${seatId} has already voted`);
  }

  const votes = [...nomination.votes, { seatId, vote }];
  return {
    ...nomination,
    votes,
    votesFor: votes.filter((v) => v.vote === 'yes').length,
    votesAgainst: votes.filter((v) => v.vote === 'no').length,
  };
}

/**
 * Resolve a nomination after all votes are in.
 */
export function resolveNomination(nomination: Nomination): Nomination {
  return {
    ...nomination,
    resolved: true,
  };
}

// ── Execution ──────────────────────────────────────────

export interface ExecutionInput {
  nominations: Nomination[];
  alivePlayers: number;
}

export interface ExecutionResult {
  /** Seat to execute (null if no execution) */
  executedSeatId: string | null;
  /** The winning nomination */
  winningNomination: Nomination | null;
  /** Whether the vote threshold was met */
  thresholdMet: boolean;
  /** Required votes to execute */
  requiredVotes: number;
}

/**
 * Determine if anyone should be executed based on nominations.
 * 
 * Rules:
 * - Need votes >= ceil(alive players / 2) to execute
 * - If tied, no execution
 * - Highest votes wins if above threshold
 */
export function resolveExecution(input: ExecutionInput): ExecutionResult {
  const requiredVotes = Math.ceil(input.alivePlayers / 2);

  // Find nomination with most votes
  const resolved = input.nominations.filter((n) => n.resolved);
  if (resolved.length === 0) {
    return {
      executedSeatId: null,
      winningNomination: null,
      thresholdMet: false,
      requiredVotes,
    };
  }

  // Sort by votes descending
  const sorted = [...resolved].sort((a, b) => b.votesFor - a.votesFor);
  const top = sorted[0];

  // Check threshold
  if (top.votesFor < requiredVotes) {
    return {
      executedSeatId: null,
      winningNomination: top,
      thresholdMet: false,
      requiredVotes,
    };
  }

  // Check for tie
  if (sorted.length > 1 && sorted[1].votesFor === top.votesFor) {
    return {
      executedSeatId: null,
      winningNomination: null,
      thresholdMet: true,
      requiredVotes,
    };
  }

  return {
    executedSeatId: top.nomineeSeatId,
    winningNomination: top,
    thresholdMet: true,
    requiredVotes,
  };
}

// ── Dead vote ──────────────────────────────────────────

/**
 * Dead players get exactly 1 vote token to use for the rest of the game.
 * This returns whether a dead player can still vote.
 */
export function canVote(seat: Seat): boolean {
  if (seat.alive) return true;
  return seat.hasVote; // dead players with vote token
}

/**
 * Use a dead player's vote token.
 */
export function useDeadVote(seat: Seat): Seat {
  if (seat.alive) return seat;
  return { ...seat, hasVote: false };
}
