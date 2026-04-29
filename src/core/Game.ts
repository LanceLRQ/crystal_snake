import { GameState } from './types';
import type { SceneLifecycle } from './types';
import { Renderer } from './Renderer';
import { StorageManager } from './Storage';
import { InputManager } from './Input';
import { AudioManager } from './Audio';
import { SettingsManager } from './Settings';

export class Game {
  private static instance: Game;
  private currentState: GameState = GameState.BOOT;
  private scenes: Map<GameState, SceneLifecycle> = new Map();
  private renderer: Renderer;
  private storage: StorageManager;
  private settings: SettingsManager;
  private input: InputManager;
  private audio: AudioManager;
  public isTransitioning = false;

  private constructor() {
    this.renderer = new Renderer();
    this.storage = new StorageManager();
    this.settings = new SettingsManager(this.storage);
    this.input = new InputManager();
    this.audio = new AudioManager();

    // 从设置恢复音频状态
    this.audio.setVolume(this.settings.getVolume());
    this.audio.setMuted(this.settings.isMuted());
  }

  static getInstance(): Game {
    if (!Game.instance) {
      Game.instance = new Game();
    }
    return Game.instance;
  }

  getRenderer(): Renderer {
    return this.renderer;
  }

  getStorage(): StorageManager {
    return this.storage;
  }

  getSettings(): SettingsManager {
    return this.settings;
  }

  getAudio(): AudioManager {
    return this.audio;
  }

  getInput(): InputManager {
    return this.input;
  }

  getState(): GameState {
    return this.currentState;
  }

  registerScene(state: GameState, scene: SceneLifecycle): void {
    this.scenes.set(state, scene);
  }

  init(canvas: HTMLCanvasElement): void {
    this.input.bind(canvas, (type: string, data: unknown) => {
      const scene = this.scenes.get(this.currentState);
      if (scene) {
        scene.handleInput(type, data as import('./types').InputEventData);
      }
    });
    this.transitionTo(GameState.BOOT);
  }

  transitionTo(newState: GameState, data?: unknown): void {
    const prevScene = this.scenes.get(this.currentState);
    const newScene = this.scenes.get(newState);
    if (prevScene) {
      prevScene.exit();
    }
    const prevState = this.currentState;
    this.currentState = newState;
    if (newScene) {
      newScene.enter(prevState, data);
    }
  }

  update(dt: number): void {
    if (this.isTransitioning) return;
    this.renderer.update(dt);
    const scene = this.scenes.get(this.currentState);
    if (scene) {
      scene.update(dt);
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    this.renderer.clear(ctx);
    const scene = this.scenes.get(this.currentState);
    if (scene) {
      scene.render(ctx);
    }
    this.renderer.restore(ctx);
  }
}
