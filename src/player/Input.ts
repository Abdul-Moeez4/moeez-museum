import type { System } from '../core/System';

/** Mouse sensitivity in radians per pixel; touch and drag need a little more. */
const MOUSE = 0.0022;
const DRAG = 0.004;
const STICK_RADIUS = 50;

/** Collects keyboard, mouse and touch into a movement intent and look deltas. */
export class Input implements System {
  private readonly keys = new Set<string>();
  private readonly abort = new AbortController();
  private look = { x: 0, y: 0 };
  private stick = { x: 0, y: 0 };
  private stickPointer: { id: number; x: number; y: number } | undefined;
  private lookPointer: { id: number; x: number; y: number } | undefined;
  enabled = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly knob: HTMLElement,
  ) {
    const signal = this.abort.signal;
    window.addEventListener(
      'keydown',
      (e) => {
        if (!this.enabled) return;
        this.keys.add(e.code);
        if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
      },
      { signal },
    );
    window.addEventListener('keyup', (e) => this.keys.delete(e.code), { signal });
    window.addEventListener('blur', () => this.reset(), { signal });
    document.addEventListener(
      'mousemove',
      (e) => {
        if (this.enabled && document.pointerLockElement === canvas) {
          this.look.x += e.movementX * MOUSE;
          this.look.y += e.movementY * MOUSE;
        }
      },
      { signal },
    );
    canvas.addEventListener('pointerdown', (e) => this.down(e), { signal });
    canvas.addEventListener('pointermove', (e) => this.drag(e), { signal });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      canvas.addEventListener(type, (e) => this.up(e), { signal });
    }
  }

  /** Forward and strafe, each from -1 to 1, plus sprint. */
  movement(): { forward: number; right: number; sprint: boolean } {
    const axis = (positive: string[], negative: string[]) =>
      Number(positive.some((k) => this.keys.has(k))) -
      Number(negative.some((k) => this.keys.has(k)));
    const forward = axis(['KeyW', 'ArrowUp'], ['KeyS', 'ArrowDown']) - this.stick.y;
    const right = axis(['KeyD', 'ArrowRight'], ['KeyA', 'ArrowLeft']) + this.stick.x;
    const length = Math.max(1, Math.hypot(forward, right));
    return {
      forward: forward / length,
      right: right / length,
      sprint: this.keys.has('ShiftLeft') || this.keys.has('ShiftRight'),
    };
  }

  consumeLook(): { x: number; y: number } {
    const look = this.look;
    this.look = { x: 0, y: 0 };
    return look;
  }

  reset(): void {
    this.keys.clear();
    this.stickPointer = this.lookPointer = undefined;
    this.stick = { x: 0, y: 0 };
    this.look = { x: 0, y: 0 };
    this.knob.style.transform = '';
  }

  dispose(): void {
    this.abort.abort();
  }

  private down(e: PointerEvent): void {
    if (!this.enabled || document.pointerLockElement === this.canvas) return;
    const point = { id: e.pointerId, x: e.clientX, y: e.clientY };
    // On touch screens the left half steers and the right half looks around.
    if (e.pointerType === 'touch' && e.clientX < this.canvas.clientWidth / 2) {
      this.stickPointer ??= point;
    } else {
      this.lookPointer ??= point;
    }
    this.canvas.setPointerCapture(e.pointerId);
  }

  private drag(e: PointerEvent): void {
    if (e.pointerId === this.stickPointer?.id) {
      const x = (e.clientX - this.stickPointer.x) / STICK_RADIUS;
      const y = (e.clientY - this.stickPointer.y) / STICK_RADIUS;
      const length = Math.max(1, Math.hypot(x, y));
      this.stick = { x: x / length, y: y / length };
      this.knob.style.transform = `translate(${(x / length) * 30}px, ${(y / length) * 30}px)`;
    } else if (e.pointerId === this.lookPointer?.id) {
      this.look.x += (e.clientX - this.lookPointer.x) * DRAG;
      this.look.y += (e.clientY - this.lookPointer.y) * DRAG;
      this.lookPointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
    }
  }

  private up(e: PointerEvent): void {
    if (e.pointerId === this.stickPointer?.id) {
      this.stickPointer = undefined;
      this.stick = { x: 0, y: 0 };
      this.knob.style.transform = '';
    }
    if (e.pointerId === this.lookPointer?.id) this.lookPointer = undefined;
  }
}
