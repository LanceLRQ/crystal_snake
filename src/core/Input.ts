import { Direction } from './types';
import type { InputEventData } from './types';
import { GAME_CONFIG } from '../config/GameConfig';

type InputCallback = (type: string, data: InputEventData) => void;

export class InputManager {
  private canvas: HTMLCanvasElement | null = null;
  private callback: InputCallback | null = null;
  private touchStartX = 0;
  private touchStartY = 0;
  private touchStartTime = 0;
  private isActive = true;

  /** 绑定画布和输入回调 */
  bind(canvas: HTMLCanvasElement, callback: InputCallback): void {
    this.canvas = canvas;
    this.callback = callback;
    this.bindEvents();
  }

  /** 设置活跃状态（暂停时禁用） */
  setActive(active: boolean): void {
    this.isActive = active;
  }

  private bindEvents(): void {
    if (!this.canvas) return;

    // 触摸事件
    this.canvas.addEventListener('touchstart', this.onTouchStart.bind(this), { passive: false });
    this.canvas.addEventListener('touchmove', this.onTouchMove.bind(this), { passive: false });
    this.canvas.addEventListener('touchend', this.onTouchEnd.bind(this), { passive: false });

    // 鼠标事件（桌面端）
    this.canvas.addEventListener('mousedown', this.onMouseDown.bind(this));
    this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this));
    this.canvas.addEventListener('mouseup', this.onMouseUp.bind(this));

    // 键盘事件
    window.addEventListener('keydown', this.onKeyDown.bind(this));

    // 页面可见性
    document.addEventListener('visibilitychange', this.onVisibilityChange.bind(this));
  }

  /** 物理坐标 → 逻辑坐标 */
  private toLogical(clientX: number, clientY: number): { x: number; y: number } {
    if (!this.canvas) return { x: 0, y: 0 };
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = GAME_CONFIG.LOGICAL_WIDTH / rect.width;
    const scaleY = GAME_CONFIG.LOGICAL_HEIGHT / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  /** 判断触摸位置对应的方向（十字键区域） */
  private getDpadDirection(logicalX: number, logicalY: number): Direction {
    const controlTop = GAME_CONFIG.CONTROL_TOP;
    const controlH = GAME_CONFIG.CONTROL_HEIGHT;
    const centerX = GAME_CONFIG.LOGICAL_WIDTH / 2;
    const centerY = controlTop + controlH / 2;

    // 只响应操作区
    if (logicalY < controlTop) return Direction.NONE;

    const dx = logicalX - centerX;
    const dy = logicalY - centerY;

    // 容差范围内忽略
    if (Math.abs(dx) < GAME_CONFIG.SNAKE_TURN_TOLERANCE &&
        Math.abs(dy) < GAME_CONFIG.SNAKE_TURN_TOLERANCE) {
      return Direction.NONE;
    }

    if (Math.abs(dx) > Math.abs(dy)) {
      return dx > 0 ? Direction.RIGHT : Direction.LEFT;
    }
    return dy > 0 ? Direction.DOWN : Direction.UP;
  }

  /** 判断滑动方向 */
  private getSwipeDirection(dx: number, dy: number): Direction {
    const threshold = 10;
    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) {
      return Direction.NONE;
    }
    if (Math.abs(dx) > Math.abs(dy)) {
      return dx > 0 ? Direction.RIGHT : Direction.LEFT;
    }
    return dy > 0 ? Direction.DOWN : Direction.UP;
  }

  private onTouchStart(e: TouchEvent): void {
    e.preventDefault();
    if (!this.isActive || !this.callback) return;

    const touch = e.touches[0];
    const pos = this.toLogical(touch.clientX, touch.clientY);
    this.touchStartX = pos.x;
    this.touchStartY = pos.y;
    this.touchStartTime = Date.now();

    // 十字键方向
    const dir = this.getDpadDirection(pos.x, pos.y);
    if (dir !== Direction.NONE) {
      this.callback('touchstart', {
        type: 'touchstart',
        x: pos.x,
        y: pos.y,
        direction: dir,
      });
    }
  }

  private onTouchMove(e: TouchEvent): void {
    e.preventDefault();
    if (!this.isActive || !this.callback) return;

    const touch = e.touches[0];
    const pos = this.toLogical(touch.clientX, touch.clientY);

    this.callback('touchmove', {
      type: 'touchmove',
      x: pos.x,
      y: pos.y,
    });
  }

  private onTouchEnd(e: TouchEvent): void {
    e.preventDefault();
    if (!this.isActive || !this.callback) return;

    const touch = e.changedTouches[0];
    const pos = this.toLogical(touch.clientX, touch.clientY);
    const dx = pos.x - this.touchStartX;
    const dy = pos.y - this.touchStartY;
    const elapsed = Date.now() - this.touchStartTime;

    // 快速滑动识别（< 300ms）
    if (elapsed < 300) {
      const dir = this.getSwipeDirection(dx, dy);
      if (dir !== Direction.NONE) {
        this.callback('swipe', {
          type: 'swipe',
          x: pos.x,
          y: pos.y,
          direction: dir,
        });
        return;
      }
    }

    this.callback('touchend', {
      type: 'touchend',
      x: pos.x,
      y: pos.y,
    });
  }

  private onKeyDown(e: KeyboardEvent): void {
    if (!this.isActive || !this.callback) return;

    let dir: Direction | undefined;
    switch (e.key) {
      case 'ArrowUp':    case 'w': case 'W': dir = Direction.UP; break;
      case 'ArrowDown':  case 's': case 'S': dir = Direction.DOWN; break;
      case 'ArrowLeft':  case 'a': case 'A': dir = Direction.LEFT; break;
      case 'ArrowRight': case 'd': case 'D': dir = Direction.RIGHT; break;
      case 'Escape': case 'p': case 'P':
        // 暂停由场景处理
        this.callback('touchstart', {
          type: 'touchstart',
          x: 0, y: 0,
        });
        return;
      case ' ':
      case 'Enter':
        this.callback('touchstart', {
          type: 'touchstart',
          x: GAME_CONFIG.LOGICAL_WIDTH / 2,
          y: GAME_CONFIG.LOGICAL_HEIGHT / 2,
        });
        return;
    }

    if (dir) {
      e.preventDefault();
      this.callback('swipe', {
        type: 'swipe',
        x: 0, y: 0,
        direction: dir,
      });
    }
  }

  private onVisibilityChange(): void {
    if (document.hidden) {
      this.callback?.('visibility_hidden', {
        type: 'touchend',
        x: 0, y: 0,
      });
    }
  }

  private onMouseDown(e: MouseEvent): void {
    if (!this.isActive || !this.callback) return;
    const pos = this.toLogical(e.clientX, e.clientY);
    this.touchStartX = pos.x;
    this.touchStartY = pos.y;
    this.touchStartTime = Date.now();

    // 十字键方向
    const dir = this.getDpadDirection(pos.x, pos.y);
    if (dir !== Direction.NONE) {
      this.callback('touchstart', {
        type: 'touchstart',
        x: pos.x,
        y: pos.y,
        direction: dir,
      });
    } else {
      // 普通点击（按钮等）
      this.callback('touchstart', {
        type: 'touchstart',
        x: pos.x,
        y: pos.y,
      });
    }
  }

  private onMouseMove(_e: MouseEvent): void {
    // 鼠标移动暂不需要处理
  }

  private onMouseUp(_e: MouseEvent): void {
    if (!this.isActive || !this.callback) return;
    this.callback('touchend', {
      type: 'touchend',
      x: 0, y: 0,
    });
  }

  /** 清理事件（可选，用于销毁时） */
  destroy(): void {
    this.canvas = null;
    this.callback = null;
  }
}
