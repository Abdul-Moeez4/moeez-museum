import { CircleGeometry, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial } from 'three';
import { disposeObject } from '../core/disposeObject';
import type { System } from '../core/System';
import { CHATS } from '../data/chats';
import { roomName } from '../world/roomName';
import { CHARACTERS, type Character } from '../data/characters';
import { TOUR } from '../data/tour';
import type { CollisionWorld, Point } from '../physics/CollisionWorld';
import { createFigure, type Figure } from './createFigure';
import { turnToward } from './movement';
import { Navigator } from './pathfinding';

const RADIUS = 0.3;
const TALK_RANGE = 2.6;
/** People further than this are not drawn or animated in detail. */
const DRAW_RANGE = 32;

interface Npc {
  data: Character;
  figure: Figure;
  body: { x: number; z: number; radius: number };
  route: Point[];
  stop: number;
  pause: number;
  blockedFor: number;
  stride: number;
  phase: number;
}

export interface Speech {
  id: string;
  text: string;
  x: number;
  z: number;
  /** Addressed to the visitor: always kept on screen. */
  focus?: boolean;
  /** Part of the guided tour. */
  tour?: boolean;
}

interface Chat {
  pair: [Npc, Npc];
  lines: string[];
  line: number;
  left: number;
}

export interface TourState {
  text: string;
  /** True once the guide has arrived and is waiting for "Next". */
  waiting: boolean;
  /** True when the guide has said everything about this room. */
  roomDone: boolean;
  last: boolean;
}

export class CharacterSystem implements System {
  readonly root = new Group();
  private readonly npcs: Npc[];
  private readonly navigator: Navigator;
  private time = 0;
  private readonly chats: Chat[] = [];
  private readonly rested = new Map<Npc, number>();
  private chatCount = 0;
  private tour: { index: number; line: number; arrived: boolean } | undefined;
  /** Set on the Low setting to draw fewer people. */
  fewer = false;
  talkingTo: string | undefined;
  /** What the person being talked to is saying. */
  reply = '';

