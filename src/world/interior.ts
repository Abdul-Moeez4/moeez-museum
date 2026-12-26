import { statue } from './statues';
import type { Material } from 'three';
import { hangExhibits, type Hanging } from '../exhibits/hanging';
import { exhibitArtwork } from '../exhibits/artwork';
import { neonSign, ROOM_SIGNS } from './neon';
import { Group, IcosahedronGeometry, Mesh, MeshBasicMaterial, PointLight } from 'three';
import type { Builder } from './Builder';
import { DOORWAYS, FRAME_WIDTH, OUTSIDE, ROOMS, type Room } from './layout';
import type { Materials } from './materials';
import { buildWalls, DOOR_HEIGHT, WALL_THICKNESS } from './walls';

export function buildShell(b: Builder, m: Materials): PointLight[] {
  const lights: PointLight[] = [];
  for (const wall of buildWalls()) {
    const length = wall.to - wall.from;
    const mid = wall.from + length / 2;
    const height = wall.top - wall.bottom;
    const solid = wall.bottom === 0;
    const place = (
      material: Materials['plaster'],
      y: number,
      h: number,
      thick: number,
      at = wall.at,
      block = false,
    ) => {
      if (wall.axis === 'x') b.box(material, mid, y, at, length, h, thick, block);
      else b.box(material, at, y, mid, thick, h, length, block);
    };
    place(m.plaster, wall.bottom, height, WALL_THICKNESS, wall.at, solid);
    // Skirting and picture rail on solid walls, gold trim under lintels.
    if (solid) {
      place(m.navy, 0, 0.18, WALL_THICKNESS + 0.03);
      place(m.gold, 3.45, 0.04, WALL_THICKNESS + 0.04);
    } else {
      place(m.gold, DOOR_HEIGHT - 0.06, 0.08, WALL_THICKNESS + 0.05);
    }
    // Stone cladding on the outside faces.
    for (const side of [-1, 1]) {
      const probe = wall.at + side * 0.5;
      const inside = ROOMS.some((r) => {
        const x = wall.axis === 'x' ? mid : probe;
        const z = wall.axis === 'x' ? probe : mid;
        return x > r.minX && x < r.maxX && z > r.minZ && z < r.maxZ;
      });
      if (!inside) {
        place(m.facade, wall.bottom, height + 0.6, 0.08, wall.at + side * 0.18);
      }
    }
  }

  for (const room of ROOMS) {
    const { x, z, w, d } = bounds(room);
    b.floor(room.id === 'reception' || room.id === 'lab' ? m.stone : m.wood, x, 0, z, w, d);
    b.floor(m.ceiling, x, room.height, z, w, d, false);
    b.floor(m.metal, x, room.height + 0.6, z, w, d); // roof
    // Recessed ceiling light strips.
    for (const offset of [-d / 4, d / 4])
      b.box(m.lamp, x, room.height - 0.04, z + offset, w * 0.6, 0.03, 0.35);
    const light = new PointLight('#ffdfb0', room.height * 7, 22, 1.6);
    light.position.set(x, room.height - 0.8, z);
    b.root.add(light);
    lights.push(light);
  }

  // A sign over each doorway, readable from both sides.
  for (const door of DOORWAYS) {
    const alongX = ROOMS.some((r) => door.z === r.minZ || door.z === r.maxZ);
    for (const side of [-1, 1]) {
      const x = door.x + (alongX ? 0 : side * 0.6);
      const z = door.z + (alongX ? side * 0.6 : 0);
      // Name the room you will be in after walking through from this side.
      const target = door.between.find((id) => {
        const room = ROOMS.find((r) => r.id === id);
        return !room || !(x > room.minX && x < room.maxX && z > room.minZ && z < room.maxZ);
      })!;
      if (target === OUTSIDE && door.between.includes('reception') && side > 0) continue;
      const name = ROOMS.find((r) => r.id === target)?.name ?? 'Exit';
      const material = neonSign({
        lines: [name],
        width: 3,
        height: 0.75,
        ...(ROOM_SIGNS[name] ?? ROOM_SIGNS.Exit!),
      });
      const yaw = alongX ? (side > 0 ? 0 : Math.PI) : (side * Math.PI) / 2;
      const offset = 0.165;
      b.panel(
        material,
        door.x + (alongX ? 0 : side * offset),
        DOOR_HEIGHT + 0.47,
        door.z + (alongX ? side * offset : 0),
        3,
        0.75,
        yaw,
      );
    }
  }
  return lights;
}

