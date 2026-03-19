import { describe, expect, it } from 'vitest';
import {
  createGame,
  addSeat,
  startGame,
  openNightWindows,
  submitNightAction,
  resolveNightPhase,
  executePlayer,
  advanceToNight,
} from './game-state';
import { BMR_ALL_ROLES } from '../scripts/bmr/roles';
// Ensure handlers are registered
import '../scripts/bmr/handlers';

// Deterministic RNG for testing
function makeRng(seed = 42) {
  let s = seed;
  return () => {
    s = (s * 16807 + 12345) % 2147483647;
    return s / 2147483647;
  };
}

function createTestGame() {
  let state = createGame('room-1', 'bmr');

  // Add 7 players
  const names = ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve', 'Frank', 'Grace'];
  for (const name of names) {
    state = addSeat(state, name.toLowerCase(), name);
  }

  return state;
}

describe('createGame', () => {
  it('creates a game in setup phase', () => {
    const state = createGame('room-1', 'bmr');
    expect(state.game.phase).toBe('setup');
    expect(state.seats).toHaveLength(0);
  });
});

describe('addSeat', () => {
  it('adds players during setup', () => {
    let state = createGame('room-1', 'bmr');
    state = addSeat(state, 'p1', 'Alice');
    state = addSeat(state, 'p2', 'Bob');
    expect(state.seats).toHaveLength(2);
    expect(state.seats[0].nickname).toBe('Alice');
  });

  it('rejects adding seats after setup', () => {
    let state = createTestGame();
    state = startGame(state, BMR_ALL_ROLES, makeRng());
    expect(() => addSeat(state, 'p8', 'Hank')).toThrow('setup');
  });
});

describe('startGame', () => {
  it('assigns roles and moves to first night', () => {
    let state = createTestGame();
    state = startGame(state, BMR_ALL_ROLES, makeRng());
    expect(state.game.phase).toBe('first_night');
    expect(state.assignments).toHaveLength(7);
    // Each seat has a role
    for (const seat of state.seats) {
      const assignment = state.assignments.find((a) => a.seatId === seat.id);
      expect(assignment).toBeDefined();
    }
  });

  it('generates first night info packets', () => {
    let state = createTestGame();
    state = startGame(state, BMR_ALL_ROLES, makeRng());
    expect(state.infoPackets.length).toBeGreaterThan(0);
  });

  it('requires at least 5 players', () => {
    let state = createGame('room-1', 'bmr');
    state = addSeat(state, 'p1', 'Alice');
    state = addSeat(state, 'p2', 'Bob');
    expect(() => startGame(state, BMR_ALL_ROLES)).toThrow('5 players');
  });
});

describe('night phase flow', () => {
  it('opens windows, accepts actions, resolves night, advances to day', () => {
    let state = createTestGame();
    state = startGame(state, BMR_ALL_ROLES, makeRng());

    // Open night windows
    state = openNightWindows(state, BMR_ALL_ROLES);

    // Submit actions for all pending windows
    for (const window of state.currentWindows) {
      const otherSeats = state.seats
        .filter((s) => s.id !== window.seatId && s.alive)
        .map((s) => s.id);

      if (window.roleId === 'shabaloth' || window.roleId === 'po') {
        state = submitNightAction(state, window.seatId, {
          targets: otherSeats.slice(0, 2),
        });
      } else if (window.roleId === 'lunatic') {
        state = submitNightAction(state, window.seatId, {
          targets: otherSeats.slice(0, 2),
        });
      } else if (window.roleId === 'chambermaid') {
        state = submitNightAction(state, window.seatId, {
          targets: otherSeats.slice(0, 2),
        });
      } else if (window.roleId === 'gambler') {
        state = submitNightAction(state, window.seatId, {
          target: otherSeats[0],
          guessedRole: 'sailor',
        });
      } else {
        state = submitNightAction(state, window.seatId, {
          target: otherSeats[0],
        });
      }
    }

    // Resolve
    state = resolveNightPhase(state, BMR_ALL_ROLES);
    expect(state.game.phase).toBe('day');
    expect(state.currentWindows).toHaveLength(0);
    expect(state.eventLog.length).toBeGreaterThan(0);
  });
});

describe('execution', () => {
  it('kills the executed player', () => {
    let state = createTestGame();
    state = startGame(state, BMR_ALL_ROLES, makeRng());

    // Skip to day
    state = openNightWindows(state, BMR_ALL_ROLES);
    for (const window of state.currentWindows) {
      const target = state.seats.find((s) => s.id !== window.seatId)!;
      state = submitNightAction(state, window.seatId, { target: target.id });
    }
    state = resolveNightPhase(state, BMR_ALL_ROLES);

    // Execute seat-1
    const seatToExecute = state.seats.find((s) => s.alive)!;
    state = executePlayer(state, seatToExecute.id, BMR_ALL_ROLES);
    const executed = state.seats.find((s) => s.id === seatToExecute.id)!;
    expect(executed.alive).toBe(false);
  });
});

describe('advanceToNight', () => {
  it('advances from day to night and increments round', () => {
    let state = createTestGame();
    state = startGame(state, BMR_ALL_ROLES, makeRng());
    state = openNightWindows(state, BMR_ALL_ROLES);
    for (const window of state.currentWindows) {
      const target = state.seats.find((s) => s.id !== window.seatId)!;
      state = submitNightAction(state, window.seatId, { target: target.id });
    }
    state = resolveNightPhase(state, BMR_ALL_ROLES);
    expect(state.game.phase).toBe('day');

    state = advanceToNight(state);
    expect(state.game.phase).toBe('night');
    expect(state.round).toBeGreaterThan(1);
  });
});
