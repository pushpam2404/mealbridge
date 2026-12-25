import { describe, expect, it } from 'vitest';
import { nearestStop } from './stops';

describe('nearestStop', () => {
  it('snaps a throw to the closest ticket and never past the end of the rail', () => {
    const stops = [0, 336, 672, 1008];
    expect(nearestStop(500, stops, 700)).toBe(336);
    expect(nearestStop(2000, stops, 700)).toBe(700);
    expect(nearestStop(-80, stops, 700)).toBe(0);
    expect(nearestStop(400, stops, 0)).toBe(0);
  });
});
