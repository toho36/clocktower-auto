import { describe, expect, it } from 'vitest';
import { appendEvent, lastEvents } from './event-log';

describe('appendEvent', () => {
  it('adds a monotonically ordered event entry', () => {
    const log = appendEvent([], { type: 'phase_changed', phase: 'night' });
    expect(log[0].sequence).toBe(1);
    expect(log[0].type).toBe('phase_changed');
    expect(log[0].payload).toEqual({ phase: 'night' });
  });

  it('increments sequence numbers', () => {
    let log = appendEvent([], { type: 'a' });
    log = appendEvent(log, { type: 'b' });
    log = appendEvent(log, { type: 'c' });
    expect(log.map((e) => e.sequence)).toEqual([1, 2, 3]);
  });

  it('records actor id', () => {
    const log = appendEvent([], { type: 'action' }, 'player-1');
    expect(log[0].actorId).toBe('player-1');
  });
});

describe('lastEvents', () => {
  it('returns the last N events', () => {
    let log = appendEvent([], { type: 'a' });
    log = appendEvent(log, { type: 'b' });
    log = appendEvent(log, { type: 'c' });
    const last = lastEvents(log, 2);
    expect(last.map((e) => e.type)).toEqual(['b', 'c']);
  });
});
