import {
  type RoleHandler,
  type RoleHandlerResult,
  type GameSnapshot,
  emptyHandlerResult,
} from '../contracts';

/**
 * Registry mapping role IDs to their resolution handlers.
 */
const handlers = new Map<string, RoleHandler>();

export function registerRoleHandler(roleId: string, handler: RoleHandler): void {
  handlers.set(roleId, handler);
}

export function getRoleHandler(roleId: string): RoleHandler | undefined {
  return handlers.get(roleId);
}

export function hasRoleHandler(roleId: string): boolean {
  return handlers.has(roleId);
}

// ── Helper: check if a seat has an active status effect ──

function seatHasEffect(
  snapshot: GameSnapshot,
  seatId: string,
  kind: string,
): boolean {
  return snapshot.activeEffects.some(
    (e) => e.seatId === seatId && e.kind === kind,
  );
}

function getSeatRole(snapshot: GameSnapshot, seatId: string): string | undefined {
  return snapshot.assignments.find((a) => a.seatId === seatId)?.roleId;
}

function isSeatAlive(snapshot: GameSnapshot, seatId: string): boolean {
  return snapshot.seats.find((s) => s.id === seatId)?.alive ?? false;
}

// ═══════════════════════════════════════════════════════
// BMR Role Handlers
// ═══════════════════════════════════════════════════════

// ── Sailor ─────────────────────────────────────────────
registerRoleHandler('sailor', (action, actorSeatId, snapshot) => {
  const result = emptyHandlerResult();
  const target = (action as { target?: string })?.target;

  if (!target) return result;

  // Either the Sailor or their target becomes drunk
  // For simplicity: drunk the target (coin flip in real game, we default to target)
  result.addEffects.push({ seatId: target, kind: 'drunk' });
  result.events.push({
    type: 'sailor_chose',
    seatId: actorSeatId,
    target,
  });

  return result;
});

// ── Innkeeper ──────────────────────────────────────────
registerRoleHandler('innkeeper', (action, actorSeatId, snapshot) => {
  const result = emptyHandlerResult();
  const targets = (action as { targets?: string[] })?.targets;

  if (!targets || targets.length !== 2) return result;

  // Both targets are protected tonight
  result.protections.push(targets[0], targets[1]);
  // One becomes drunk (pick the second)
  result.addEffects.push({ seatId: targets[1], kind: 'drunk' });

  result.events.push({
    type: 'innkeeper_protected',
    seatId: actorSeatId,
    targets,
  });

  return result;
});

// ── Gambler ────────────────────────────────────────────
registerRoleHandler('gambler', (action, actorSeatId, snapshot) => {
  const result = emptyHandlerResult();
  const { target, guessedRole } = action as { target?: string; guessedRole?: string };

  if (!target || !guessedRole) return result;

  const isPoisoned = seatHasEffect(snapshot, actorSeatId, 'poisoned') ||
    seatHasEffect(snapshot, actorSeatId, 'drunk');
  const actualRole = getSeatRole(snapshot, target);

  // If poisoned, the gambler gets arbitrary results (we say "correct" to not kill them)
  const correct = isPoisoned ? true : actualRole === guessedRole;

  if (!correct) {
    result.kills.push(actorSeatId);
    result.events.push({ type: 'gambler_died', seatId: actorSeatId, target, guessedRole });
  } else {
    result.events.push({ type: 'gambler_survived', seatId: actorSeatId });
  }

  return result;
});

// ── Exorcist ───────────────────────────────────────────
registerRoleHandler('exorcist', (action, actorSeatId, snapshot) => {
  const result = emptyHandlerResult();
  const target = (action as { target?: string })?.target;

  if (!target) return result;

  const targetRole = getSeatRole(snapshot, target);
  const targetRoleDef = snapshot.assignments.find((a) => a.seatId === target);

  // Check if target is a demon
  const isDemon = targetRoleDef?.alignment === 'evil' &&
    ['zombuul', 'pukka', 'shabaloth', 'po'].includes(targetRole ?? '');

  if (isDemon) {
    // Demon learns who exorcist is, but doesn't wake tonight
    result.infoPackets.push({
      recipientSeatId: target,
      type: 'exorcist_targeted_you',
      content: { exorcistSeatId: actorSeatId },
    });
    result.events.push({
      type: 'exorcist_blocked_demon',
      seatId: actorSeatId,
      demonSeatId: target,
    });
  } else {
    result.events.push({
      type: 'exorcist_missed',
      seatId: actorSeatId,
      target,
    });
  }

  return result;
});

// ── Courtier ───────────────────────────────────────────
registerRoleHandler('courtier', (action, actorSeatId, snapshot) => {
  const result = emptyHandlerResult();
  const { targetCharacter } = action as { targetCharacter?: string };

  if (!targetCharacter) return result;

  // Find the seat with that character
  const assignment = snapshot.assignments.find((a) => a.roleId === targetCharacter);
  if (assignment) {
    result.addEffects.push({ seatId: assignment.seatId, kind: 'drunk' });
    result.events.push({
      type: 'courtier_drunk',
      seatId: actorSeatId,
      targetCharacter,
      targetSeatId: assignment.seatId,
    });
  }

  return result;
});

