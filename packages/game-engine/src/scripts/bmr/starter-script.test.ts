import { describe, expect, it } from 'vitest';
import { starterBmrScript, BMR_STARTER_ROLES } from './starter-script';

describe('starterBmrScript', () => {
  it('contains at least one good and one evil role', () => {
    expect(starterBmrScript.roles.length).toBeGreaterThan(1);
    const hasGood = BMR_STARTER_ROLES.some((r) => r.alignment === 'good');
    const hasEvil = BMR_STARTER_ROLES.some((r) => r.alignment === 'evil');
    expect(hasGood).toBe(true);
    expect(hasEvil).toBe(true);
  });

  it('is marked as BMR starter', () => {
    expect(starterBmrScript.id).toBe('bmr-starter');
  });
});
