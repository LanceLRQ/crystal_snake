import { Direction } from '../core/types';
import { GAME_CONFIG } from '../config/GameConfig';

export class VirtualJoystick {
  private centerX: number;
  private centerY: number;
  private buttonSize: number;
  private gap: number;

  constructor() {
    this.centerX = GAME_CONFIG.LOGICAL_WIDTH / 2;
    this.centerY = GAME_CONFIG.CONTROL_TOP + GAME_CONFIG.CONTROL_HEIGHT / 2;
    this.buttonSize = 24;
    this.gap = 28;
  }

  render(ctx: CanvasRenderingContext2D, activeDir: Direction = Direction.NONE): void {
    ctx.save();
    ctx.globalAlpha = 0.25;

    const dirs = [
      { dir: Direction.UP,    dx: 0,  dy: -1 },
      { dir: Direction.DOWN,  dx: 0,  dy: 1 },
      { dir: Direction.LEFT,  dx: -1, dy: 0 },
      { dir: Direction.RIGHT, dx: 1,  dy: 0 },
    ];

    for (const { dir, dx, dy } of dirs) {
      const bx = this.centerX + dx * this.gap - this.buttonSize / 2;
      const by = this.centerY + dy * this.gap - this.buttonSize / 2;

      if (dir === activeDir) {
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = '#e74c3c';
      } else {
        ctx.globalAlpha = 0.2;
        ctx.fillStyle = '#e0e0e0';
      }

      // 按钮背景
      ctx.fillRect(bx, by, this.buttonSize, this.buttonSize);

      // 方向箭头
      ctx.fillStyle = dir === activeDir ? '#ffffff' : '#888888';
      ctx.globalAlpha = dir === activeDir ? 0.8 : 0.4;
      const cx = this.centerX + dx * this.gap;
      const cy = this.centerY + dy * this.gap;
      this.drawArrow(ctx, cx, cy, dir);
    }

    ctx.restore();
  }

  private drawArrow(ctx: CanvasRenderingContext2D, cx: number, cy: number, dir: Direction): void {
    const s = 5;
    ctx.beginPath();
    switch (dir) {
      case Direction.UP:
        ctx.moveTo(cx, cy - s);
        ctx.lineTo(cx - s, cy + s);
        ctx.lineTo(cx + s, cy + s);
        break;
      case Direction.DOWN:
        ctx.moveTo(cx, cy + s);
        ctx.lineTo(cx - s, cy - s);
        ctx.lineTo(cx + s, cy - s);
        break;
      case Direction.LEFT:
        ctx.moveTo(cx - s, cy);
        ctx.lineTo(cx + s, cy - s);
        ctx.lineTo(cx + s, cy + s);
        break;
      case Direction.RIGHT:
        ctx.moveTo(cx + s, cy);
        ctx.lineTo(cx - s, cy - s);
        ctx.lineTo(cx - s, cy + s);
        break;
    }
    ctx.closePath();
    ctx.fill();
  }
}
