/** Turns variable frame times into a whole number of fixed simulation steps. */
export class FixedStep {
  private accumulator = 0;

  constructor(
    readonly step = 1 / 60,
    private readonly maxSteps = 5,
  ) {}

  advance(delta: number): number {
    // Capping the backlog avoids a spiral of death after a stall or a hidden tab.
    this.accumulator = Math.min(this.accumulator + Math.max(delta, 0), this.step * this.maxSteps);
    const steps = Math.floor(this.accumulator / this.step + 1e-9);
    this.accumulator = Math.max(this.accumulator - steps * this.step, 0);
    return steps;
  }
}
