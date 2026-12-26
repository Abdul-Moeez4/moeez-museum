import type { CollisionWorld, Point } from '../physics/CollisionWorld';
import { GROUNDS } from '../world/bounds';

const CELL = 0.4;
/** Slightly more than a person's radius, so routes don't scrape the furniture. */
const CLEARANCE = 0.36;

/** A* over a grid of the floor plan, so people can walk from any room to any other. */
export class Navigator {
  private readonly columns: number;
  private readonly rows: number;
  private readonly blocked: Uint8Array;

  constructor(
    private readonly world: CollisionWorld,
    private readonly area = GROUNDS as { minX: number; maxX: number; minZ: number; maxZ: number },
  ) {
    this.columns = Math.ceil((area.maxX - area.minX) / CELL);
    this.rows = Math.ceil((area.maxZ - area.minZ) / CELL);
    this.blocked = new Uint8Array(this.columns * this.rows);
    for (let i = 0; i < this.blocked.length; i++) {
      this.blocked[i] = world.overlaps(this.point(i), CLEARANCE) ? 1 : 0;
    }
  }

  /** Waypoints from `from` to `to` (excluding `from`), or undefined if unreachable. */
  path(from: Point, to: Point): Point[] | undefined {
    const start = this.cell(from);
    const goal = this.cell(to);
    if (this.blocked[goal]) return undefined;
    const cost = new Float32Array(this.blocked.length).fill(Infinity);
    const parent = new Int32Array(this.blocked.length).fill(-1);
    const open = new Heap();
    cost[start] = 0;
    open.push(start, 0);
    while (open.size) {
      const current = open.pop();
      if (current === goal) return this.smooth(from, this.trace(parent, start, goal, to));
      const x = current % this.columns;
      const y = Math.floor(current / this.columns);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= this.columns || ny >= this.rows) continue;
          const next = ny * this.columns + nx;
          // No cutting corners diagonally past a solid cell.
          if (this.blocked[next] || this.blocked[y * this.columns + nx]) continue;
          if (this.blocked[ny * this.columns + x]) continue;
          const total = cost[current]! + Math.hypot(dx, dy);
          if (total >= cost[next]!) continue;
          cost[next] = total;
          parent[next] = current;
          open.push(
            next,
            total + Math.hypot(nx - (goal % this.columns), ny - Math.floor(goal / this.columns)),
          );
        }
      }
    }
    return undefined;
  }

  private trace(parent: Int32Array, start: number, goal: number, to: Point): Point[] {
    const points: Point[] = [to];
    for (let i = parent[goal]!; i !== -1 && i !== start; i = parent[i]!) {
      points.unshift(this.point(i));
    }
    return points;
  }

  /** Skips waypoints that can be reached in a straight line. */
  private smooth(from: Point, points: Point[]): Point[] {
    const result: Point[] = [];
    let anchor = from;
    for (let i = 0; i < points.length - 1; i++) {
      if (!this.walkable(anchor, points[i + 1]!)) {
        anchor = points[i]!;
        result.push(anchor);
      }
    }
    result.push(points[points.length - 1]!);
    return result;
  }

  private walkable(a: Point, b: Point): boolean {
    const steps = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.15);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const point = { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t };
      if (this.world.overlaps(point, CLEARANCE - 0.03)) return false;
    }
    return true;
  }

  private cell(p: Point): number {
    const x = Math.min(Math.max(Math.floor((p.x - this.area.minX) / CELL), 0), this.columns - 1);
    const y = Math.min(Math.max(Math.floor((p.z - this.area.minZ) / CELL), 0), this.rows - 1);
    return y * this.columns + x;
  }

  private point(index: number): Point {
    return {
      x: this.area.minX + ((index % this.columns) + 0.5) * CELL,
      z: this.area.minZ + (Math.floor(index / this.columns) + 0.5) * CELL,
    };
  }
}

/** A small binary min-heap of cell indices. */
class Heap {
  private readonly items: [priority: number, value: number][] = [];

  get size(): number {
    return this.items.length;
  }

  push(value: number, priority: number): void {
    const items = this.items;
    let i = items.push([priority, value]) - 1;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (items[up]![0] <= priority) break;
      [items[i], items[up]] = [items[up]!, items[i]!];
      i = up;
    }
  }

  pop(): number {
    const items = this.items;
    const top = items[0]![1];
    const last = items.pop()!;
    if (items.length) {
      items[0] = last;
      for (let i = 0; ;) {
        let small = i;
        for (const child of [2 * i + 1, 2 * i + 2]) {
          if (child < items.length && items[child]![0] < items[small]![0]) small = child;
        }
        if (small === i) break;
        [items[i], items[small]] = [items[small]!, items[i]!];
        i = small;
      }
    }
    return top;
  }
}
