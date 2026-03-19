import { createRoleDefinition, createScriptDefinition, type RoleDefinition } from '../contracts';

// ═══════════════════════════════════════════════════════
// Bad Moon Rising — Townsfolk (13 roles)
// ═══════════════════════════════════════════════════════

export const grandmother: RoleDefinition = createRoleDefinition({
  id: 'grandmother',
  name: 'Grandmother',
  alignment: 'good',
  category: 'townsfolk',
  timingWindows: [{ phase: 'first_night', priority: 39 }],
  actionSchema: null,
  passiveEffects: [],
  ability: 'You start knowing a good player & their character. If the Demon kills them, you die too.',
  firstNightInfo: true,
});

export const sailor: RoleDefinition = createRoleDefinition({
  id: 'sailor',
  name: 'Sailor',
  alignment: 'good',
  category: 'townsfolk',
  timingWindows: [
    { phase: 'first_night', priority: 10 },
    { phase: 'night', priority: 10 },
  ],
  actionSchema: { type: 'choose_player', targetCount: 1, optional: false },
  passiveEffects: ['cannot_die'],
  ability: 'Each night, choose an alive player: either you or they are drunk until dusk. You can\'t die.',
});

export const chambermaid: RoleDefinition = createRoleDefinition({
  id: 'chambermaid',
  name: 'Chambermaid',
  alignment: 'good',
  category: 'townsfolk',
  timingWindows: [
    { phase: 'first_night', priority: 50 },
    { phase: 'night', priority: 50 },
  ],
  actionSchema: { type: 'choose_players', targetCount: 2, optional: false },
  passiveEffects: [],
  ability: 'Each night, choose 2 alive players (not yourself): you learn how many woke tonight due to their ability.',
});

export const exorcist: RoleDefinition = createRoleDefinition({
  id: 'exorcist',
  name: 'Exorcist',
  alignment: 'good',
  category: 'townsfolk',
  timingWindows: [{ phase: 'night', priority: 20 }],
  actionSchema: { type: 'choose_player', targetCount: 1, optional: false },
  passiveEffects: [],
  ability: 'Each night* (not the 1st), choose a player (different to last night): the Demon, if chosen, learns who you are then doesn\'t wake tonight.',
});

export const innkeeper: RoleDefinition = createRoleDefinition({
  id: 'innkeeper',
  name: 'Innkeeper',
  alignment: 'good',
  category: 'townsfolk',
  timingWindows: [{ phase: 'night', priority: 15 }],
  actionSchema: { type: 'choose_players', targetCount: 2, optional: false },
  passiveEffects: [],
  ability: 'Each night* (not the 1st), choose 2 players: they can\'t die tonight, but 1 is drunk until dusk.',
});

export const gambler: RoleDefinition = createRoleDefinition({
  id: 'gambler',
  name: 'Gambler',
  alignment: 'good',
  category: 'townsfolk',
  timingWindows: [{ phase: 'night', priority: 5 }],
  actionSchema: { type: 'gamble', targetCount: 1, optional: false },
  passiveEffects: [],
  ability: 'Each night* (not the 1st), choose a player & guess their character: if you guess wrong, you die.',
});

export const gossip: RoleDefinition = createRoleDefinition({
  id: 'gossip',
  name: 'Gossip',
  alignment: 'good',
  category: 'townsfolk',
  timingWindows: [],
  actionSchema: null,
  passiveEffects: ['gossip_statement'],
  ability: 'Each day, you may make a public statement. Tonight, if it was true, a player dies.',
});

export const courtier: RoleDefinition = createRoleDefinition({
  id: 'courtier',
  name: 'Courtier',
  alignment: 'good',
  category: 'townsfolk',
  timingWindows: [{ phase: 'night', priority: 8 }],
  actionSchema: { type: 'choose_character', targetCount: 1, optional: true },
  passiveEffects: [],
  ability: 'Once per game, at night, choose a character: they are drunk for 3 nights & 3 days.',
});

export const professor: RoleDefinition = createRoleDefinition({
  id: 'professor',
  name: 'Professor',
  alignment: 'good',
  category: 'townsfolk',
  timingWindows: [{ phase: 'night', priority: 45 }],
  actionSchema: { type: 'choose_player', targetCount: 1, optional: true },
  passiveEffects: [],
  ability: 'Once per game, at night* (not the 1st), choose a dead player: if they are a Townsfolk, they are resurrected.',
});

