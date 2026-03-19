import { describe, expect, it } from 'vitest';
import { runScenario } from '../test-utils/run-scenario';

describe('night/day loop', () => {
  it('opens windows, resolves actions, and advances to day', () => {
    const result = runScenario('starter-night-loop');
    expect(result.finalPhase).toBe('day');
  });

  it('records events in the log', () => {
    const result = runScenario('starter-night-loop');
    expect(result.events.length).toBeGreaterThan(0);
    expect(result.events[0].type).toBe('phase_changed');
  });

  it('resolves sailor before demon', () => {
    const result = runScenario('starter-night-loop');
    const sailorEvent = result.events.find((e) => e.type === 'sailor_chose');
    const demonEvent = result.events.find((e) => e.type === 'demon_attacked');
    expect(sailorEvent).toBeDefined();
    expect(demonEvent).toBeDefined();
    expect(sailorEvent!.sequence).toBeLessThan(demonEvent!.sequence);
  });
});
