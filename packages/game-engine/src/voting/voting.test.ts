import { describe, expect, it } from 'vitest';
import {
  createNomination,
  castVote,
  resolveNomination,
  resolveExecution,
  canVote,
  useDeadVote,
} from './voting';
import type { Seat } from '../domain/types';

describe('createNomination', () => {
  it('creates a pending nomination', () => {
    const nom = createNomination('s1', 's2');
    expect(nom.nominatorSeatId).toBe('s1');
    expect(nom.nomineeSeatId).toBe('s2');
    expect(nom.resolved).toBe(false);
    expect(nom.votes).toEqual([]);
  });
});

describe('castVote', () => {
  it('records a vote', () => {
    let nom = createNomination('s1', 's2');
    nom = castVote(nom, 's3', 'yes');
    expect(nom.votesFor).toBe(1);
    expect(nom.votesAgainst).toBe(0);
  });

  it('counts yes and no votes', () => {
    let nom = createNomination('s1', 's2');
    nom = castVote(nom, 's3', 'yes');
    nom = castVote(nom, 's4', 'no');
    nom = castVote(nom, 's5', 'yes');
    expect(nom.votesFor).toBe(2);
    expect(nom.votesAgainst).toBe(1);
  });

  it('prevents double voting', () => {
    let nom = createNomination('s1', 's2');
    nom = castVote(nom, 's3', 'yes');
    expect(() => castVote(nom, 's3', 'no')).toThrow('already voted');
  });

  it('prevents voting on resolved nominations', () => {
    let nom = createNomination('s1', 's2');
    nom = resolveNomination(nom);
    expect(() => castVote(nom, 's3', 'yes')).toThrow('resolved');
  });
});

describe('resolveExecution', () => {
  it('executes the player with most votes above threshold', () => {
    let nom = createNomination('s1', 's2');
    nom = castVote(nom, 's3', 'yes');
    nom = castVote(nom, 's4', 'yes');
    nom = castVote(nom, 's5', 'yes');
    nom = resolveNomination(nom);

    const result = resolveExecution({ nominations: [nom], alivePlayers: 5 });
    expect(result.executedSeatId).toBe('s2');
    expect(result.thresholdMet).toBe(true);
  });

  it('does not execute if below threshold', () => {
    let nom = createNomination('s1', 's2');
    nom = castVote(nom, 's3', 'yes');
    nom = resolveNomination(nom);

    const result = resolveExecution({ nominations: [nom], alivePlayers: 5 });
    expect(result.executedSeatId).toBeNull();
    expect(result.thresholdMet).toBe(false);
  });

  it('no execution on tie', () => {
    let nom1 = createNomination('s1', 's2');
    nom1 = castVote(nom1, 's3', 'yes');
    nom1 = castVote(nom1, 's4', 'yes');
    nom1 = castVote(nom1, 's5', 'yes');
    nom1 = resolveNomination(nom1);

    let nom2 = createNomination('s3', 's4');
    nom2 = castVote(nom2, 's1', 'yes');
    nom2 = castVote(nom2, 's2', 'yes');
    nom2 = castVote(nom2, 's5', 'yes');
    nom2 = resolveNomination(nom2);

    const result = resolveExecution({ nominations: [nom1, nom2], alivePlayers: 5 });
    expect(result.executedSeatId).toBeNull();
  });

  it('threshold is ceil(alive/2)', () => {
    const result = resolveExecution({ nominations: [], alivePlayers: 7 });
    expect(result.requiredVotes).toBe(4);
  });
});

describe('dead voting', () => {
  it('alive players can always vote', () => {
    const seat: Seat = {
      id: 's1', gameId: 'g1', playerId: 'p1', nickname: 'A',
      order: 0, alive: true, hasVote: true,
    };
    expect(canVote(seat)).toBe(true);
  });

  it('dead players with vote token can vote', () => {
    const seat: Seat = {
      id: 's1', gameId: 'g1', playerId: 'p1', nickname: 'A',
      order: 0, alive: false, hasVote: true,
    };
    expect(canVote(seat)).toBe(true);
  });

  it('dead players without vote token cannot vote', () => {
    const seat: Seat = {
      id: 's1', gameId: 'g1', playerId: 'p1', nickname: 'A',
      order: 0, alive: false, hasVote: false,
    };
    expect(canVote(seat)).toBe(false);
  });

  it('useDeadVote removes the token', () => {
    const seat: Seat = {
      id: 's1', gameId: 'g1', playerId: 'p1', nickname: 'A',
      order: 0, alive: false, hasVote: true,
    };
    const used = useDeadVote(seat);
    expect(used.hasVote).toBe(false);
  });
});
