import type { Character } from '../data/characters';
import { element } from './Overlay';

/** The talk prompt and the conversation panel. */
export class DialogueBox {
  private readonly prompt = element('talk') as HTMLButtonElement;
  private readonly panel = element('dialogue');
  private readonly speaker = element('speaker');
  private readonly line = element('line');
  private readonly choices = element('choices');
  private current: Character | undefined;
  private candidate: Character | undefined;

  constructor(
    private readonly onOpen: (who: Character) => void,
    private readonly onClose: () => void,
    private readonly onTour: () => void,
    private readonly onSay: (text: string) => void,
  ) {
    this.prompt.addEventListener('click', () => this.open());
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (e.code === 'KeyE' && !this.current) this.open();
      else if (e.code === 'Escape' && this.current) this.close();
      else if (this.current && /^(Digit|Numpad)[1-9]$/.test(e.code)) {
        (this.choices.children[Number(e.code.slice(-1)) - 1] as HTMLButtonElement)?.click();
      }
    });
  }

  /** Shows or hides the prompt for whoever is in reach. */
  offer(who: Character | undefined): void {
    this.candidate = who;
    const show = Boolean(who) && !this.current;
    if (this.prompt.hidden === show) this.prompt.hidden = !show;
    const text = who ? `Talk to ${who.name} (E)` : '';
    if (show && this.prompt.textContent !== text) this.prompt.textContent = text;
  }

  private open(): void {
    if (!this.candidate || this.prompt.hidden) return;
    this.current = this.candidate;
    this.prompt.hidden = true;
    this.panel.hidden = false;
    this.onOpen(this.current);
    this.say('start');
  }

  private say(id: string): void {
    const node = this.current!.dialogue[id]!;
    this.speaker.textContent = this.current!.name;
    this.line.textContent = node.text;
    this.onSay(node.text);
    this.choices.replaceChildren(
      ...node.choices.map((choice, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = `${i + 1}. ${choice.label}`;
        button.addEventListener('click', () => {
          if (choice.action === 'tour') this.onTour();
          if (choice.next) this.say(choice.next);
          else this.close();
        });
        return button;
      }),
    );
    (this.choices.firstElementChild as HTMLButtonElement).focus();
  }

  private close(): void {
    this.current = undefined;
    this.panel.hidden = true;
    this.onClose();
  }
}
