import { CylinderGeometry, RingGeometry, SphereGeometry, CircleGeometry } from 'three';
import type { Builder } from './Builder';
import type { Materials } from './materials';
import { neonSign } from './neon';

/** Footprints the minimap also draws. */
export const CAMPUS_BLOCKS = [
  { label: 'FAST', minX: -20, maxX: 20, minZ: 64, maxZ: 74 },
  { label: '', minX: 23, maxX: 32, minZ: 56, maxZ: 76 },
  { label: 'Court', minX: 11, maxX: 25, minZ: 30, maxZ: 50 },
  { label: 'Garden', minX: -20, maxX: -8, minZ: 34, maxZ: 46 },
] as const;

/** The years from the first day at FAST to today, in walking order toward the museum. */
const TIMELINE: [title: string, detail: string, colour: string][] = [
  ['2022 · FAST NUCES', 'BS Cyber Security begins', '#3ee6ff'],
  ['2024 · PROTECTLAB', 'CyberOps intern, then researcher', '#7dff8a'],
  ['2025 · NATIONAL CERT', 'Cyber security content writer', '#ffd166'],
  ['2025–26 · ITSOLERA', 'SOC intern', '#ffa040'],
  ['2026 · TELENOR', 'SparkShip intern · BS completed', '#ff5fc8'],
  ['2026 · TODAY', 'MS student · Cloud Computing TA', '#b28cff'],
];

/**
 * A simple, original rendering of the FAST NUCES Islamabad campus behind the visitor:
 * domed main block, tall white block, fountain, sunken garden, court and a timeline path.
 */
export function buildCampus(b: Builder, m: Materials): void {
  path(b, m);
  mainBlock(b, m);
  whiteBlock(b, m);
  fountain(b, m, 0, 56);
  garden(b, m, -14, 40);
  court(b, m, 18, 40);
}

function path(b: Builder, m: Materials): void {
  b.floor(m.paving, 0, -0.012, 45, 6, 38);
  b.floor(m.paving, 0, -0.008, 57, 22, 14);
  for (const z of [30, 40, 50]) b.floor(m.paving, 0, -0.006, z, 22, 2);

  // Gate between the museum forecourt and the journey.
  for (const x of [-3.6, 3.6]) {
    b.box(m.facade, x, 0, 25, 0.7, 3.6, 0.7, true);
    b.blob(m.outLamp, x, 3.85, 25, 0.22);
  }
  const gate = neonSign({
    lines: ['MY JOURNEY', 'From FAST NUCES to today'],
    width: 6.4,
    height: 1.1,
    colour: '#3ee6ff',
    accent: '#ff5fc8',
  });
  b.box(m.outMetal, 0, 3.6, 25, 7.9, 1.2, 0.2);
  b.panel(gate, 0, 4.2, 24.89, 6.4, 1.1, Math.PI);
  b.panel(gate, 0, 4.2, 25.11, 6.4, 1.1);

  TIMELINE.forEach(([title, detail, colour], i) => {
    const z = 50.5 - i * 4.4;
    const x = i % 2 ? -4.3 : 4.3;
    const sign = neonSign({ lines: [title, detail], width: 2.6, height: 1.1, colour });
    b.box(m.outMetal, x, 0, z, 0.14, 1, 0.14);
    b.box(m.outMetal, x, 1, z, 2.75, 1.2, 0.12);
    b.collision.add({ minX: x - 1.4, maxX: x + 1.4, minZ: z - 0.1, maxZ: z + 0.1 });
    b.panel(sign, x, 1.6, z + 0.07, 2.6, 1.1);
    b.panel(sign, x, 1.6, z - 0.07, 2.6, 1.1, Math.PI);
    b.box(m.cyan, 0, -0.01, z, 5.2, 0.02, 0.12);
  });
}

