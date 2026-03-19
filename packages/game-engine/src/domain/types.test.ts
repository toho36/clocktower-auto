import { describe, expect, it } from 'vitest';
import { GamePhase, Alignment, ActionWindowStatus, StatusEffectKind } from './types';

describe('GamePhase', () => {
  it('includes setup and first night phases', () => {
    expect(GamePhase.SETUP).toBe('setup');
    expect(GamePhase.FIRST_NIGHT).toBe('first_night');
  });

  it('includes all game phases', () => {
    expect(GamePhase.DAY).toBe('day');
    expect(GamePhase.NIGHT).toBe('night');
    expect(GamePhase.VOTING).toBe('voting');
    expect(GamePhase.ENDED).toBe('ended');
  });
});

describe('Alignment', () => {
  it('has good and evil', () => {
    expect(Alignment.GOOD).toBe('good');
    expect(Alignment.EVIL).toBe('evil');
  });
});

describe('ActionWindowStatus', () => {
  it('has pending and submitted', () => {
    expect(ActionWindowStatus.PENDING).toBe('pending');
    expect(ActionWindowStatus.SUBMITTED).toBe('submitted');
  });
});

describe('StatusEffectKind', () => {
  it('includes drunk and poisoned', () => {
    expect(StatusEffectKind.DRUNK).toBe('drunk');
    expect(StatusEffectKind.POISONED).toBe('poisoned');
  });
});
