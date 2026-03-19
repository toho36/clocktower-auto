import {
  GamePhase,
  type GamePhaseValue,
  type Seat,
  type CharacterAssignment,
  type Game,
} from '../domain/types';
import type { RoleDefinition, GameSnapshot, EffectSnapshot } from '../scripts/contracts';
import { nextPhase } from '../phases/phase-machine';
import { appendEvent, type EventLogEntry } from '../events/event-log';
import { openActionWindow, submitAction, type ActionWindowState } from '../actions/action-window';
import { resolveNight, type NightResolutionResult } from '../resolution/resolve-night';
import { checkWinCondition, type WinResult } from '../win/win-condition';
import { generateFirstNightInfo, generateMorningInfo, type InfoPacketOutput } from '../info/info-generation';
import { setupGame, bmrSetupConfig } from '../setup/game-setup';

// ── Game State ─────────────────────────────────────────

export interface GameState {
  game: Game;
  seats: Seat[];
  assignments: CharacterAssignment[];
  activeEffects: EffectSnapshot[];
  eventLog: EventLogEntry[];
  currentWindows: ActionWindowState[];
  infoPackets: InfoPacketOutput[];
  nightDeaths: string[];
  winResult: WinResult | null;
  round: number;
}

let gameCounter = 0;

/**
 * Create a new game in SETUP phase.
 */
export function createGame(
  roomId: string,
  scriptId: string,
): GameState {
  gameCounter += 1;
  const game: Game = {
    id: `game-${gameCounter}`,
    roomId,
    scriptId,
    phase: GamePhase.SETUP,
    round: 0,
    createdAt: Date.now(),
  };

  return {
    game,
    seats: [],
    assignments: [],
    activeEffects: [],
    eventLog: [],
    currentWindows: [],
    infoPackets: [],
    nightDeaths: [],
    winResult: null,
    round: 0,
  };
}

/**
 * Add a player seat to the game.
 */
export function addSeat(
  state: GameState,
  playerId: string,
  nickname: string,
): GameState {
  if (state.game.phase !== GamePhase.SETUP) {
    throw new Error('Can only add seats during setup');
  }

  const seat: Seat = {
    id: `seat-${state.seats.length + 1}`,
    gameId: state.game.id,
    playerId,
    nickname,
    order: state.seats.length,
    alive: true,
    hasVote: true,
  };

  return {
    ...state,
    seats: [...state.seats, seat],
    eventLog: appendEvent(state.eventLog, {
      type: 'player_joined',
      seatId: seat.id,
      nickname,
    }),
  };
}

/**
 * Start the game: assign roles and move to first night.
 */
export function startGame(
  state: GameState,
  allRoles: RoleDefinition[],
  rng?: () => number,
): GameState {
  if (state.game.phase !== GamePhase.SETUP) {
    throw new Error('Game must be in setup to start');
  }
  if (state.seats.length < 5) {
    throw new Error('Need at least 5 players to start');
  }

  const distribution = bmrSetupConfig.distributions[state.seats.length];
  if (!distribution) {
    throw new Error(`Unsupported player count: ${state.seats.length}`);
  }

  const seatIds = state.seats.map((s) => s.id);
  const { selectedRoles, assignments } = setupGame(seatIds, allRoles, distribution, rng);

  let eventLog = state.eventLog;
  eventLog = appendEvent(eventLog, { type: 'game_started', playerCount: state.seats.length });

  // Log assignments (hidden)
  for (const a of assignments) {
    eventLog = appendEvent(eventLog, {
      type: 'role_assigned',
      seatId: a.seatId,
      roleId: a.roleId,
      alignment: a.alignment,
    });
  }

  // Generate first night info
  const snapshot = buildSnapshot(state.seats, assignments, [], 0, GamePhase.FIRST_NIGHT);
  const firstNightInfo = generateFirstNightInfo(snapshot, allRoles);

  eventLog = appendEvent(eventLog, { type: 'phase_changed', phase: GamePhase.FIRST_NIGHT });

  return {
    ...state,
    game: { ...state.game, phase: GamePhase.FIRST_NIGHT, round: 1 },
    assignments,
    eventLog,
    infoPackets: firstNightInfo,
    round: 1,
  };
}

/**
 * Open night action windows for eligible roles.
 */
export function openNightWindows(
  state: GameState,
  allRoles: RoleDefinition[],
): GameState {
  const phase = state.game.phase;
  if (phase !== GamePhase.FIRST_NIGHT && phase !== GamePhase.NIGHT) {
    throw new Error('Can only open night windows during night phases');
  }

  const roleMap = new Map(allRoles.map((r) => [r.id, r]));
  const windows: ActionWindowState[] = [];

  for (const assignment of state.assignments) {
    const role = roleMap.get(assignment.roleId);
    if (!role) continue;

    const seat = state.seats.find((s) => s.id === assignment.seatId);
    if (!seat?.alive) continue;

    // Check if role has a timing window for this phase
    const hasWindow = role.timingWindows.some((tw) => tw.phase === phase);
    if (!hasWindow || !role.actionSchema) continue;

    windows.push(
      openActionWindow({
        seatId: assignment.seatId,
        roleId: assignment.roleId,
        gameId: state.game.id,
        phase,
        round: state.round,
      }),
    );
  }

  return {
    ...state,
    currentWindows: windows,
  };
}

