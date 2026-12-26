export interface Daylight {
  /** Sky and fog colour. */
  sky: [number, number, number];
  /** Multiplier for outdoor surface colours. */
  tint: [number, number, number];
  /** 0 in full daylight, 1 at night. Drives lamps, windows and stars. */
  night: number;
}

type Key = [hour: number, sky: number, tint: number, night: number];

const KEYS: Key[] = [
  [0, 0x0a1022, 0x4a5886, 1],
  [5, 0x1b2444, 0x56628e, 1],
  [6.5, 0xf0a878, 0xd9a68c, 0.4],
  [9, 0xb9cbe0, 0xffffff, 0],
  [16, 0xb9cbe0, 0xffffff, 0],
  [18, 0xe8955f, 0xf0a878, 0.35],
  [19.5, 0x34305a, 0x5a5480, 0.85],
  [21, 0x0a1022, 0x4a5886, 1],
  [24, 0x0a1022, 0x4a5886, 1],
];

const rgb = (hex: number): [number, number, number] => [
  ((hex >> 16) & 255) / 255,
  ((hex >> 8) & 255) / 255,
  (hex & 255) / 255,
];

export function daylightAt(hour: number): Daylight {
  const h = ((hour % 24) + 24) % 24;
  const next = KEYS.findIndex((k) => k[0] > h);
  const a = KEYS[next - 1]!;
  const b = KEYS[next]!;
  const t = (h - a[0]) / (b[0] - a[0]);
  const mix = (x: number, y: number) => x + (y - x) * t;
  const colour = (x: number, y: number) =>
    rgb(x).map((v, i) => mix(v, rgb(y)[i]!)) as [number, number, number];
  return { sky: colour(a[1], b[1]), tint: colour(a[2], b[2]), night: mix(a[3], b[3]) };
}
