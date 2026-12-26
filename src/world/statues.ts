import {
  BoxGeometry,
  CylinderGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  Quaternion,
  type BufferGeometry,
} from 'three';
import type { Builder } from './Builder';
import type { Materials } from './materials';
import { arched } from './shapes';

export type StatueKind = 'padlock' | 'shield' | 'bug' | 'key' | 'network';

/**
 * Small cyber-themed sculptures standing on a surface at height `y`, facing +Z.
 * They are merged with the rest of the museum, so they cost almost nothing to draw.
 */
export function statue(
  b: Builder,
  m: Materials,
  kind: StatueKind,
  x: number,
  y: number,
  z: number,
) {
  const add = (material: Materials['gold'] | Materials['cyan'], g: BufferGeometry) =>
    b.add(material, g.translate(x, y, z));
  const box = (w: number, h: number, d: number) => new BoxGeometry(w, h, d);
  const ball = (r: number) => new SphereGeometry(r, 16, 12);
  /** A rod from one point to another. */
  const rod = (from: Vector3, to: Vector3, radius: number) => {
    const direction = to.clone().sub(from);
    const g = new CylinderGeometry(radius, radius, direction.length(), 8);
    g.applyQuaternion(
      new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.normalize()),
    );
    const mid = from.clone().add(to).multiplyScalar(0.5);
    return g.translate(mid.x, mid.y, mid.z);
  };
  const v = (px: number, py: number, pz = 0) => new Vector3(px, py, pz);

  add(m.navy, new CylinderGeometry(0.3, 0.34, 0.08, 24).translate(0, 0.04, 0));

  if (kind === 'padlock') {
    add(m.gold, box(0.5, 0.4, 0.2).translate(0, 0.28, 0));
    add(m.metal, new TorusGeometry(0.16, 0.045, 10, 24, Math.PI).translate(0, 0.6, 0));
    for (const side of [-0.16, 0.16]) add(m.metal, rod(v(side, 0.48), v(side, 0.6), 0.045));
    add(
      m.navy,
      new CylinderGeometry(0.055, 0.055, 0.22, 16).rotateX(Math.PI / 2).translate(0, 0.32, 0),
    );
    add(m.navy, box(0.045, 0.12, 0.215).translate(0, 0.24, 0));
  } else if (kind === 'shield') {
    // The window shape turned upside down makes a shield.
    add(m.gold, arched(0.58, 0.68, 0.08).rotateZ(Math.PI).translate(0, 0.8, 0));
    add(m.navy, arched(0.46, 0.55, 0.11).rotateZ(Math.PI).translate(0, 0.74, 0));
    add(m.cyan, rod(v(-0.12, 0.5, 0.07), v(-0.03, 0.4, 0.07), 0.028));
    add(m.cyan, rod(v(-0.03, 0.4, 0.07), v(0.14, 0.6, 0.07), 0.028));
    add(m.metal, rod(v(0, 0.06), v(0, 0.16), 0.04));
  } else if (kind === 'bug') {
    // A software bug caught under a magnifying glass.
    add(m.metal, ball(0.13).scale(1, 0.75, 1.25).translate(0, 0.19, 0));
    add(m.metal, ball(0.075).translate(0, 0.2, 0.2));
    for (const side of [-1, 1]) {
      for (const offset of [-0.1, 0, 0.1]) {
        add(m.metal, rod(v(side * 0.1, 0.18, offset), v(side * 0.24, 0.09, offset * 1.6), 0.014));
      }
      add(m.cyan, ball(0.02).translate(side * 0.035, 0.23, 0.265));
    }
    add(m.gold, new TorusGeometry(0.22, 0.028, 10, 32).translate(0.02, 0.55, 0.04));
    add(m.gold, rod(v(0.17, 0.39, 0.04), v(0.33, 0.1, 0.04), 0.035));
  } else if (kind === 'key') {
    add(m.gold, new TorusGeometry(0.14, 0.045, 10, 28).translate(0, 0.68, 0));
    add(m.gold, rod(v(0, 0.08), v(0, 0.54), 0.04));
    add(m.gold, box(0.14, 0.055, 0.06).translate(0.09, 0.16, 0));
    add(m.gold, box(0.1, 0.055, 0.06).translate(0.07, 0.27, 0));
    add(m.cyan, ball(0.05).translate(0, 0.68, 0));
  } else {
    // A small network: one hub and the machines around it.
    const hub = v(0, 0.48);
    add(m.metal, rod(v(0, 0.06), hub, 0.025));
    add(m.gold, ball(0.09).translate(hub.x, hub.y, hub.z));
    for (const [px, py, pz] of [
      [-0.28, 0.66, 0.05],
      [0.27, 0.7, -0.08],
      [0.3, 0.33, 0.12],
      [-0.27, 0.3, -0.12],
      [0.02, 0.83, 0.1],
    ] as const) {
      add(m.gold, rod(hub, v(px, py, pz), 0.012));
      add(m.cyan, ball(0.05).translate(px, py, pz));
    }
  }
}
