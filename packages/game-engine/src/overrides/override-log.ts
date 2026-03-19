// ── Override Log ───────────────────────────────────────

export interface OverrideInput {
  eventSequence: number;
  operatorId: string;
  reason: string;
  correction: Record<string, unknown>;
  originalResult?: Record<string, unknown>;
}

export interface OverrideEntry {
  id: string;
  eventSequence: number;
  operatorId: string;
  reason: string;
  correction: Record<string, unknown>;
  originalResult: Record<string, unknown>;
  timestamp: number;
}

let overrideCounter = 0;

/**
 * Record a manual host/admin override against an engine-produced result.
 */
export function recordOverride(input: OverrideInput): OverrideEntry {
  overrideCounter += 1;
  return {
    id: `override-${overrideCounter}`,
    eventSequence: input.eventSequence,
    operatorId: input.operatorId,
    reason: input.reason,
    correction: input.correction,
    originalResult: input.originalResult ?? {},
    timestamp: Date.now(),
  };
}

/**
 * Append an override to an immutable log.
 */
export function appendOverride(
  log: OverrideEntry[],
  input: OverrideInput,
): OverrideEntry[] {
  return [...log, recordOverride(input)];
}
