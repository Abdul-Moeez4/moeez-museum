import { Navigator } from '../../src/characters/pathfinding';
import { describe, expect, it } from 'vitest';
import { turnToward } from '../../src/characters/movement';
import { CHARACTERS } from '../../src/data/characters';
import { CollisionWorld } from '../../src/physics/CollisionWorld';

describe('characters', () => {
  it('only links to dialogue that exists, and can always be left', () => {
    for (const who of CHARACTERS) {
      for (const node of Object.values(who.dialogue)) {
        expect(
          node.choices.some((c) => c.next === null),
          who.id,
        ).toBe(true);
        for (const { next } of node.choices) {
          if (next) expect(who.dialogue[next], `${who.id}: ${next}`).toBeDefined();
        }
      }
    }
  });

  it('turns the short way round', () => {
    expect(turnToward(3, -3, 0.1)).toBeCloseTo(3.1);
  });

  it('cannot be walked through, or talked to through a wall', () => {
    const world = new CollisionWorld();
    world.addBody({ x: 0, z: 0, radius: 0.3 });
    expect(world.move({ x: 0, z: 2 }, 0, -2, 0.35).z).toBeCloseTo(0.65);
    world.add({ minX: -1, maxX: 1, minZ: 0.9, maxZ: 1.1 });
    expect(world.clearLine({ x: 0, z: 2 }, { x: 0, z: 0 })).toBe(false);
  });
});

describe('pathfinding', () => {
  it('goes through the gap in a wall, and reports when there is none', () => {
    const area = { minX: -5, maxX: 5, minZ: -5, maxZ: 5 };
    const world = new CollisionWorld();
    world.add({ minX: -5, maxX: 2, minZ: -0.2, maxZ: 0.2 });
    const path = new Navigator(world, area).path({ x: 0, z: 3 }, { x: 0, z: -3 })!;
    expect(path.some((p) => p.x > 2)).toBe(true);
    expect(path.at(-1)).toEqual({ x: 0, z: -3 });
    world.add({ minX: 2, maxX: 5, minZ: -0.2, maxZ: 0.2 });
    expect(new Navigator(world, area).path({ x: 0, z: 3 }, { x: 0, z: -3 })).toBeUndefined();
  });
});
