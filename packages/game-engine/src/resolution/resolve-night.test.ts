import { describe, expect, it } from 'vitest';
import { resolveNight } from './resolve-night';
import { openActionWindow, submitAction } from '../actions/action-window';
import { BMR_ALL_ROLES } from '../scripts/bmr/roles';
import type { GameSnapshot } from '../scripts/contracts';
// Ensure handlers registered
import '../scripts/bmr/handlers';

const snapshot: GameSnapshot = {
  seats: [
    { id: 's1', playerId: 'p1', nickname: 'Alice', order: 0, alive: true, hasVote: true },
    { id: 's2', playerId: 'p2', nickname: 'Bob', order: 1, alive: true, hasVote: true },
    { id: 's3', playerId: 'p3', nickname: 'Charlie', order: 2, alive: true, hasVote: true },
  ],
  assignments: [
    { seatId: 's1', roleId: 'sailor', alignment: 'good' },
    { seatId: 's2', roleId: 'shabaloth', alignment: 'evil' },
    { seatId: 's3', roleId: 'innkeeper', alignment: 'good' },
  ],
  activeEffects: [],
  round: 1,
  phase: 'night',
};

describe('resolveNight', () => {
  it('returns empty results for no windows', () => {
    const result = resolveNight({ windows: [], roles: [], snapshot });
    expect(result.events).toEqual([]);
    expect(result.infoPackets).toEqual([]);
    expect(result.kills).toEqual([]);
  });

  it('processes non-demon actions before demon actions', () => {
    const w1 = submitAction(
      openActionWindow({ seatId: 's2', roleId: 'shabaloth' }),
      { targets: ['s1', 's3'] },
    );
    const w2 = submitAction(
      openActionWindow({ seatId: 's1', roleId: 'sailor' }),
      { target: 's3' },
    );

    const result = resolveNight({
      windows: [w1, w2],
      roles: BMR_ALL_ROLES,
      snapshot,
    });

    // Sailor event should come before demon event
    const sailorIdx = result.events.findIndex((e) => e.type === 'sailor_chose');
    const demonIdx = result.events.findIndex((e) => e.type === 'demon_attacked');
    expect(sailorIdx).toBeGreaterThanOrEqual(0);
    expect(demonIdx).toBeGreaterThanOrEqual(0);
    expect(sailorIdx).toBeLessThan(demonIdx);
  });

  it('respects protections against demon kills', () => {
    const w1 = submitAction(
      openActionWindow({ seatId: 's3', roleId: 'innkeeper' }),
      { targets: ['s1', 's2'] },
    );
    const w2 = submitAction(
      openActionWindow({ seatId: 's2', roleId: 'shabaloth' }),
      { targets: ['s1', 's3'] },
    );

    const result = resolveNight({
      windows: [w1, w2],
      roles: BMR_ALL_ROLES,
      snapshot,
    });

    // s1 was protected by innkeeper, so should not be killed
    expect(result.kills).not.toContain('s1');
  });
});
