import { GAME_CONFIG } from '../config/GameConfig';

export enum TransitionType {
  PAGE_FLIP,
  DISSOLVE,
}

export class Transition {
  private active = false;
  private timer = 0;
  private duration = 0;
  private type: TransitionType = TransitionType.PAGE_FLIP;
  private onDone: (() => void) | null = null;

  isActive(): boolean {
    return this.active;
  }

  start(type: TransitionType, duration: number, onDone: () => void): void {
    this.type = type;
    this.duration = duration;
    this.timer = 0;
    this.active = true;
    this.onDone = onDone;
  }

  update(dt: number): void {
    if (!this.active) return;
    this.timer += dt;
    if (this.timer >= this.duration) {
      this.active = false;
      this.onDone?.();
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this.active) return;
    const progress = Math.min(1, this.timer / this.duration);
    const w = GAME_CONFIG.LOGICAL_WIDTH;
    const h = GAME_CONFIG.LOGICAL_HEIGHT;

    switch (this.type) {
      case TransitionType.PAGE_FLIP: {
        // 像素翻页：从左到右逐渐覆盖
        const colWidth = Math.floor(w * progress);
        ctx.fillStyle = '#0a0a1a';
        ctx.fillRect(0, 0, colWidth, h);
        break;
      }
      case TransitionType.DISSOLVE: {
        // 像素溶解：随机替换
        const count = Math.floor(progress * 200);
        ctx.fillStyle = '#0a0a1a';
        for (let i = 0; i < count; i++) {
          const px = Math.floor(Math.random() * w);
          const py = Math.floor(Math.random() * h);
          ctx.fillRect(px, py, 4, 4);
        }
        break;
      }
    }
  }
}
