import type { AlignmentValue, GamePhaseValue, StatusEffectKindValue } from '../domain/types';

// ── Script Definition ──────────────────────────────────

export interface ScriptDefinition {
  id: string;
  name: string;
  roles: string[];
  supportedPlayerCounts: number[];
}

export function createScriptDefinition(input: ScriptDefinition): ScriptDefinition {
  if (!input.roles.length) {
    throw new Error('Script must have at least one role');
  }
  if (!input.supportedPlayerCounts.length) {
    throw new Error('Script must support at least one player count');
  }
  return { ...input };
}

// ── Role Categories ────────────────────────────────────

export const RoleCategory = {
  TOWNSFOLK: 'townsfolk',
  OUTSIDER: 'outsider',
  MINION: 'minion',
  DEMON: 'demon',
} as const;

export type RoleCategoryValue = (typeof RoleCategory)[keyof typeof RoleCategory];

// ── Role Definition ────────────────────────────────────

export interface TimingWindow {
  phase: GamePhaseValue;
  priority: number;
}

export interface ActionSchema {
  type: string;
  targetCount: number;
  optional: boolean;
}

export interface RoleDefinition {
  id: string;
  name: string;
  alignment: AlignmentValue;
  category: RoleCategoryValue;
  timingWindows: TimingWindow[];
  actionSchema: ActionSchema | null;
  passiveEffects: string[];
  /** Brief ability description for the player */
  ability: string;
  /** First night info? (e.g. Grandmother learns a good player) */
  firstNightInfo?: boolean;
}

export function createRoleDefinition(input: RoleDefinition): RoleDefinition {
  return { ...input };
}

// ── Role Handler ───────────────────────────────────────

/**
 * Game state snapshot passed to role handlers during resolution.
 */
export interface GameSnapshot {
  seats: SeatSnapshot[];
  assignments: AssignmentSnapshot[];
  activeEffects: EffectSnapshot[];
  round: number;
  phase: GamePhaseValue;
}

export interface SeatSnapshot {
  id: string;
  playerId: string;
  nickname: string;
  order: number;
  alive: boolean;
  hasVote: boolean;
}

export interface AssignmentSnapshot {
  seatId: string;
  roleId: string;
  alignment: AlignmentValue;
}

export interface EffectSnapshot {
  seatId: string;
  kind: StatusEffectKindValue;
  sourceRoleId: string;
}

/**
 * Result of a role handler resolving an action.
 */
export interface RoleHandlerResult {
  /** Events to append to the game log */
  events: Array<{ type: string;[key: string]: unknown }>;
  /** Private info packets for players */
  infoPackets: Array<{ recipientSeatId: string; type: string; content: Record<string, unknown> }>;
  /** Kills to apply (seatIds) */
  kills: string[];
  /** Protections to apply (seatIds) */
  protections: string[];
  /** Status effects to add */
  addEffects: Array<{ seatId: string; kind: StatusEffectKindValue }>;
  /** Status effects to remove (by seatId + kind) */
  removeEffects: Array<{ seatId: string; kind: StatusEffectKindValue }>;
}

export function emptyHandlerResult(): RoleHandlerResult {
  return { events: [], infoPackets: [], kills: [], protections: [], addEffects: [], removeEffects: [] };
}

/**
 * A role handler function that resolves a night action.
 */
export type RoleHandler = (
  action: unknown,
  actorSeatId: string,
  snapshot: GameSnapshot,
) => RoleHandlerResult;

// ── Setup Distribution ─────────────────────────────────

/**
 * Defines how many of each role category to distribute
 * based on player count.
 */
export interface SetupDistribution {
  townsfolk: number;
  outsiders: number;
  minions: number;
  demons: number;
}

export interface ScriptSetupConfig {
  scriptId: string;
  distributions: Record<number, SetupDistribution>;
}
