import { describe, expect, it } from 'vitest';
import {
  BMR_ALL_ROLES,
  BMR_TOWNSFOLK,
  BMR_OUTSIDERS,
  BMR_MINIONS,
  BMR_DEMONS,
  bmrScript,
} from './roles';

describe('BMR roles', () => {
  it('has 13 townsfolk', () => {
    expect(BMR_TOWNSFOLK).toHaveLength(13);
  });

  it('has 4 outsiders', () => {
    expect(BMR_OUTSIDERS).toHaveLength(4);
  });

  it('has 4 minions', () => {
    expect(BMR_MINIONS).toHaveLength(4);
  });

  it('has 4 demons', () => {
    expect(BMR_DEMONS).toHaveLength(4);
  });

  it('has 25 total roles', () => {
    expect(BMR_ALL_ROLES).toHaveLength(25);
  });

  it('all roles have unique IDs', () => {
    const ids = BMR_ALL_ROLES.map((r) => r.id);
    expect(new Set(ids).size).toBe(25);
  });

  it('all roles have ability descriptions', () => {
    for (const role of BMR_ALL_ROLES) {
      expect(role.ability).toBeTruthy();
    }
  });

  it('all roles have correct category', () => {
    for (const r of BMR_TOWNSFOLK) expect(r.category).toBe('townsfolk');
    for (const r of BMR_OUTSIDERS) expect(r.category).toBe('outsider');
    for (const r of BMR_MINIONS) expect(r.category).toBe('minion');
    for (const r of BMR_DEMONS) expect(r.category).toBe('demon');
  });

  it('all townsfolk and outsiders are good', () => {
    for (const r of [...BMR_TOWNSFOLK, ...BMR_OUTSIDERS]) {
      expect(r.alignment).toBe('good');
    }
  });

  it('all minions and demons are evil', () => {
    for (const r of [...BMR_MINIONS, ...BMR_DEMONS]) {
      expect(r.alignment).toBe('evil');
    }
  });
});

describe('bmrScript', () => {
  it('contains all 25 role IDs', () => {
    expect(bmrScript.roles).toHaveLength(25);
  });

  it('supports 5-15 players', () => {
    expect(bmrScript.supportedPlayerCounts).toEqual([5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
  });
});
