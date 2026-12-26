export type Level = 'low' | 'medium' | 'high';
export type Choice = 'auto' | Level;

export interface Preset {
  /** Largest device pixel ratio to render at, before `scale`. */
  maxPixelRatio: number;
  scale: number;
  roomLights: boolean;
  shadows: boolean;
  /** Cheaper matte shading instead of physically based materials. */
  simpleMaterials: boolean;
  antialias: boolean;
}

export const PRESETS: Record<Level, Preset> = {
  low: {
    maxPixelRatio: 1,
    scale: 0.7,
    roomLights: false,
    shadows: false,
    simpleMaterials: true,
    antialias: false,
  },
  medium: {
    maxPixelRatio: 1,
    scale: 1,
    roomLights: false,
    shadows: false,
    simpleMaterials: false,
    antialias: true,
  },
  high: {
    maxPixelRatio: 2,
    scale: 1,
    roomLights: true,
    shadows: true,
    simpleMaterials: false,
    antialias: true,
  },
};

const KEY = 'moeez-museum:graphics';

export function loadChoice(): Choice {
  try {
    const value = localStorage.getItem(KEY);
    if (value === 'auto' || value === 'low' || value === 'medium' || value === 'high') return value;
  } catch {
    /* storage blocked */
  }
  return 'auto';
}

export function saveChoice(choice: Choice): void {
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    /* storage blocked */
  }
}

/** Averages frame rate over fixed windows, ignoring stalls such as tab switches. */
export class FpsMeter {
  private time = 0;
  private frames = 0;

  constructor(private readonly window = 2) {}

  /** Returns the average once per window, otherwise undefined. */
  sample(delta: number): number | undefined {
    if (delta <= 0 || delta > 0.5) return undefined;
    this.time += delta;
    this.frames++;
    if (this.time < this.window) return undefined;
    const fps = this.frames / this.time;
    this.reset();
    return fps;
  }

  reset(): void {
    this.time = 0;
    this.frames = 0;
  }
}

/** Auto mode only ever steps down, so the picture never flickers between levels. */
export function lowerIfSlow(level: Level, fps: number): Level {
  if (fps >= 45) return level;
  return level === 'high' ? 'medium' : 'low';
}
