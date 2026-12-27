import { ROOMS } from './layout';

export function roomName(x: number, z: number): string {
  const room = ROOMS.find((r) => x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ);
  return room?.name ?? (z > 27 ? 'FAST Campus' : 'Outside');
}
