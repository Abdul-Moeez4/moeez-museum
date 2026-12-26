import { Texture, type BufferGeometry, type Material, type Object3D } from 'three';

type Renderable = Object3D & { geometry?: BufferGeometry; material?: Material | Material[] };

/** Frees GPU resources under `root`. Shared resources are disposed once. */
export function disposeObject(root: Object3D): void {
  const resources = new Set<{ dispose(): void }>();
  root.traverse((object) => {
    const { geometry, material } = object as Renderable;
    if (geometry) resources.add(geometry);
    for (const entry of [material ?? []].flat()) {
      resources.add(entry);
      for (const value of Object.values(entry)) {
        if (value instanceof Texture) resources.add(value);
      }
    }
  });
  for (const resource of resources) resource.dispose();
  root.clear();
}
