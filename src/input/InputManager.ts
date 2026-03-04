import type { InputState } from '../core/types';

export class InputManager {
  private keys = new Set<string>();
  private state: InputState = {
    accelerate: 0,
    brake: 0,
    steer: 0,
    handbrake: false,
    boost: false,
    resetCar: false,
  };

  constructor() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  getState(): InputState {
    return this.state;
  }

  update(): void {
    // Accelerate: W or ArrowUp
    this.state.accelerate = this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0;

    // Brake: S or ArrowDown
    this.state.brake = this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0;

    // Steer: A/ArrowLeft = -1, D/ArrowRight = +1, both or none = 0
    const left = this.keys.has('KeyA') || this.keys.has('ArrowLeft');
    const right = this.keys.has('KeyD') || this.keys.has('ArrowRight');
    if (left && !right) {
      this.state.steer = -1;
    } else if (right && !left) {
      this.state.steer = 1;
    } else {
      this.state.steer = 0;
    }

    // Handbrake: Space
    this.state.handbrake = this.keys.has('Space');

    // Boost: Q
    this.state.boost = this.keys.has('KeyQ');

    // Reset car: R
    this.state.resetCar = this.keys.has('KeyR');
  }

  destroy(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
  }

  private static readonly GAME_KEYS = new Set([
    'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyR',
    'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
    'Space',
  ]);

  private onKeyDown = (e: KeyboardEvent): void => {
    if (InputManager.GAME_KEYS.has(e.code)) {
      e.preventDefault();
    }
    this.keys.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    if (InputManager.GAME_KEYS.has(e.code)) {
      e.preventDefault();
    }
    this.keys.delete(e.code);
  };
}
