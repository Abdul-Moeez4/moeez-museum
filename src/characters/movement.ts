/** Turns `from` toward `to` by the shortest way round, at most `step` radians. */
export function turnToward(from: number, to: number, step: number): number {
  const difference = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + Math.min(Math.max(difference, -step), step);
}
