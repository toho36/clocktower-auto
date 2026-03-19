// ── Phase ──────────────────────────────────────────────

export const GamePhase = {
  SETUP: 'setup',
  FIRST_NIGHT: 'first_night',
  DAY: 'day',
  NIGHT: 'night',
  VOTING: 'voting',
  ENDED: 'ended',
} as const;

export type GamePhaseValue = (typeof GamePhase)[keyof typeof GamePhase];

// ── Alignment ──────────────────────────────────────────

export const Alignment = {
  GOOD: 'good',
  EVIL: 'evil',
} as const;

export type AlignmentValue = (typeof Alignment)[keyof typeof Alignment];

// ── Room ───────────────────────────────────────────────

export interface Room {
  id: string;
  code: string;
  hostId: string;
  createdAt: number;
}

// ── Game ───────────────────────────────────────────────

export interface Game {
  id: string;
  roomId: string;
  scriptId: string;
  phase: GamePhaseValue;
  round: number;
  createdAt: number;
}

// ── Seat ───────────────────────────────────────────────

export interface Seat {
  id: string;
  gameId: string;
  playerId: string;
  nickname: string;
  order: number;
  alive: boolean;
  hasVote: boolean;
}

// ── Character Assignment ───────────────────────────────

export interface CharacterAssignment {
  seatId: string;
  roleId: string;
  alignment: AlignmentValue;
}

// ── Action Window ──────────────────────────────────────

export const ActionWindowStatus = {
  PENDING: 'pending',
  SUBMITTED: 'submitted',
  TIMED_OUT: 'timed_out',
  SKIPPED: 'skipped',
} as const;

export type ActionWindowStatusValue =
  (typeof ActionWindowStatus)[keyof typeof ActionWindowStatus];

export interface ActionWindow {
  id: string;
  gameId: string;
  seatId: string;
  roleId: string;
  phase: GamePhaseValue;
  round: number;
  status: ActionWindowStatusValue;
  action: unknown | null;
  createdAt: number;
  resolvedAt: number | null;
}

// ── Game Event ─────────────────────────────────────────

export interface GameEvent {
  id: string;
  gameId: string;
  sequence: number;
  type: string;
  payload: Record<string, unknown>;
  actorSeatId: string | null;
  timestamp: number;
}

// ── Info Packet ────────────────────────────────────────

export interface InfoPacket {
  id: string;
  gameId: string;
  recipientSeatId: string;
  type: string;
  content: Record<string, unknown>;
  phase: GamePhaseValue;
  round: number;
  timestamp: number;
}

// ── Status Effect ──────────────────────────────────────

export const StatusEffectKind = {
  DRUNK: 'drunk',
  POISONED: 'poisoned',
  PROTECTED: 'protected',
  DEAD: 'dead',
} as const;

export type StatusEffectKindValue =
  (typeof StatusEffectKind)[keyof typeof StatusEffectKind];

export interface StatusEffect {
  id: string;
  seatId: string;
  kind: StatusEffectKindValue;
  sourceRoleId: string;
  appliedAt: number;
  removedAt: number | null;
}

// ── Override Event ─────────────────────────────────────

export interface OverrideEvent {
  id: string;
  gameId: string;
  eventSequence: number;
  operatorId: string;
  reason: string;
  originalResult: Record<string, unknown>;
  correction: Record<string, unknown>;
  timestamp: number;
}
