import type { PerspectiveCamera, WebGLRenderer } from 'three';
import type { System } from '../core/System';

export class ResizeSystem implements System {
  private readonly observer: ResizeObserver;
  private maxPixelRatio = 1;
  private scale = 1;

  constructor(
    private readonly renderer: WebGLRenderer,
    private readonly camera: PerspectiveCamera,
  ) {
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(renderer.domElement);
    this.resize();
  }

  setResolution(maxPixelRatio: number, scale: number): void {
    this.maxPixelRatio = maxPixelRatio;
    this.scale = scale;
    this.resize();
  }

  dispose(): void {
    this.observer.disconnect();
  }

  private resize(): void {
    const { clientWidth: width, clientHeight: height } = this.renderer.domElement;
    if (!width || !height) return;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.maxPixelRatio) * this.scale);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }
}
