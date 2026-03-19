import { describe, expect, it } from 'vitest';
import { nextPhase, isValidTransition } from './phase-machine';

describe('nextPhase', () => {
  it('advances from setup to first night', () => {
    expect(nextPhase('setup')).toBe('first_night');
  });

  it('advances from first night to day', () => {
    expect(nextPhase('first_night')).toBe('day');
  });

  it('advances from day to voting', () => {
    expect(nextPhase('day')).toBe('voting');
  });

  it('advances from voting to night', () => {
    expect(nextPhase('voting')).toBe('night');
  });

  it('advances from night to day', () => {
    expect(nextPhase('night')).toBe('day');
  });

  it('ended stays ended', () => {
    expect(nextPhase('ended')).toBe('ended');
  });
});

describe('isValidTransition', () => {
  it('allows setup to first_night', () => {
    expect(isValidTransition('setup', 'first_night')).toBe(true);
  });

  it('rejects setup to day', () => {
    expect(isValidTransition('setup', 'day')).toBe(false);
  });

  it('allows any state to ended', () => {
    expect(isValidTransition('day', 'ended')).toBe(true);
  });

  it('rejects transition from ended', () => {
    expect(isValidTransition('ended', 'setup')).toBe(false);
  });
});
