// ── Event Log Entry ────────────────────────────────────

export interface EventLogEntry {
  sequence: number;
  timestamp: number;
  actorId: string | null;
  type: string;
  payload: Record<string, unknown>;
}

/**
 * Append a new event to an immutable event log,
 * stamping it with the next sequence number and a timestamp.
 */
export function appendEvent(
  log: EventLogEntry[],
  event: { type: string; [key: string]: unknown },
  actorId: string | null = null,
): EventLogEntry[] {
  const nextSequence = log.length > 0 ? log[log.length - 1].sequence + 1 : 1;

  const { type, ...rest } = event;
  const entry: EventLogEntry = {
    sequence: nextSequence,
    timestamp: Date.now(),
    actorId,
    type,
    payload: rest,
  };

  return [...log, entry];
}

/**
 * Get the last N events from the log.
 */
export function lastEvents(log: EventLogEntry[], n: number): EventLogEntry[] {
  return log.slice(-n);
}
