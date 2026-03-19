import { ActionWindowStatus, type ActionWindowStatusValue } from '../domain/types';

// ── Action Window ──────────────────────────────────────

export interface ActionWindowInput {
  seatId: string;
  roleId: string;
  gameId?: string;
  phase?: string;
  round?: number;
}

export interface ActionWindowState {
  id: string;
  seatId: string;
  roleId: string;
  status: ActionWindowStatusValue;
  action: unknown | null;
  createdAt: number;
  resolvedAt: number | null;
}

let windowCounter = 0;

/**
 * Open a new pending action window for a seat.
 */
export function openActionWindow(input: ActionWindowInput): ActionWindowState {
  windowCounter += 1;
  return {
    id: `aw-${windowCounter}`,
    seatId: input.seatId,
    roleId: input.roleId,
    status: ActionWindowStatus.PENDING,
    action: null,
    createdAt: Date.now(),
    resolvedAt: null,
  };
}

/**
 * Submit an action to a pending window.
 */
export function submitAction(
  window: ActionWindowState,
  action: unknown,
): ActionWindowState {
  if (window.status !== ActionWindowStatus.PENDING) {
    throw new Error(`Cannot submit to window in status: ${window.status}`);
  }
  return {
    ...window,
    status: ActionWindowStatus.SUBMITTED,
    action,
    resolvedAt: Date.now(),
  };
}

/**
 * Time out a pending window with a default/no-op action.
 */
export function timeoutWindow(window: ActionWindowState): ActionWindowState {
  if (window.status !== ActionWindowStatus.PENDING) {
    return window;
  }
  return {
    ...window,
    status: ActionWindowStatus.TIMED_OUT,
    resolvedAt: Date.now(),
  };
}
