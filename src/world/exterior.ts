import { GROUNDS } from './bounds';
import type { Builder } from './Builder';
import type { Materials } from './materials';
import { neonSign } from './neon';

export function buildExterior(b: Builder, m: Materials): void {
  b.floor(m.lawn, 0, -0.03, 14, 170, 200);
  b.floor(m.paving, 0, -0.015, 13, 12, 26);
  b.floor(m.paving, 0, -0.01, 3, 52, 6);

  // Entrance: columns, canopy, sign and door frame.
  for (const x of [-4.6, -2.4, 2.4, 4.6]) {
    b.box(m.facade, x, 0, 2.2, 0.55, 0.3, 0.55, true);
    b.cylinder(m.facade, x, 0.3, 2.2, 0.2, 0.24, 4.2);
  }
  b.box(m.facade, 0, 4.5, 1.3, 11, 0.5, 2.6);
  b.box(m.outGold, 0, 4.5, 2.62, 11, 0.06, 0.04);
  for (const x of [-1.6, 1.6]) b.box(m.outGold, x, 0, 0.18, 0.12, 3.2, 0.06);
  b.box(m.outGold, 0, 3.2, 0.18, 3.32, 0.12, 0.06);
  const title = neonSign({
    lines: ['THE MOEEZ MUSEUM', 'Cybersecurity portfolio of Abdul Moeez Siddiqui'],
    width: 9,
    height: 1.5,
    colour: '#3ee6ff',
    accent: '#ff5fc8',
    icon: 'arch',
  });
  b.panel(title, 0, 5.75, 2.62, 9, 1.5);
  b.box(m.facade, 0, 5, 2.45, 9.3, 1.55, 0.3);

  // Free-standing sign beside the path.
  const welcome = neonSign({
    lines: ['WELCOME', 'Entrance straight ahead'],
    width: 2.2,
    height: 1.4,
    colour: '#ffd166',
    accent: '#3ee6ff',
  });
  b.box(m.outMetal, 6.8, 0, 14, 2.3, 0.5, 0.2, true);
  b.box(m.outMetal, 6.8, 0.5, 14, 2.3, 1.5, 0.1);
  b.panel(welcome, 6.8, 1.25, 14.06, 2.2, 1.4);

  for (const side of [-1, 1]) {
    for (let z = 6; z <= 22; z += 4)
      b.box(m.hedge, side * 6.6, 0, z === 14 ? 15.2 : z, 0.8, 0.8, 2.4, true);
    for (const z of [8, 16]) lampPost(b, m, side * 5.4, z);
    for (const x of [12, 19, 27]) tree(b, m, side * x, 10 + (x % 5));
    for (const z of [-4, -16, -28, -38]) tree(b, m, side * 30, z);
    b.box(m.hedge, side * 17, 0, 1.2, 14, 0.7, 0.9, true);
  }
  for (const x of [-18, -6, 6, 18]) tree(b, m, x, -41);

  // Boundary hedge keeps visitors on the grounds.
  const { minX, maxX, minZ, maxZ } = GROUNDS;
  const width = maxX - minX;
  const depth = maxZ - minZ;
  for (const z of [minZ, maxZ]) b.box(m.hedge, 0, 0, z, width, 1.3, 1, true);
  for (const x of [minX, maxX]) b.box(m.hedge, x, 0, minZ + depth / 2, 1, 1.3, depth, true);
}

function tree(b: Builder, m: Materials, x: number, z: number): void {
  b.cylinder(m.bark, x, 0, z, 0.18, 0.3, 2.6);
  b.blob(m.leaf, x, 3.6, z, 1.7);
  b.blob(m.leaf, x + 0.8, 3, z + 0.4, 1.1);
  b.blob(m.leaf, x - 0.7, 3.2, z - 0.5, 1.2);
  b.collision.add({ minX: x - 0.3, maxX: x + 0.3, minZ: z - 0.3, maxZ: z + 0.3 });
}

function lampPost(b: Builder, m: Materials, x: number, z: number): void {
  b.cylinder(m.outMetal, x, 0, z, 0.06, 0.09, 3);
  b.blob(m.outLamp, x, 3.15, z, 0.2);
  b.collision.add({ minX: x - 0.1, maxX: x + 0.1, minZ: z - 0.1, maxZ: z + 0.1 });
}
