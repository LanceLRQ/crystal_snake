import { GameState, GameMode } from '../core/types';
import type { InputEventData } from '../core/types';
import { SceneBase } from './SceneBase';
import { Game } from '../core/Game';
import { PixelText } from '../ui/PixelText';
import { Button } from '../ui/Button';
import { GAME_CONFIG } from '../config/GameConfig';
import { ShareUtil } from '../core/Share';

export class GameOverScene extends SceneBase {
  private score = 0;
  private mode: GameMode = GameMode.CLASSIC;
  private level = 1;
  private buttons: Button[] = [];

  enter(_prevState: GameState, data?: unknown): void {
    const d = data as { score: number; mode: GameMode; level: number } | undefined;
    this.score = d?.score ?? 0;
    this.mode = d?.mode ?? GameMode.CLASSIC;
    this.level = d?.level ?? 1;

    const w = GAME_CONFIG.LOGICAL_WIDTH;
    this.buttons = [
      new Button({ text: 'RETRY', x: w / 2 - 70, y: 310, width: 140, height: 32, color: '#4a2a2a' }),
      new Button({ text: 'SHARE', x: w / 2 - 70, y: 358, width: 140, height: 28, color: '#2a4a4a', textScale: 1 }),
      new Button({ text: 'MENU',  x: w / 2 - 70, y: 400, width: 140, height: 32 }),
    ];

    const storage = Game.getInstance().getStorage();
    storage.addLeaderboardEntry({
      score: this.score,
      date: new Date().toISOString().slice(0, 10),
      mode: this.mode,
      snakeLength: 0,
      level: this.level,
    });
  }

  update(_dt: number): void {}

  render(ctx: CanvasRenderingContext2D): void {
    const w = GAME_CONFIG.LOGICAL_WIDTH;
    PixelText.drawCentered(ctx, 'GAME OVER', w / 2, 140, '#ff4757', 3);
    PixelText.drawCentered(ctx, `SCORE`, w / 2, 200, '#888888', 2);
    PixelText.drawCentered(ctx, `${this.score}`, w / 2, 230, '#ffe66d', 3);

    if (this.mode === GameMode.ADVENTURE) {
      PixelText.drawCentered(ctx, `LEVEL: ${this.level}`, w / 2, 275, '#e0e0e0', 2);
    }

    const storage = Game.getInstance().getStorage();
    const best = storage.getHighScore(this.mode);
    if (this.score > best) {
      storage.setHighScore(this.mode, this.score);
      PixelText.drawCentered(ctx, 'NEW BEST!', w / 2, 275, '#ffe66d', 2);
    } else {
      PixelText.drawCentered(ctx, `BEST: ${best}`, w / 2, 275, '#888888', 2);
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
          case 0:
            const modeStr = this.mode === GameMode.ADVENTURE ? 'adventure' : this.mode === GameMode.BLITZ ? 'blitz' : 'classic';
            Game.getInstance().transitionTo(GameState.PLAYING, modeStr);
            break;
          case 1:
            const modeName = this.mode === GameMode.ADVENTURE ? '闯关' : this.mode === GameMode.BLITZ ? '限时' : '经典';
            ShareUtil.share(this.score, modeName);
            break;
          case 2: Game.getInstance().transitionTo(GameState.MENU); break;
        }
        return;
      }
    }
  }
}
