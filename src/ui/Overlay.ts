/** The loading and error screen. */
export class Overlay {
  private readonly root = element('overlay');
  private readonly message = element('overlay-message');
  private readonly bar = element('overlay-progress') as HTMLProgressElement;

  progress(fraction: number): void {
    this.bar.value = fraction;
  }

  fail(message: string): void {
    this.root.hidden = false;
    this.root.setAttribute('role', 'alert');
    this.message.textContent = message;
    this.bar.hidden = true;
  }

  hide(): void {
    this.root.hidden = true;
  }
}

export function element(id: string): HTMLElement {
  const found = document.getElementById(id);
  if (!found) throw new Error(`Missing element #${id}`);
  return found;
}
