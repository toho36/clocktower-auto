import { describe, expect, it } from 'vitest';
import { checkWinCondition, resolveMastermindDay } from './win-condition';
import type { Seat, CharacterAssignment } from '../domain/types';
import { BMR_ALL_ROLES } from '../scripts/bmr/roles';

const makeSeats = (aliveIds: string[], deadIds: string[] = []): Seat[] => [
  ...aliveIds.map((id, i) => ({
    id, gameId: 'g1', playerId: `p${i}`, nickname: `P${i}`,
    order: i, alive: true, hasVote: true,
  })),
  ...deadIds.map((id, i) => ({
    id, gameId: 'g1', playerId: `pd${i}`, nickname: `D${i}`,
    order: aliveIds.length + i, alive: false, hasVote: true,
  })),
];

describe('checkWinCondition', () => {
  it('good wins when demon is dead', () => {
    const seats = makeSeats(['s1', 's2', 's3'], ['s4']);
    const assignments: CharacterAssignment[] = [
      { seatId: 's1', roleId: 'sailor', alignment: 'good' },
      { seatId: 's2', roleId: 'exorcist', alignment: 'good' },
      { seatId: 's3', roleId: 'godfather', alignment: 'evil' },
      { seatId: 's4', roleId: 'shabaloth', alignment: 'evil' },
    ];
    const result = checkWinCondition(seats, assignments, BMR_ALL_ROLES);
    expect(result.winner).toBe('good');
  });

  it('evil wins when only 2 alive players remain', () => {
    const seats = makeSeats(['s1', 's5'], ['s2', 's3', 's4']);
    const assignments: CharacterAssignment[] = [
      { seatId: 's1', roleId: 'sailor', alignment: 'good' },
      { seatId: 's2', roleId: 'exorcist', alignment: 'good' },
      { seatId: 's3', roleId: 'innkeeper', alignment: 'good' },
      { seatId: 's4', roleId: 'godfather', alignment: 'evil' },
      { seatId: 's5', roleId: 'shabaloth', alignment: 'evil' },
    ];
    const result = checkWinCondition(seats, assignments, BMR_ALL_ROLES);
    expect(result.winner).toBe('evil');
  });

  it('game continues when demon alive and >2 players', () => {
    const seats = makeSeats(['s1', 's2', 's3', 's5'], ['s4']);
    const assignments: CharacterAssignment[] = [
      { seatId: 's1', roleId: 'sailor', alignment: 'good' },
      { seatId: 's2', roleId: 'exorcist', alignment: 'good' },
      { seatId: 's3', roleId: 'innkeeper', alignment: 'good' },
      { seatId: 's4', roleId: 'godfather', alignment: 'evil' },
      { seatId: 's5', roleId: 'shabaloth', alignment: 'evil' },
    ];
    const result = checkWinCondition(seats, assignments, BMR_ALL_ROLES);
    expect(result.winner).toBeNull();
  });

  it('mastermind extends game after demon execution', () => {
    const seats = makeSeats(['s1', 's2', 's3', 's4'], ['s5']);
    const assignments: CharacterAssignment[] = [
      { seatId: 's1', roleId: 'sailor', alignment: 'good' },
      { seatId: 's2', roleId: 'exorcist', alignment: 'good' },
      { seatId: 's3', roleId: 'innkeeper', alignment: 'good' },
      { seatId: 's4', roleId: 'mastermind', alignment: 'evil' },
      { seatId: 's5', roleId: 'shabaloth', alignment: 'evil' },
    ];
    const result = checkWinCondition(seats, assignments, BMR_ALL_ROLES, {
      demonExecuted: true,
      mastermindAlive: true,
    });
    expect(result.winner).toBeNull();
    expect(result.reason).toContain('Mastermind');
  });
});

describe('resolveMastermindDay', () => {
  it('evil wins if good player executed', () => {
    const assignments: CharacterAssignment[] = [
      { seatId: 's1', roleId: 'sailor', alignment: 'good' },
    ];
    const result = resolveMastermindDay('s1', assignments);
    expect(result.winner).toBe('evil');
  });

  it('good wins if evil player executed', () => {
    const assignments: CharacterAssignment[] = [
      { seatId: 's4', roleId: 'mastermind', alignment: 'evil' },
    ];
    const result = resolveMastermindDay('s4', assignments);
    expect(result.winner).toBe('good');
  });

  it('evil wins if no execution', () => {
    const result = resolveMastermindDay(null, []);
    expect(result.winner).toBe('evil');
  });
});
