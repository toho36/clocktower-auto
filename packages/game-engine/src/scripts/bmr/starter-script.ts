import { createScriptDefinition, createRoleDefinition, type RoleDefinition } from '../contracts';

export const grandmother: RoleDefinition = createRoleDefinition({
  id: 'grandmother',
  name: 'Grandmother',
  alignment: 'good',
  timingWindows: [{ phase: 'first_night', priority: 40 }],
  actionSchema: null,
  passiveEffects: ['knows_one_good_player'],
});

export const sailor: RoleDefinition = createRoleDefinition({
  id: 'sailor',
  name: 'Sailor',
  alignment: 'good',
  timingWindows: [{ phase: 'night', priority: 10 }],
  actionSchema: { type: 'choose_player', targetCount: 1, optional: false },
  passiveEffects: ['drunk_protection'],
});

export const exorcist: RoleDefinition = createRoleDefinition({
  id: 'exorcist',
  name: 'Exorcist',
  alignment: 'good',
  timingWindows: [{ phase: 'night', priority: 20 }],
  actionSchema: { type: 'choose_player', targetCount: 1, optional: false },
  passiveEffects: [],
});

export const shabaloth: RoleDefinition = createRoleDefinition({
  id: 'shabaloth',
  name: 'Shabaloth',
  alignment: 'evil',
  timingWindows: [{ phase: 'night', priority: 30 }],
  actionSchema: { type: 'choose_players', targetCount: 2, optional: false },
  passiveEffects: ['demon_kill'],
});

export const BMR_STARTER_ROLES: RoleDefinition[] = [
  grandmother,
  sailor,
  exorcist,
  shabaloth,
];

export const starterBmrScript = createScriptDefinition({
  id: 'bmr-starter',
  name: 'Bad Moon Rising (Starter)',
  roles: BMR_STARTER_ROLES.map((r) => r.id),
  supportedPlayerCounts: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
});
