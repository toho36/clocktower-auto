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

  it('resolves actions in priority order', () => {
    const result = runScenario('starter-night-loop');
    const actionEvents = result.events.filter((e) => e.type === 'action_resolved');
    expect(actionEvents.length).toBe(2);
    // Sailor (priority 10) before Shabaloth (priority 30)
    expect(actionEvents[0].payload.roleId).toBe('sailor');
    expect(actionEvents[1].payload.roleId).toBe('shabaloth');
  });
});
