import { describe, expect, it } from 'vitest';
import { getRoleHandler, hasRoleHandler } from './handlers';
import type { GameSnapshot } from '../contracts';
import { emptyHandlerResult } from '../contracts';

// Trigger handler registration by importing
import './handlers';

const baseSnapshot: GameSnapshot = {
  seats: [
    { id: 's1', playerId: 'p1', nickname: 'Alice', order: 0, alive: true, hasVote: true },
    { id: 's2', playerId: 'p2', nickname: 'Bob', order: 1, alive: true, hasVote: true },
    { id: 's3', playerId: 'p3', nickname: 'Charlie', order: 2, alive: true, hasVote: true },
    { id: 's4', playerId: 'p4', nickname: 'Diana', order: 3, alive: true, hasVote: true },
    { id: 's5', playerId: 'p5', nickname: 'Eve', order: 4, alive: true, hasVote: true },
  ],
  assignments: [
    { seatId: 's1', roleId: 'sailor', alignment: 'good' },
    { seatId: 's2', roleId: 'exorcist', alignment: 'good' },
    { seatId: 's3', roleId: 'innkeeper', alignment: 'good' },
    { seatId: 's4', roleId: 'devilsadvocate', alignment: 'evil' },
    { seatId: 's5', roleId: 'shabaloth', alignment: 'evil' },
  ],
  activeEffects: [],
  round: 1,
  phase: 'night',
};

describe('Role handler registry', () => {
  it('has handlers for key BMR roles', () => {
    expect(hasRoleHandler('sailor')).toBe(true);
    expect(hasRoleHandler('innkeeper')).toBe(true);
    expect(hasRoleHandler('shabaloth')).toBe(true);
    expect(hasRoleHandler('pukka')).toBe(true);
    expect(hasRoleHandler('zombuul')).toBe(true);
    expect(hasRoleHandler('po')).toBe(true);
    expect(hasRoleHandler('exorcist')).toBe(true);
    expect(hasRoleHandler('gambler')).toBe(true);
    expect(hasRoleHandler('assassin')).toBe(true);
  });
});

describe('Sailor handler', () => {
  it('makes the target drunk', () => {
    const handler = getRoleHandler('sailor')!;
    const result = handler({ target: 's2' }, 's1', baseSnapshot);
    expect(result.addEffects).toContainEqual({ seatId: 's2', kind: 'drunk' });
  });
});

describe('Innkeeper handler', () => {
  it('protects two targets and drunks one', () => {
    const handler = getRoleHandler('innkeeper')!;
    const result = handler({ targets: ['s1', 's2'] }, 's3', baseSnapshot);
    expect(result.protections).toEqual(['s1', 's2']);
    expect(result.addEffects).toContainEqual({ seatId: 's2', kind: 'drunk' });
  });
});

describe('Shabaloth handler', () => {
  it('kills 2 targets', () => {
    const handler = getRoleHandler('shabaloth')!;
    const result = handler({ targets: ['s1', 's2'] }, 's5', baseSnapshot);
    expect(result.kills).toEqual(['s1', 's2']);
  });
});

describe('Gambler handler', () => {
  it('kills the gambler on wrong guess', () => {
    const handler = getRoleHandler('gambler')!;
    const result = handler(
      { target: 's2', guessedRole: 'sailor' }, // wrong: s2 is exorcist
      's1',
      baseSnapshot,
    );
    expect(result.kills).toContain('s1');
  });

  it('gambler survives on correct guess', () => {
    const handler = getRoleHandler('gambler')!;
    const result = handler(
      { target: 's2', guessedRole: 'exorcist' },
      's1',
      baseSnapshot,
    );
    expect(result.kills).not.toContain('s1');
  });
});

describe('Assassin handler', () => {
  it('kills the target', () => {
    const handler = getRoleHandler('assassin')!;
    const result = handler({ target: 's1' }, 's4', baseSnapshot);
    expect(result.kills).toContain('s1');
  });
});

describe('Exorcist handler', () => {
  it('blocks the demon when targeting them', () => {
    const handler = getRoleHandler('exorcist')!;
    const result = handler({ target: 's5' }, 's2', baseSnapshot);
    expect(result.events.some((e) => e.type === 'exorcist_blocked_demon')).toBe(true);
  });

  it('misses when targeting non-demon', () => {
    const handler = getRoleHandler('exorcist')!;
    const result = handler({ target: 's1' }, 's2', baseSnapshot);
    expect(result.events.some((e) => e.type === 'exorcist_missed')).toBe(true);
  });
});
