import { describe, expect, it } from 'vitest';
import { generateFirstNightInfo, generateMorningInfo, generateRoleNotification } from './info-generation';
import type { GameSnapshot } from '../scripts/contracts';

const snapshot: GameSnapshot = {
  seats: [
    { id: 's1', playerId: 'p1', nickname: 'Alice', order: 0, alive: true, hasVote: true },
    { id: 's2', playerId: 'p2', nickname: 'Bob', order: 1, alive: true, hasVote: true },
    { id: 's3', playerId: 'p3', nickname: 'Charlie', order: 2, alive: true, hasVote: true },
    { id: 's4', playerId: 'p4', nickname: 'Diana', order: 3, alive: true, hasVote: true },
    { id: 's5', playerId: 'p5', nickname: 'Eve', order: 4, alive: true, hasVote: true },
  ],
  assignments: [
    { seatId: 's1', roleId: 'grandmother', alignment: 'good' },
    { seatId: 's2', roleId: 'sailor', alignment: 'good' },
    { seatId: 's3', roleId: 'exorcist', alignment: 'good' },
    { seatId: 's4', roleId: 'godfather', alignment: 'evil' },
    { seatId: 's5', roleId: 'shabaloth', alignment: 'evil' },
  ],
  activeEffects: [],
  round: 1,
  phase: 'first_night',
};

// Import BMR roles for role metadata
import { BMR_ALL_ROLES } from '../scripts/bmr/roles';

describe('generateFirstNightInfo', () => {
  it('generates grandmother info', () => {
    const packets = generateFirstNightInfo(snapshot, BMR_ALL_ROLES);
    const grandmotherPacket = packets.find(
      (p) => p.recipientSeatId === 's1' && p.type === 'grandmother_info',
    );
    expect(grandmotherPacket).toBeDefined();
    expect(grandmotherPacket!.content.grandchild).toBeDefined();
  });

  it('generates demon info (minions + bluffs)', () => {
    const packets = generateFirstNightInfo(snapshot, BMR_ALL_ROLES);
    const demonPacket = packets.find(
      (p) => p.recipientSeatId === 's5' && p.type === 'demon_info',
    );
    expect(demonPacket).toBeDefined();
    expect(demonPacket!.content.minions).toBeDefined();
    expect(demonPacket!.content.bluffs).toBeDefined();
  });

  it('generates minion info (demon identity)', () => {
    const packets = generateFirstNightInfo(snapshot, BMR_ALL_ROLES);
    const minionPacket = packets.find(
      (p) => p.recipientSeatId === 's4' && p.type === 'minion_info',
    );
    expect(minionPacket).toBeDefined();
    expect(minionPacket!.content.demonSeatId).toBe('s5');
  });
});

describe('generateMorningInfo', () => {
  it('announces deaths to all players', () => {
    const packets = generateMorningInfo(
      ['s2'],
      snapshot.seats.map((s) => ({
        ...s,
        gameId: 'g1',
        alive: s.id !== 's2',
      })),
    );
    expect(packets).toHaveLength(5);
    for (const p of packets) {
      expect(p.type).toBe('morning_announcement');
      expect(p.content.deathCount).toBe(1);
    }
  });

  it('handles no deaths', () => {
    const packets = generateMorningInfo(
      [],
      snapshot.seats.map((s) => ({ ...s, gameId: 'g1' })),
    );
    expect(packets).toHaveLength(5);
    for (const p of packets) {
      expect(p.content.deathCount).toBe(0);
    }
  });
});

describe('generateRoleNotification', () => {
  it('creates a role assignment packet', () => {
    const packet = generateRoleNotification('s1', 'sailor', 'Sailor', 'You can\'t die');
    expect(packet.recipientSeatId).toBe('s1');
    expect(packet.type).toBe('role_assignment');
    expect(packet.content.roleId).toBe('sailor');
  });
});
