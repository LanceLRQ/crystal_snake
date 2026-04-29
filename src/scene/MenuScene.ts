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
      new Button({ text: 'CLASSIC',   x: w / 2 - 60, y: 200, width: 120, height: 24, color: '#2a2a4a' }),
      new Button({ text: 'ADVENTURE', x: w / 2 - 60, y: 236, width: 120, height: 24, color: '#2a2a4a' }),
      new Button({ text: 'BLITZ',     x: w / 2 - 60, y: 272, width: 120, height: 24, color: '#2a2a4a' }),
      new Button({ text: 'SETTINGS',  x: w / 2 - 60, y: 328, width: 120, height: 20, color: '#1a1a2e', textColor: '#888888' }),
    ];
    this.selectedBtn = -1;
  }

  update(_dt: number): void {}

  render(ctx: CanvasRenderingContext2D): void {
    const w = GAME_CONFIG.LOGICAL_WIDTH;

    // 标题
    PixelText.drawCentered(ctx, 'CRYSTAL SNAKE', w / 2, 120, '#e74c3c', 2);
    PixelText.drawCentered(ctx, 'SELECT MODE', w / 2, 170, '#888888', 1);

    for (const btn of this.buttons) {
      btn.render(ctx);
    }

    // 高分显示
    const storage = Game.getInstance().getStorage();
    const hs = storage.getHighScore(0);
    if (hs > 0) {
      PixelText.drawCentered(ctx, `BEST: ${hs}`, w / 2, 400, '#ffe66d', 1);
    }

    PixelText.drawCentered(ctx, 'KEYBOARD: WASD/ARROWS', w / 2, 460, '#555555', 1);
  }

  handleInput(type: string, data: InputEventData): void {
    if (type === 'touchstart' || type === 'swipe') {
      if (data.direction !== undefined && data.direction !== Direction.NONE) {
        // 键盘方向映射为按钮选择
        this.handleButtonSelection(data);
        return;
      }
      // 触摸点击
      for (let i = 0; i < this.buttons.length; i++) {
        if (this.buttons[i].hitTest(data.x, data.y)) {
          this.onButton(i);
          return;
        }
      }
    }
  }

  private handleButtonSelection(data: InputEventData): void {
    // 简单的方向选择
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