export const minstrel: RoleDefinition = createRoleDefinition({
  id: 'minstrel',
  name: 'Minstrel',
  alignment: 'good',
  category: 'townsfolk',
  timingWindows: [],
  actionSchema: null,
  passiveEffects: ['minstrel_drunk'],
  ability: 'When a Minion dies by execution, all other players (except Townsfolk) are drunk until dusk tomorrow.',
});

export const tealady: RoleDefinition = createRoleDefinition({
  id: 'tealady',
  name: 'Tea Lady',
  alignment: 'good',
  category: 'townsfolk',
  timingWindows: [],
  actionSchema: null,
  passiveEffects: ['tea_lady_protection'],
  ability: 'If both your alive neighbours are good, they can\'t die.',
});

export const pacifist: RoleDefinition = createRoleDefinition({
  id: 'pacifist',
  name: 'Pacifist',
  alignment: 'good',
  category: 'townsfolk',
  timingWindows: [],
  actionSchema: null,
  passiveEffects: ['pacifist_protection'],
  ability: 'Executed good players might not die.',
});

export const fool: RoleDefinition = createRoleDefinition({
  id: 'fool',
  name: 'Fool',
  alignment: 'good',
  category: 'townsfolk',
  timingWindows: [],
  actionSchema: null,
  passiveEffects: ['fool_protection'],
  ability: 'The first time you die, you don\'t.',
});

// ═══════════════════════════════════════════════════════
// Bad Moon Rising — Outsiders (4 roles)
// ═══════════════════════════════════════════════════════

export const tinker: RoleDefinition = createRoleDefinition({
  id: 'tinker',
  name: 'Tinker',
  alignment: 'good',
  category: 'outsider',
  timingWindows: [],
  actionSchema: null,
  passiveEffects: ['might_die'],
  ability: 'You might die at any time.',
});

export const moonchild: RoleDefinition = createRoleDefinition({
  id: 'moonchild',
  name: 'Moonchild',
  alignment: 'good',
  category: 'outsider',
  timingWindows: [],
  actionSchema: null,
  passiveEffects: ['moonchild_revenge'],
  ability: 'When you learn that you died, publicly choose 1 alive player. Tonight, if it was a good player, they die.',
});

export const goon: RoleDefinition = createRoleDefinition({
  id: 'goon',
  name: 'Goon',
  alignment: 'good',
  category: 'outsider',
  timingWindows: [],
  actionSchema: null,
  passiveEffects: ['goon_alignment_flip'],
  ability: 'Each night, the 1st player to choose you with their ability is drunk until dusk. You become their alignment.',
});

export const lunatic: RoleDefinition = createRoleDefinition({
  id: 'lunatic',
  name: 'Lunatic',
  alignment: 'good',
  category: 'outsider',
  timingWindows: [
    { phase: 'first_night', priority: 7 },
    { phase: 'night', priority: 7 },
  ],
  actionSchema: { type: 'choose_players', targetCount: 2, optional: false },
  passiveEffects: [],
  ability: 'You think you are a Demon, but you are not. The Demon knows who you are & who you choose at night.',
});

// ═══════════════════════════════════════════════════════
// Bad Moon Rising — Minions (4 roles)
// ═══════════════════════════════════════════════════════

export const godfather: RoleDefinition = createRoleDefinition({
  id: 'godfather',
  name: 'Godfather',
  alignment: 'evil',
  category: 'minion',
  timingWindows: [{ phase: 'night', priority: 40 }],
  actionSchema: null,
  passiveEffects: ['godfather_kill'],
  ability: 'If you die by execution, an alive Outsider might die instead. You register as good.',
  firstNightInfo: true,
});

export const devilsadvocate: RoleDefinition = createRoleDefinition({
  id: 'devilsadvocate',
  name: "Devil's Advocate",
  alignment: 'evil',
  category: 'minion',
  timingWindows: [
    { phase: 'first_night', priority: 22 },
    { phase: 'night', priority: 22 },
  ],
  actionSchema: { type: 'choose_player', targetCount: 1, optional: false },
  passiveEffects: [],
  ability: 'Each night, choose a living player (different to last night): if executed tomorrow, they don\'t die.',
});

