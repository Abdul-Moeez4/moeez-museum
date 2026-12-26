import { EXHIBITS, type Exhibit } from '../data/exhibits';
import { FRAME_SLOTS, type FrameSlot } from '../world/layout';
import type { Point } from '../physics/CollisionWorld';

export interface Hanging {
  exhibit: Exhibit;
  slot: FrameSlot;
  /** A spot just in front of the picture. */
  front: Point;
}

const OUT = { north: [0, 1], south: [0, -1], west: [1, 0], east: [-1, 0] } as const;

/** Gives each exhibit its wall space, in order within its room. */
export function hangExhibits(): Hanging[] {
  const used: Record<string, number> = {};
  return EXHIBITS.map((exhibit) => {
    const index = (used[exhibit.room] = (used[exhibit.room] ?? -1) + 1);
    const slot = FRAME_SLOTS.filter((s) => s.room === exhibit.room)[index];
    if (!slot) throw new Error(`No wall space for ${exhibit.id}`);
    const [dx, dz] = OUT[slot.wall];
    return { exhibit, slot, front: { x: slot.x + dx * 0.5, z: slot.z + dz * 0.5 } };
  });
}

/** The picture the visitor is standing before and looking at, if any. */
export function exhibitInView(
  hangings: readonly Hanging[],
  position: Point,
  yaw: number,
): Exhibit | undefined {
  let best: { exhibit: Exhibit; distance: number } | undefined;
  for (const { exhibit, front } of hangings) {
    const dx = front.x - position.x;
    const dz = front.z - position.z;
    const distance = Math.hypot(dx, dz);
    if (distance > 3 || (best && distance >= best.distance)) continue;
    if ((-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / (distance || 1) < 0.75) continue;
    best = { exhibit, distance };
  }
  return best?.exhibit;
}
