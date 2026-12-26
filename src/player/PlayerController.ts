import type { PerspectiveCamera } from 'three';
import type { System } from '../core/System';
import type { CollisionWorld } from '../physics/CollisionWorld';
import { PLAYER, SPAWN } from '../world/layout';
import type { Input } from './Input';

const WALK = 3;
const SPRINT = 5.5;
const MAX_PITCH = 1.3;

/** First-person movement with eased acceleration. */
export class PlayerController implements System {
  position = { x: SPAWN.x as number, z: SPAWN.z as number };
  yaw: number = SPAWN.yaw;
  pitch = 0.15;
  private velocity = { x: 0, z: 0 };

  constructor(
    private readonly camera: PerspectiveCamera,
    private readonly input: Input,
    private readonly collision: CollisionWorld,
  ) {
    camera.rotation.order = 'YXZ';
    this.apply();
  }

  teleport(x: number, z: number, yaw: number, pitch = 0): void {
    this.position = { x, z };
    this.velocity = { x: 0, z: 0 };
    this.yaw = yaw;
    this.pitch = pitch;
    this.apply();
  }

  update(delta: number): void {
    const dt = Math.min(delta, 0.05);
    const look = this.input.consumeLook();
    this.yaw -= look.x;
    this.pitch = Math.min(Math.max(this.pitch - look.y, -MAX_PITCH), MAX_PITCH);

    const { forward, right, sprint } = this.input.movement();
    const speed = sprint ? SPRINT : WALK;
    const sin = Math.sin(this.yaw);
    const cos = Math.cos(this.yaw);
    const ease = 1 - Math.exp(-12 * dt);
    this.velocity.x += ((right * cos - forward * sin) * speed - this.velocity.x) * ease;
    this.velocity.z += ((-right * sin - forward * cos) * speed - this.velocity.z) * ease;
    this.position = this.collision.move(
      this.position,
      this.velocity.x * dt,
      this.velocity.z * dt,
      PLAYER.radius,
    );
    this.apply();
  }

  private apply(): void {
    this.camera.position.set(this.position.x, PLAYER.eyeHeight, this.position.z);
    this.camera.rotation.set(this.pitch, this.yaw, 0);
  }
}
