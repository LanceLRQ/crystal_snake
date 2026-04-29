import { PixelText } from './PixelText';

export interface ButtonConfig {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string;
  textColor?: string;
  activeColor?: string;
  textScale?: number;
}

export class Button {
  config: ButtonConfig;
  isPressed = false;

  constructor(config: ButtonConfig) {
    this.config = {
      color: '#2a2a4a',
      textColor: '#e0e0e0',
      activeColor: '#4a4a6a',
      textScale: 2,
      ...config,
    };
  }

  render(ctx: CanvasRenderingContext2D): void {
    const c = this.config;
    const bgColor = this.isPressed ? c.activeColor : c.color;
    const offsetY = this.isPressed ? 2 : 0;
    const s = c.textScale!;

    // 按钮 shadow
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(c.x, c.y + 3, c.width, c.height);

    // 按钮背景
    ctx.fillStyle = bgColor!;
    ctx.fillRect(c.x, c.y + offsetY, c.width, c.height);

    // 边框高亮
    ctx.fillStyle = '#5a5a7a';
    ctx.fillRect(c.x, c.y + offsetY, c.width, 1);
    ctx.fillRect(c.x, c.y + offsetY, 1, c.height);

    // 文字居中
    const textW = PixelText.measure(c.text, s, 1);
    const textX = c.x + (c.width - textW) / 2;
    const textY = c.y + offsetY + (c.height - 7 * s) / 2;
    PixelText.draw(ctx, c.text, textX, textY, c.textColor!, s, 1);
  }

  hitTest(x: number, y: number): boolean {
    const c = this.config;
    return x >= c.x && x <= c.x + c.width &&
           y >= c.y && y <= c.y + c.height;
  }
}