// ── Chambermaid ────────────────────────────────────────
registerRoleHandler('chambermaid', (action, actorSeatId, snapshot) => {
  const result = emptyHandlerResult();
  const targets = (action as { targets?: string[] })?.targets;

  if (!targets || targets.length !== 2) return result;

  const isPoisoned = seatHasEffect(snapshot, actorSeatId, 'poisoned') ||
    seatHasEffect(snapshot, actorSeatId, 'drunk');

  // Count how many of the chosen players woke due to their ability
  // This is simplified — in a real implementation we'd track who actually woke
  let wokeCount = 0;
  for (const t of targets) {
    const role = getSeatRole(snapshot, t);
    if (role && !seatHasEffect(snapshot, t, 'drunk') && !seatHasEffect(snapshot, t, 'poisoned')) {
      // Check if role has a night timing window
      const hasNightAbility = ['sailor', 'innkeeper', 'gambler', 'exorcist', 'courtier',
        'professor', 'chambermaid', 'devilsadvocate', 'assassin', 'lunatic',
        'zombuul', 'pukka', 'shabaloth', 'po'].includes(role);
      if (hasNightAbility && isSeatAlive(snapshot, t)) wokeCount++;
    }
  }

  const reportedCount = isPoisoned ? Math.floor(Math.random() * 3) : wokeCount;

  result.infoPackets.push({
    recipientSeatId: actorSeatId,
    type: 'chambermaid_info',
    content: { targets, wokeCount: reportedCount },
  });

  result.events.push({
    type: 'chambermaid_learned',
    seatId: actorSeatId,
    targets,
    wokeCount: reportedCount,
  });

  return result;
});

// ── Professor ──────────────────────────────────────────
registerRoleHandler('professor', (action, actorSeatId, snapshot) => {
  const result = emptyHandlerResult();
  const target = (action as { target?: string })?.target;

  if (!target) return result;

  const targetAssignment = snapshot.assignments.find((a) => a.seatId === target);
  const isTownsfolk = targetAssignment?.alignment === 'good';
  const isDead = !isSeatAlive(snapshot, target);

  if (isDead && isTownsfolk) {
    result.events.push({
      type: 'professor_resurrected',
      seatId: actorSeatId,
      target,
    });
    // The resurrection is handled by the game state manager
    result.removeEffects.push({ seatId: target, kind: 'dead' });
  } else {
    result.events.push({
      type: 'professor_failed',
      seatId: actorSeatId,
      target,
    });
  }

  return result;
});

// ── Devil's Advocate ───────────────────────────────────
registerRoleHandler('devilsadvocate', (action, actorSeatId, snapshot) => {
  const result = emptyHandlerResult();
  const target = (action as { target?: string })?.target;

  if (!target) return result;

  result.protections.push(target);
  result.events.push({
    type: 'devilsadvocate_protected',
    seatId: actorSeatId,
    target,
  });

  return result;
});

// ── Assassin ───────────────────────────────────────────
registerRoleHandler('assassin', (action, actorSeatId, snapshot) => {
  const result = emptyHandlerResult();
  const target = (action as { target?: string })?.target;

  if (!target) return result;

  // Assassin kill bypasses all protection
  result.kills.push(target);
  result.events.push({
    type: 'assassin_killed',
    seatId: actorSeatId,
    target,
  });

  return result;
});

// ── Demon handlers ─────────────────────────────────────

// Shabaloth: kills 2
registerRoleHandler('shabaloth', (action, actorSeatId, snapshot) => {
  const result = emptyHandlerResult();
  const targets = (action as { targets?: string[] })?.targets;

  if (!targets || targets.length === 0) return result;

  for (const target of targets) {
    result.kills.push(target);
  }

  result.events.push({
    type: 'demon_attacked',
    seatId: actorSeatId,
    demon: 'shabaloth',
    targets,
  });

  return result;
});

// Pukka: poisons target, kills previously poisoned
registerRoleHandler('pukka', (action, actorSeatId, snapshot) => {
  const result = emptyHandlerResult();
  const target = (action as { target?: string })?.target;

  if (!target) return result;

  // Find previously poisoned-by-pukka player and kill them
  const prevPoisoned = snapshot.activeEffects.find(
    (e) => e.kind === 'poisoned' && e.sourceRoleId === 'pukka',
  );
  if (prevPoisoned) {
    result.kills.push(prevPoisoned.seatId);
    result.removeEffects.push({ seatId: prevPoisoned.seatId, kind: 'poisoned' });
  }

  // Poison new target
  result.addEffects.push({ seatId: target, kind: 'poisoned' });

  result.events.push({
    type: 'demon_attacked',
    seatId: actorSeatId,
    demon: 'pukka',
    targets: [target],
  });

  return result;
});

// Zombuul: kills 1 if no one died today
registerRoleHandler('zombuul', (action, actorSeatId, snapshot) => {
  const result = emptyHandlerResult();
  const target = (action as { target?: string })?.target;

  if (!target) return result;

  result.kills.push(target);
  result.events.push({
    type: 'demon_attacked',
    seatId: actorSeatId,
    demon: 'zombuul',
    targets: [target],
  });

  return result;
});

// Po: kills 1 (or 3 if chose no-one last night)
registerRoleHandler('po', (action, actorSeatId, snapshot) => {
  const result = emptyHandlerResult();
  const targets = (action as { targets?: string[] })?.targets;

  if (!targets || targets.length === 0) {
    // Po chose no-one — next night can triple kill
    result.events.push({
      type: 'po_chose_no_one',
      seatId: actorSeatId,
    });
    return result;
  }

  for (const target of targets) {
    result.kills.push(target);
  }

  result.events.push({
    type: 'demon_attacked',
    seatId: actorSeatId,
    demon: 'po',
    targets,
  });

  return result;
});

// ── Lunatic ────────────────────────────────────────────
registerRoleHandler('lunatic', (action, actorSeatId, snapshot) => {
  const result = emptyHandlerResult();
  // Lunatic thinks they're the demon but nothing actually happens
  result.events.push({
    type: 'lunatic_acted',
    seatId: actorSeatId,
    action,
  });
  return result;
});

export { handlers as roleHandlerRegistry };
