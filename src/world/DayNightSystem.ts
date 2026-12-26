import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Fog,
  Mesh,
  MeshBasicMaterial,
  Points,
  PointsMaterial,
  SphereGeometry,
  SRGBColorSpace,
  type Scene,
} from 'three';
import type { System } from '../core/System';
import { daylightAt } from './daylight';
import type { Materials } from './materials';

export type TimeChoice = 'cycle' | 'day' | 'sunset' | 'night';

/** How brightly plants still show at night, so their green does not turn black. */
const NIGHT_PLANT = new Color(0.65, 0.9, 0.8);
const FIXED = { day: 12, sunset: 18, night: 23 } as const;
/** Real seconds for one museum day. */
const DAY_LENGTH = 240;

/**
 * Changes only the outdoors: it tints outdoor surfaces rather than dimming lights,
 * so the galleries stay evenly lit and shadows never need redrawing.
 */
export class DayNightSystem implements System {
  hour = 10;
  private choice: TimeChoice = 'cycle';
  private applied = -1;
  private readonly sky = new Color();
  private readonly tint = new Color();
  private readonly base: [Color, Color][];
  private readonly stars: Points;
  private readonly sun = orb(3, '#ffe9b0');
  private readonly moon = orb(2, '#e6ecff');

  constructor(
    private readonly scene: Scene,
    private readonly materials: Materials,
  ) {
    this.base = materials.outdoors.map((m) => [m.color, m.color.clone()]);
    scene.background = this.sky;
    scene.fog = new Fog(this.sky, 60, 150);
    this.stars = createStars();
    scene.add(this.stars, this.sun, this.moon);
    this.apply();
  }

  set(choice: TimeChoice): void {
    this.choice = choice;
    if (choice !== 'cycle') this.hour = FIXED[choice];
    this.apply();
  }

  update(delta: number): void {
    if (this.choice !== 'cycle') return;
    this.hour = (this.hour + (Math.min(delta, 0.1) * 24) / DAY_LENGTH) % 24;
    if (Math.abs(this.hour - this.applied) > 0.03) this.apply();
  }

  private apply(): void {
    this.applied = this.hour;
    const { sky, tint, night } = daylightAt(this.hour);
    this.sky.setRGB(...sky, SRGBColorSpace);
    (this.scene.fog as Fog).color.copy(this.sky);
    this.tint.setRGB(...tint, SRGBColorSpace);
    for (const [colour, original] of this.base) colour.copy(original).multiply(this.tint);
    const plantTint = this.tint.clone().lerp(NIGHT_PLANT, night);
    for (const { color } of [this.materials.leaf, this.materials.hedge]) {
      const original = this.base.find(([live]) => live === color)![1];
      color.copy(original).multiply(plantTint);
    }
    this.materials.window.color.set('#33465c').lerp(new Color('#ffcf7a'), night);
    this.materials.outLamp.color.set('#b9b4a4').lerp(new Color('#fff0cc'), night);
    (this.stars.material as PointsMaterial).opacity = Math.max(0, night - 0.3) / 0.7;
    // The sun crosses from east to west between 6 and 19; the moon takes over after.
    arc(this.sun, (this.hour - 6) / 13);
    arc(this.moon, ((this.hour + 5) % 24) / 11);
  }
}

function orb(radius: number, colour: string): Mesh {
  const material = new MeshBasicMaterial({ color: colour, fog: false, toneMapped: false });
  return new Mesh(new SphereGeometry(radius, 16, 12), material);
}

function arc(body: Mesh, progress: number): void {
  body.visible = progress > 0 && progress < 1;
  const angle = progress * Math.PI;
  body.position.set(Math.cos(angle) * 90, Math.sin(angle) * 60, -110);
}

function createStars(): Points {
  const positions: number[] = [];
  for (let i = 0; i < 500; i++) {
    // A fixed spiral spreads the stars evenly over the upper sky.
    const height = 0.08 + (i / 500) * 0.9;
    const angle = i * 2.39996;
    const ring = Math.sqrt(1 - height * height);
    positions.push(Math.cos(angle) * ring * 170, height * 170, Math.sin(angle) * ring * 170);
  }
  const geometry = new BufferGeometry().setAttribute(
    'position',
    new Float32BufferAttribute(positions, 3),
  );
  const material = new PointsMaterial({
    color: '#ffffff',
    size: 1.6,
    sizeAttenuation: false,
    transparent: true,
    fog: false,
    depthWrite: false,
  });
  return new Points(geometry, material);
}
