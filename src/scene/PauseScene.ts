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
      new Button({ text: 'RESUME',  x: w / 2 - 70, y: 220, width: 140, height: 32 }),
      new Button({ text: 'RESTART', x: w / 2 - 70, y: 268, width: 140, height: 32 }),
      new Button({ text: 'MENU',    x: w / 2 - 70, y: 316, width: 140, height: 32 }),
    ];
  }

  update(_dt: number): void {}

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, GAME_CONFIG.LOGICAL_WIDTH, GAME_CONFIG.LOGICAL_HEIGHT);
    ctx.restore();

    PixelText.drawCentered(ctx, 'PAUSED', GAME_CONFIG.LOGICAL_WIDTH / 2, 160, '#e0e0e0', 3);

    for (const btn of this.buttons) {
      btn.render(ctx);
    }
  }

  handleInput(type: string, data: InputEventData): void {
    if (type !== 'touchstart') return;
    for (let i = 0; i < this.buttons.length; i++) {
      if (this.buttons[i].hitTest(data.x, data.y)) {
        switch (i) {
          case 0: Game.getInstance().transitionTo(GameState.PLAYING); break;
          case 1: Game.getInstance().transitionTo(GameState.PLAYING, 'restart'); break;
          case 2: Game.getInstance().transitionTo(GameState.MENU); break;
        }
        return;
      }
    }
  }
}