export const assassin: RoleDefinition = createRoleDefinition({
  id: 'assassin',
  name: 'Assassin',
  alignment: 'evil',
  category: 'minion',
  timingWindows: [{ phase: 'night', priority: 35 }],
  actionSchema: { type: 'choose_player', targetCount: 1, optional: true },
  passiveEffects: [],
  ability: 'Once per game, at night* (not the 1st), choose a player: they die, even if for some reason they could not.',
});

export const mastermind: RoleDefinition = createRoleDefinition({
  id: 'mastermind',
  name: 'Mastermind',
  alignment: 'evil',
  category: 'minion',
  timingWindows: [],
  actionSchema: null,
  passiveEffects: ['mastermind_execution'],
  ability: 'If the Demon dies by execution (ending the game), play for 1 more day. If a player is then executed, their team loses.',
});

// ═══════════════════════════════════════════════════════
// Bad Moon Rising — Demons (4 roles, only 1 per game)
// ═══════════════════════════════════════════════════════

export const zombuul: RoleDefinition = createRoleDefinition({
  id: 'zombuul',
  name: 'Zombuul',
  alignment: 'evil',
  category: 'demon',
  timingWindows: [{ phase: 'night', priority: 30 }],
  actionSchema: { type: 'choose_player', targetCount: 1, optional: true },
  passiveEffects: ['appear_dead'],
  ability: 'Each night* (not the 1st), if no-one died today, choose a player: they die. The 1st time you die, you live but register as dead.',
});

export const pukka: RoleDefinition = createRoleDefinition({
  id: 'pukka',
  name: 'Pukka',
  alignment: 'evil',
  category: 'demon',
  timingWindows: [
    { phase: 'first_night', priority: 28 },
    { phase: 'night', priority: 28 },
  ],
  actionSchema: { type: 'choose_player', targetCount: 1, optional: false },
  passiveEffects: ['poison_kill'],
  ability: 'Each night, choose a player: they are poisoned. The previously poisoned player dies then becomes healthy.',
});

export const shabaloth: RoleDefinition = createRoleDefinition({
  id: 'shabaloth',
  name: 'Shabaloth',
  alignment: 'evil',
  category: 'demon',
  timingWindows: [{ phase: 'night', priority: 30 }],
  actionSchema: { type: 'choose_players', targetCount: 2, optional: false },
  passiveEffects: ['revive_eaten'],
  ability: 'Each night* (not the 1st), choose 2 players: they die. A dead player you chose last night might be regurgitated.',
});

export const po: RoleDefinition = createRoleDefinition({
  id: 'po',
  name: 'Po',
  alignment: 'evil',
  category: 'demon',
  timingWindows: [{ phase: 'night', priority: 30 }],
  actionSchema: { type: 'choose_players', targetCount: 3, optional: true },
  passiveEffects: ['triple_kill'],
  ability: 'Each night* (not the 1st), you may choose a player: they die. If your last choice was no-one, choose 3 players tonight.',
});

// ═══════════════════════════════════════════════════════
// All roles and script definition
// ═══════════════════════════════════════════════════════

export const BMR_TOWNSFOLK: RoleDefinition[] = [
  grandmother, sailor, chambermaid, exorcist, innkeeper,
  gambler, gossip, courtier, professor, minstrel,
  tealady, pacifist, fool,
];

export const BMR_OUTSIDERS: RoleDefinition[] = [
  tinker, moonchild, goon, lunatic,
];

export const BMR_MINIONS: RoleDefinition[] = [
  godfather, devilsadvocate, assassin, mastermind,
];

export const BMR_DEMONS: RoleDefinition[] = [
  zombuul, pukka, shabaloth, po,
];

export const BMR_ALL_ROLES: RoleDefinition[] = [
  ...BMR_TOWNSFOLK,
  ...BMR_OUTSIDERS,
  ...BMR_MINIONS,
  ...BMR_DEMONS,
];

// Keep backward compat
export const BMR_STARTER_ROLES = BMR_ALL_ROLES;

export const bmrScript = createScriptDefinition({
  id: 'bmr',
  name: 'Bad Moon Rising',
  roles: BMR_ALL_ROLES.map((r) => r.id),
  supportedPlayerCounts: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
});

export const starterBmrScript = bmrScript;
