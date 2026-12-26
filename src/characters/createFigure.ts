import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  Group,
  LatheGeometry,
  Mesh,
  MeshLambertMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector2,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Look } from '../data/characters';

/** One material for every figure; colour lives in the vertices to keep draw calls low. */
function paint(geometry: BufferGeometry, colour: string): BufferGeometry {
  const c = new Color(colour);
  const count = geometry.getAttribute('position').count;
  const colours = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) colours.set([c.r, c.g, c.b], i * 3);
  return geometry.setAttribute('color', new BufferAttribute(colours, 3));
}

const ball = (r: number, colour: string, x: number, y: number, z: number, scale = [1, 1, 1]) =>
  paint(
    new SphereGeometry(r, 12, 9).scale(scale[0]!, scale[1]!, scale[2]!).translate(x, y, z),
    colour,
  );

const box = (w: number, h: number, d: number, colour: string, x: number, y: number, z: number) =>
  paint(new BoxGeometry(w, h, d).translate(x, y, z), colour);

/** A tapered limb segment hanging down from the origin. */
const segment = (top: number, bottom: number, length: number, colour: string) =>
  paint(new CylinderGeometry(top, bottom, length, 10).translate(0, -length / 2, 0), colour);

export interface Figure {
  root: Group;
  head: Group;
  eyes: Mesh;
  mouth: Mesh;
  hips: [Group, Group];
  knees: [Group, Group];
  arms: [Group, Group];
}

