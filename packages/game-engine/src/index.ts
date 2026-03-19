// Domain
export * from './domain/types';

// Phases
export { nextPhase, isValidTransition } from './phases/phase-machine';

// Events
export { appendEvent, lastEvents } from './events/event-log';
export type { EventLogEntry } from './events/event-log';

// Visibility
export { filterEventForPlayer, filterEventsForPlayer } from './visibility/filter';

// Actions
export { openActionWindow, submitAction, timeoutWindow } from './actions/action-window';
export type { ActionWindowState } from './actions/action-window';

// Resolution
export { resolveNight } from './resolution/resolve-night';

// Scripts & Roles
export { createScriptDefinition, createRoleDefinition, RoleCategory, emptyHandlerResult } from './scripts/contracts';
export type {
  ScriptDefinition,
  RoleDefinition,
  RoleCategoryValue,
  TimingWindow,
  ActionSchema,
  RoleHandler,
  RoleHandlerResult,
  GameSnapshot,
  SetupDistribution,
  ScriptSetupConfig,
} from './scripts/contracts';

// BMR Script
export {
  BMR_ALL_ROLES,
  BMR_TOWNSFOLK,
  BMR_OUTSIDERS,
  BMR_MINIONS,
  BMR_DEMONS,
  BMR_STARTER_ROLES,
  bmrScript,
  starterBmrScript,
} from './scripts/bmr/roles';

// Role Handlers
export { registerRoleHandler, getRoleHandler, hasRoleHandler } from './scripts/bmr/handlers';

// Setup
export { setupGame, selectRoles, assignRoles, bmrSetupConfig, shuffle } from './setup/game-setup';

// Voting
export {
  createNomination,
  castVote,
  resolveNomination,
  resolveExecution,
  canVote,
  useDeadVote,
} from './voting/voting';

// Win Conditions
export { checkWinCondition, resolveMastermindDay } from './win/win-condition';

// Info Generation
export {
  generateFirstNightInfo,
  generateMorningInfo,
  generateRoleNotification,
} from './info/info-generation';

// Game State Manager
export {
  createGame,
  addSeat,
  startGame,
  openNightWindows,
  submitNightAction,
  resolveNightPhase,
  executePlayer,
  advanceToNight,
} from './state/game-state';
export type { GameState } from './state/game-state';

// Overrides
export { recordOverride, appendOverride } from './overrides/override-log';
export type { OverrideEntry } from './overrides/override-log';

// Version
export const version = '0.1.0';
