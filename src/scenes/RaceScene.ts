import * as THREE from 'three';
import type { GameScene } from '../core/types';
import { eventBus } from '../core/EventBus';
import { InputManager } from '../input/InputManager';
import { CameraSystem } from '../rendering/CameraSystem';
import { LightingSystem } from '../rendering/LightingSystem';
import { SkyboxManager } from '../rendering/SkyboxManager';
import { PhysicsWorld } from '../physics/PhysicsWorld';
import { VehicleController } from '../vehicles/VehicleController';
import { defaultCarConfig } from '../vehicles/configs/defaultCar';
import { TrackBuilder } from '../tracks/TrackBuilder';
import { CheckpointSystem } from '../tracks/CheckpointSystem';
import { EnvironmentBuilder } from '../tracks/EnvironmentBuilder';
import { ovalTrack } from '../tracks/data/ovalTrack';
import { HUD } from '../ui/HUD';
import { RaceCountdown } from '../ui/RaceCountdown';
import { RaceResultScreen } from '../ui/RaceResultScreen';
import { EngineSound } from '../audio/EngineSound';
import { DustParticles } from '../rendering/DustParticles';
import { BoostFlame } from '../rendering/BoostFlame';
import { Minimap } from '../ui/Minimap';
import { LapNotification } from '../ui/LapNotification';

export class RaceScene implements GameScene {
  readonly name = 'race';

  private scene!: THREE.Scene;
  private cameraSystem!: CameraSystem;
  private physicsWorld!: PhysicsWorld;
  private vehicle!: VehicleController;
  private checkpointSystem!: CheckpointSystem;
  private hud!: HUD;
  private resultScreen!: RaceResultScreen;
  private engineSound!: EngineSound;
  private dustParticles!: DustParticles;
  private boostFlame!: BoostFlame;
  private minimap!: Minimap;
  private lapNotification!: LapNotification;
  private raceStarted = false;
  private unsubscribers: (() => void)[] = [];

  constructor(
    private renderer: THREE.WebGLRenderer,
    private input: InputManager,
  ) {}

  async onEnter(): Promise<void> {
    this.raceStarted = false;

    // Three.js scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87ceeb);

    // Lighting
    const lighting = new LightingSystem();
    lighting.setupLighting(this.scene);

    // Skybox
    const skybox = new SkyboxManager();
    skybox.setupSkybox(this.scene);

    // Physics
    this.physicsWorld = new PhysicsWorld();

    // Track
    const trackBuilder = new TrackBuilder();
    trackBuilder.build(ovalTrack, this.scene, this.physicsWorld);

    // Environment
    const envBuilder = new EnvironmentBuilder();
    envBuilder.build(this.scene);

    // Checkpoints
    this.checkpointSystem = new CheckpointSystem(
      ovalTrack.checkpoints,
      ovalTrack.laps,
    );

    // Vehicle
    this.vehicle = new VehicleController(
      defaultCarConfig,
      this.physicsWorld.world,
    );
    this.scene.add(this.vehicle.getObject3D());

    // Place vehicle at start position with correct rotation
    const startPos = ovalTrack.startPositions[0];
    const halfAngle = ovalTrack.startRotation / 2;
    this.vehicle.reset(
      { x: startPos[0], y: startPos[1], z: startPos[2] },
      { x: 0, y: Math.sin(halfAngle), z: 0, w: Math.cos(halfAngle) },
    );

    // Dust particles & boost flame
    this.dustParticles = new DustParticles(this.scene);
    this.boostFlame = new BoostFlame(this.scene);

    // Camera
    this.cameraSystem = new CameraSystem(
      window.innerWidth / window.innerHeight,
    );
    this.cameraSystem.follow(
      this.vehicle.getChassis(),
      defaultCarConfig.cameraFollow,
    );

    // UI
    this.hud = new HUD();
    this.hud.show();
    this.resultScreen = new RaceResultScreen();

    // Listen for race finish
    const unsubFinish = eventBus.on('race:finish', (results) => {
      this.raceStarted = false;
      const state = this.checkpointSystem.getRaceState();
      state.speed = this.vehicle.getSpeed();
      // Convert seconds to milliseconds for display
      state.raceTime = state.raceTime * 1000;
      state.bestLap = state.bestLap * 1000;
      state.lapTimes = state.lapTimes.map((t) => t * 1000);
      this.resultScreen.show(state);
    });
    this.unsubscribers.push(unsubFinish);

    // Minimap & Lap notification
    this.minimap = new Minimap(ovalTrack.spline, ovalTrack.checkpoints);
    this.lapNotification = new LapNotification();

    // Engine sound (Web Audio API)
    this.engineSound = new EngineSound();
    const startAudio = () => {
      this.engineSound.start();
      window.removeEventListener('keydown', startAudio);
    };
    window.addEventListener('keydown', startAudio);

    // Countdown then start
    const countdown = new RaceCountdown();
    await countdown.show();
    this.raceStarted = true;
  }

