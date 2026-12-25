import { describe, expect, it } from 'vitest';
import { BREAK, fibres, peel } from './tear';

describe('tear', () => {
  it('barely moves before the break, far end first', () => {
    const { gap, rotate } = peel(BREAK - 1, 800);
    expect(gap).toBeLessThan(BREAK / 3);
    expect(rotate).toBeLessThan(0);
    const half = fibres(BREAK / 2, 800);
    expect(half.at(0).broken).toBe(true);
    expect(half.at(-1).broken).toBe(false);
  });

  it('holds together at rest and lets go completely at the break', () => {
    expect(fibres(0, 800).some((f) => f.broken)).toBe(false);
    expect(fibres(BREAK, 800).every((f) => f.broken)).toBe(true);
  });
});
