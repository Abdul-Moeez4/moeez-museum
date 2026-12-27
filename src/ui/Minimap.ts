import type { System } from '../core/System';
import type { Point } from '../physics/CollisionWorld';
import { CAMPUS_BLOCKS } from '../world/campus';
import { DOORWAYS, ROOMS } from '../world/layout';

const VIEW = { minX: -30, maxX: 28, minZ: -39, maxZ: 22 };
/** Zoomed out once the visitor heads toward the campus. */
const WIDE = { minX: -36, maxX: 36, minZ: -39, maxZ: 81 };
const SHORT: Record<string, string> = { certificates: 'Certs', lab: 'Lab' };

/** North-up floor plan with the visitor and everyone else. Press M to enlarge. */
export class Minimap implements System {
  private readonly context: CanvasRenderingContext2D;
  private wait = 0;
  private readonly abort = new AbortController();

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly visitor: { position: Point; yaw: number },
    private readonly people: () => Point[],
  ) {
    this.context = canvas.getContext('2d')!;
    const signal = this.abort.signal;
    canvas.addEventListener('click', () => this.toggle(), { signal });
    window.addEventListener('keydown', (e) => e.code === 'KeyM' && !e.repeat && this.toggle(), {
      signal,
    });
  }

  update(delta: number): void {
    this.wait -= delta;
    if (this.wait > 0) return;
    this.wait = 1 / 15;
    this.draw();
  }

  dispose(): void {
    this.abort.abort();
  }

  private toggle(): void {
    this.canvas.classList.toggle('large');
    this.wait = 0;
  }

  private draw(): void {
    const c = this.context;
    const { width, height } = this.canvas;
    const view = this.visitor.position.z > 21 ? WIDE : VIEW;
    const scale = Math.min(width / (view.maxX - view.minX), height / (view.maxZ - view.minZ));
    const px = (x: number) => (x - view.minX) * scale;
    const pz = (z: number) => (z - view.minZ) * scale;
    c.clearRect(0, 0, width, height);
    const { x, z } = this.visitor.position;
    c.lineWidth = 2;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `${Math.round(scale * 2.2)}px system-ui, sans-serif`;
    for (const room of ROOMS) {
      const here = x >= room.minX && x <= room.maxX && z >= room.minZ && z <= room.maxZ;
      const w = (room.maxX - room.minX) * scale;
      const h = (room.maxZ - room.minZ) * scale;
      c.fillStyle = here ? '#4a5f8f' : '#26365c';
      c.fillRect(px(room.minX), pz(room.minZ), w, h);
      c.strokeStyle = '#b89b5e';
      c.strokeRect(px(room.minX), pz(room.minZ), w, h);
      c.fillStyle = '#f2eadb';
      c.fillText(SHORT[room.id] ?? room.name, px(room.minX) + w / 2, pz(room.minZ) + h / 2);
    }
    if (view === WIDE) {
      for (const block of CAMPUS_BLOCKS) {
        const w = (block.maxX - block.minX) * scale;
        const h = (block.maxZ - block.minZ) * scale;
        c.fillStyle = '#31564f';
        c.fillRect(px(block.minX), pz(block.minZ), w, h);
        c.fillStyle = '#f2eadb';
        c.fillText(block.label, px(block.minX) + w / 2, pz(block.minZ) + h / 2);
      }
    }
    c.fillStyle = '#f2eadb';
    for (const door of DOORWAYS) c.fillRect(px(door.x) - 3, pz(door.z) - 3, 6, 6);
    c.fillStyle = '#e8a15a';
    for (const person of this.people()) {
      c.beginPath();
      c.arc(px(person.x), pz(person.z), scale * 0.6, 0, Math.PI * 2);
      c.fill();
    }
    c.save();
    c.translate(px(x), pz(z));
    c.rotate(-this.visitor.yaw);
    c.fillStyle = '#48c6d9';
    c.beginPath();
    c.moveTo(0, -scale * 2);
    c.lineTo(scale * 1.3, scale * 1.3);
    c.lineTo(-scale * 1.3, scale * 1.3);
    c.fill();
    c.restore();
  }
}
