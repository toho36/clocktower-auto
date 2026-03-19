import { describe, expect, it } from 'vitest';
import { filterEventForPlayer, filterEventsForPlayer } from './filter';

describe('filterEventForPlayer', () => {
  it('hides secret role data from unrelated players', () => {
    const visible = filterEventForPlayer(
      { type: 'role_assigned', seatId: 's1', roleId: 'shabaloth' },
      's2',
      false,
    );
    expect(visible).toEqual({ type: 'role_assigned' });
  });

  it('shows role data to the assigned player', () => {
    const visible = filterEventForPlayer(
      { type: 'role_assigned', seatId: 's1', roleId: 'shabaloth' },
      's1',
      false,
    );
    expect(visible).toEqual({ type: 'role_assigned', seatId: 's1', roleId: 'shabaloth' });
  });

  it('shows everything to host', () => {
    const visible = filterEventForPlayer(
      { type: 'role_assigned', seatId: 's1', roleId: 'shabaloth' },
      's2',
      true,
    );
    expect(visible).toEqual({ type: 'role_assigned', seatId: 's1', roleId: 'shabaloth' });
  });

  it('phase changes are public', () => {
    const visible = filterEventForPlayer(
      { type: 'phase_changed', phase: 'night' },
      's2',
      false,
    );
    expect(visible).toEqual({ type: 'phase_changed', phase: 'night' });
  });
});

describe('filterEventsForPlayer', () => {
  it('filters a list of events', () => {
    const events = [
      { type: 'role_assigned', seatId: 's1', roleId: 'imp' },
      { type: 'phase_changed', phase: 'day' },
    ];
    const result = filterEventsForPlayer(events, 's2', false);
    expect(result).toEqual([
      { type: 'role_assigned' },
      { type: 'phase_changed', phase: 'day' },
    ]);
  });
});
