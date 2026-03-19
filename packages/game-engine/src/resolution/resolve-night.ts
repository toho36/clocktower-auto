import type { ActionWindowState } from '../actions/action-window';
import {
  type RoleDefinition,
  type RoleHandlerResult,
  type GameSnapshot,
  emptyHandlerResult,
} from '../scripts/contracts';
import { getRoleHandler } from '../scripts/bmr/handlers';

// ── Resolution Input / Output ──────────────────────────

export interface NightResolutionInput {
  windows: ActionWindowState[];
  roles: RoleDefinition[];
  snapshot: GameSnapshot;
  /** Whether the exorcist blocked the demon this night */
  demonBlocked?: boolean;
}

export interface NightResolutionResult {
  events: Array<{ type: string;[key: string]: unknown }>;
  infoPackets: Array<{ recipientSeatId: string; type: string; content: Record<string, unknown> }>;
  kills: string[];
  protections: string[];
  addEffects: Array<{ seatId: string; kind: string }>;
  removeEffects: Array<{ seatId: string; kind: string }>;
}

/**
 * Resolve a night phase by processing submitted action windows
 * in priority order, running role handlers, and collecting results.
 */
export function resolveNight(input: NightResolutionInput): NightResolutionResult {
  const allEvents: NightResolutionResult['events'] = [];
  const allInfoPackets: NightResolutionResult['infoPackets'] = [];
  const allKills: string[] = [];
  const allProtections: string[] = [];
  const allAddEffects: NightResolutionResult['addEffects'] = [];
  const allRemoveEffects: NightResolutionResult['removeEffects'] = [];

  // Sort windows by role priority (lower = earlier)
  const roleMap = new Map(input.roles.map((r) => [r.id, r]));

  const sorted = [...input.windows].sort((a, b) => {
    const roleA = roleMap.get(a.roleId);
    const roleB = roleMap.get(b.roleId);
    const prioA = roleA?.timingWindows[0]?.priority ?? 99;
    const prioB = roleB?.timingWindows[0]?.priority ?? 99;
    return prioA - prioB;
  });

  // First pass: collect protections and non-demon actions
  // Second pass: demon kills (so protections are known)
  const demonWindows: ActionWindowState[] = [];
  const nonDemonWindows: ActionWindowState[] = [];

  for (const window of sorted) {
    const role = roleMap.get(window.roleId);
    if (role?.category === 'demon') {
      demonWindows.push(window);
    } else {
      nonDemonWindows.push(window);
    }
  }

  // Process non-demon actions first
  for (const window of nonDemonWindows) {
    if (window.status !== 'submitted' || window.action == null) continue;

    const handler = getRoleHandler(window.roleId);
    if (handler) {
      const result = handler(window.action, window.seatId, input.snapshot);
      mergeResult(result, allEvents, allInfoPackets, allKills, allProtections, allAddEffects, allRemoveEffects);
    } else {
      // Fallback: log the action
      allEvents.push({
        type: 'action_resolved',
        seatId: window.seatId,
        roleId: window.roleId,
        action: window.action,
      });
    }
  }

  // Process demon actions (check if blocked by exorcist)
  for (const window of demonWindows) {
    if (window.status !== 'submitted' || window.action == null) continue;

    if (input.demonBlocked) {
      allEvents.push({
        type: 'demon_blocked',
        seatId: window.seatId,
        roleId: window.roleId,
      });
      continue;
    }

    const handler = getRoleHandler(window.roleId);
    if (handler) {
      const result = handler(window.action, window.seatId, input.snapshot);
      mergeResult(result, allEvents, allInfoPackets, allKills, allProtections, allAddEffects, allRemoveEffects);
    } else {
      allEvents.push({
        type: 'action_resolved',
        seatId: window.seatId,
        roleId: window.roleId,
        action: window.action,
      });
    }
  }

  // Apply protections: remove protected seats from kills
  // (Assassin kills bypass protection — handled by special flag)
  const effectiveKills = resolveKillsVsProtections(allKills, allProtections, allEvents);

  return {
    events: allEvents,
    infoPackets: allInfoPackets,
    kills: effectiveKills,
    protections: allProtections,
    addEffects: allAddEffects,
    removeEffects: allRemoveEffects,
  };
}

function mergeResult(
  result: RoleHandlerResult,
  events: NightResolutionResult['events'],
  infoPackets: NightResolutionResult['infoPackets'],
  kills: string[],
  protections: string[],
  addEffects: NightResolutionResult['addEffects'],
  removeEffects: NightResolutionResult['removeEffects'],
) {
  events.push(...result.events);
  infoPackets.push(...result.infoPackets);
  kills.push(...result.kills);
  protections.push(...result.protections);
  addEffects.push(...result.addEffects);
  removeEffects.push(...result.removeEffects);
}

/**
 * Remove protected seats from the kill list.
 * Assassin kills (type 'assassin_killed') bypass all protection.
 */
function resolveKillsVsProtections(
  kills: string[],
  protections: string[],
  events: Array<{ type: string;[key: string]: unknown }>,
): string[] {
  const protectedSet = new Set(protections);
  const assassinTargets = new Set(
    events
      .filter((e) => e.type === 'assassin_killed')
      .map((e) => e.target as string),
  );

  return kills.filter((seatId) => {
    // Assassin kills bypass protection
    if (assassinTargets.has(seatId)) return true;
    // Protected seats survive
    if (protectedSet.has(seatId)) {
      events.push({ type: 'kill_prevented', seatId, reason: 'protection' });
      return false;
    }
    return true;
  });
}
