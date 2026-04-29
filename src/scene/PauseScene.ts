import { GameState } from '../core/types';
import type { InputEventData } from '../core/types';
import { SceneBase } from './SceneBase';
import { Game } from '../core/Game';
import { PixelText } from '../ui/PixelText';
import { Button } from '../ui/Button';
import { GAME_CONFIG } from '../config/GameConfig';

export class PauseScene extends SceneBase {
  private buttons: Button[] = [];

  enter(_prevState: GameState): void {
    const w = GAME_CONFIG.LOGICAL_WIDTH;
    this.buttons = [
      new Button({ text: 'RESUME',  x: w / 2 - 50, y: 220, width: 100, height: 22 }),
      new Button({ text: 'RESTART', x: w / 2 - 50, y: 256, width: 100, height: 22 }),
      new Button({ text: 'MENU',    x: w / 2 - 50, y: 292, width: 100, height: 22 }),
    ];
  }

  update(_dt: number): void {}

  render(ctx: CanvasRenderingContext2D): void {
    // 半透明遮罩
    ctx.save();
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, GAME_CONFIG.LOGICAL_WIDTH, GAME_CONFIG.LOGICAL_HEIGHT);
    ctx.restore();

    PixelText.drawCentered(ctx, 'PAUSED', GAME_CONFIG.LOGICAL_WIDTH / 2, 170, '#e0e0e0', 2);

    for (const btn of this.buttons) {
      btn.render(ctx);
    }
  }

  handleInput(type: string, data: InputEventData): void {
    if (type !== 'touchstart') return;
    for (let i = 0; i < this.buttons.length; i++) {
      if (this.buttons[i].hitTest(data.x, data.y)) {
        switch (i) {
          case 0: // Resume
            Game.getInstance().transitionTo(GameState.PLAYING);
            // 通知 GameScene 恢复
            break;
          case 1: // Restart
            Game.getInstance().transitionTo(GameState.PLAYING, 'restart');
            break;
          case 2: // Menu
            Game.getInstance().transitionTo(GameState.MENU);
            break;
        }
        return;
      }
    }
  }
}
