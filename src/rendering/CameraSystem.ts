import * as THREE from 'three';
import type { VehicleConfig } from '../core/types';

export class CameraSystem {
  private camera: THREE.PerspectiveCamera;
  private target: THREE.Object3D | null = null;
  private config: VehicleConfig['cameraFollow'] = {
    distance: 8,
    height: 4,
    lookAhead: 5,
  };

  private currentPosition = new THREE.Vector3();
  private currentLookAt = new THREE.Vector3();
  private damping = 5.0;

  private readonly baseFov = 60;
  private readonly maxFov = 75;
  private readonly maxFovSpeed = 200; // km/h at which max FOV is reached
  private currentFov = 60;

  constructor(aspect: number) {
    this.camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 1000);
    this.camera.position.set(0, 10, 20);
    this.camera.lookAt(0, 0, 0);
  }

  follow(target: THREE.Object3D, config: VehicleConfig['cameraFollow']): void {
    this.target = target;
    this.config = config;

    // Initialize camera position behind target immediately
    const worldPos = new THREE.Vector3();
    target.getWorldPosition(worldPos);
    const backward = new THREE.Vector3(0, 0, -1).applyQuaternion(target.quaternion);

    this.currentPosition.copy(worldPos)
      .add(backward.multiplyScalar(this.config.distance))
      .setY(worldPos.y + this.config.height);

    this.currentLookAt.copy(worldPos);
    this.camera.position.copy(this.currentPosition);
    this.camera.lookAt(this.currentLookAt);
  }

  update(dt: number, speed?: number): void {
    if (!this.target) return;

    const targetWorldPos = new THREE.Vector3();
    this.target.getWorldPosition(targetWorldPos);

    // Get target's forward direction (cannon-es with axle(-1,0,0): -Z is forward)
    const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(this.target.quaternion);
    const backward = forward.clone().negate();

    // Desired camera position: behind target at distance, raised by height
    const desiredPosition = targetWorldPos.clone()
      .add(backward.multiplyScalar(this.config.distance));
    desiredPosition.y = targetWorldPos.y + this.config.height;

    // Desired look-at point: ahead of target
    const desiredLookAt = targetWorldPos.clone()
      .add(forward.clone().multiplyScalar(this.config.lookAhead));

    // Smooth interpolation using damping
    const lerpFactor = 1.0 - Math.exp(-this.damping * dt);
    this.currentPosition.lerp(desiredPosition, lerpFactor);
    this.currentLookAt.lerp(desiredLookAt, lerpFactor);

    this.camera.position.copy(this.currentPosition);
    this.camera.lookAt(this.currentLookAt);

    // Dynamic FOV based on speed
    if (speed !== undefined) {
      const absSpeed = Math.abs(speed);
      const t = Math.min(absSpeed / this.maxFovSpeed, 1);
      const targetFov = this.baseFov + (this.maxFov - this.baseFov) * t;
      this.currentFov += (targetFov - this.currentFov) * lerpFactor;
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }
  }

  resize(aspect: number): void {
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  getCamera(): THREE.PerspectiveCamera {
    return this.camera;
  }
}
