import { describe, expect, it } from 'vitest';
import { DOORWAYS, FRAME_SLOTS, FRAME_WIDTH, OUTSIDE, PLAYER, ROOMS } from '../../src/world/layout';

const byId = new Map(ROOMS.map((room) => [room.id, room]));

describe('floor plan', () => {
  it('has no overlapping rooms', () => {
    for (const [i, a] of ROOMS.entries()) {
      for (const b of ROOMS.slice(i + 1)) {
        const overlapX = Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX);
        const overlapZ = Math.min(a.maxZ, b.maxZ) - Math.max(a.minZ, b.minZ);
        expect(overlapX > 0 && overlapZ > 0, `${a.id} / ${b.id}`).toBe(false);
      }
    }
  });

  it('puts every doorway fully on the edge of both rooms it joins', () => {
    for (const door of DOORWAYS) {
      for (const id of door.between.filter((r) => r !== OUTSIDE)) {
        const room = byId.get(id)!;
        const half = door.width / 2;
        const onX =
          (door.z === room.minZ || door.z === room.maxZ) &&
          door.x - half >= room.minX &&
          door.x + half <= room.maxX;
        const onZ =
          (door.x === room.minX || door.x === room.maxX) &&
          door.z - half >= room.minZ &&
          door.z + half <= room.maxZ;
        expect(onX || onZ, `${door.between.join(' - ')} on ${id}`).toBe(true);
      }
      expect(door.width).toBeGreaterThan(PLAYER.radius * 4);
    }
  });

  it('lets a visitor reach every room from outside', () => {
    const reached = new Set([OUTSIDE]);
    for (let pass = 0; pass < ROOMS.length; pass++) {
      for (const { between } of DOORWAYS) {
        if (between.some((id) => reached.has(id))) between.forEach((id) => reached.add(id));
      }
    }
    for (const room of ROOMS) expect(reached.has(room.id), room.id).toBe(true);
  });

  it('never hangs a frame across a doorway', () => {
    for (const slot of FRAME_SLOTS) {
      const alongX = slot.wall === 'north' || slot.wall === 'south';
      for (const door of DOORWAYS) {
        if (alongX ? door.z !== slot.z : door.x !== slot.x) continue;
        const gap = Math.abs(alongX ? door.x - slot.x : door.z - slot.z);
        expect(gap, JSON.stringify(slot)).toBeGreaterThan((door.width + FRAME_WIDTH) / 2);
      }
    }
  });
});
