import type { GameScene } from './types';
import { eventBus } from './EventBus';

export class SceneManager {
  private scenes = new Map<string, GameScene>();
  private currentScene: GameScene | null = null;

  register(name: string, scene: GameScene): void {
    this.scenes.set(name, scene);
  }

  has(name: string): boolean {
    return this.scenes.has(name);
  }

  async switchTo(name: string): Promise<void> {
    const next = this.scenes.get(name);
    if (!next) {
      console.error(`Scene "${name}" not found`);
      return;
    }

    if (this.currentScene) {
      this.currentScene.onExit();
    }

    this.currentScene = next;
    eventBus.emit('scene:change', name);
    await next.onEnter();
  }

  update(dt: number): void {
    this.currentScene?.update(dt);
  }

  fixedUpdate(fixedDt: number): void {
    this.currentScene?.fixedUpdate(fixedDt);
  }

  onResize(width: number, height: number): void {
    this.currentScene?.onResize(width, height);
  }

  get current(): GameScene | null {
    return this.currentScene;
  }
}
