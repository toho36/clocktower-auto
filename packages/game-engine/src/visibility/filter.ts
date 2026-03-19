import type { GameEvent } from '../domain/types';

interface VisibleEvent {
  type: string;
  [key: string]: unknown;
}

/**
 * Filter an event payload so only information the given player
 * (or host/admin) is entitled to see is returned.
 */
export function filterEventForPlayer(
  event: Record<string, unknown>,
  viewerSeatId: string,
  isHost: boolean,
): VisibleEvent {
  // Host/admin sees everything
  if (isHost) {
    return event as VisibleEvent;
  }

  const type = event.type as string;

  // Role assignments are only visible to the assigned seat
  if (type === 'role_assigned') {
    if (event.seatId === viewerSeatId) {
      return event as VisibleEvent;
    }
    return { type };
  }

  // Action submissions are private to the actor
  if (type === 'action_submitted') {
    if (event.seatId === viewerSeatId) {
      return event as VisibleEvent;
    }
    return { type };
  }

  // Deaths are public
  if (type === 'player_died') {
    return event as VisibleEvent;
  }

  // Phase changes are public
  if (type === 'phase_changed') {
    return event as VisibleEvent;
  }

  // Default: strip private fields, return type only
  return { type };
}

/**
 * Filter a list of events for a specific player's view.
 */
export function filterEventsForPlayer(
  events: Record<string, unknown>[],
  viewerSeatId: string,
  isHost: boolean,
): VisibleEvent[] {
  return events.map((e) => filterEventForPlayer(e, viewerSeatId, isHost));
}
