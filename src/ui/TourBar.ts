import type { TourState } from '../characters/CharacterSystem';
import { element } from './Overlay';

/** The guide's captions, with buttons (or N and X) to continue or stop. */
export class TourBar {
  private readonly bar = element('tour');
  private readonly text = element('tour-text');
  private readonly next = element('tour-next') as HTMLButtonElement;

  constructor(
    private readonly onNext: () => void,
    onEnd: () => void,
  ) {
    this.next.addEventListener('click', onNext);
    element('tour-end').addEventListener('click', onEnd);
    window.addEventListener('keydown', (e) => {
      if (this.bar.hidden || e.repeat) return;
      if (e.code === 'KeyN') this.onNext();
      if (e.code === 'KeyX') onEnd();
    });
  }

  show(state: TourState | undefined): void {
    if (this.bar.hidden !== !state) this.bar.hidden = !state;
    if (!state) return;
    if (this.text.textContent !== state.text) this.text.textContent = state.text;
    this.next.hidden = !state.waiting;
    const label = !state.roomDone ? 'Go on (N)' : state.last ? 'Finish (N)' : 'Next room (N)';
    if (this.next.textContent !== label) this.next.textContent = label;
  }
}
