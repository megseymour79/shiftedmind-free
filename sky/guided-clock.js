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

/* A pause tap is itself a clock boundary; account for time since the last
   interval callback, but never charge time while a reflection is waiting. */
export function guidedClockPause({ lastTickAt, now, remaining, waiting = false }) {
  if (waiting || lastTickAt === null || lastTickAt === undefined) {
    return { elapsed: 0, remaining, complete: false };
  }
  return guidedClockTick({ lastTickAt, now, remaining });
}
