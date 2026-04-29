import { GameState, GameMode } from '../core/types';
import type { InputEventData } from '../core/types';
import { SceneBase } from './SceneBase';
import { Game } from '../core/Game';
import { PixelText } from '../ui/PixelText';
import { Button } from '../ui/Button';
import { GAME_CONFIG } from '../config/GameConfig';

export class BlitzResultScene extends SceneBase {
  private score = 0;
  private maxCombo = 0;
  private buttons: Button[] = [];

  enter(_prevState: GameState, data?: unknown): void {
    const d = data as { score: number; maxCombo: number } | undefined;
    this.score = d?.score ?? 0;
    this.maxCombo = d?.maxCombo ?? 0;

    const w = GAME_CONFIG.LOGICAL_WIDTH;
    this.buttons = [
      new Button({ text: 'RETRY', x: w / 2 - 70, y: 350, width: 140, height: 32, color: '#4a2a2a' }),
      new Button({ text: 'MENU',  x: w / 2 - 70, y: 398, width: 140, height: 32 }),
    ];

    const storage = Game.getInstance().getStorage();
    storage.addLeaderboardEntry({
      score: this.score,
      date: new Date().toISOString().slice(0, 10),
      mode: GameMode.BLITZ,
      snakeLength: 0,
      maxCombo: this.maxCombo,
    });
  }

  update(_dt: number): void {}

  render(ctx: CanvasRenderingContext2D): void {
    const w = GAME_CONFIG.LOGICAL_WIDTH;
    PixelText.drawCentered(ctx, 'TIME UP!', w / 2, 120, '#ff9f43', 3);
    PixelText.drawCentered(ctx, 'BLITZ RESULT', w / 2, 170, '#888888', 2);

    PixelText.drawCentered(ctx, `${this.score}`, w / 2, 230, '#ffe66d', 4);
    PixelText.drawCentered(ctx, 'SCORE', w / 2, 200, '#888888', 2);

    PixelText.drawCentered(ctx, `MAX COMBO: ${this.maxCombo}`, w / 2, 290, '#e0e0e0', 2);

    const storage = Game.getInstance().getStorage();
    const best = storage.getHighScore(GameMode.BLITZ);
    if (this.score > best) {
      storage.setHighScore(GameMode.BLITZ, this.score);
      PixelText.drawCentered(ctx, 'NEW BEST!', w / 2, 320, '#ffe66d', 2);
    } else {
      PixelText.drawCentered(ctx, `BEST: ${best}`, w / 2, 320, '#888888', 2);
    }

    for (const btn of this.buttons) {
      btn.render(ctx);
    }
  }

  handleInput(type: string, data: InputEventData): void {
    if (type !== 'touchstart') return;
    for (let i = 0; i < this.buttons.length; i++) {
      if (this.buttons[i].hitTest(data.x, data.y)) {
        switch (i) {
          case 0: Game.getInstance().transitionTo(GameState.PLAYING, 'blitz'); break;
          case 1: Game.getInstance().transitionTo(GameState.MENU); break;
        }
        return;
      }
    }
  }
}
