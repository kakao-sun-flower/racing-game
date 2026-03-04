import * as THREE from 'three';

export class EnvironmentBuilder {
  build(scene: THREE.Scene): void {
    this.buildGround(scene);
    this.buildTrees(scene, 40);
  }

  private buildGround(scene: THREE.Scene): void {
    const geometry = new THREE.PlaneGeometry(1000, 1000);
    const material = new THREE.MeshStandardMaterial({
      color: 0x3a7d3a,
      roughness: 0.9,
    });
    const ground = new THREE.Mesh(geometry, material);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
  }

  private buildTrees(scene: THREE.Scene, count: number): void {
    const trunkGeometry = new THREE.CylinderGeometry(0.3, 0.4, 3, 6);
    const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x8b4513 });
    const leafGeometry = new THREE.SphereGeometry(1.8, 8, 6);
    const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x228b22 });

    for (let i = 0; i < count; i++) {
      // Place trees outside the track area (radius ~130-300 from center)
      const angle = Math.random() * Math.PI * 2;
      const radius = 130 + Math.random() * 170;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
      trunk.position.set(x, 1.5, z);
      trunk.castShadow = true;
      scene.add(trunk);

      const leaves = new THREE.Mesh(leafGeometry, leafMaterial);
      leaves.position.set(x, 4, z);
      leaves.castShadow = true;
      scene.add(leaves);
    }
  }
}
