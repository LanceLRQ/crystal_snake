import { GameState } from '../core/types';
import type { InputEventData } from '../core/types';
import { SceneBase } from './SceneBase';
import { Game } from '../core/Game';
import { PixelText } from '../ui/PixelText';
import { GAME_CONFIG } from '../config/GameConfig';

export class LevelIntroScene extends SceneBase {
  private level = 1;
  private score = 0;
  private timer = 0;

  enter(_prevState: GameState, data?: unknown): void {
    const d = data as { level?: number; score?: number } | undefined;
    this.level = d?.level ?? 1;
    this.score = d?.score ?? 0;
    this.timer = 0;
  }

  update(dt: number): void {
    this.timer += dt;
    if (this.timer >= 2000) {
      Game.getInstance().transitionTo(GameState.PLAYING, {
        mode: 'adventure',
        level: this.level,
        score: this.score,
      });
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    const w = GAME_CONFIG.LOGICAL_WIDTH;
    PixelText.drawCentered(ctx, 'LEVEL', w / 2, 200, '#888888', 2);
    PixelText.drawCentered(ctx, String(this.level), w / 2, 250, '#e74c3c', 4);
    PixelText.drawCentered(ctx, 'GET READY...', w / 2, 320, '#e0e0e0', 1);
  }

  handleInput(_type: string, _data: InputEventData): void {
    // 跳过等待
    Game.getInstance().transitionTo(GameState.PLAYING, {
      mode: 'adventure',
      level: this.level,
      score: this.score,
    });
  }
}