export function buildFurnishings(b: Builder, m: Materials): { sculpture: Group } {
  const bench = (x: number, z: number, alongX = true) => {
    const [w, d] = alongX ? [2.2, 0.6] : [0.6, 2.2];
    b.box(m.metal, x, 0, z, w - 0.3, 0.38, d - 0.2);
    b.box(m.oak, x, 0.38, z, w, 0.1, d, true);
    b.floor(m.shadow, x, 0.006, z, w + 0.6, d + 0.6);
  };
  const planter = (x: number, z: number) => {
    b.box(m.navy, x, 0, z, 0.8, 0.7, 0.8, true);
    b.blob(m.indoorLeaf, x, 1.15, z, 0.55);
    b.floor(m.shadow, x, 0.007, z, 1.5, 1.5);
  };
  const plinth = (x: number, z: number) => {
    b.box(m.plaster, x, 0, z, 1, 1, 1, true);
    b.box(m.gold, x, 1, z, 1.08, 0.05, 1.08);
    b.floor(m.shadow, x, 0.008, z, 1.9, 1.9);
  };
  const frame = ({ slot, material }: Hanging & { material: Material }) => {
    const { x, z, wall } = slot;
    const yaw = { north: 0, south: Math.PI, west: Math.PI / 2, east: -Math.PI / 2 }[wall];
    const [nx, nz] = [Math.round(Math.sin(yaw)), Math.round(Math.cos(yaw))];
    const size = (along: number, deep: number) =>
      (nz ? [along, deep] : [deep, along]) as [number, number];
    const [fw, fd] = size(FRAME_WIDTH, 0.08);
    b.box(m.oak, x + nx * 0.19, 1.05, z + nz * 0.19, fw, 1.7, fd);
    b.panel(material, x + nx * 0.235, 1.9, z + nz * 0.235, 2.1, 1.4, yaw);
    const [lw, ld] = size(1.2, 0.1);
    b.box(m.lamp, x + nx * 0.34, 2.95, z + nz * 0.34, lw, 0.04, ld);
  };
  hangExhibits().forEach((h) => frame({ ...h, material: exhibitArtwork(h.exhibit) }));

  // Projects.
  bench(-17, -7);
  plinth(-21.5, -7);
  statue(b, m, 'padlock', -21.5, 1.05, -7);
  plinth(-12.5, -7);
  statue(b, m, 'shield', -12.5, 1.05, -7);

  // Experience.
  bench(17, -7);

  // Writing: three statues.
  for (const [x, kind] of [
    [-13, 'bug'],
    [-8, 'key'],
    [-3, 'network'],
  ] as const) {
    plinth(x, -22);
    statue(b, m, kind, x, 1.05, -22);
  }
  bench(-8, -17.5);

  // Certificates.
  bench(8, -20);

  // Technical lab: server racks with status lights.
  for (const x of [-6, -4.4, -2.8, 2.8, 4.4, 6]) {
    b.box(m.metal, x, 0, -34.8, 1.2, 2.4, 0.9, true);
    for (let y = 0.4; y < 2.2; y += 0.28)
      b.box(m.cyan, x - 0.25 + (y % 0.5), y, -34.34, 0.12, 0.03, 0.01);
  }
  bench(0, -29);

  // Reception: information desk, seating, planting and the centrepiece.
  b.box(m.oak, -5, 0, -3.6, 3, 1.05, 0.8, true);
  b.box(m.stone, -5, 1.05, -3.6, 3.2, 0.08, 1);
  b.floor(m.shadow, -5, 0.009, -3.6, 4.2, 2);
  const info = neonSign({
    lines: ['Information'],
    width: 2.4,
    height: 0.55,
    colour: '#3ee6ff',
    icon: 'info',
  });
  b.panel(info, -5, 0.6, -3.19, 2.4, 0.55);
  bench(5.5, -3.6);
  for (const [x, z] of [
    [-7.1, -1],
    [7.1, -1],
    [-7.1, -13],
    [7.1, -13],
  ] as const) {
    planter(x, z);
  }
  b.box(m.navy, 0, 0, -8, 1.8, 0.6, 1.8, true);
  b.box(m.gold, 0, 0.6, -8, 1.9, 0.05, 1.9);
  b.floor(m.shadow, 0, 0.01, -8, 3.2, 3.2);
  const banner = neonSign({
    lines: ['THE MOEEZ MUSEUM', 'Cybersecurity portfolio'],
    width: 5,
    height: 1.2,
    colour: '#3ee6ff',
    accent: '#ff5fc8',
  });
  b.panel(banner, 0, 4.9, -13.83, 5, 1.2);

  const sculpture = new Group();
  const core = new Mesh(new IcosahedronGeometry(0.42, 0), m.gold);
  const lattice = new Mesh(
    new IcosahedronGeometry(0.85, 1),
    new MeshBasicMaterial({ color: '#48c6d9', wireframe: true }),
  );
  sculpture.add(core, lattice);
  sculpture.position.set(0, 2, -8);
  b.root.add(sculpture);
  return { sculpture };
}

function bounds(room: Room) {
  const w = room.maxX - room.minX;
  const d = room.maxZ - room.minZ;
  return { x: room.minX + w / 2, z: room.minZ + d / 2, w, d };
}
