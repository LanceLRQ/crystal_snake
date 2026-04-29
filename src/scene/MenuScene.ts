import { GameState, Direction } from '../core/types';
import type { InputEventData } from '../core/types';
import { SceneBase } from './SceneBase';
import { Game } from '../core/Game';
import { PixelText } from '../ui/PixelText';
import { Button } from '../ui/Button';
import { GAME_CONFIG } from '../config/GameConfig';

export class MenuScene extends SceneBase {
  private buttons: Button[] = [];
  private selectedBtn = -1;

  enter(_prevState: GameState): void {
    const w = GAME_CONFIG.LOGICAL_WIDTH;
    this.buttons = [
      new Button({ text: 'CLASSIC',   x: w / 2 - 80, y: 180, width: 160, height: 36 }),
      new Button({ text: 'ADVENTURE', x: w / 2 - 80, y: 230, width: 160, height: 36 }),
      new Button({ text: 'BLITZ',     x: w / 2 - 80, y: 280, width: 160, height: 36 }),
      new Button({ text: 'SETTINGS',  x: w / 2 - 70, y: 350, width: 140, height: 30, color: '#1a1a2e', textColor: '#888888', textScale: 1 }),
    ];
    this.selectedBtn = -1;
  }

  update(_dt: number): void {}

  render(ctx: CanvasRenderingContext2D): void {
    const w = GAME_CONFIG.LOGICAL_WIDTH;

    PixelText.drawCentered(ctx, 'CRYSTAL SNAKE', w / 2, 100, '#e74c3c', 3);
    PixelText.drawCentered(ctx, 'SELECT MODE', w / 2, 145, '#888888', 2);

    for (const btn of this.buttons) {
      btn.render(ctx);
    }

    const storage = Game.getInstance().getStorage();
    const hs = storage.getHighScore(0);
    if (hs > 0) {
      PixelText.drawCentered(ctx, `BEST: ${hs}`, w / 2, 420, '#ffe66d', 2);
    }

    PixelText.drawCentered(ctx, 'WASD / ARROWS / SWIPE', w / 2, 470, '#555555', 1);
  }

  handleInput(type: string, data: InputEventData): void {
    if (type === 'touchstart' || type === 'swipe') {
      if (data.direction !== undefined && data.direction !== Direction.NONE) {
        this.handleButtonSelection(data);
        return;
      }
      for (let i = 0; i < this.buttons.length; i++) {
        if (this.buttons[i].hitTest(data.x, data.y)) {
          this.onButton(i);
          return;
        }
      }
    }
  }

  private handleButtonSelection(data: InputEventData): void {
    switch (data.direction) {
      case Direction.UP:
        this.selectedBtn = Math.max(0, this.selectedBtn - 1);
        break;
      case Direction.DOWN:
        this.selectedBtn = Math.min(this.buttons.length - 1, this.selectedBtn + 1);
        break;
      case Direction.RIGHT:
      case Direction.LEFT:
        if (this.selectedBtn >= 0) this.onButton(this.selectedBtn);
        break;
    }
  }

  private onButton(index: number): void {
    switch (index) {
      case 0: Game.getInstance().transitionTo(GameState.PLAYING, 'classic'); break;
      case 1: Game.getInstance().transitionTo(GameState.LEVEL_INTRO, 'adventure'); break;
      case 2: Game.getInstance().transitionTo(GameState.PLAYING, 'blitz'); break;
      case 3: Game.getInstance().transitionTo(GameState.SETTINGS); break;
    }
  }
}
