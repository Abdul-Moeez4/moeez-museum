import { describe, expect, it, vi } from 'vitest';
import { VoiceSystem } from '../../src/audio/VoiceSystem';
import type { Speech } from '../../src/characters/CharacterSystem';

function setup() {
  const speaker = { say: vi.fn(), mumble: vi.fn(), stop: vi.fn() };
  const state = { speeches: [] as Speech[], audible: true };
  const voice = new VoiceSystem(
    speaker,
    () => state.speeches,
    { position: { x: 0, z: 0 } },
    () => state.audible,
  );
  return { speaker, state, voice };
}

const line = (text: string, extra: Partial<Speech> = {}): Speech => ({
  id: 'guide',
  text,
  x: 0,
  z: 1,
  focus: true,
  ...extra,
});

describe('voices', () => {
  it('reads each new line once and stops when the game pauses', () => {
    const { speaker, state, voice } = setup();
    state.speeches = [line('Hello.')];
    voice.update();
    voice.update();
    expect(speaker.say).toHaveBeenCalledTimes(1);
    speaker.stop.mockClear();
    state.audible = false;
    voice.update();
    expect(speaker.stop).toHaveBeenCalled();
  });

  it('does not repeat a tour line when the visitor comes back', () => {
    const { speaker, state, voice } = setup();
    for (const text of ['Room.', 'Take your time.', 'Room.']) {
      state.speeches = [line(text, { tour: true })];
      voice.update();
    }
    expect(speaker.say).toHaveBeenCalledTimes(2);
  });

  it('murmurs chats, and is silent when switched off', () => {
    const { speaker, state, voice } = setup();
    state.speeches = [line('Nice arch.', { focus: false })];
    voice.update();
    expect(speaker.mumble).toHaveBeenCalledTimes(1);
    voice.choice = 'off';
    state.speeches = [line('Hello.')];
    voice.update();
    expect(speaker.say).not.toHaveBeenCalled();
  });
});
