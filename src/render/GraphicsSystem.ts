import {
  Mesh,
  MeshLambertMaterial,
  MeshStandardMaterial,
  type HemisphereLight,
  type Material,
  type Object3D,
  type PointLight,
  type WebGLRenderer,
} from 'three';
import type { System } from '../core/System';
import { FpsMeter, lowerIfSlow, PRESETS, type Choice, type Level } from './quality';
import type { ResizeSystem } from './ResizeSystem';

export interface Lighting {
  ambient: HemisphereLight;
  rooms: PointLight[];
}

/** Applies a quality level to the running scene, and lowers it in Auto mode if needed. */
export class GraphicsSystem implements System {
  private readonly meter = new FpsMeter();
  private readonly fps = new FpsMeter(0.5);
  private readonly meshes: { mesh: Mesh; full: Material; simple: Material }[] = [];
  private choice: Choice = 'auto';
  level: Level = 'medium';

  constructor(
    private readonly renderer: WebGLRenderer,
    private readonly resize: ResizeSystem,
    root: Object3D,
    private readonly lighting: Lighting,
    private readonly isPlaying: () => boolean,
    private readonly readout: HTMLElement,
  ) {
    const cache = new Map<Material, Material>();
    root.traverse((object) => {
      if (!(object instanceof Mesh) || !(object.material instanceof MeshStandardMaterial)) return;
      const full = object.material;
      let simple = cache.get(full);
      if (!simple) {
        const { color, map, emissive, flatShading } = full;
        simple = new MeshLambertMaterial({ color, map, emissive, flatShading });
        // Shared, so the day and night tint reaches both versions.
        (simple as MeshLambertMaterial).color = color;
        cache.set(full, simple);
      }
      this.meshes.push({ mesh: object, full, simple });
    });
  }

  set(choice: Choice): void {
    this.choice = choice;
    this.meter.reset();
    this.apply(choice === 'auto' ? 'medium' : choice);
  }

  update(delta: number): void {
    const now = this.fps.sample(delta);
    if (now) this.readout.textContent = `${Math.round(now)} FPS · ${this.level}`;
    if (this.choice !== 'auto' || !this.isPlaying()) return;
    const average = this.meter.sample(delta);
    if (average) {
      const next = lowerIfSlow(this.level, average);
      if (next !== this.level) this.apply(next);
    }
  }

  dispose(): void {
    for (const { mesh, full, simple } of this.meshes) {
      mesh.material = full;
      simple.dispose();
    }
  }

  private apply(level: Level): void {
    this.level = level;
    const preset = PRESETS[level];
    this.resize.setResolution(preset.maxPixelRatio, preset.scale);
    for (const light of this.lighting.rooms) light.visible = preset.roomLights;
    // Without the room lights, more ambient light keeps the galleries bright.
    this.lighting.ambient.intensity = preset.roomLights ? 1.25 : 1.9;
    const shadows = this.renderer.shadowMap;
    shadows.enabled = preset.shadows;
    shadows.needsUpdate = preset.shadows;
    for (const { mesh, full, simple } of this.meshes) {
      mesh.material = preset.simpleMaterials ? simple : full;
      mesh.material.needsUpdate = true;
    }
  }
}
