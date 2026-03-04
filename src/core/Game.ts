import * as THREE from 'three';
import { GameLoop } from './GameLoop';
import { SceneManager } from './SceneManager';
import { InputManager } from '../input/InputManager';
import { RaceScene } from '../scenes/RaceScene';
import { eventBus } from './EventBus';

export class Game {
  readonly renderer: THREE.WebGLRenderer;
  readonly loop: GameLoop;
  readonly scenes: SceneManager;
  readonly input: InputManager;

  constructor() {
    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;

    // Mount canvas before loading screen
    const app = document.getElementById('app')!;
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
      app.insertBefore(this.renderer.domElement, loadingScreen);
    } else {
      app.appendChild(this.renderer.domElement);
    }

    // Sub-systems
    this.loop = new GameLoop();
    this.scenes = new SceneManager();
    this.input = new InputManager();

    // Register scenes
    this.scenes.register('race', new RaceScene(this.renderer, this.input));

    // Wire loop callbacks
    this.loop.onUpdate = (dt) => {
      this.input.update();
      this.scenes.update(dt);
    };
    this.loop.onFixedUpdate = (fixedDt) => {
      this.scenes.fixedUpdate(fixedDt);
    };

    // Handle resize
    window.addEventListener('resize', this.onResize);

    // Handle scene restart request (use separate event to avoid loop)
    eventBus.on('scene:restart', async (sceneName: string) => {
      await this.scenes.switchTo(sceneName);
    });
  }

  async start(): Promise<void> {
    // Hide loading screen
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
      loadingScreen.style.transition = 'opacity 0.5s';
      loadingScreen.style.opacity = '0';
      setTimeout(() => {
        loadingScreen.style.display = 'none';
      }, 500);
    }

    // Start the game loop
    this.loop.start();

    // Switch to race scene
    await this.scenes.switchTo('race');
  }

  private onResize = (): void => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.renderer.setSize(width, height);
    this.scenes.onResize(width, height);
  };
}
