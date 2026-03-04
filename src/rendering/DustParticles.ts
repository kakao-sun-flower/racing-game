import * as THREE from 'three';

interface Particle {
  alive: boolean;
  age: number;
  maxAge: number;
  velocityY: number;
}

export class DustParticles {
  private points: THREE.Points;
  private geometry: THREE.BufferGeometry;
  private particles: Particle[] = [];
  private positions: Float32Array;
  private opacities: Float32Array;
  private maxParticles = 100;

  constructor(scene: THREE.Scene) {
    this.positions = new Float32Array(this.maxParticles * 3);
    this.opacities = new Float32Array(this.maxParticles);

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('opacity', new THREE.BufferAttribute(this.opacities, 1));

    const material = new THREE.PointsMaterial({
      color: 0xccaa88,
      size: 0.3,
      transparent: true,
      opacity: 1.0,
      depthWrite: false,
      sizeAttenuation: true,
    });

    this.points = new THREE.Points(this.geometry, material);
    this.points.frustumCulled = false;
    scene.add(this.points);

    // Initialize particle pool
    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push({
        alive: false,
        age: 0,
        maxAge: 1.0,
        velocityY: 0,
      });
      this.positions[i * 3] = 0;
      this.positions[i * 3 + 1] = -1000; // hidden
      this.positions[i * 3 + 2] = 0;
      this.opacities[i] = 0;
    }
  }

  update(dt: number, vehiclePosition: THREE.Vector3, speed: number): void {
    // Speed in km/h
    const speedKmh = speed;
    const shouldSpawn = speedKmh > 30;

    // Update existing particles
    for (let i = 0; i < this.maxParticles; i++) {
      const p = this.particles[i];
      if (!p.alive) continue;

      p.age += dt;
      if (p.age >= p.maxAge) {
        p.alive = false;
        this.positions[i * 3 + 1] = -1000;
        this.opacities[i] = 0;
        continue;
      }

      // Move upward
      this.positions[i * 3 + 1] += 0.5 * dt;
      // Fade out
      this.opacities[i] = 1.0 - p.age / p.maxAge;
    }

    // Spawn new particles
    if (shouldSpawn) {
      const spawnCount = Math.min(3, Math.floor(speedKmh / 30));
      let spawned = 0;
      for (let i = 0; i < this.maxParticles && spawned < spawnCount; i++) {
        if (!this.particles[i].alive) {
          this.particles[i].alive = true;
          this.particles[i].age = 0;
          this.particles[i].maxAge = 0.8 + Math.random() * 0.4;
          this.particles[i].velocityY = 0.3 + Math.random() * 0.4;

          // Spawn near the rear of the vehicle with some randomness
          this.positions[i * 3] = vehiclePosition.x + (Math.random() - 0.5) * 1.5;
          this.positions[i * 3 + 1] = vehiclePosition.y + 0.1;
          this.positions[i * 3 + 2] = vehiclePosition.z + (Math.random() - 0.5) * 1.5;
          this.opacities[i] = 1.0;
          spawned++;
        }
      }
    }

    // Update buffer attributes
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.opacity.needsUpdate = true;
  }

  getObject3D(): THREE.Points {
    return this.points;
  }
}
