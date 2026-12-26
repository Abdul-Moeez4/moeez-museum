import type { Camera, Scene, WebGLRenderer } from 'three';
import { FixedStep } from './FixedStep';
import type { System } from './System';

/** Owns the frame loop. Knows nothing about museum content. */
export class Engine {
  private readonly systems: System[] = [];
  private readonly clock = new FixedStep();
  private last: number | undefined;

  constructor(
    private readonly renderer: WebGLRenderer,
    private readonly scene: Scene,
    private readonly camera: Camera,
  ) {}

  add(system: System): void {
    this.systems.push(system);
  }

  start(onFirstFrame?: () => void): void {
    let first = onFirstFrame;
    // setAnimationLoop pauses automatically while the tab is hidden.
    this.renderer.setAnimationLoop((time: number) => {
      const delta = this.last === undefined ? 0 : (time - this.last) / 1000;
      this.last = time;
      for (let steps = this.clock.advance(delta); steps > 0; steps--) {
        for (const system of this.systems) system.fixedUpdate?.(this.clock.step);
      }
      for (const system of this.systems) system.update?.(delta);
      this.renderer.render(this.scene, this.camera);
      first?.();
      first = undefined;
    });
  }

  stop(): void {
    this.renderer.setAnimationLoop(null);
    this.last = undefined;
  }

  dispose(): void {
    this.stop();
    for (const system of this.systems.splice(0).reverse()) system.dispose?.();
  }
}
