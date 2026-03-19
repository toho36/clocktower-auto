import { describe, expect, it } from 'vitest';
import { setupGame, selectRoles, assignRoles, shuffle, bmrSetupConfig } from './game-setup';
import { BMR_ALL_ROLES } from '../scripts/bmr/roles';

describe('shuffle', () => {
  it('returns a new array of same length', () => {
    const arr = [1, 2, 3, 4, 5];
    const shuffled = shuffle(arr);
    expect(shuffled).toHaveLength(5);
    expect(shuffled.sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it('uses deterministic RNG', () => {
    let seed = 0.5;
    const rng = () => {
      seed = (seed * 16807) % 1;
      return seed;
    };
    const a = shuffle([1, 2, 3, 4, 5], rng);
    seed = 0.5;
    const b = shuffle([1, 2, 3, 4, 5], rng);
    expect(a).toEqual(b);
  });
});

describe('selectRoles', () => {
  it('selects correct number of roles for 7 players', () => {
    const dist = bmrSetupConfig.distributions[7];
    const roles = selectRoles({
      playerCount: 7,
      availableRoles: BMR_ALL_ROLES,
      distribution: dist,
    });
    expect(roles).toHaveLength(7);
  });

  it('includes exactly 1 demon', () => {
    const dist = bmrSetupConfig.distributions[10];
    const roles = selectRoles({
      playerCount: 10,
      availableRoles: BMR_ALL_ROLES,
      distribution: dist,
    });
    const demons = roles.filter((r) => r.category === 'demon');
    expect(demons).toHaveLength(1);
  });

  it('includes correct number of minions', () => {
    const dist = bmrSetupConfig.distributions[12];
    const roles = selectRoles({
      playerCount: 12,
      availableRoles: BMR_ALL_ROLES,
      distribution: dist,
    });
    const minions = roles.filter((r) => r.category === 'minion');
    expect(minions).toHaveLength(2);
  });
});

describe('assignRoles', () => {
  it('assigns one role per seat', () => {
    const seatIds = ['s1', 's2', 's3', 's4', 's5'];
    const dist = bmrSetupConfig.distributions[5];
    const selected = selectRoles({
      playerCount: 5,
      availableRoles: BMR_ALL_ROLES,
      distribution: dist,
    });
    const assignments = assignRoles(seatIds, selected);
    expect(assignments).toHaveLength(5);
    const assignedSeats = assignments.map((a) => a.seatId);
    expect(new Set(assignedSeats).size).toBe(5);
  });
});

describe('setupGame', () => {
  it('returns selected roles and assignments', () => {
    const seatIds = ['s1', 's2', 's3', 's4', 's5', 's6', 's7'];
    const dist = bmrSetupConfig.distributions[7];
    const result = setupGame(seatIds, BMR_ALL_ROLES, dist);
    expect(result.selectedRoles).toHaveLength(7);
    expect(result.assignments).toHaveLength(7);
    // Every assignment has a valid role
    for (const a of result.assignments) {
      expect(result.selectedRoles.some((r) => r.id === a.roleId)).toBe(true);
    }
  });
});