/**
 * Submit a player's night action.
 */
export function submitNightAction(
  state: GameState,
  seatId: string,
  action: unknown,
): GameState {
  const windowIdx = state.currentWindows.findIndex(
    (w) => w.seatId === seatId && w.status === 'pending',
  );
  if (windowIdx === -1) {
    throw new Error(`No pending window for seat ${seatId}`);
  }

  const updatedWindows = [...state.currentWindows];
  updatedWindows[windowIdx] = submitAction(updatedWindows[windowIdx], action);

  return {
    ...state,
    currentWindows: updatedWindows,
  };
}

/**
 * Resolve the night: process all actions and determine deaths.
 */
export function resolveNightPhase(
  state: GameState,
  allRoles: RoleDefinition[],
): GameState {
  const snapshot = buildSnapshot(
    state.seats,
    state.assignments,
    state.activeEffects,
    state.round,
    state.game.phase,
  );

  const resolution = resolveNight({
    windows: state.currentWindows,
    roles: allRoles,
    snapshot,
  });

  let eventLog = state.eventLog;
  for (const event of resolution.events) {
    eventLog = appendEvent(eventLog, event);
  }

  // Apply kills
  let seats = state.seats;
  for (const seatId of resolution.kills) {
    seats = seats.map((s) =>
      s.id === seatId ? { ...s, alive: false } : s,
    );
    eventLog = appendEvent(eventLog, { type: 'player_died', seatId, cause: 'night' });
  }

  // Apply effects
  let effects = [...state.activeEffects];
  for (const add of resolution.addEffects) {
    effects.push({
      seatId: add.seatId,
      kind: add.kind as EffectSnapshot['kind'],
      sourceRoleId: 'system',
    });
  }
  for (const remove of resolution.removeEffects) {
    effects = effects.filter(
      (e) => !(e.seatId === remove.seatId && e.kind === remove.kind),
    );
  }

  // Generate morning info
  const morningInfo = generateMorningInfo(resolution.kills, seats);

  // Advance to day
  const newPhase = nextPhase(state.game.phase);
  eventLog = appendEvent(eventLog, { type: 'phase_changed', phase: newPhase });

  // Check win condition
  const winResult = checkWinCondition(seats, state.assignments, allRoles);

  return {
    ...state,
    game: { ...state.game, phase: newPhase },
    seats,
    activeEffects: effects,
    eventLog,
    currentWindows: [],
    infoPackets: [...resolution.infoPackets, ...morningInfo],
    nightDeaths: resolution.kills,
    winResult: winResult.winner ? winResult : null,
  };
}

/**
 * Execute a player (day phase).
 */
export function executePlayer(
  state: GameState,
  seatId: string,
  allRoles: RoleDefinition[],
): GameState {
  let eventLog = state.eventLog;
  let seats = state.seats.map((s) =>
    s.id === seatId ? { ...s, alive: false } : s,
  );
  eventLog = appendEvent(eventLog, { type: 'player_executed', seatId });

  // Check if executed player is the demon
  const assignment = state.assignments.find((a) => a.seatId === seatId);
  const roleMap = new Map(allRoles.map((r) => [r.id, r]));
  const role = assignment ? roleMap.get(assignment.roleId) : undefined;
  const demonExecuted = role?.category === 'demon';

  const mastermindAlive = state.assignments.some((a) => {
    const r = roleMap.get(a.roleId);
    return r?.id === 'mastermind' && seats.find((s) => s.id === a.seatId)?.alive;
  });

  const winResult = checkWinCondition(seats, state.assignments, allRoles, {
    demonExecuted,
    mastermindAlive,
  });

  return {
    ...state,
    seats,
    eventLog,
    winResult: winResult.winner ? winResult : null,
  };
}

/**
 * Advance from day to night.
 */
export function advanceToNight(state: GameState): GameState {
  if (state.game.phase !== GamePhase.DAY && state.game.phase !== GamePhase.VOTING) {
    throw new Error('Can only advance to night from day/voting');
  }

  let eventLog = state.eventLog;

  // Clear dawn-until-dusk effects (drunk from Sailor, etc.)
  const effects = state.activeEffects.filter((e) => e.kind !== 'drunk');

  const newRound = state.round + 1;
  eventLog = appendEvent(eventLog, { type: 'phase_changed', phase: GamePhase.NIGHT });

  return {
    ...state,
    game: { ...state.game, phase: GamePhase.NIGHT, round: newRound },
    activeEffects: effects,
    eventLog,
    currentWindows: [],
    infoPackets: [],
    nightDeaths: [],
    round: newRound,
  };
}

// ── Helpers ────────────────────────────────────────────

function buildSnapshot(
  seats: Seat[],
  assignments: CharacterAssignment[],
  effects: EffectSnapshot[],
  round: number,
  phase: GamePhaseValue,
): GameSnapshot {
  return {
    seats: seats.map((s) => ({
      id: s.id,
      playerId: s.playerId,
      nickname: s.nickname,
      order: s.order,
      alive: s.alive,
      hasVote: s.hasVote,
    })),
    assignments: assignments.map((a) => ({
      seatId: a.seatId,
      roleId: a.roleId,
      alignment: a.alignment,
    })),
    activeEffects: effects,
    round,
    phase,
  };
}
