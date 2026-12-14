/* Convert a real clock interval into the amount a guided step can consume. */
export function guidedClockTick({ lastTickAt, now, remaining }) {
  const elapsed = Math.min(Math.max(0, Number(remaining) || 0), Math.max(0, (now - lastTickAt) / 1000));
  const nextRemaining = Math.max(0, remaining - elapsed);
  return {
    elapsed,
    remaining: nextRemaining,
    complete: nextRemaining <= 0,
  };
}
