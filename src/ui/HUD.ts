import { GAME_CONFIG } from '../config/GameConfig';
import { PixelText } from './PixelText';

export class HUD {
  private score = 0;
  private lives = 3;
  private level = 1;
  private speedLevel = 0;
  private combo = 0;
  private comboMultiplier = 1.0;
  private shieldTimer = 0;
  private blitzTime = 0;
  private targetProgress = 0;
  private targetMax = 0;

  setScore(v: number): void { this.score = v; }
  setLives(v: number): void { this.lives = v; }
  setLevel(v: number): void { this.level = v; }
  setSpeedLevel(v: number): void { this.speedLevel = v; }
  setCombo(count: number, mult: number): void { this.combo = count; this.comboMultiplier = mult; }
  setShieldTimer(v: number): void { this.shieldTimer = v; }
  setBlitzTime(v: number): void { this.blitzTime = v; }
  setTargetProgress(current: number, max: number): void { this.targetProgress = current; this.targetMax = max; }

  render(ctx: CanvasRenderingContext2D): void {
    const hudY = 2;

    // 背景
    ctx.fillStyle = GAME_CONFIG.COLOR_HUD_BG;
    ctx.fillRect(0, 0, GAME_CONFIG.LOGICAL_WIDTH, GAME_CONFIG.HUD_HEIGHT);

    // 分数
    PixelText.draw(ctx, `SCR`, 4, hudY, '#888888', 1);
    PixelText.drawScore(ctx, this.score, 28, hudY, '#ffe66d', 1);

    // 生命（心形）
    for (let i = 0; i < this.lives; i++) {
      const hx = 100 + i * 12;
      ctx.fillStyle = '#ff4757';
      ctx.fillRect(hx + 1, hudY, 2, 2);
      ctx.fillRect(hx + 5, hudY, 2, 2);
      ctx.fillRect(hx, hudY + 2, 8, 2);
      ctx.fillRect(hx + 1, hudY + 4, 6, 2);
      ctx.fillRect(hx + 2, hudY + 6, 4, 1);
    }

    // 关卡 / 速度
    PixelText.draw(ctx, `LV${this.level}`, 160, hudY, '#888888', 1);
    PixelText.draw(ctx, `SP${this.speedLevel + 1}`, 200, hudY, '#4ecdc4', 1);

    // 护盾指示
    if (this.shieldTimer > 0) {
      ctx.fillStyle = '#70a1ff';
      ctx.fillRect(240, hudY, 12, 7);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(244, hudY + 2, 4, 3);
    }

    // Combo
    if (this.combo >= 2) {
      const comboText = `×${this.comboMultiplier}`;
      PixelText.draw(ctx, comboText, 260, hudY, '#ffe66d', 1);
    }

    // 限时模式倒计时
    if (this.blitzTime > 0) {
      const sec = Math.ceil(this.blitzTime / 1000);
      const color = sec <= 10 ? '#ff4757' : '#e0e0e0';
      PixelText.draw(ctx, `${sec}`, 350, hudY, color, 1);
    }

    // 闯关进度条
    if (this.targetMax > 0) {
      const barX = 160;
      const barW = 50;
      const barY = hudY + 9;
      const barH = 4;
      const progress = Math.min(1, this.targetProgress / this.targetMax);
      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(barX, barY, barW, barH);
      ctx.fillStyle = '#2ed573';
      ctx.fillRect(barX, barY, Math.floor(barW * progress), barH);
    }
  }
}
