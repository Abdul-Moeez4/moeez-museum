import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  Group,
  IcosahedronGeometry,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  type Material,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { CollisionWorld } from '../physics/CollisionWorld';

/**
 * Collects static geometry and merges it per material, which keeps draw calls low
 * however many pieces the museum has.
 */
export class Builder {
  readonly root = new Group();
  private readonly batches = new Map<Material, BufferGeometry[]>();

  constructor(readonly collision: CollisionWorld) {}

  /** Any other static shape. Textured ones get metre-based coordinates. */
  add(material: Material, geometry: BufferGeometry): void {
    this.push(material, worldUv(geometry));
  }

  /** A box centred on x/z whose base is at `y`. */
  box(
    material: Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    solid = false,
  ): void {
    this.push(material, worldUv(new BoxGeometry(w, h, d).translate(x, y + h / 2, z)));
    if (solid) {
      this.collision.add({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
    }
  }

  cylinder(
    material: Material,
    x: number,
    y: number,
    z: number,
    top: number,
    bottom: number,
    h: number,
  ) {
    this.push(material, new CylinderGeometry(top, bottom, h, 16).translate(x, y + h / 2, z));
  }

  blob(material: Material, x: number, y: number, z: number, radius: number) {
    const geometry = new IcosahedronGeometry(radius, 1);
    this.push(material, geometry.translate(x, y, z));
  }

  /** A horizontal surface at height `y`, facing up or down. */
  floor(material: Material, x: number, y: number, z: number, w: number, d: number, up = true) {
    const geometry = new PlaneGeometry(w, d)
      .rotateX(up ? -Math.PI / 2 : Math.PI / 2)
      .translate(x, y, z);
    this.push(material, worldUv(geometry));
  }

  /** A vertical picture or sign. `yaw` 0 faces south, toward +Z. */
  panel(material: Material, x: number, y: number, z: number, w: number, h: number, yaw = 0) {
    const matrix = new Matrix4().makeRotationY(yaw).setPosition(x, y, z);
    const mesh = new Mesh(new PlaneGeometry(w, h), material);
    mesh.applyMatrix4(matrix);
    this.root.add(mesh);
  }

  build(): Group {
    for (const [material, parts] of this.batches) {
      // Box, cylinder and plane geometry are indexed, icosahedra are not.
      const flat = parts.map((g) => (g.index ? g.toNonIndexed() : g));
      const mesh = new Mesh(mergeGeometries(flat), material);
      const outdoors = material.userData.shadows === true;
      mesh.castShadow = outdoors;
      mesh.receiveShadow = material instanceof MeshStandardMaterial;
      this.root.add(mesh);
      for (const g of [...parts, ...flat]) g.dispose();
    }
    this.batches.clear();
    return this.root;
  }

  private push(material: Material, geometry: BufferGeometry): void {
    const batch = this.batches.get(material) ?? [];
    batch.push(geometry);
    this.batches.set(material, batch);
  }
}

/** Maps texture coordinates to metres, so tiling looks the same on every surface size. */
function worldUv<T extends BufferGeometry>(geometry: T): T {
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < position.count; i++) {
    const u = Math.abs(normal.getX(i)) > 0.5 ? position.getZ(i) : position.getX(i);
    const v = Math.abs(normal.getY(i)) > 0.5 ? position.getZ(i) : position.getY(i);
    uv.setXY(i, u, v);
  }
  return geometry;
}

export const paint = (color: string, roughness = 0.9, extra = {}) =>
  new MeshStandardMaterial({ color, roughness, ...extra });

export const glow = (color: string) => new MeshBasicMaterial({ color, toneMapped: false });
