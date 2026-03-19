import { describe, expect, it } from 'vitest';
import { createScriptDefinition, createRoleDefinition, RoleCategory } from './contracts';

describe('createScriptDefinition', () => {
  it('requires roles and player counts', () => {
    const script = createScriptDefinition({
      id: 'bmr',
      name: 'Bad Moon Rising',
      roles: ['shabaloth'],
      supportedPlayerCounts: [7, 8, 9],
    });
    expect(script.id).toBe('bmr');
    expect(script.roles).toContain('shabaloth');
  });

  it('throws if no roles', () => {
    expect(() =>
      createScriptDefinition({
        id: 'empty',
        name: 'Empty',
        roles: [],
        supportedPlayerCounts: [5],
      }),
    ).toThrow('at least one role');
  });
});

describe('createRoleDefinition', () => {
  it('creates a role with alignment, category, and timing', () => {
    const role = createRoleDefinition({
      id: 'grandmother',
      name: 'Grandmother',
      alignment: 'good',
      category: RoleCategory.TOWNSFOLK,
      timingWindows: [{ phase: 'first_night', priority: 40 }],
      actionSchema: null,
      passiveEffects: [],
      ability: 'You learn a good player.',
    });
    expect(role.alignment).toBe('good');
    expect(role.category).toBe('townsfolk');
  });
});

describe('RoleCategory', () => {
  it('has all four categories', () => {
    expect(RoleCategory.TOWNSFOLK).toBe('townsfolk');
    expect(RoleCategory.OUTSIDER).toBe('outsider');
    expect(RoleCategory.MINION).toBe('minion');
    expect(RoleCategory.DEMON).toBe('demon');
  });
});