function mainBlock(b: Builder, m: Materials): void {
  const front = 64;
  b.box(m.cream, 0, 0, 69, 40, 11, 10, true);
  b.box(m.cream, 0, 11, 69, 40.6, 0.35, 10.6);
  for (const y of [3.1, 8.6]) b.box(m.teal, 0, y, front - 0.03, 40.05, 0.16, 0.06);
  for (let x = -18.5; x <= 18.5; x += 2.2) {
    if (Math.abs(x) < 4.6) continue;
    for (const y of [3.9, 6.2, 9.1]) b.box(m.window, x, y, front - 0.04, 1.1, 1.3, 0.08);
    // Arched openings along the ground floor.
    b.box(m.window, x, 0.3, front - 0.04, 1.3, 1.5, 0.08);
    b.add(
      m.window,
      new CircleGeometry(0.65, 12, 0, Math.PI).rotateY(Math.PI).translate(x, 1.8, front - 0.09),
    );
  }
  for (const x of [-12, -5.2, 5.2, 12]) {
    b.cylinder(m.white, x, 0, front - 0.4, 0.22, 0.25, 8.6);
    b.cylinder(m.teal, x, 8.6, front - 0.4, 0.3, 0.3, 0.4);
  }

  // Entrance portal with its blue-framed door.
  b.box(m.portal, 0, 0, front - 0.4, 8, 10.4, 0.8, true);
  b.box(m.cream, 0, 10.4, front - 0.4, 8.6, 0.4, 1);
  b.box(m.teal, 0, 0, front - 0.86, 3.8, 7.2, 0.12);
  b.box(m.window, 0, 0, front - 0.94, 3, 6.6, 0.06);
  b.box(m.teal, 0, 0, front - 0.98, 0.14, 6.6, 0.04);
  b.box(m.teal, 0, 3.6, front - 0.98, 3, 0.14, 0.04);

  // Teal dome on a windowed drum.
  b.cylinder(m.cream, 0, 11.35, 68, 3.4, 3.4, 0.5);
  b.cylinder(m.window, 0, 11.85, 68, 2.9, 2.9, 1.8);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    b.cylinder(m.teal, Math.cos(a) * 3, 11.85, 68 + Math.sin(a) * 3, 0.14, 0.14, 1.8);
  }
  b.cylinder(m.white, 0, 13.65, 68, 3.3, 3.3, 0.35);
  b.add(m.teal, new SphereGeometry(3, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 14, 68));
  b.cylinder(m.outGold, 0, 16.9, 68, 0.06, 0.14, 1.1);

  const name = neonSign({
    lines: ['FAST NUCES', 'Islamabad Campus'],
    width: 6,
    height: 1.4,
    colour: '#3ee6ff',
    accent: '#ffd166',
  });
  b.panel(name, 0, 8.7, front - 0.84, 6, 1.4, Math.PI);
}

function whiteBlock(b: Builder, m: Materials): void {
  b.box(m.white, 27.5, 0, 66, 9, 19, 20, true);
  b.box(m.white, 27.5, 19, 62, 9.4, 1.6, 6);
  for (let z = 58; z <= 74; z += 2.6) b.box(m.window, 22.97, 2, z, 0.08, 15, 0.9);
  for (let x = 24.6; x <= 31; x += 2) b.box(m.window, x, 2, 55.97, 0.9, 15, 0.08);
}

function fountain(b: Builder, m: Materials, x: number, z: number): void {
  b.cylinder(m.pot, x, 0, z, 2.3, 2.4, 0.45);
  b.cylinder(m.water, x, 0.45, z, 2.05, 2.05, 0.03);
  b.cylinder(m.white, x, 0.4, z, 0.18, 0.28, 2.2);
  for (const [y, r] of [
    [1.1, 1],
    [1.8, 0.65],
    [2.5, 0.35],
  ] as const) {
    b.cylinder(m.white, x, y, z, r, r * 0.45, 0.18);
    b.cylinder(m.water, x, y + 0.18, z, r * 0.85, r * 0.85, 0.02);
  }
  b.collision.add({ minX: x - 2.2, maxX: x + 2.2, minZ: z - 2.2, maxZ: z + 2.2 });
  // Flower pots and clipped hedges leading to the door.
  for (const side of [-1, 1]) {
    for (let dz = -4; dz <= 4; dz += 1.6) {
      b.cylinder(m.pot, side * 4, 0, z + dz, 0.3, 0.22, 0.45);
      b.blob(dz % 3.2 ? m.flower : m.leaf, side * 4, 0.65, z + dz, 0.3);
    }
    b.box(m.hedge, side * 7.5, 0, z, 3, 0.55, 7, true);
    b.box(m.hedge, side * 15, 0, 61, 8, 0.6, 1, true);
    pine(b, m, side * 13, 54);
    b.cylinder(m.white, side * 10, 0, 61.5, 0.05, 0.07, 6);
  }
}

