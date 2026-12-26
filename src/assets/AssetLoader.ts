import { LoadingManager } from 'three';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';

export type ModelFetcher = (url: string) => Promise<GLTF>;

/** Loads GLB/GLTF models, caching each URL and reporting overall progress. */
export class AssetLoader {
  private readonly cache = new Map<string, Promise<GLTF>>();
  private readonly fetchModel: ModelFetcher;

  constructor(fetchModel?: ModelFetcher) {
    if (fetchModel) {
      this.fetchModel = fetchModel;
    } else {
      const loader = new GLTFLoader(new LoadingManager());
      this.fetchModel = (url) => loader.loadAsync(url);
    }
  }

  model(url: string): Promise<GLTF> {
    let request = this.cache.get(url);
    if (!request) {
      // A failed request is forgotten so that it can be retried.
      request = this.fetchModel(url).catch((error: unknown) => {
        this.cache.delete(url);
        throw new Error(`Could not load model: ${url}`, { cause: error });
      });
      this.cache.set(url, request);
    }
    return request;
  }

  async preload(urls: string[], onProgress: (fraction: number) => void): Promise<void> {
    let done = 0;
    onProgress(urls.length ? 0 : 1);
    await Promise.all(
      urls.map(async (url) => {
        await this.model(url);
        onProgress(++done / urls.length);
      }),
    );
  }
}
