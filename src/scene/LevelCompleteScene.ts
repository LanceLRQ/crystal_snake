import { GameState } from '../core/types';
import type { InputEventData } from '../core/types';
import { SceneBase } from './SceneBase';
import { Game } from '../core/Game';
import { PixelText } from '../ui/PixelText';
import { Button } from '../ui/Button';
import { GAME_CONFIG } from '../config/GameConfig';

export class LevelCompleteScene extends SceneBase {
  private level = 1;
  private score = 0;
  private buttons: Button[] = [];

  enter(_prevState: GameState, data?: unknown): void {
    const d = data as { level: number; score: number } | undefined;
    this.level = d?.level ?? 1;
    this.score = d?.score ?? 0;

    const w = GAME_CONFIG.LOGICAL_WIDTH;
    this.buttons = [
      new Button({ text: 'NEXT LEVEL', x: w / 2 - 55, y: 320, width: 110, height: 24, color: '#2a4a2a' }),
      new Button({ text: 'MENU', x: w / 2 - 40, y: 360, width: 80, height: 20, color: '#2a2a4a' }),
    ];
  }

  update(_dt: number): void {}

  render(ctx: CanvasRenderingContext2D): void {
    const w = GAME_CONFIG.LOGICAL_WIDTH;
    PixelText.drawCentered(ctx, 'LEVEL CLEAR!', w / 2, 160, '#2ed573', 2);
    PixelText.drawCentered(ctx, `LEVEL ${this.level}`, w / 2, 210, '#e0e0e0', 1);
    PixelText.drawCentered(ctx, `SCORE: ${this.score}`, w / 2, 260, '#ffe66d', 1);

    // 评级（简单基于分数）
    const rank = this.score >= 500 ? 'S' : this.score >= 300 ? 'A' : this.score >= 150 ? 'B' : 'C';
    PixelText.drawCentered(ctx, `RANK: ${rank}`, w / 2, 290, rank === 'S' ? '#ffe66d' : '#e0e0e0', 1);

    for (const btn of this.buttons) {
      btn.render(ctx);
    }
  }

  handleInput(type: string, data: InputEventData): void {
    if (type !== 'touchstart') return;
    for (let i = 0; i < this.buttons.length; i++) {
      if (this.buttons[i].hitTest(data.x, data.y)) {
        switch (i) {
          case 0: Game.getInstance().transitionTo(GameState.LEVEL_INTRO, { level: this.level + 1, score: this.score }); break;
          case 1: Game.getInstance().transitionTo(GameState.MENU); break;
        }
        return;
      }
    }
  }
}
