import { describe, expect, it } from 'vitest';
import { openActionWindow, submitAction, timeoutWindow } from './action-window';

describe('openActionWindow', () => {
  it('creates a pending action window for a seat', () => {
    const window = openActionWindow({ seatId: 's1', roleId: 'generic-demon' });
    expect(window.status).toBe('pending');
    expect(window.seatId).toBe('s1');
    expect(window.roleId).toBe('generic-demon');
    expect(window.action).toBeNull();
  });
});

describe('submitAction', () => {
  it('marks window as submitted with action data', () => {
    const window = openActionWindow({ seatId: 's1', roleId: 'exorcist' });
    const submitted = submitAction(window, { target: 's3' });
    expect(submitted.status).toBe('submitted');
    expect(submitted.action).toEqual({ target: 's3' });
  });

  it('rejects submission on non-pending window', () => {
    const window = openActionWindow({ seatId: 's1', roleId: 'exorcist' });
    const submitted = submitAction(window, { target: 's3' });
    expect(() => submitAction(submitted, { target: 's4' })).toThrow();
  });
});

describe('timeoutWindow', () => {
  it('times out a pending window', () => {
    const window = openActionWindow({ seatId: 's1', roleId: 'sailor' });
    const timedOut = timeoutWindow(window);
    expect(timedOut.status).toBe('timed_out');
  });
});
