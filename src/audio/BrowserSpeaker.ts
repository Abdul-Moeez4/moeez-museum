import type { Speaker } from './VoiceSystem';

const hash = (id: string) => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Uses the device's own voices, and Web Audio for murmurs. No sound files needed. */
export class BrowserSpeaker implements Speaker {
  private context: AudioContext | undefined;
  private readonly synth: SpeechSynthesis | undefined = window.speechSynthesis;
  private tones: OscillatorNode[] = [];

  /** Browsers only allow sound after a click or tap, so call this from one. */
  unlock(): void {
    try {
      this.context ??= new AudioContext();
      void this.context.resume();
      this.synth?.getVoices();
    } catch {
      /* no audio on this device */
    }
  }

  say(id: string, text: string): void {
    const voices = this.synth?.getVoices().filter((v) => v.lang.startsWith('en')) ?? [];
    if (!this.synth || !voices.length) return this.mumble(id, text, 1);
    const seed = hash(id);
    // Sentence by sentence: some browsers cut off long utterances.
    for (const sentence of text.match(/[^.!?]+[.!?]*/g) ?? [text]) {
      const utterance = new SpeechSynthesisUtterance(sentence.trim());
      utterance.voice = voices[seed % voices.length]!;
      utterance.pitch = 0.85 + (seed % 7) * 0.06;
      utterance.rate = 1.02;
      this.synth.speak(utterance);
    }
  }

  mumble(id: string, text: string, volume: number): void {
    const context = this.context;
    if (!context || volume <= 0) return;
    const base = 140 + (hash(id) % 160);
    const count = Math.min(Math.ceil(text.length / 5), 14);
    for (let i = 0; i < count; i++) {
      const start = context.currentTime + i * 0.11;
      const tone = context.createOscillator();
      const gain = context.createGain();
      tone.type = 'triangle';
      tone.frequency.value = base * (1 + ((text.charCodeAt(i * 3) || 0) % 9) * 0.04);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.09 * volume, start + 0.02);
      gain.gain.linearRampToValueAtTime(0, start + 0.09);
      tone.connect(gain).connect(context.destination);
      tone.start(start);
      tone.stop(start + 0.1);
      tone.onended = () => (this.tones = this.tones.filter((t) => t !== tone));
      this.tones.push(tone);
    }
  }

  stop(): void {
    this.synth?.cancel();
    for (const tone of this.tones) tone.stop();
    this.tones = [];
  }
}
