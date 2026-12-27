import { DirectionalLight, HemisphereLight } from 'three';
import type { System } from '../core/System';
import type { CollisionWorld } from '../physics/CollisionWorld';
import { buildArchitecture } from './architecture';
import { buildCampus } from './campus';
import { Builder } from './Builder';
import { buildExterior } from './exterior';
import { buildFurnishings, buildShell } from './interior';
import { createMaterials } from './materials';

export function createMuseum(collision: CollisionWorld) {
  const builder = new Builder(collision);
  const materials = createMaterials();
  buildExterior(builder, materials);
  buildCampus(builder, materials);
  buildArchitecture(builder, materials);
  const rooms = buildShell(builder, materials);
  const { sculpture } = buildFurnishings(builder, materials);

  const root = builder.build();
  const ambient = new HemisphereLight('#fff4e0', '#5a5348', 1.25);
  root.add(ambient);
  const sun = new DirectionalLight('#ffd9a8', 1.6);
  sun.position.set(20, 32, 48);
  sun.target.position.set(0, 0, 18);
  root.add(sun.target);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -68, right: 68, top: 68, bottom: -68, far: 170 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.04;
  root.add(sun);

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animation: System = {
    update(delta) {
      if (!calm) sculpture.rotation.y += delta * 0.25;
    },
  };
  return { root, materials, animation, lighting: { ambient, rooms } };
}
