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

// Scripts
export { createScriptDefinition, createRoleDefinition } from './scripts/contracts';
export type { ScriptDefinition, RoleDefinition } from './scripts/contracts';
export { starterBmrScript, BMR_STARTER_ROLES } from './scripts/bmr/starter-script';

// Overrides
export { recordOverride, appendOverride } from './overrides/override-log';
export type { OverrideEntry } from './overrides/override-log';

// Version
export const version = '0.1.0';
