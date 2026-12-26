import type { Input } from '../player/Input';
import { element } from './Overlay';

/**
 * Welcome and pause screen. Pointer lock is used where the browser allows it;
 * otherwise (touch screens, some embedded frames) dragging looks around.
 */
export class Menu {
  private readonly root = element('menu');
  private readonly button = element('enter') as HTMLButtonElement;
  private readonly pauseButton = element('pause');
  private locked = false;
  private readonly touch = window.matchMedia('(pointer: coarse)').matches;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly input: Input,
  ) {
    this.button.addEventListener('click', () => this.enter());
    this.pauseButton.addEventListener('click', () => this.pause());
    document.addEventListener('pointerlockchange', () => {
      // Only losing a lock we are holding pauses. A release we asked for can be
      // reported late, after play has already resumed.
      if (document.pointerLockElement) this.locked = true;
      else if (this.locked) {
        this.locked = false;
        if (input.enabled) this.pause();
      }
    });
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && input.enabled) this.pause();
    });
    canvas.addEventListener('click', () => {
      if (input.enabled) this.lock();
    });
    document.body.classList.toggle('touch', this.touch);
  }

  show(): void {
    this.root.hidden = false;
    this.button.focus();
  }

  /** Hands the screen to a dialogue without showing the pause menu. */
  suspend(): void {
    this.input.enabled = false;
    this.input.reset();
    this.pauseButton.hidden = true;
    this.locked = false;
    if (document.pointerLockElement) document.exitPointerLock();
  }

  resume(): void {
    this.enter();
  }

  private enter(): void {
    this.root.hidden = true;
    this.pauseButton.hidden = false;
    this.input.enabled = true;
    this.canvas.focus();
    this.lock();
  }

  private pause(): void {
    this.input.enabled = false;
    this.input.reset();
    this.pauseButton.hidden = true;
    if (document.pointerLockElement) document.exitPointerLock();
    this.button.textContent = 'Resume';
    this.show();
  }

  private lock(): void {
    if (this.touch || document.pointerLockElement) return;
    // Refusal is fine: drag-to-look still works.
    try {
      void Promise.resolve(this.canvas.requestPointerLock()).catch(() => {});
    } catch {
      /* not supported */
    }
  }
}
