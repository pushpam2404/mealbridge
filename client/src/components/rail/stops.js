export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// The ticket edge nearest to where a throw would have carried the rail.
export function nearestStop(target, stops, max) {
  const reachable = stops.map((stop) => clamp(stop, 0, max));
  return reachable.reduce((best, stop) => (Math.abs(stop - target) < Math.abs(best - target) ? stop : best), 0);
}