  update(dt: number): void {
    if (this.raceStarted) {
      // Apply input
      const inputState = this.input.getState();
      this.vehicle.applyInput(inputState);

      // Handle car reset
      if (inputState.resetCar) {
        const startPos = ovalTrack.startPositions[0];
        const halfAngle = ovalTrack.startRotation / 2;
        this.vehicle.reset(
          { x: startPos[0], y: startPos[1], z: startPos[2] },
          { x: 0, y: Math.sin(halfAngle), z: 0, w: Math.cos(halfAngle) },
        );
      }

      // Checkpoint tracking
      const pos = this.vehicle.getChassis().position;
      this.checkpointSystem.update(
        { x: pos.x, y: pos.y, z: pos.z },
        dt,
      );

      // Update engine sound
      this.engineSound.update(
        this.vehicle.getSpeed(),
        inputState.accelerate > 0,
        inputState.handbrake,
      );

      // Update HUD
      const raceState = this.checkpointSystem.getRaceState();
      raceState.speed = this.vehicle.getSpeed();
      // Convert seconds to ms for formatTime in HUD
      const displayState = { ...raceState };
      displayState.raceTime = raceState.raceTime * 1000;
      displayState.lapTimes = raceState.lapTimes.map((t) => t * 1000);
      displayState.bestLap = raceState.bestLap === 0 ? 0 : raceState.bestLap * 1000;
      this.hud.update(displayState, raceState.speed);
    }

    // Sync physics meshes
    this.vehicle.update(dt);

    // Update minimap
    const chassisPos = this.vehicle.getChassis().position;
    this.minimap.update(chassisPos.x, chassisPos.z);

    // Update dust particles
    this.dustParticles.update(dt, chassisPos as THREE.Vector3, this.vehicle.getSpeed());

    // Update boost flame
    const chassis = this.vehicle.getChassis();
    const isBoosting = this.raceStarted && this.input.getState().boost;
    this.boostFlame.update(dt, chassis.position as THREE.Vector3, chassis.quaternion as THREE.Quaternion, isBoosting);

    // Camera follow (boost adds extra speed feel via FOV)
    const effectiveSpeed = isBoosting
      ? Math.max(Math.abs(this.vehicle.getSpeed()), 180)
      : this.vehicle.getSpeed();
    this.cameraSystem.update(dt, effectiveSpeed);

    // Render
    this.renderer.render(this.scene, this.cameraSystem.getCamera());
  }

  fixedUpdate(fixedDt: number): void {
    this.physicsWorld.step(fixedDt);
  }

  onExit(): void {
    this.engineSound.stop();
    this.hud.hide();
    this.resultScreen.hide();
    this.minimap.destroy();
    this.lapNotification.destroy();
    this.unsubscribers.forEach((unsub) => unsub());
    this.unsubscribers = [];
    this.raceStarted = false;
  }

  onResize(width: number, height: number): void {
    this.cameraSystem.resize(width / height);
  }
}
