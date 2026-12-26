import type { Speech } from '../characters/CharacterSystem';
import type { System } from '../core/System';
import type { Point } from '../physics/CollisionWorld';

export type VoiceChoice = 'spoken' | 'mumble' | 'off';

export interface Speaker {
  say(id: string, text: string): void;
  mumble(id: string, text: string, volume: number): void;
  stop(): void;
}

/**
 * Turns speech bubbles into sound: words addressed to the visitor are read aloud,
 * chats between other people are a quiet murmur.
 */
export class VoiceSystem implements System {
  private focus = '';
  private readonly chats = new Set<string>();
  private readonly toured = new Set<string>();
  choice: VoiceChoice = 'spoken';

  constructor(
    private readonly speaker: Speaker,
    private readonly speeches: () => Speech[],
    private readonly visitor: { position: Point },
    private readonly audible: () => boolean,
  ) {}

  update(): void {
    if (this.choice === 'off' || !this.audible()) return this.silence();
    const speeches = this.speeches();
    const focus = speeches.find((s) => s.focus);
    const key = focus ? `${focus.id}:${focus.text}` : '';
    if (key !== this.focus) {
      this.speaker.stop();
      this.focus = key;
      // The tour swaps between two lines as the visitor wanders; say each only once.
      if (focus && !(focus.tour && this.toured.has(key))) {
        if (focus.tour) this.toured.add(key);
        if (this.choice === 'spoken') this.speaker.say(focus.id, focus.text);
        else this.speaker.mumble(focus.id, focus.text, 1);
      }
    }
    if (focus && !focus.tour) this.toured.clear();

    const live = new Set<string>();
    for (const { id, text, x, z, focus: addressed } of speeches) {
      if (addressed) continue;
      const chat = `${id}:${text}`;
      live.add(chat);
      if (this.chats.has(chat)) continue;
      const distance = Math.hypot(x - this.visitor.position.x, z - this.visitor.position.z);
      this.speaker.mumble(id, text, Math.max(0, 1 - distance / 11) * 0.5);
    }
    this.chats.clear();
    for (const chat of live) this.chats.add(chat);
  }

  dispose(): void {
    this.silence();
  }

  private silence(): void {
    if (!this.focus && !this.chats.size) return;
    this.speaker.stop();
    this.focus = '';
    this.chats.clear();
  }
}
