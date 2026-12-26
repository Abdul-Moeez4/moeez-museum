/** A part of the game that the engine updates and disposes. */
export interface System {
  /** Runs at a constant rate. Physics and movement belong here. */
  fixedUpdate?(step: number): void;
  /** Runs once per rendered frame. `delta` is in seconds. */
  update?(delta: number): void;
  dispose?(): void;
}
