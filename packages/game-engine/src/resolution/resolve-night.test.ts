import { describe, expect, it } from 'vitest';
import { resolveNight } from './resolve-night';
import { openActionWindow, submitAction } from '../actions/action-window';
import { BMR_STARTER_ROLES } from '../scripts/bmr/starter-script';

describe('resolveNight', () => {
  it('returns events and info packets in deterministic order', () => {
    const result = resolveNight({ windows: [], roles: [] });
    expect(result.events).toEqual([]);
    expect(result.infoPackets).toEqual([]);
  });

  it('processes submitted windows sorted by priority', () => {
    const w1 = submitAction(
      openActionWindow({ seatId: 's1', roleId: 'shabaloth' }),
      { targets: ['s2', 's3'] },
    );
    const w2 = submitAction(
      openActionWindow({ seatId: 's2', roleId: 'sailor' }),
      { target: 's1' },
    );

    const result = resolveNight({
      windows: [w1, w2],
      roles: BMR_STARTER_ROLES,
    });

    // Sailor (priority 10) should resolve before Shabaloth (priority 30)
    expect(result.events[0].roleId).toBe('sailor');
    expect(result.events[1].roleId).toBe('shabaloth');
  });
});
