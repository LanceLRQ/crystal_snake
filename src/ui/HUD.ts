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
    const s = 2; // 文字缩放倍率
    const hudY = 4;

    // 背景
    ctx.fillStyle = GAME_CONFIG.COLOR_HUD_BG;
    ctx.fillRect(0, 0, GAME_CONFIG.LOGICAL_WIDTH, GAME_CONFIG.HUD_HEIGHT);

    // 底部分割线
    ctx.fillStyle = GAME_CONFIG.COLOR_BORDER;
    ctx.fillRect(0, GAME_CONFIG.HUD_HEIGHT - 1, GAME_CONFIG.LOGICAL_WIDTH, 1);

    // 分数（左上）
    PixelText.draw(ctx, `${this.score}`, 6, hudY, '#ffe66d', s, 2);

    // 生命（心形，scale 2）
    const heartStartX = 200;
    for (let i = 0; i < this.lives; i++) {
      const hx = heartStartX + i * 20;
      ctx.fillStyle = '#ff4757';
      // 简化心形 8×7
      ctx.fillRect(hx + 2, hudY, 4, 2);
      ctx.fillRect(hx + 10, hudY, 4, 2);
      ctx.fillRect(hx, hudY + 2, 16, 2);
      ctx.fillRect(hx + 2, hudY + 4, 12, 2);
      ctx.fillRect(hx + 4, hudY + 6, 8, 2);
      ctx.fillRect(hx + 6, hudY + 8, 4, 2);
    }

    // 关卡 / 速度
    PixelText.draw(ctx, `LV${this.level}`, 6, hudY + 18, '#4ecdc4', s, 1);
    PixelText.draw(ctx, `SP${this.speedLevel + 1}`, 80, hudY + 18, '#888888', s, 1);

    // 护盾指示
    if (this.shieldTimer > 0) {
      ctx.fillStyle = '#70a1ff';
      ctx.fillRect(160, hudY + 18, 16, 14);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(164, hudY + 22, 8, 6);
    }

    // Combo
    if (this.combo >= 2) {
      const comboText = `X${this.comboMultiplier}`;
      PixelText.draw(ctx, comboText, 190, hudY + 18, '#ffe66d', s, 1);
    }

    // 限时模式倒计时
    if (this.blitzTime > 0) {
      const sec = Math.ceil(this.blitzTime / 1000);
      const color = sec <= 10 ? '#ff4757' : '#e0e0e0';
      PixelText.draw(ctx, `${sec}`, 340, hudY, color, s, 2);
    }

    // 闯关进度条
    if (this.targetMax > 0) {
      const barX = 280;
      const barW = 100;
      const barY = hudY + 22;
      const barH = 8;
      const progress = Math.min(1, this.targetProgress / this.targetMax);
      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(barX, barY, barW, barH);
      ctx.fillStyle = '#2ed573';
      ctx.fillRect(barX, barY, Math.floor(barW * progress), barH);
      ctx.fillStyle = '#3a3a5a';
      ctx.fillRect(barX, barY, barW, 1);
    }
  }
}