  constructor(
    private readonly collision: CollisionWorld,
    private readonly visitor: { position: Point; yaw: number },
    private readonly calm: boolean,
  ) {
    // Built before anyone is added, so only walls and furniture block routes.
    this.navigator = new Navigator(collision);
    const material = new MeshLambertMaterial({ vertexColors: true });
    const shadow = new Mesh(
      new CircleGeometry(0.3, 16).rotateX(-Math.PI / 2),
      new MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.22, depthWrite: false }),
    );
    this.npcs = CHARACTERS.map((data, index) => {
      const figure = createFigure(data.look, material);
      const [x, z] = data.home;
      figure.root.position.set(x, 0, z);
      figure.root.rotation.y = data.facing;
      const disc = shadow.clone();
      disc.position.y = 0.012;
      figure.root.add(disc);
      this.root.add(figure.root);
      const body = { x, z, radius: RADIUS };
      collision.addBody(body);
      const pause = 1 + (index % 5);
      return {
        data,
        figure,
        body,
        route: [],
        stop: 0,
        pause,
        blockedFor: 0,
        stride: 0,
        phase: index,
      };
    });
  }

  positions(): Point[] {
    return this.npcs.filter((n) => this.present(n)).map((n) => n.body);
  }

  /** The character the visitor could talk to now: close, in view and not behind a wall. */
  nearby(): Character | undefined {
    const { position, yaw } = this.visitor;
    let best: { data: Character; distance: number } | undefined;
    for (const npc of this.npcs) {
      const { data, body } = npc;
      if (!this.present(npc) || (this.tour && data.id === 'guide')) continue;
      const dx = body.x - position.x;
      const dz = body.z - position.z;
      const distance = Math.hypot(dx, dz);
      if (distance > TALK_RANGE || (best && distance >= best.distance)) continue;
      const facing = (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / (distance || 1);
      if (facing < 0.5) continue;
      if (!data.behindDesk && !this.collision.clearLine(position, body)) continue;
      best = { data, distance };
    }
    return best?.data;
  }

  /** What to show in bubbles: chats within earshot, and whoever is addressing the visitor. */
  speeches(): Speech[] {
    const { position } = this.visitor;
    // A conversation with the visitor, or the tour, takes the floor.
    const speaker = this.npcs.find((n) => n.data.id === this.talkingTo);
    if (speaker) {
      const { x, z } = speaker.body;
      return [{ id: speaker.data.id, text: this.reply, x, z, focus: true }];
    }
    const out: Speech[] = [];
    const tour = this.tourState();
    if (tour) {
      const { data, body } = this.guide();
      out.push({ id: data.id, text: tour.text, x: body.x, z: body.z, focus: true, tour: true });
    }
    for (const chat of this.chats) {
      const npc = chat.pair[chat.line % 2]!;
      const { x, z } = npc.body;
      if (!npc.figure.root.visible || Math.hypot(x - position.x, z - position.z) > 11) continue;
      if (!this.collision.clearLine(position, npc.body)) continue;
      out.push({ id: npc.data.id, text: chat.lines[chat.line]!, x, z });
    }
    return out;
  }

  private partner(npc: Npc): Npc | undefined {
    const chat = this.chats.find((c) => c.pair.includes(npc));
    return chat?.pair.find((n) => n !== npc);
  }

  private free(npc: Npc): boolean {
    return (
      this.present(npc) &&
      !this.partner(npc) &&
      this.talkingTo !== npc.data.id &&
      !(this.tour && npc.data.id === 'guide') &&
      !npc.data.behindDesk &&
      this.time >= (this.rested.get(npc) ?? 0)
    );
  }

  private updateChats(dt: number): void {
    for (let i = this.chats.length - 1; i >= 0; i--) {
      const chat = this.chats[i]!;
      const interrupted = chat.pair.some(
        (n) =>
          !this.present(n) || this.talkingTo === n.data.id || (this.tour && n.data.id === 'guide'),
      );
      chat.left -= dt;
      if (!interrupted && chat.left > 0) continue;
      chat.line++;
      if (interrupted || chat.line >= chat.lines.length) {
        for (const npc of chat.pair) this.rested.set(npc, this.time + 20);
        this.chats.splice(i, 1);
      } else chat.left = readingTime(chat.lines[chat.line]!);
    }
    for (const [i, a] of this.npcs.entries()) {
      if (!this.free(a)) continue;
      const b = this.npcs
        .slice(i + 1)
        .find(
          (n) =>
            this.free(n) &&
            Math.hypot(n.body.x - a.body.x, n.body.z - a.body.z) < 2.8 &&
            this.collision.clearLine(a.body, n.body),
        );
      if (!b) continue;
      const room = roomName(a.body.x, a.body.z);
      const pool = CHATS[room] ?? CHATS.Outside!;
      const lines = pool[this.chatCount++ % pool.length]!;
      this.chats.push({ pair: [a, b], lines, line: 0, left: readingTime(lines[0]!) });
    }
  }

  startTour(): void {
    this.tour = { index: 0, line: 0, arrived: false };
    this.headTo(this.guide(), TOUR[0]!);
  }

  /** Moves on to the next thing the guide has to say, or to the next room. */
  nextStop(): void {
    const tour = this.tour;
    if (!tour?.arrived) return;
    if (tour.line < TOUR[tour.index]!.say.length - 1) {
      tour.line++;
    } else if (tour.index === TOUR.length - 1) {
      this.endTour();
    } else {
      this.tour = { index: tour.index + 1, line: 0, arrived: false };
      this.headTo(this.guide(), TOUR[this.tour.index]!);
    }
  }

  endTour(): void {
    if (!this.tour) return;
    this.tour = undefined;
    const guide = this.guide();
    const [x, z] = guide.data.home;
    this.headTo(guide, { x, z });
  }

  tourState(): TourState | undefined {
    if (!this.tour) return undefined;
    const { index, line, arrived } = this.tour;
    const { say, waiting } = TOUR[index]!;
    const roomDone = arrived && line === say.length - 1;
    const guide = this.guide().body;
    const { x, z } = this.visitor.position;
    const away = Math.hypot(guide.x - x, guide.z - z);
    let text = say[line]!;
    // Shorter words once the visitor has wandered off, so the bubble stays out of the way.
    if (!arrived) text = away < 6 ? 'Follow me.' : 'Over here when you are ready!';
    else if (roomDone && away > 4.5) text = waiting;
    return { text, waiting: arrived, roomDone, last: index === TOUR.length - 1 };
  }

  update(delta: number): void {
    const dt = Math.min(delta, 0.05);
    this.time += dt;
    this.updateChats(dt);
    for (const npc of this.npcs) {
      const present = this.present(npc);
      npc.body.radius = present ? RADIUS : 0;
      const far =
        Math.hypot(npc.body.x - this.visitor.position.x, npc.body.z - this.visitor.position.z) >
        DRAW_RANGE;
      npc.figure.root.visible = present && !far;
      if (present) this.animate(npc, dt);
    }
  }

  dispose(): void {
    disposeObject(this.root);
  }

  private present(npc: Npc): boolean {
    return !(this.fewer && npc.data.extra);
  }

  private guide(): Npc {
    return this.npcs.find((n) => n.data.id === 'guide')!;
  }

  private headTo(npc: Npc, to: Point): void {
    npc.route = this.navigator.path(npc.body, to) ?? [];
    npc.pause = 0;
  }

  /** Moves along the route and returns the heading, or undefined if standing still. */
  private walk(npc: Npc, dt: number, speed: number): number | undefined {
    const target = npc.route[0];
    if (!target) return undefined;
    const dx = target.x - npc.body.x;
    const dz = target.z - npc.body.z;
    const left = Math.hypot(dx, dz);
    const heading = Math.atan2(dx, dz);
    // Wait for anyone directly ahead, but never for so long that two people deadlock.
    const ahead = (p: Point) => {
      const x = p.x - npc.body.x;
      const z = p.z - npc.body.z;
      const d = Math.hypot(x, z);
      return d < 0.9 && (x * dx + z * dz) / ((d || 1) * (left || 1)) > 0.6;
    };
    const inTheWay =
      ahead(this.visitor.position) ||
      (npc.blockedFor < 2 && this.npcs.some((o) => o !== npc && this.present(o) && ahead(o.body)));
    if (inTheWay) {
      npc.blockedFor += dt;
      return undefined;
    }
    npc.blockedFor = Math.max(0, npc.blockedFor - dt);
    const step = Math.min(left, speed * dt);
    npc.body.x += (dx / (left || 1)) * step;
    npc.body.z += (dz / (left || 1)) * step;
    if (left - step < 0.05) npc.route.shift();
    return heading;
  }

  private animate(npc: Npc, dt: number): void {
    const { figure, body, data } = npc;
    const toX = this.visitor.position.x - body.x;
    const toZ = this.visitor.position.z - body.z;
    const distance = Math.hypot(toX, toZ);
    const talking = this.talkingTo === data.id;
    const guiding = Boolean(this.tour) && data.id === 'guide';
    const attentive = talking || distance < (data.behindDesk ? 3 : 1.8);

    const friend = this.partner(npc);
    let heading: number | undefined;
    if (friend) {
      // Chatting: stand still until it is over.
    } else if (guiding) {
      // The guide waits when the visitor falls behind.
      if (!this.tour!.arrived && distance < 6) heading = this.walk(npc, dt, 1.6);
      if (!npc.route.length) this.tour!.arrived = true;
    } else if (!attentive) {
      if (npc.route.length) {
        heading = this.walk(npc, dt, 0.9);
        if (!npc.route.length) npc.pause = 3 + (npc.phase % 4);
      } else if (data.stops.length && (npc.pause -= dt) <= 0) {
        const [x, z] = data.stops[npc.stop]!;
        npc.stop = (npc.stop + 1) % data.stops.length;
        this.headTo(npc, { x, z });
      }
    }
    const walking = heading !== undefined;
    const atHome = Math.hypot(body.x - data.home[0], body.z - data.home[1]) < 0.3;
    const face =
      heading ??
      (friend && !talking
        ? Math.atan2(friend.body.x - body.x, friend.body.z - body.z)
        : attentive || guiding
          ? Math.atan2(toX, toZ)
          : atHome && !data.stops.length
            ? data.facing
            : figure.root.rotation.y);

    figure.root.position.set(body.x, 0, body.z);
    figure.root.rotation.y = turnToward(figure.root.rotation.y, face, 5 * dt);

    npc.stride += ((walking ? 1 : 0) - npc.stride) * Math.min(1, dt * 8);
    npc.phase += dt * (walking ? 6.2 : 0);
    const swing = Math.sin(npc.phase);
    figure.hips[0].rotation.x = swing * 0.45 * npc.stride;
    figure.hips[1].rotation.x = -swing * 0.45 * npc.stride;
    // Each knee bends as its leg comes forward.
    figure.knees[0].rotation.x = Math.max(0, -Math.cos(npc.phase)) * 0.8 * npc.stride;
    figure.knees[1].rotation.x = Math.max(0, Math.cos(npc.phase)) * 0.8 * npc.stride;
    figure.arms[0].rotation.x = -swing * 0.35 * npc.stride;
    figure.arms[1].rotation.x = swing * 0.35 * npc.stride;
    if (!this.calm) {
      figure.root.position.y = Math.abs(Math.cos(npc.phase)) * 0.02 * npc.stride;
    }

    // Glance at a visitor who is near, blink, and move the mouth while talking.
    const chat = this.chats.find((c) => c.pair.includes(npc));
    const speaking =
      talking || (guiding && this.tour!.arrived) || chat?.pair[chat.line % 2] === npc;
    const look = attentive ? turnToward(0, Math.atan2(toX, toZ) - figure.root.rotation.y, 0.8) : 0;
    figure.head.rotation.y = turnToward(figure.head.rotation.y, look, 3 * dt);
    figure.eyes.scale.y = (this.time + data.home[0] + 90) % 4 < 0.12 ? 0.1 : 1;
    figure.mouth.scale.y = speaking ? 1.5 + Math.abs(Math.sin(this.time * 9)) * 2 : 1;
  }
}

const readingTime = (line: string) => 1.8 + line.length * 0.055;
