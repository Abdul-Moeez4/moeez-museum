import { Vector3, type PerspectiveCamera } from 'three';
import type { Speech } from '../characters/CharacterSystem';
import type { System } from '../core/System';

/** Speech bubbles: ordinary page elements pinned above people's heads. */
export class Bubbles implements System {
  private readonly nodes = new Map<string, HTMLElement>();
  private readonly point = new Vector3();

  constructor(
    private readonly layer: HTMLElement,
    private readonly camera: PerspectiveCamera,
    private readonly speeches: () => Speech[],
  ) {}

  update(): void {
    const live = new Set<string>();
    const { clientWidth: width, clientHeight: height } = this.layer;
    this.camera.updateMatrixWorld();
    for (const { id, text, x, z, focus } of this.speeches()) {
      this.point.set(x, 2.05, z).project(this.camera);
      const behind = this.point.z > 1;
      const outside = Math.abs(this.point.x) > 1.1 || Math.abs(this.point.y) > 1.2;
      if (!focus && (behind || outside)) continue;
      // A speaker behind the camera is pinned to the top, so their words are not lost.
      if (behind) this.point.set(0, 1, 0);
      let node = this.nodes.get(id);
      if (!node) {
        node = document.createElement('p');
        node.className = 'bubble';
        this.layer.append(node);
        this.nodes.set(id, node);
      }
      if (node.textContent !== text) node.textContent = text;
      node.classList.toggle('focus', Boolean(focus));
      const half = node.offsetWidth / 2;
      const left = Math.min(
        Math.max((this.point.x * 0.5 + 0.5) * width, half + 4),
        width - half - 4,
      );
      // Stay above the visitor's options and below the top of the screen.
      const bottom = Math.min((0.5 - this.point.y * 0.5) * height, this.floor(height) - 12);
      const top = Math.max(bottom, node.offsetHeight + 4);
      node.style.transform = `translate(${left - half}px, ${top - node.offsetHeight}px)`;
      live.add(id);
    }
    for (const [id, node] of this.nodes) {
      if (live.has(id)) continue;
      node.remove();
      this.nodes.delete(id);
    }
  }

  /** The top edge of whichever options panel is open. */
  private floor(height: number): number {
    for (const id of ['dialogue', 'tour']) {
      const panel = document.getElementById(id);
      if (panel && !panel.hidden) return panel.getBoundingClientRect().top;
    }
    return height;
  }

  dispose(): void {
    this.layer.replaceChildren();
    this.nodes.clear();
  }
}
