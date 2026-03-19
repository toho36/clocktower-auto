import type { CharacterAssignment, Seat, GamePhaseValue } from '../domain/types';
import type { GameSnapshot, RoleDefinition } from '../scripts/contracts';

// ── Info Generation ────────────────────────────────────

export interface InfoPacketOutput {
  recipientSeatId: string;
  type: string;
  content: Record<string, unknown>;
}

/**
 * Generate first-night information for roles that learn something on night 1.
 */
export function generateFirstNightInfo(
  snapshot: GameSnapshot,
  allRoles: RoleDefinition[],
): InfoPacketOutput[] {
  const packets: InfoPacketOutput[] = [];
  const roleMap = new Map(allRoles.map((r) => [r.id, r]));

  for (const assignment of snapshot.assignments) {
    const role = roleMap.get(assignment.roleId);
    if (!role) continue;

    const isPoisoned = snapshot.activeEffects.some(
      (e) => e.seatId === assignment.seatId && (e.kind === 'poisoned' || e.kind === 'drunk'),
    );

    switch (assignment.roleId) {
      case 'grandmother': {
        // Learns a good player and their character
        const goodPlayers = snapshot.assignments.filter(
          (a) => a.alignment === 'good' && a.seatId !== assignment.seatId,
        );
        if (goodPlayers.length > 0) {
          const chosen = isPoisoned
            ? { seatId: goodPlayers[0].seatId, roleId: 'fool' } // wrong info if poisoned
            : { seatId: goodPlayers[0].seatId, roleId: goodPlayers[0].roleId };
          packets.push({
            recipientSeatId: assignment.seatId,
            type: 'grandmother_info',
            content: {
              grandchild: chosen.seatId,
              grandchildRole: chosen.roleId,
            },
          });
        }
        break;
      }

      case 'lunatic': {
        // Shown 3 bluffs (like a real demon would see minions + bluffs)
        // But they're fake — the real demon knows the Lunatic
        const fakeMinions = snapshot.assignments
          .filter((a) => a.seatId !== assignment.seatId)
          .slice(0, 2)
          .map((a) => a.seatId);
        packets.push({
          recipientSeatId: assignment.seatId,
          type: 'demon_info',
          content: {
            minions: fakeMinions,
            bluffs: ['tinker', 'moonchild', 'goon'], // fake bluffs
          },
        });
        break;
      }

      case 'godfather': {
        // Learns which outsiders are in play
        const outsiders = snapshot.assignments
          .filter((a) => {
            const r = roleMap.get(a.roleId);
            return r?.category === 'outsider';
          })
          .map((a) => a.roleId);
        packets.push({
          recipientSeatId: assignment.seatId,
          type: 'godfather_info',
          content: { outsidersInPlay: outsiders },
        });
        break;
      }

      default:
        break;
    }

    // Demon gets minion info + bluffs
    if (role.category === 'demon' && assignment.roleId !== 'lunatic') {
      const minions = snapshot.assignments.filter((a) => {
        const r = roleMap.get(a.roleId);
        return r?.category === 'minion';
      });
      // Generate 3 bluffs: good roles not in play
      const inPlayRoles = new Set(snapshot.assignments.map((a) => a.roleId));
      const availableBluffs = allRoles
        .filter((r) => (r.category === 'townsfolk' || r.category === 'outsider') && !inPlayRoles.has(r.id))
        .slice(0, 3)
        .map((r) => r.id);

      packets.push({
        recipientSeatId: assignment.seatId,
        type: 'demon_info',
        content: {
          minions: minions.map((m) => m.seatId),
          bluffs: availableBluffs,
        },
      });
    }

    // Minions learn who the demon is
    if (role.category === 'minion') {
      const demonAssignment = snapshot.assignments.find((a) => {
        const r = roleMap.get(a.roleId);
        return r?.category === 'demon';
      });
      if (demonAssignment) {
        packets.push({
          recipientSeatId: assignment.seatId,
          type: 'minion_info',
          content: {
            demonSeatId: demonAssignment.seatId,
            demonRole: demonAssignment.roleId,
          },
        });
      }
    }
  }

  return packets;
}

/**
 * Generate morning announcements for all players.
 */
export function generateMorningInfo(
  deaths: string[],
  seats: Seat[],
): InfoPacketOutput[] {
  const packets: InfoPacketOutput[] = [];
  const seatMap = new Map(seats.map((s) => [s.id, s]));

  // Public death announcements go to everyone
  for (const seat of seats) {
    packets.push({
      recipientSeatId: seat.id,
      type: 'morning_announcement',
      content: {
        deaths: deaths.map((seatId) => ({
          seatId,
          nickname: seatMap.get(seatId)?.nickname ?? 'Unknown',
        })),
        deathCount: deaths.length,
      },
    });
  }

  return packets;
}

/**
 * Notify a player of their role assignment.
 */
export function generateRoleNotification(
  seatId: string,
  roleId: string,
  roleName: string,
  ability: string,
): InfoPacketOutput {
  return {
    recipientSeatId: seatId,
    type: 'role_assignment',
    content: { roleId, roleName, ability },
  };
}
