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
      new Button({ text: 'RETRY', x: w / 2 - 50, y: 300, width: 100, height: 24, color: '#4a2a2a' }),
      new Button({ text: 'SHARE', x: w / 2 - 50, y: 336, width: 100, height: 20, color: '#2a4a4a' }),
      new Button({ text: 'MENU',  x: w / 2 - 50, y: 368, width: 100, height: 22 }),
    ];

    // 保存排行榜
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
    PixelText.drawCentered(ctx, 'GAME OVER', w / 2, 160, '#ff4757', 2);
    PixelText.drawCentered(ctx, `SCORE: ${this.score}`, w / 2, 220, '#ffe66d', 2);

    if (this.mode === GameMode.ADVENTURE) {
      PixelText.drawCentered(ctx, `LEVEL REACHED: ${this.level}`, w / 2, 260, '#e0e0e0', 1);
    }

    const storage = Game.getInstance().getStorage();
    const best = storage.getHighScore(this.mode);
    if (this.score > best) {
      storage.setHighScore(this.mode, this.score);
      PixelText.drawCentered(ctx, 'NEW BEST!', w / 2, 270, '#ffe66d', 1);
    } else {
      PixelText.drawCentered(ctx, `BEST: ${best}`, w / 2, 270, '#888888', 1);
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
