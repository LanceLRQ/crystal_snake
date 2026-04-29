import { GameState } from './types';
import type { SceneLifecycle } from './types';
import { Renderer } from './Renderer';
import { StorageManager } from './Storage';
import { InputManager } from './Input';
import { AudioManager } from './Audio';

export class Game {
  private static instance: Game;
  private currentState: GameState = GameState.BOOT;
  private scenes: Map<GameState, SceneLifecycle> = new Map();
  private renderer: Renderer;
  private storage: StorageManager;
  private input: InputManager;
  private audio: AudioManager;
  public isTransitioning = false;

  private constructor() {
    this.renderer = new Renderer();
    this.storage = new StorageManager();
    this.input = new InputManager();
    this.audio = new AudioManager();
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