/** A stylised person about 1.75 m tall, facing +Z. */
export function createFigure(look: Look, material: MeshLambertMaterial): Figure {
  const mesh = (parts: BufferGeometry[]) => {
    const flat = parts.map((p) => (p.index ? p.toNonIndexed() : p));
    const merged = mergeGeometries(flat);
    for (const p of [...parts, ...flat]) p.dispose();
    return new Mesh(merged, material);
  };
  const { skin, hair, shirt, trousers } = look;
  const shoes = '#1d1a19';

  // Torso: a turned profile gives hips, waist, chest and sloped shoulders.
  const profile = [
    [0.001, 0.86],
    [0.15, 0.88],
    [0.16, 0.96],
    [0.14, 1.07],
    [0.175, 1.24],
    [0.2, 1.36],
    [0.17, 1.43],
    [0.07, 1.48],
    [0.001, 1.49],
  ].map(([r, y]) => new Vector2(r, y));
  const body = [
    paint(new LatheGeometry(profile, 16).scale(1.08, 1, 0.68), shirt),
    paint(
      new CylinderGeometry(0.163, 0.155, 0.12, 16).scale(1.08, 1, 0.7).translate(0, 0.92, 0),
      trousers,
    ),
    paint(
      new CylinderGeometry(0.163, 0.163, 0.035, 16).scale(1.08, 1, 0.71).translate(0, 0.99, 0),
      '#2a2220',
    ),
    paint(new CylinderGeometry(0.052, 0.062, 0.11, 10).translate(0, 1.51, 0), skin),
    ball(0.075, shirt, -0.19, 1.385, 0, [1, 0.85, 0.9]),
    ball(0.075, shirt, 0.19, 1.385, 0, [1, 0.85, 0.9]),
    paint(
      new TorusGeometry(0.062, 0.018, 6, 14).rotateX(Math.PI / 2).translate(0, 1.475, 0.005),
      look.accent,
    ),
  ];
  if (look.outfit === 'suit') {
    body.push(
      box(0.085, 0.24, 0.02, '#f1ede4', 0, 1.33, 0.128),
      box(0.032, 0.22, 0.02, look.accent, 0, 1.31, 0.14),
    );
  } else if (look.outfit === 'uniform') {
    body.push(box(0.055, 0.065, 0.02, '#d4b25a', -0.08, 1.33, 0.132));
    body.push(box(0.07, 0.05, 0.02, '#111318', 0.08, 1.35, 0.13));
  } else if (look.outfit === 'staff') {
    body.push(box(0.012, 0.2, 0.01, look.accent, -0.035, 1.34, 0.135));
    body.push(box(0.012, 0.2, 0.01, look.accent, 0.035, 1.34, 0.135));
    body.push(box(0.085, 0.06, 0.012, '#f1ede4', 0, 1.22, 0.135));
  } else {
    body.push(box(0.012, 0.36, 0.01, look.accent, 0, 1.24, 0.13));
  }

  const head = new Group();
  head.position.y = 1.64;
  const skull = [
    ball(0.118, skin, 0, 0, 0, [1, 1.16, 1.02]),
    ball(0.075, skin, 0, -0.055, 0.035, [1.05, 0.9, 1]),
    ball(0.022, skin, 0, -0.012, 0.12, [0.8, 1.2, 1]),
    ball(0.026, skin, -0.117, 0, 0, [0.6, 1.1, 0.9]),
    ball(0.026, skin, 0.117, 0, 0, [0.6, 1.1, 0.9]),
    box(0.04, 0.009, 0.012, hair, -0.043, 0.047, 0.114),
    box(0.04, 0.009, 0.012, hair, 0.043, 0.047, 0.114),
    paint(
      new SphereGeometry(0.128, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.46)
        .scale(1, 1.14, 1.04)
        .rotateX(-0.42)
        .translate(0, 0.012, -0.006),
      hair,
    ),
  ];
  if (look.hairStyle === 'long') {
    skull.push(
      ball(0.11, hair, 0, -0.06, -0.05, [1.15, 1.5, 0.7]),
      ball(0.045, hair, -0.105, -0.05, -0.01, [0.8, 2, 1]),
      ball(0.045, hair, 0.105, -0.05, -0.01, [0.8, 2, 1]),
    );
  } else if (look.hairStyle === 'bun') {
    skull.push(ball(0.062, hair, 0, 0.07, -0.12));
  }
  if (look.beard) skull.push(ball(0.068, hair, 0, -0.092, 0.042, [1.1, 0.65, 0.95]));
  if (look.glasses) {
    for (const x of [-0.043, 0.043]) {
      skull.push(
        paint(new TorusGeometry(0.028, 0.004, 5, 16).translate(x, 0.012, 0.128), '#20242c'),
      );
    }
    skull.push(box(0.03, 0.005, 0.005, '#20242c', 0, 0.015, 0.13));
  }
  if (look.hat) {
    skull.push(
      paint(new CylinderGeometry(0.125, 0.14, 0.08, 16).translate(0, 0.135, 0), look.hat),
      box(0.17, 0.016, 0.09, look.hat, 0, 0.1, 0.15),
      ball(0.018, '#d4b25a', 0, 0.135, 0.135),
    );
  }
  const eyes = mesh([
    ...[-0.043, 0.043].map((x) => ball(0.019, '#f4f1ea', x, 0, -0.006, [1.2, 0.8, 0.6])),
    ...[-0.043, 0.043].map((x) => ball(0.01, '#2a1c14', x, 0, 0.005)),
  ]);
  eyes.position.set(0, 0.012, 0.114);
  const mouth = mesh([ball(0.024, '#8d4a42', 0, 0, 0, [1.2, 0.3, 0.4])]);
  mouth.position.set(0, -0.062, 0.108);
  head.add(mesh(skull), eyes, mouth);

  const leg = (x: number): [Group, Group] => {
    const hip = new Group();
    hip.position.set(x, 0.9, 0);
    const knee = new Group();
    knee.position.y = -0.43;
    knee.add(
      mesh([
        segment(0.062, 0.048, 0.41, trousers),
        ball(0.062, trousers, 0, 0, 0),
        box(0.105, 0.075, 0.23, shoes, 0, -0.425, 0.05),
        ball(0.054, shoes, 0, -0.43, 0.16, [1, 0.7, 1]),
      ]),
    );
    hip.add(mesh([segment(0.082, 0.062, 0.43, trousers)]), knee);
    return [hip, knee];
  };
  const [leftHip, leftKnee] = leg(-0.09);
  const [rightHip, rightKnee] = leg(0.09);

  const arm = (side: number) => {
    const shoulder = new Group();
    shoulder.position.set(side * 0.245, 1.38, 0);
    const fore = (g: BufferGeometry) => g.rotateX(-0.18).translate(0, -0.29, 0);
    shoulder.add(
      mesh([
        segment(0.056, 0.044, 0.29, shirt),
        ball(0.044, shirt, 0, -0.29, 0),
        fore(segment(0.043, 0.03, 0.26, look.sleeves === 'short' ? skin : shirt)),
        fore(ball(0.038, skin, 0, -0.3, 0, [0.75, 1.3, 1])),
        fore(ball(0.015, skin, -side * 0.02, -0.29, 0.032, [1, 1.6, 1])),
      ]),
    );
    shoulder.rotation.z = side * 0.09;
    return shoulder;
  };
  const arms: [Group, Group] = [arm(-1), arm(1)];

  const root = new Group();
  root.add(mesh(body), head, leftHip, rightHip, ...arms);
  return { root, head, eyes, mouth, hips: [leftHip, rightHip], knees: [leftKnee, rightKnee], arms };
}
