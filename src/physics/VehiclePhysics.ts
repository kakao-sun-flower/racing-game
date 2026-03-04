import * as CANNON from 'cannon-es';
import type { VehicleConfig, InputState, Vec3, Quat } from '../core/types';

export class VehiclePhysics {
  private vehicle!: CANNON.RaycastVehicle;
  private chassisBody!: CANNON.Body;
  private config!: VehicleConfig;

  create(config: VehicleConfig, world: CANNON.World): CANNON.RaycastVehicle {
    this.config = config;

    // Create chassis body
    const chassisShape = new CANNON.Box(new CANNON.Vec3(1, 0.25, 2));
    this.chassisBody = new CANNON.Body({
      mass: config.mass,
      shape: chassisShape,
    });
    this.chassisBody.position.set(0, 1, 0);

    // Create raycast vehicle
    this.vehicle = new CANNON.RaycastVehicle({
      chassisBody: this.chassisBody,
      indexRightAxis: 0,
      indexUpAxis: 1,
      indexForwardAxis: 2,
    });

    // Add wheels
    const wheelPositions = [
      config.wheelPositions.frontLeft,
      config.wheelPositions.frontRight,
      config.wheelPositions.rearLeft,
      config.wheelPositions.rearRight,
    ];

    const wheelOptions: CANNON.WheelInfoOptions = {
      radius: config.wheelRadius,
      suspensionStiffness: config.suspensionStiffness,
      dampingCompression: config.suspensionDamping,
      dampingRelaxation: config.suspensionDamping,
      suspensionRestLength: config.suspensionRestLength,
      frictionSlip: config.frictionSlip,
      rollInfluence: config.rollInfluence,
      directionLocal: new CANNON.Vec3(0, -1, 0),
      axleLocal: new CANNON.Vec3(1, 0, 0),
      chassisConnectionPointLocal: new CANNON.Vec3(),
      maxSuspensionForce: 100000,
      maxSuspensionTravel: 0.3,
      customSlidingRotationalSpeed: -30,
      useCustomSlidingRotationalSpeed: true,
    };

    for (const pos of wheelPositions) {
      wheelOptions.chassisConnectionPointLocal = new CANNON.Vec3(pos[0], pos[1], pos[2]);
      this.vehicle.addWheel(wheelOptions);
    }

    this.vehicle.addToWorld(world);

    return this.vehicle;
  }

  applyInput(state: InputState): void {
    if (!this.vehicle) return;

    // Steering on front wheels (0, 1)
    const steeringValue = -state.steer * this.config.maxSteerAngle;
    this.vehicle.setSteeringValue(steeringValue, 0);
    this.vehicle.setSteeringValue(steeringValue, 1);

    // W = forward, S = reverse, Q = boost (3x force)
    const multiplier = state.boost ? 5 : 1;
    const force = (state.brake - state.accelerate) * this.config.maxEngineForce * multiplier;
    this.vehicle.applyEngineForce(force, 2);
    this.vehicle.applyEngineForce(force, 3);

    for (let i = 0; i < 4; i++) {
      this.vehicle.setBrake(0, i);
    }

    // Handbrake on rear wheels
    if (state.handbrake) {
      this.vehicle.setBrake(this.config.maxBrakeForce * 2, 2);
      this.vehicle.setBrake(this.config.maxBrakeForce * 2, 3);
    }
  }

  getChassisPosition(): Vec3 {
    const p = this.chassisBody.position;
    return { x: p.x, y: p.y, z: p.z };
  }

  getChassisQuaternion(): Quat {
    const q = this.chassisBody.quaternion;
    return { x: q.x, y: q.y, z: q.z, w: q.w };
  }

  getWheelTransform(index: number): { position: Vec3; quaternion: Quat } {
    const wheelInfo = this.vehicle.wheelInfos[index];
    this.vehicle.updateWheelTransform(index);
    const t = wheelInfo.worldTransform;
    return {
      position: { x: t.position.x, y: t.position.y, z: t.position.z },
      quaternion: { x: t.quaternion.x, y: t.quaternion.y, z: t.quaternion.z, w: t.quaternion.w },
    };
  }

  getSpeed(): number {
    const v = this.chassisBody.velocity;

    // Forward = +Z
    const forward = new CANNON.Vec3(0, 0, 1);
    this.chassisBody.quaternion.vmult(forward, forward);

    const forwardSpeed = -v.dot(forward);
    return forwardSpeed * 3.6; // m/s → km/h (positive = forward, negative = reverse)
  }

  reset(position: Vec3, rotation: Quat): void {
    this.chassisBody.position.set(position.x, position.y, position.z);
    this.chassisBody.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w);
    this.chassisBody.velocity.setZero();
    this.chassisBody.angularVelocity.setZero();

    for (let i = 0; i < 4; i++) {
      this.vehicle.applyEngineForce(0, i);
      this.vehicle.setBrake(0, i);
      this.vehicle.setSteeringValue(0, i);
    }
  }

  getChassisBody(): CANNON.Body {
    return this.chassisBody;
  }

  getVehicle(): CANNON.RaycastVehicle {
    return this.vehicle;
  }
}
