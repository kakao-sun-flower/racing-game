import * as THREE from 'three';

export class BoostFlame {
  private points: THREE.Points;
  private geometry: THREE.BufferGeometry;
  private positions: Float32Array;
  private colors: Float32Array;
  private sizes: Float32Array;
  private ages: Float32Array;
  private alive: boolean[];
  private velocities: THREE.Vector3[];
  private maxParticles = 60;

  constructor(private scene: THREE.Scene) {
    this.positions = new Float32Array(this.maxParticles * 3);
    this.colors = new Float32Array(this.maxParticles * 3);
    this.sizes = new Float32Array(this.maxParticles);
    this.ages = new Float32Array(this.maxParticles);
    this.alive = new Array(this.maxParticles).fill(false);
    this.velocities = Array.from({ length: this.maxParticles }, () => new THREE.Vector3());

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));
    this.geometry.setAttribute('size', new THREE.BufferAttribute(this.sizes, 1));

    const material = new THREE.PointsMaterial({
      size: 0.5,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      sizeAttenuation: true,
    });

    this.points = new THREE.Points(this.geometry, material);
    this.points.frustumCulled = false;
    scene.add(this.points);

    // Hide all initially
    for (let i = 0; i < this.maxParticles; i++) {
      this.positions[i * 3 + 1] = -1000;
      this.sizes[i] = 0;
    }
  }

  update(
    dt: number,
    chassisPos: THREE.Vector3,
    chassisQuat: THREE.Quaternion,
    boosting: boolean,
  ): void {
    // Update existing particles
    for (let i = 0; i < this.maxParticles; i++) {
      if (!this.alive[i]) continue;

      this.ages[i] += dt;
      const life = 0.3 + Math.random() * 0.2;

      if (this.ages[i] > life) {
        this.alive[i] = false;
        this.positions[i * 3 + 1] = -1000;
        this.sizes[i] = 0;
        continue;
      }

      const t = this.ages[i] / life;

      // Move along velocity
      this.positions[i * 3] += this.velocities[i].x * dt;
      this.positions[i * 3 + 1] += this.velocities[i].y * dt + dt * 2; // rise
      this.positions[i * 3 + 2] += this.velocities[i].z * dt;

      // Shrink over time
      this.sizes[i] = (1 - t) * (0.3 + Math.random() * 0.3);

      // Color: bright yellow → orange → red → fade
      if (t < 0.3) {
        // Yellow-white core
        this.colors[i * 3] = 1.0;
        this.colors[i * 3 + 1] = 1.0;
        this.colors[i * 3 + 2] = 0.6;
      } else if (t < 0.6) {
        // Orange
        this.colors[i * 3] = 1.0;
        this.colors[i * 3 + 1] = 0.5;
        this.colors[i * 3 + 2] = 0.0;
      } else {
        // Dark red
        this.colors[i * 3] = 0.8 * (1 - t);
        this.colors[i * 3 + 1] = 0.1 * (1 - t);
        this.colors[i * 3 + 2] = 0.0;
      }
    }

    // Spawn new flame particles when boosting
    if (boosting) {
      // Rear of car = -Z in local space, two exhaust points
      const exhaustOffsets = [
        new THREE.Vector3(-0.4, -0.1, -2.2),
        new THREE.Vector3(0.4, -0.1, -2.2),
      ];

      const backward = new THREE.Vector3(0, 0, -1).applyQuaternion(chassisQuat);

      for (const offset of exhaustOffsets) {
        const worldOffset = offset.clone().applyQuaternion(chassisQuat);
        const spawnPos = chassisPos.clone().add(worldOffset);

        // Spawn 2-3 particles per exhaust per frame
        const count = 2 + Math.floor(Math.random() * 2);
        for (let n = 0; n < count; n++) {
          const idx = this.findDeadParticle();
          if (idx === -1) break;

          this.alive[idx] = true;
          this.ages[idx] = 0;

          this.positions[idx * 3] = spawnPos.x + (Math.random() - 0.5) * 0.2;
          this.positions[idx * 3 + 1] = spawnPos.y + (Math.random() - 0.5) * 0.1;
          this.positions[idx * 3 + 2] = spawnPos.z + (Math.random() - 0.5) * 0.2;

          // Shoot backward + slight randomness
          this.velocities[idx].set(
            backward.x * (8 + Math.random() * 4) + (Math.random() - 0.5) * 2,
            Math.random() * 2,
            backward.z * (8 + Math.random() * 4) + (Math.random() - 0.5) * 2,
          );

          this.sizes[idx] = 0.3 + Math.random() * 0.3;
          this.colors[idx * 3] = 1.0;
          this.colors[idx * 3 + 1] = 0.9;
          this.colors[idx * 3 + 2] = 0.5;
        }
      }
    }

    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.color.needsUpdate = true;
    this.geometry.attributes.size.needsUpdate = true;
  }

  private findDeadParticle(): number {
    for (let i = 0; i < this.maxParticles; i++) {
      if (!this.alive[i]) return i;
    }
    return -1;
  }
}
