import { DOORWAYS, ROOMS } from './layout';

export const WALL_THICKNESS = 0.3;
export const DOOR_HEIGHT = 3.2;

/** A straight run of wall. `axis` is the direction it runs in; `at` is its other coordinate. */
export interface WallPiece {
  axis: 'x' | 'z';
  at: number;
  from: number;
  to: number;
  bottom: number;
  top: number;
}

/**
 * Builds every wall once, including walls shared by two rooms (which take the taller
 * height), with gaps and lintels at doorways.
 */
export function buildWalls(): WallPiece[] {
  const lines = new Map<string, { axis: 'x' | 'z'; at: number; spans: number[][] }>();
  for (const room of ROOMS) {
    const edges = [
      ['x', room.minZ, room.minX, room.maxX],
      ['x', room.maxZ, room.minX, room.maxX],
      ['z', room.minX, room.minZ, room.maxZ],
      ['z', room.maxX, room.minZ, room.maxZ],
    ] as const;
    for (const [axis, at, from, to] of edges) {
      const key = `${axis}:${at}`;
      const line = lines.get(key) ?? { axis, at, spans: [] };
      line.spans.push([from, to, room.height]);
      lines.set(key, line);
    }
  }

  const pieces: WallPiece[] = [];
  for (const { axis, at, spans } of lines.values()) {
    const doors = DOORWAYS.filter((d) => (axis === 'x' ? d.z : d.x) === at).map((d) => {
      const centre = axis === 'x' ? d.x : d.z;
      return [centre - d.width / 2, centre + d.width / 2] as const;
    });
    const cuts = [...new Set([...spans.flatMap((s) => [s[0]!, s[1]!]), ...doors.flat()])].sort(
      (a, b) => a - b,
    );
    for (let i = 0; i + 1 < cuts.length; i++) {
      const from = cuts[i]!;
      const to = cuts[i + 1]!;
      const mid = (from + to) / 2;
      const top = Math.max(0, ...spans.filter((s) => mid > s[0]! && mid < s[1]!).map((s) => s[2]!));
      if (!top) continue;
      const isDoor = doors.some(([a, b]) => mid > a && mid < b);
      pieces.push({ axis, at, from, to, bottom: isDoor ? DOOR_HEIGHT : 0, top });
    }
  }
  return pieces;
}
