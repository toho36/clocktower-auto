import { describe, expect, it } from 'vitest';
import { recordOverride, appendOverride } from './override-log';

describe('recordOverride', () => {
  it('captures original result, correction, and reason', () => {
    const entry = recordOverride({
      eventSequence: 4,
      operatorId: 'host-1',
      reason: 'player disconnected',
      correction: { type: 'mark_dead', seatId: 's2' },
    });
    expect(entry.reason).toBe('player disconnected');
    expect(entry.operatorId).toBe('host-1');
    expect(entry.correction).toEqual({ type: 'mark_dead', seatId: 's2' });
    expect(entry.eventSequence).toBe(4);
  });
});

describe('appendOverride', () => {
  it('appends to an immutable log', () => {
    const log = appendOverride([], {
      eventSequence: 1,
      operatorId: 'host-1',
      reason: 'test',
      correction: {},
    });
    expect(log).toHaveLength(1);
    const log2 = appendOverride(log, {
      eventSequence: 2,
      operatorId: 'host-1',
      reason: 'test2',
      correction: {},
    });
    expect(log2).toHaveLength(2);
    expect(log).toHaveLength(1); // original unchanged
  });
});
