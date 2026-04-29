import type { SceneLifecycle, GameState, InputEventData } from '../core/types';

/** 场景基类，SceneLifecycle 空实现 */
export class SceneBase implements SceneLifecycle {
  enter(_prevState: GameState, _data?: unknown): void {
    // 子类覆写
  }

  exit(): void {
    // 子类覆写
  }

  update(_dt: number): void {
    // 子类覆写
  }

  render(_ctx: CanvasRenderingContext2D): void {
    // 子类覆写
  }

  handleInput(_type: string, _data: InputEventData): void {
    // 子类覆写
  }
}
