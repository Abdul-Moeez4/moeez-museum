import { describe, expect, it } from 'vitest';
import { CollisionWorld } from '../../src/physics/CollisionWorld';
import { DOORWAYS, PLAYER } from '../../src/world/layout';
import { buildWalls, WALL_THICKNESS } from '../../src/world/walls';

function wallsOnly(): CollisionWorld {
  const world = new CollisionWorld();
  const half = WALL_THICKNESS / 2;
  for (const w of buildWalls().filter((p) => p.bottom === 0)) {
    world.add(
      w.axis === 'x'
        ? { minX: w.from, maxX: w.to, minZ: w.at - half, maxZ: w.at + half }
        : { minX: w.at - half, maxX: w.at + half, minZ: w.from, maxZ: w.to },
    );
  }
  return world;
}

describe('walls', () => {
  it('leaves every doorway walkable', () => {
    const world = wallsOnly();
    for (const door of DOORWAYS) {
      expect(world.overlaps(door, PLAYER.radius), door.between.join('-')).toBe(false);
    }
  });

  it('stops a visitor at a wall, even in one large step', () => {
    const end = wallsOnly().move({ x: -5, z: -3 }, -10, 0, PLAYER.radius);
    expect(end.x).toBeCloseTo(-8 + WALL_THICKNESS / 2 + PLAYER.radius);
  });

  it('slides along a wall', () => {
    const end = wallsOnly().move({ x: -7.4, z: -3 }, -1, -1, PLAYER.radius);
    expect(end.z).toBeCloseTo(-4);
  });

  it('lets a visitor walk in through the front door', () => {
    const end = wallsOnly().move({ x: 0, z: 5 }, 0, -8, PLAYER.radius);
    expect(end.z).toBeCloseTo(-3);
  });
});
