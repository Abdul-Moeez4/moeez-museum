import { ExtrudeGeometry, Path, Shape } from 'three';

/** An arched band on two legs, standing on y = 0 and centred on x/z. */
export function archway(innerHalf: number, legHeight: number, band: number, depth: number) {
  const outer = innerHalf + band;
  const shape = new Shape()
    .moveTo(-outer, 0)
    .lineTo(-outer, legHeight)
    .absarc(0, legHeight, outer, Math.PI, 0, true)
    .lineTo(outer, 0)
    .lineTo(innerHalf, 0)
    .lineTo(innerHalf, legHeight)
    .absarc(0, legHeight, innerHalf, 0, Math.PI, false)
    .lineTo(-innerHalf, 0);
  return extrude(shape, depth);
}

/** The two curved corners that turn a square doorway into an arched one. */
export function archInfill(width: number, spring: number, top: number, depth: number) {
  const half = width / 2;
  const shape = new Shape()
    .moveTo(-half, spring)
    .lineTo(-half, top)
    .lineTo(half, top)
    .lineTo(half, spring);
  const curve = new Path().absellipse(0, spring, half, top - spring - 0.02, 0, Math.PI, false, 0);
  for (const point of curve.getPoints(24).slice(1)) shape.lineTo(point.x, point.y);
  return extrude(shape, depth);
}

export function pediment(width: number, height: number, depth: number) {
  const shape = new Shape()
    .moveTo(-width / 2, 0)
    .lineTo(0, height)
    .lineTo(width / 2, 0)
    .lineTo(-width / 2, 0);
  return extrude(shape, depth);
}

/** A window pane with a rounded head, standing on y = 0. */
export function arched(width: number, height: number, depth: number) {
  const half = width / 2;
  const shape = new Shape()
    .moveTo(-half, 0)
    .lineTo(-half, height - half)
    .absarc(0, height - half, half, Math.PI, 0, true)
    .lineTo(half, 0)
    .lineTo(-half, 0);
  return extrude(shape, depth);
}

function extrude(shape: Shape, depth: number): ExtrudeGeometry {
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 16 }).translate(
    0,
    0,
    -depth / 2,
  );
}
