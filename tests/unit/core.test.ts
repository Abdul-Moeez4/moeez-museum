import { BoxGeometry, Group, Mesh, MeshBasicMaterial, Texture } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { AssetLoader } from '../../src/assets/AssetLoader';
import { disposeObject } from '../../src/core/disposeObject';
import { FixedStep } from '../../src/core/FixedStep';

describe('FixedStep', () => {
  it('runs the same number of steps at 30 and 144 frames per second', () => {
    for (const fps of [30, 144]) {
      const clock = new FixedStep();
      let steps = 0;
      for (let frame = 0; frame < fps; frame++) steps += clock.advance(1 / fps);
      expect(steps).toBe(60);
    }
  });

  it('limits the backlog after a long stall', () => {
    expect(new FixedStep().advance(10)).toBe(5);
  });
});

describe('disposeObject', () => {
  it('disposes shared resources and textures once', () => {
    const geometry = new BoxGeometry();
    const map = new Texture();
    const material = new MeshBasicMaterial({ map });
    const spies = [geometry, material, map].map((r) => vi.spyOn(r, 'dispose'));
    const root = new Group().add(new Mesh(geometry, material), new Mesh(geometry, material));
    disposeObject(root);
    for (const spy of spies) expect(spy).toHaveBeenCalledTimes(1);
    expect(root.children).toHaveLength(0);
  });
});

describe('AssetLoader', () => {
  it('caches successful loads and reports progress', async () => {
    const fetcher = vi.fn().mockResolvedValue({});
    const loader = new AssetLoader(fetcher);
    const progress: number[] = [];
    await loader.preload(['a.glb', 'b.glb'], (f) => progress.push(f));
    await loader.model('a.glb');
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(progress).toEqual([0, 0.5, 1]);
  });

  it('retries after a failure', async () => {
    const fetcher = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue({});
    const loader = new AssetLoader(fetcher);
    await expect(loader.model('a.glb')).rejects.toThrow('a.glb');
    await expect(loader.model('a.glb')).resolves.toEqual({});
  });
});
