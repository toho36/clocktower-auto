import type { CharacterAssignment, AlignmentValue } from '../domain/types';
import {
  type RoleDefinition,
  type SetupDistribution,
  type ScriptSetupConfig,
  RoleCategory,
} from '../scripts/contracts';

// ── Shuffling ──────────────────────────────────────────

/** Fisher-Yates shuffle (returns new array). */
export function shuffle<T>(arr: T[], rng: () => number = Math.random): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// ── BMR Distribution Table ─────────────────────────────

/**
 * Official Blood on the Clocktower distribution for player counts.
 * Format: [townsfolk, outsiders, minions, demons]
 */
const BMR_DISTRIBUTIONS: Record<number, SetupDistribution> = {
  5:  { townsfolk: 3, outsiders: 0, minions: 1, demons: 1 },
  6:  { townsfolk: 3, outsiders: 1, minions: 1, demons: 1 },
  7:  { townsfolk: 5, outsiders: 0, minions: 1, demons: 1 },
  8:  { townsfolk: 5, outsiders: 1, minions: 1, demons: 1 },
  9:  { townsfolk: 5, outsiders: 2, minions: 1, demons: 1 },
  10: { townsfolk: 7, outsiders: 0, minions: 2, demons: 1 },
  11: { townsfolk: 7, outsiders: 1, minions: 2, demons: 1 },
  12: { townsfolk: 7, outsiders: 2, minions: 2, demons: 1 },
  13: { townsfolk: 9, outsiders: 0, minions: 3, demons: 1 },
  14: { townsfolk: 9, outsiders: 1, minions: 3, demons: 1 },
  15: { townsfolk: 9, outsiders: 2, minions: 3, demons: 1 },
};

export const bmrSetupConfig: ScriptSetupConfig = {
  scriptId: 'bmr',
  distributions: BMR_DISTRIBUTIONS,
};

// ── Role Selection ─────────────────────────────────────

export interface SetupInput {
  playerCount: number;
  availableRoles: RoleDefinition[];
  distribution: SetupDistribution;
  rng?: () => number;
}

export interface SetupResult {
  selectedRoles: RoleDefinition[];
  assignments: CharacterAssignment[];
}

/**
 * Select roles for a game based on player count and distribution rules.
 */
export function selectRoles(input: SetupInput): RoleDefinition[] {
  const { playerCount, availableRoles, distribution, rng } = input;

  const townsfolk = shuffle(
    availableRoles.filter((r) => r.category === RoleCategory.TOWNSFOLK),
    rng,
  ).slice(0, distribution.townsfolk);

  const outsiders = shuffle(
    availableRoles.filter((r) => r.category === RoleCategory.OUTSIDER),
    rng,
  ).slice(0, distribution.outsiders);

  const minions = shuffle(
    availableRoles.filter((r) => r.category === RoleCategory.MINION),
    rng,
  ).slice(0, distribution.minions);

  const demons = shuffle(
    availableRoles.filter((r) => r.category === RoleCategory.DEMON),
    rng,
  ).slice(0, distribution.demons);

  const selected = [...townsfolk, ...outsiders, ...minions, ...demons];

  if (selected.length !== playerCount) {
    throw new Error(
      `Role selection mismatch: selected ${selected.length} roles for ${playerCount} players`,
    );
  }

  return selected;
}

/**
 * Assign selected roles to seat IDs randomly.
 */
export function assignRoles(
  seatIds: string[],
  selectedRoles: RoleDefinition[],
  rng?: () => number,
): CharacterAssignment[] {
  if (seatIds.length !== selectedRoles.length) {
    throw new Error(
      `Seat count (${seatIds.length}) must match role count (${selectedRoles.length})`,
    );
  }

  const shuffledRoles = shuffle(selectedRoles, rng);

  return seatIds.map((seatId, i) => ({
    seatId,
    roleId: shuffledRoles[i].id,
    alignment: shuffledRoles[i].alignment,
  }));
}

/**
 * Full setup: select roles and assign them to seats.
 */
export function setupGame(
  seatIds: string[],
  availableRoles: RoleDefinition[],
  distribution: SetupDistribution,
  rng?: () => number,
): SetupResult {
  const selectedRoles = selectRoles({
    playerCount: seatIds.length,
    availableRoles,
    distribution,
    rng,
  });

  const assignments = assignRoles(seatIds, selectedRoles, rng);

  return { selectedRoles, assignments };
}