/** The round sunken lawn with a pine in the middle. */
function garden(b: Builder, m: Materials, x: number, z: number): void {
  for (const [inner, outer, material, y] of [
    [5.2, 6, m.portal, 0.02],
    [4.5, 5.2, m.paving, 0.03],
    [3.9, 4.5, m.portal, 0.04],
  ] as const) {
    b.add(material, new RingGeometry(inner, outer, 40).rotateX(-Math.PI / 2).translate(x, y, z));
  }
  pine(b, m, x, z);
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    const px = x + Math.cos(a) * 7.2;
    const pz = z + Math.sin(a) * 7.2;
    b.blob(i % 2 ? m.flower : m.hedge, px, 0.35, pz, 0.6);
    b.collision.add({ minX: px - 0.45, maxX: px + 0.45, minZ: pz - 0.45, maxZ: pz + 0.45 });
  }
}

function pine(b: Builder, m: Materials, x: number, z: number): void {
  b.cylinder(m.bark, x, 0, z, 0.16, 0.22, 1);
  for (const [y, r] of [
    [0.9, 1.5],
    [1.9, 1.15],
    [2.9, 0.8],
  ] as const) {
    b.add(m.leaf, new CylinderGeometry(0.05, r, 1.5, 10).translate(x, y + 0.75, z));
  }
  b.collision.add({ minX: x - 0.5, maxX: x + 0.5, minZ: z - 0.5, maxZ: z + 0.5 });
}

/** The painted basketball court. */
function court(b: Builder, m: Materials, x: number, z: number): void {
  b.floor(m.asphalt, x, -0.005, z, 14, 20);
  const disc = (material: Materials['asphalt'], dz: number, r: number, y: number) =>
    b.add(material, new CircleGeometry(r, 32).rotateX(-Math.PI / 2).translate(x, y, z + dz));
  for (const side of [-1, 1]) {
    disc(m.courtBlue, side * 6.5, 3.4, 0);
    b.floor(m.courtPink, x, 0.004, z + side * 7.4, 3.6, 5.2);
    disc(m.courtYellow, side * 4.8, 1.8, 0.008);
    b.cylinder(m.outMetal, x, 0, z + side * 10, 0.1, 0.1, 3.4);
    b.box(m.white, x, 3, z + side * 9.7, 1.8, 1.1, 0.08);
    b.add(
      m.pot,
      new RingGeometry(0.22, 0.3, 20).rotateX(-Math.PI / 2).translate(x, 3.05, z + side * 9.3),
    );
    b.collision.add({
      minX: x - 0.15,
      maxX: x + 0.15,
      minZ: z + side * 10 - 0.15,
      maxZ: z + side * 10 + 0.15,
    });
  }
  disc(m.courtYellow, 0, 1.5, 0.008);
  // Fence on the far side.
  for (let dz = -10; dz <= 10; dz += 2.5) b.box(m.outMetal, x + 7.4, 0, z + dz, 0.1, 2.6, 0.1);
  for (const y of [1.3, 2.6]) b.box(m.outMetal, x + 7.4, y, z, 0.06, 0.06, 20);
  b.collision.add({ minX: x + 7.3, maxX: x + 7.5, minZ: z - 10, maxZ: z + 10 });
}
