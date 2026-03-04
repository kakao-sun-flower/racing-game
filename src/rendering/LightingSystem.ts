import * as THREE from 'three';

export class LightingSystem {
  private directionalLight!: THREE.DirectionalLight;
  private ambientLight!: THREE.AmbientLight;
  private hemisphereLight!: THREE.HemisphereLight;

  setupLighting(scene: THREE.Scene): void {
    // Directional light (sun)
    this.directionalLight = new THREE.DirectionalLight(0xffffff, 2);
    this.directionalLight.position.set(50, 50, 50);
    this.directionalLight.castShadow = true;
    this.directionalLight.shadow.mapSize.set(2048, 2048);
    this.directionalLight.shadow.camera.left = -100;
    this.directionalLight.shadow.camera.right = 100;
    this.directionalLight.shadow.camera.top = 100;
    this.directionalLight.shadow.camera.bottom = -100;
    this.directionalLight.shadow.camera.near = 0.5;
    this.directionalLight.shadow.camera.far = 200;
    scene.add(this.directionalLight);

    // Ambient light
    this.ambientLight = new THREE.AmbientLight(0x404060, 0.5);
    scene.add(this.ambientLight);

    // Hemisphere light
    this.hemisphereLight = new THREE.HemisphereLight(0x87ceeb, 0x362907, 0.3);
    scene.add(this.hemisphereLight);
  }

  getDirectionalLight(): THREE.DirectionalLight {
    return this.directionalLight;
  }

  getAmbientLight(): THREE.AmbientLight {
    return this.ambientLight;
  }

  getHemisphereLight(): THREE.HemisphereLight {
    return this.hemisphereLight;
  }
}
