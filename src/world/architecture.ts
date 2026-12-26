import { CircleGeometry, Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import type { Builder } from './Builder';
import { DOORWAYS, ROOMS } from './layout';
import { logoMaterial } from './logo';
import type { Materials } from './materials';
import { arched, archInfill, archway, pediment } from './shapes';
import { neonSign } from './neon';
import { DOOR_HEIGHT, WALL_THICKNESS } from './walls';

/** Arches, pediment, dome, windows, pilasters and ceiling beams. */
export function buildArchitecture(b: Builder, m: Materials): void {
  const logo = logoMaterial();
  gateway(b, m, logo, 11);
  frontage(b, m, logo);
  windows(b, m);
  interiorDetail(b, m);
}

function medallion(b: Builder, material: MeshBasicMaterial, y: number, z: number, radius: number) {
  const disc = new Mesh(new CircleGeometry(radius, 40), material);
  disc.position.set(0, y, z);
  b.root.add(disc);
}

/** The freestanding arch over the approach path. */
function gateway(b: Builder, m: Materials, logo: MeshBasicMaterial, z: number): void {
  b.add(m.facade, archway(3, 3.2, 0.8, 0.8).translate(0, 0, z));
  b.add(m.outGold, archway(3, 3.2, 0.1, 0.9).translate(0, 0, z));
  for (const side of [-1, 1]) {
    const x = side * 3.4;
    b.box(m.facade, x, 0, z, 1.1, 0.5, 1.1, true);
    b.box(m.outGold, x, 3.15, z, 1, 0.14, 1);
    b.blob(m.outLamp, x, 3.6, z + 0.55, 0.14);
    b.collision.add({ minX: x - 0.4, maxX: x + 0.4, minZ: z - 0.4, maxZ: z + 0.4 });
  }
  const name = neonSign({
    lines: ['THE MOEEZ MUSEUM'],
    width: 4.4,
    height: 0.8,
    colour: '#ffd166',
    accent: '#3ee6ff',
  });
  b.box(m.facade, 0, 6.75, z, 4.6, 0.85, 0.6);
  b.panel(name, 0, 7.17, z + 0.31, 4.4, 0.8);
  b.panel(name, 0, 7.17, z - 0.31, 4.4, 0.8, Math.PI);
  medallion(b, logo, 8.3, z + 0.02, 0.7);
}

function frontage(b: Builder, m: Materials, logo: MeshBasicMaterial): void {
  b.add(m.facade, pediment(11, 2.1, 0.5).translate(0, 6.55, 2.4));
  b.box(m.outGold, 0, 6.52, 2.5, 11.3, 0.1, 0.5);
  medallion(b, logo, 7.35, 2.67, 0.62);
  // Three shallow steps of trim around the door.
  b.add(m.outGold, archway(1.66, 2.4, 0.08, 0.1).translate(0, 0, 0.26));
  b.add(m.facade, archway(1.82, 2.4, 0.22, 0.16).translate(0, 0, 0.28));

  // Cornices along the front and sides of the galleries.
  for (const [x, w] of [
    [-17, 18.6],
    [16, 16.6],
  ] as const) {
    b.box(m.facade, x, 5.1, 0.2, w, 0.3, 0.5);
    b.box(m.outGold, x, 5.05, 0.25, w, 0.06, 0.5);
    for (let i = 0; i <= 4; i++) {
      const px = x - w / 2 + 0.6 + (i * (w - 1.2)) / 4;
      b.box(m.facade, px, 0, 0.32, 0.5, 5.1, 0.24);
      b.box(m.outGold, px, 4.7, 0.34, 0.62, 0.14, 0.3);
    }
  }

  // A dome over the reception hall.
  b.cylinder(m.facade, 0, 7.1, -7, 4.6, 4.8, 1.2);
  b.add(
    m.dome,
    new SphereGeometry(4.3, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 8.3, -7),
  );
  b.cylinder(m.outGold, 0, 12.5, -7, 0.15, 0.35, 0.9);
  b.blob(m.outLamp, 0, 13.55, -7, 0.25);
}

function windows(b: Builder, m: Materials): void {
  const window = (x: number, z: number, yaw: number) => {
    const place = (
      material: Materials['facade'] | Materials['window'],
      w: number,
      h: number,
      y: number,
      out: number,
    ) =>
      b.add(
        material,
        arched(w, h, 0.04)
          .rotateY(yaw)
          .translate(x + Math.sin(yaw) * out, y, z + Math.cos(yaw) * out),
      );
    place(m.outGold, 1.4, 2.6, 1.3, 0.24);
    place(m.window, 1.2, 2.4, 1.4, 0.27);
  };
  for (const x of [-21.8, -17.1, -12.4, 12.1, 16, 19.9]) window(x, 0, 0);
  for (const z of [-11, -7, -3]) {
    window(-26, z, -Math.PI / 2);
    window(24, z, Math.PI / 2);
  }
}

function interiorDetail(b: Builder, m: Materials): void {
  // Arched doorways.
  for (const door of DOORWAYS) {
    const alongX = ROOMS.some((r) => door.z === r.minZ || door.z === r.maxZ);
    const fill = archInfill(door.width, 2.45, DOOR_HEIGHT, WALL_THICKNESS - 0.01);
    if (!alongX) fill.rotateY(Math.PI / 2);
    b.add(m.plaster, fill.translate(door.x, 0, door.z));
  }
  for (const room of ROOMS) {
    const inset = WALL_THICKNESS / 2 + 0.2;
    for (const x of [room.minX + inset, room.maxX - inset]) {
      for (const z of [room.minZ + inset, room.maxZ - inset]) {
        b.box(m.plaster, x, 0, z, 0.4, room.height, 0.4, true);
        b.box(m.navy, x, 0, z, 0.5, 0.3, 0.5);
        b.box(m.gold, x, room.height - 0.35, z, 0.54, 0.12, 0.54);
      }
    }
    const width = room.maxX - room.minX;
    const depth = room.maxZ - room.minZ;
    const count = Math.round(width / 4);
    for (let i = 1; i < count; i++) {
      const x = room.minX + (width * i) / count;
      b.box(m.oak, x, room.height - 0.22, room.minZ + depth / 2, 0.22, 0.22, depth);
    }
  }
}
