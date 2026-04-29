import { GameState } from '../core/types';
import type { InputEventData } from '../core/types';
import { SceneBase } from './SceneBase';
import { Game } from '../core/Game';
import { PixelText } from '../ui/PixelText';
import { GAME_CONFIG } from '../config/GameConfig';

export class BootScene extends SceneBase {
  private timer = 0;
  private blinkTimer = 0;
  private showText = true;

  enter(_prevState: GameState): void {
    this.timer = 0;
    this.blinkTimer = 0;
    this.showText = true;
  }

  update(dt: number): void {
    this.timer += dt;
    this.blinkTimer += dt;
    if (this.blinkTimer >= 500) {
      this.blinkTimer = 0;
      this.showText = !this.showText;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    const w = GAME_CONFIG.LOGICAL_WIDTH;
    const centerY = 160;

    PixelText.drawCentered(ctx, 'CRYSTAL', w / 2, centerY, '#e74c3c', 4);
    PixelText.drawCentered(ctx, 'SNAKE', w / 2, centerY + 42, '#2ecc71', 4);
    PixelText.drawCentered(ctx, 'CHI XIE DE SHUO SHUO', w / 2, centerY + 90, '#888888', 2);

    if (this.showText) {
      PixelText.drawCentered(ctx, 'TOUCH TO START', w / 2, 320, '#e0e0e0', 2);
    }

    PixelText.drawCentered(ctx, 'V2.0', w / 2, 480, '#555555', 2);
  }

  handleInput(type: string, _data: InputEventData): void {
    if (type === 'touchstart' || type === 'swipe') {
      const game = Game.getInstance();
      game.getAudio().unlock();
      game.transitionTo(GameState.MENU);
    }
  }
}
