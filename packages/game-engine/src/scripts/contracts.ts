import type { AlignmentValue, GamePhaseValue } from '../domain/types';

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
  timingWindows: TimingWindow[];
  actionSchema: ActionSchema | null;
  passiveEffects: string[];
}

export function createRoleDefinition(input: RoleDefinition): RoleDefinition {
  return { ...input };
}
