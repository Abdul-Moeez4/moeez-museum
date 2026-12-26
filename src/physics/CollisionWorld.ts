export interface Box {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface Point {
  x: number;
  z: number;
}

/**
 * The museum floor is flat, so collision is solved in plan view: the visitor is a
 * circle and every solid object is an axis-aligned box.
 */
export class CollisionWorld {
  private readonly boxes: Box[] = [];

  /** Round obstacles that may move, such as people. They are read live. */
  private readonly bodies: (Point & { radius: number })[] = [];

  addBody(body: Point & { radius: number }): void {
    this.bodies.push(body);
  }

  /** True when no solid box lies between two points. */
  clearLine(from: Point, to: Point): boolean {
    const steps = Math.ceil(Math.hypot(to.x - from.x, to.z - from.z) / 0.1);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const point = { x: from.x + (to.x - from.x) * t, z: from.z + (to.z - from.z) * t };
      if (this.overlaps(point, 0.05)) return false;
    }
    return true;
  }

  add(box: Box): void {
    this.boxes.push(box);
  }

  /** Moves a circle, sliding along anything it hits. */
  move(from: Point, dx: number, dz: number, radius: number): Point {
    // Short sub-steps stop fast movement from tunnelling through thin walls.
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / (radius / 3)));
    const position = { x: from.x, z: from.z };
    for (let i = 0; i < steps; i++) {
      position.x += dx / steps;
      position.z += dz / steps;
      for (let pass = 0; pass < 2; pass++) {
        for (const body of this.bodies) pushAway(position, radius, body);
        // Walls are resolved last, so a person can never push the visitor into one.
        for (const box of this.boxes) pushOut(position, radius, box);
      }
    }
    return position;
  }

  overlaps(point: Point, radius: number): boolean {
    return this.boxes.some((box) => {
      const x = point.x - clamp(point.x, box.minX, box.maxX);
      const z = point.z - clamp(point.z, box.minZ, box.maxZ);
      return x * x + z * z < (radius - 1e-6) ** 2;
    });
  }
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

function pushAway(p: Point, radius: number, body: Point & { radius: number }): void {
  const x = p.x - body.x;
  const z = p.z - body.z;
  const distance = Math.hypot(x, z);
  const reach = radius + body.radius;
  if (distance >= reach || distance === 0) return;
  p.x = body.x + (x / distance) * reach;
  p.z = body.z + (z / distance) * reach;
}

function pushOut(p: Point, radius: number, box: Box): void {
  const x = p.x - clamp(p.x, box.minX, box.maxX);
  const z = p.z - clamp(p.z, box.minZ, box.maxZ);
  const distance = Math.hypot(x, z);
  if (distance >= radius) return;
  if (distance > 0) {
    p.x += (x / distance) * (radius - distance);
    p.z += (z / distance) * (radius - distance);
    return;
  }
  // The centre is inside the box: leave by the nearest face.
  const exits = [
    { d: p.x - box.minX, apply: () => (p.x = box.minX - radius) },
    { d: box.maxX - p.x, apply: () => (p.x = box.maxX + radius) },
    { d: p.z - box.minZ, apply: () => (p.z = box.minZ - radius) },
    { d: box.maxZ - p.z, apply: () => (p.z = box.maxZ + radius) },
  ];
  exits.sort((a, b) => a.d - b.d)[0]!.apply();
}
