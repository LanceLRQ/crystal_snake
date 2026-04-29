import { GAME_CONFIG } from '../config/GameConfig';

/** 像素精灵地图，0 表示透明 */
export type PixelMap = (string | 0)[][];

export class Renderer {
  private shakeTimer = 0;
  private shakeIntensity = 0;
  private shakeOffsetX = 0;
  private shakeOffsetY = 0;

  update(dt: number): void {
    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
      if (this.shakeTimer <= 0) {
        this.shakeTimer = 0;
        this.shakeOffsetX = 0;
        this.shakeOffsetY = 0;
      } else {
        this.shakeOffsetX = (Math.random() - 0.5) * this.shakeIntensity * 2;
        this.shakeOffsetY = (Math.random() - 0.5) * this.shakeIntensity * 2;
      }
    }
  }

  /** 清屏 */
  clear(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    if (this.shakeTimer > 0) {
      ctx.translate(this.shakeOffsetX, this.shakeOffsetY);
    }
    ctx.fillStyle = GAME_CONFIG.COLOR_BG;
    ctx.fillRect(0, 0, GAME_CONFIG.LOGICAL_WIDTH, GAME_CONFIG.LOGICAL_HEIGHT);
  }

  restore(ctx: CanvasRenderingContext2D): void {
    ctx.restore();
  }

  /** 触发屏震 */
  shake(intensity: number, duration: number): void {
    this.shakeIntensity = intensity;
    this.shakeTimer = duration;
  }

  /** 绘制像素矩形 */
  drawPixelRect(
    ctx: CanvasRenderingContext2D,
    x: number, y: number,
    w: number, h: number,
    color: string,
  ): void {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
  }

  /** 绘制精灵（从 PixelMap 缓存的离屏 Canvas） */
  drawSprite(
    ctx: CanvasRenderingContext2D,
    sprite: HTMLCanvasElement | undefined,
    x: number, y: number,
  ): void {
    if (!sprite) return;
    ctx.drawImage(sprite, Math.floor(x), Math.floor(y));
  }

  /** PixelMap 转离屏 Canvas */
  static pixelMapToCanvas(map: PixelMap, gridSize: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = gridSize;
    canvas.height = gridSize;
    const ctx = canvas.getContext('2d')!;
    for (let row = 0; row < map.length; row++) {
      for (let col = 0; col < map[row].length; col++) {
        const pixel = map[row][col];
        if (pixel !== 0) {
          ctx.fillStyle = pixel;
          ctx.fillRect(col, row, 1, 1);
        }
      }
    }
    return canvas;
  }
}
