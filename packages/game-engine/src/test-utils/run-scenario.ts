import type { GamePhaseValue } from '../domain/types';
import { GamePhase } from '../domain/types';
import { nextPhase } from '../phases/phase-machine';
import { openActionWindow, submitAction } from '../actions/action-window';
import { resolveNight } from '../resolution/resolve-night';
import { appendEvent, type EventLogEntry } from '../events/event-log';
import { BMR_ALL_ROLES } from '../scripts/bmr/roles';
import type { GameSnapshot } from '../scripts/contracts';
// Ensure handlers are registered
import '../scripts/bmr/handlers';

export interface ScenarioResult {
  finalPhase: GamePhaseValue;
  events: EventLogEntry[];
  rounds: number;
}

/**
 * Run a named test scenario through the engine to validate end-to-end flow.
 */
export function runScenario(name: string): ScenarioResult {
  if (name === 'starter-night-loop') {
    return runStarterNightLoop();
  }
  throw new Error(`Unknown scenario: ${name}`);
}

function runStarterNightLoop(): ScenarioResult {
  let phase: GamePhaseValue = GamePhase.SETUP;
  let eventLog: EventLogEntry[] = [];

  // Setup → First Night
  phase = nextPhase(phase);
  eventLog = appendEvent(eventLog, { type: 'phase_changed', phase });

  const snapshot: GameSnapshot = {
    seats: [
      { id: 's1', playerId: 'p1', nickname: 'Alice', order: 0, alive: true, hasVote: true },
      { id: 's2', playerId: 'p2', nickname: 'Bob', order: 1, alive: true, hasVote: true },
      { id: 's3', playerId: 'p3', nickname: 'Charlie', order: 2, alive: true, hasVote: true },
      { id: 's4', playerId: 'p4', nickname: 'Diana', order: 3, alive: true, hasVote: true },
    ],
    assignments: [
      { seatId: 's1', roleId: 'sailor', alignment: 'good' },
      { seatId: 's2', roleId: 'exorcist', alignment: 'good' },
      { seatId: 's3', roleId: 'shabaloth', alignment: 'evil' },
      { seatId: 's4', roleId: 'innkeeper', alignment: 'good' },
    ],
    activeEffects: [],
    round: 1,
    phase: 'first_night',
  };

  // First Night: open windows and auto-submit
  const w1 = submitAction(
    openActionWindow({ seatId: 's1', roleId: 'sailor' }),
    { target: 's2' },
  );
  const w2 = submitAction(
    openActionWindow({ seatId: 's3', roleId: 'shabaloth' }),
    { targets: ['s2', 's4'] },
  );

  const resolution = resolveNight({
    windows: [w1, w2],
    roles: BMR_ALL_ROLES,
    snapshot,
  });

  for (const event of resolution.events) {
    eventLog = appendEvent(eventLog, event);
  }

  // First Night → Day
  phase = nextPhase(phase);
  eventLog = appendEvent(eventLog, { type: 'phase_changed', phase });

  return {
    finalPhase: phase,
    events: eventLog,
    rounds: 1,
  };
}
