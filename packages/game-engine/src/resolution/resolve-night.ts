import type { GameEvent, InfoPacket } from '../domain/types';
import type { ActionWindowState } from '../actions/action-window';
import type { RoleDefinition } from '../scripts/contracts';

// ── Resolution Input / Output ──────────────────────────

export interface NightResolutionInput {
  windows: ActionWindowState[];
  roles: RoleDefinition[];
}

export interface NightResolutionResult {
  events: Array<{ type: string; [key: string]: unknown }>;
  infoPackets: Array<{ recipientSeatId: string; type: string; content: Record<string, unknown> }>;
}

/**
 * Resolve a night phase by processing submitted action windows
 * in priority order and emitting events + info packets.
 *
 * This is the skeleton — individual role handlers will be plugged in later.
 */
export function resolveNight(input: NightResolutionInput): NightResolutionResult {
  const events: NightResolutionResult['events'] = [];
  const infoPackets: NightResolutionResult['infoPackets'] = [];

  // Sort windows by role priority (lower = earlier)
  const roleMap = new Map(input.roles.map((r) => [r.id, r]));

  const sorted = [...input.windows].sort((a, b) => {
    const roleA = roleMap.get(a.roleId);
    const roleB = roleMap.get(b.roleId);
    const prioA = roleA?.timingWindows[0]?.priority ?? 99;
    const prioB = roleB?.timingWindows[0]?.priority ?? 99;
    return prioA - prioB;
  });

  for (const window of sorted) {
    if (window.status === 'submitted' && window.action != null) {
      events.push({
        type: 'action_resolved',
        seatId: window.seatId,
        roleId: window.roleId,
        action: window.action,
      });
    }
  }

  return { events, infoPackets };
}
