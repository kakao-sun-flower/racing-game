// ===== Core Game Types =====

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Quat {
  x: number;
  y: number;
  z: number;
  w: number;
}

// ===== Scene System =====

export interface GameScene {
  name: string;
  onEnter(): Promise<void>;
  update(dt: number): void;
  fixedUpdate(fixedDt: number): void;
  onExit(): void;
  onResize(width: number, height: number): void;
}

// ===== Event System =====

export type EventCallback = (...args: any[]) => void;

export interface EventMap {
  'race:start': [];
  'race:finish': [results: RaceResult[]];
  'race:lap': [lap: number, totalLaps: number];
  'checkpoint:pass': [index: number];
  'vehicle:collision': [impulse: number];
  'input:action': [action: InputAction];
  'scene:change': [sceneName: string];
  'loading:progress': [progress: number, message: string];
  'loading:complete': [];
}

// ===== Input System =====

export type InputAction =
  | 'accelerate'
  | 'brake'
  | 'steerLeft'
  | 'steerRight'
  | 'handbrake'
  | 'resetCar'
  | 'cameraToggle'
  | 'pause';

export interface InputState {
  accelerate: number;   // 0~1
  brake: number;        // 0~1
  steer: number;        // -1~1
  handbrake: boolean;
  boost: boolean;
  resetCar: boolean;
}

// ===== Vehicle =====

export interface VehicleConfig {
  name: string;
  type: 'sedan' | 'sport' | 'suv' | 'truck';
  mass: number;
  maxEngineForce: number;
  maxBrakeForce: number;
  maxSteerAngle: number;
  topSpeed: number;
  wheelRadius: number;
  wheelPositions: {
    frontLeft: [number, number, number];
    frontRight: [number, number, number];
    rearLeft: [number, number, number];
    rearRight: [number, number, number];
  };
  suspensionStiffness: number;
  suspensionDamping: number;
  suspensionRestLength: number;
  frictionSlip: number;
  rollInfluence: number;
  cameraFollow: {
    distance: number;
    height: number;
    lookAhead: number;
  };
}

// ===== Track =====

export interface SplinePoint {
  position: [number, number, number];
  banking: number;
  widthScale: number;
}

export interface CheckpointData {
  position: [number, number, number];
  forward: [number, number, number];
  width: number;
}

export interface TrackData {
  name: string;
  difficulty: 'easy' | 'medium' | 'hard';
  laps: number;
  width: number;
  spline: SplinePoint[];
  checkpoints: CheckpointData[];
  startPositions: [number, number, number][];
  startRotation: number;
}

// ===== Race =====

export interface RaceState {
  currentLap: number;
  totalLaps: number;
  currentCheckpoint: number;
  totalCheckpoints: number;
  raceTime: number;
  lapTimes: number[];
  bestLap: number;
  speed: number;
  position: number;
  totalRacers: number;
  isFinished: boolean;
}

export interface RaceResult {
  position: number;
  totalTime: number;
  bestLap: number;
  lapTimes: number[];
}
