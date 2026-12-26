/**
 * Floor plan in metres. +X is east, +Y is up, -Z is north (into the building).
 * The origin is the middle of the front door threshold, at floor level.
 */
export interface Room {
  id: string;
  name: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
}

export interface Doorway {
  between: [string, string];
  x: number;
  z: number;
  width: number;
}

export const OUTSIDE = 'forecourt';

export const ROOMS: readonly Room[] = [
  { id: 'reception', name: 'Reception', minX: -8, maxX: 8, minZ: -14, maxZ: 0, height: 6.5 },
  { id: 'projects', name: 'Projects', minX: -26, maxX: -8, minZ: -14, maxZ: 0, height: 4.5 },
  { id: 'experience', name: 'Experience', minX: 8, maxX: 24, minZ: -14, maxZ: 0, height: 4.5 },
  { id: 'writing', name: 'Writing', minX: -16, maxX: 0, minZ: -26, maxZ: -14, height: 4.5 },
  {
    id: 'certificates',
    name: 'Certificates',
    minX: 0,
    maxX: 16,
    minZ: -26,
    maxZ: -14,
    height: 4.5,
  },
  { id: 'lab', name: 'Technical Lab', minX: -8, maxX: 8, minZ: -36, maxZ: -26, height: 4.5 },
];

export const DOORWAYS: readonly Doorway[] = [
  { between: [OUTSIDE, 'reception'], x: 0, z: 0, width: 3 },
  { between: ['reception', 'projects'], x: -8, z: -7, width: 3 },
  { between: ['reception', 'experience'], x: 8, z: -7, width: 3 },
  { between: ['reception', 'writing'], x: -4, z: -14, width: 2.6 },
  { between: ['reception', 'certificates'], x: 4, z: -14, width: 2.6 },
  { between: ['projects', 'writing'], x: -12, z: -14, width: 2.6 },
  { between: ['experience', 'certificates'], x: 12, z: -14, width: 2.6 },
  { between: ['writing', 'certificates'], x: 0, z: -20, width: 2.6 },
  { between: ['writing', 'lab'], x: -4, z: -26, width: 2.4 },
  { between: ['certificates', 'lab'], x: 4, z: -26, width: 2.4 },
];

/** Where a visitor starts: outside, facing north toward the entrance. */
export const SPAWN = { x: 0, z: 19, yaw: 0 } as const;
export const PLAYER = { radius: 0.35, height: 1.75, eyeHeight: 1.65 } as const;

export const FRAME_WIDTH = 2.4;

/** Wall spaces for exhibits: position on the wall line, and the wall it hangs on. */
export interface FrameSlot {
  room: 'projects' | 'experience' | 'writing' | 'certificates' | 'lab';
  x: number;
  z: number;
  wall: 'north' | 'south' | 'east' | 'west';
}

const slots = (
  room: FrameSlot['room'],
  wall: FrameSlot['wall'],
  fixed: number,
  along: number[],
): FrameSlot[] =>
  along.map((v) =>
    wall === 'north' || wall === 'south'
      ? { room, x: v, z: fixed, wall }
      : { room, x: fixed, z: v, wall },
  );

/** Within a room, exhibits fill these in order. */
export const FRAME_SLOTS: readonly FrameSlot[] = [
  ...slots('projects', 'north', -14, [-23, -20.25, -17.5, -14.8]),
  ...slots('projects', 'south', 0, [-22.5, -17, -14.25, -11.5]),
  ...slots('projects', 'west', -26, [-10, -4]),
  ...slots('projects', 'east', -8, [-11.5]),
  ...slots('experience', 'north', -14, [15.5, 20.5]),
  ...slots('experience', 'south', 0, [13, 19]),
  ...slots('experience', 'east', 24, [-10, -4]),
  ...slots('writing', 'west', -16, [-23.5, -17]),
  ...slots('writing', 'north', -26, [-13.5, -9]),
  ...slots('writing', 'west', -16, [-20.25]),
  ...slots('writing', 'south', -14, [-8]),
  ...slots('writing', 'east', 0, [-23.5, -16.5]),
  ...slots('writing', 'north', -26, [-1.4]),
  ...slots('certificates', 'north', -26, [8, 13]),
  ...slots('certificates', 'east', 16, [-23.5, -17]),
  ...slots('certificates', 'south', -14, [8]),
  ...slots('certificates', 'west', 0, [-23.8]),
  ...slots('lab', 'west', -8, [-32, -28.5]),
  ...slots('lab', 'east', 8, [-32, -28.5]),
];
