export type UpdateCallback = (dt: number) => void;
export type FixedUpdateCallback = (fixedDt: number) => void;

export class GameLoop {
  private animFrameId: number | null = null;
  private lastTime = 0;
  private accumulator = 0;
  private running = false;
  private paused = false;

  readonly fixedDt = 1 / 60;
  private readonly maxSubSteps = 3;

  onUpdate: UpdateCallback = () => {};
  onFixedUpdate: FixedUpdateCallback = () => {};

  start(): void {
    if (this.running) return;
    this.running = true;
    this.paused = false;
    this.lastTime = performance.now();
    this.accumulator = 0;
    this.tick();
  }

  stop(): void {
    this.running = false;
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
  }

  pause(): void {
    this.paused = true;
  }

  resume(): void {
    if (!this.running) return;
    this.paused = false;
    this.lastTime = performance.now();
    this.accumulator = 0;
  }

  get isPaused(): boolean {
    return this.paused;
  }

  get isRunning(): boolean {
    return this.running;
  }

  private tick = (): void => {
    if (!this.running) return;
    this.animFrameId = requestAnimationFrame(this.tick);

    const now = performance.now();
    let dt = (now - this.lastTime) / 1000;
    this.lastTime = now;

    // Clamp large spikes (e.g. tab switch)
    if (dt > 0.1) dt = 0.1;

    if (this.paused) return;

    // Fixed-timestep physics
    this.accumulator += dt;
    let steps = 0;
    while (this.accumulator >= this.fixedDt && steps < this.maxSubSteps) {
      this.onFixedUpdate(this.fixedDt);
      this.accumulator -= this.fixedDt;
      steps++;
    }
    // Drain leftover if maxSubSteps exceeded
    if (steps >= this.maxSubSteps) {
      this.accumulator = 0;
    }

    // Variable-rate rendering update
    this.onUpdate(dt);
  };
}
