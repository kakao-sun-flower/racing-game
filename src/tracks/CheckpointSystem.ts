import type { CheckpointData, RaceState, Vec3 } from '../core/types';
import { eventBus } from '../core/EventBus';

export class CheckpointSystem {
  private currentCheckpoint = 0;
  private currentLap = 1;
  private raceTime = 0;
  private lapStartTime = 0;
  private lapTimes: number[] = [];
  private bestLap = Infinity;
  private finished = false;

  constructor(
    private checkpoints: CheckpointData[],
    private totalLaps: number,
  ) {}

  update(vehiclePosition: Vec3, dt: number): void {
    if (this.finished) return;

    this.raceTime += dt;

    const cp = this.checkpoints[this.currentCheckpoint];
    const dx = vehiclePosition.x - cp.position[0];
    const dy = vehiclePosition.y - cp.position[1];
    const dz = vehiclePosition.z - cp.position[2];
    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

    if (distance < 5) {
      this.onCheckpointPass();
    }
  }

  private onCheckpointPass(): void {
    const passedIndex = this.currentCheckpoint;
    eventBus.emit('checkpoint:pass', passedIndex);

    this.currentCheckpoint++;

    // Passed all checkpoints in this lap
    if (this.currentCheckpoint >= this.checkpoints.length) {
      this.currentCheckpoint = 0;

      const lapTime = this.raceTime - this.lapStartTime;
      this.lapTimes.push(lapTime);
      if (lapTime < this.bestLap) {
        this.bestLap = lapTime;
      }
      this.lapStartTime = this.raceTime;

      if (this.currentLap >= this.totalLaps) {
        this.finished = true;
        eventBus.emit('race:finish', [
          {
            position: 1,
            totalTime: this.raceTime,
            bestLap: this.bestLap,
            lapTimes: [...this.lapTimes],
          },
        ]);
      } else {
        this.currentLap++;
        eventBus.emit('race:lap', this.currentLap, this.totalLaps);
      }
    }
  }

  getRaceState(): RaceState {
    return {
      currentLap: this.currentLap,
      totalLaps: this.totalLaps,
      currentCheckpoint: this.currentCheckpoint,
      totalCheckpoints: this.checkpoints.length,
      raceTime: this.raceTime,
      lapTimes: [...this.lapTimes],
      bestLap: this.bestLap === Infinity ? 0 : this.bestLap,
      speed: 0,
      position: 1,
      totalRacers: 1,
      isFinished: this.finished,
    };
  }

  reset(): void {
    this.currentCheckpoint = 0;
    this.currentLap = 1;
    this.raceTime = 0;
    this.lapStartTime = 0;
    this.lapTimes = [];
    this.bestLap = Infinity;
    this.finished = false;
  }
}
