import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { VehiclePhysics } from '../physics/VehiclePhysics';
import type { VehicleConfig, InputState, Vec3, Quat } from '../core/types';

export class VehicleController {
  private group: THREE.Group;
  private chassisGroup: THREE.Group;
  private wheelMeshes: THREE.Mesh[] = [];
  private vehiclePhysics: VehiclePhysics;
  private config: VehicleConfig;

  constructor(config: VehicleConfig, world: CANNON.World) {
    this.config = config;
    this.group = new THREE.Group();
    this.chassisGroup = new THREE.Group();

    // --- Lower body ---
    const bodyGeometry = new THREE.BoxGeometry(2, 0.4, 4);
    const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0xff4444 });
    const bodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    this.chassisGroup.add(bodyMesh);

    // --- Upper cabin ---
    const cabinGeometry = new THREE.BoxGeometry(1.6, 0.35, 2);
    const cabinMaterial = new THREE.MeshStandardMaterial({ color: 0xcc3333 });
    const cabinMesh = new THREE.Mesh(cabinGeometry, cabinMaterial);
    cabinMesh.position.set(0, 0.375, -0.3);
    cabinMesh.castShadow = true;
    cabinMesh.receiveShadow = true;
    this.chassisGroup.add(cabinMesh);

    // --- Headlights (front, z = +2) ---
    const headlightGeometry = new THREE.BoxGeometry(0.3, 0.15, 0.1);
    const headlightMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffcc,
      emissive: 0xffffcc,
      emissiveIntensity: 0.8,
    });
    const headlightLeft = new THREE.Mesh(headlightGeometry, headlightMaterial);
    headlightLeft.position.set(-0.65, 0.0, 2.0);
    this.chassisGroup.add(headlightLeft);

    const headlightRight = new THREE.Mesh(headlightGeometry, headlightMaterial);
    headlightRight.position.set(0.65, 0.0, 2.0);
    this.chassisGroup.add(headlightRight);

    // --- Taillights (rear, z = -2) ---
    const taillightGeometry = new THREE.BoxGeometry(0.3, 0.15, 0.1);
    const taillightMaterial = new THREE.MeshStandardMaterial({
      color: 0xff0000,
      emissive: 0xff0000,
      emissiveIntensity: 0.8,
    });
    const taillightLeft = new THREE.Mesh(taillightGeometry, taillightMaterial);
    taillightLeft.position.set(-0.65, 0.0, -2.0);
    this.chassisGroup.add(taillightLeft);

    const taillightRight = new THREE.Mesh(taillightGeometry, taillightMaterial);
    taillightRight.position.set(0.65, 0.0, -2.0);
    this.chassisGroup.add(taillightRight);

    this.group.add(this.chassisGroup);

    // Create wheel meshes
    const wheelGeometry = new THREE.CylinderGeometry(
      config.wheelRadius,
      config.wheelRadius,
      0.3,
      16,
    );
    const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });

    for (let i = 0; i < 4; i++) {
      const wheelMesh = new THREE.Mesh(wheelGeometry, wheelMaterial);
      wheelMesh.castShadow = true;
      // Rotate cylinder so it aligns with the axle (X axis)
      wheelMesh.geometry.rotateZ(Math.PI / 2);
      this.wheelMeshes.push(wheelMesh);
      this.group.add(wheelMesh);
    }

    // Create physics
    this.vehiclePhysics = new VehiclePhysics();
    this.vehiclePhysics.create(config, world);
  }

  applyInput(state: InputState): void {
    this.vehiclePhysics.applyInput(state);
  }

  update(_dt: number): void {
    // Sync chassis group with physics
    const pos = this.vehiclePhysics.getChassisPosition();
    const quat = this.vehiclePhysics.getChassisQuaternion();
    this.chassisGroup.position.set(pos.x, pos.y, pos.z);
    this.chassisGroup.quaternion.set(quat.x, quat.y, quat.z, quat.w);

    // Sync wheel meshes with physics
    for (let i = 0; i < 4; i++) {
      const wt = this.vehiclePhysics.getWheelTransform(i);
      this.wheelMeshes[i].position.set(wt.position.x, wt.position.y, wt.position.z);
      this.wheelMeshes[i].quaternion.set(
        wt.quaternion.x,
        wt.quaternion.y,
        wt.quaternion.z,
        wt.quaternion.w,
      );
    }
  }

  getObject3D(): THREE.Group {
    return this.group;
  }

  getSpeed(): number {
    return this.vehiclePhysics.getSpeed();
  }

  getChassis(): THREE.Object3D {
    return this.chassisGroup;
  }

  reset(position: Vec3, rotation?: Quat): void {
    const rot = rotation ?? { x: 0, y: 0, z: 0, w: 1 };
    this.vehiclePhysics.reset(position, rot);
  }

  getPhysics(): VehiclePhysics {
    return this.vehiclePhysics;
  }

  getConfig(): VehicleConfig {
    return this.config;
  }
}
