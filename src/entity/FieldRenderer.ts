import { Direction, TileType } from '../core/types';
import type { GridPos, SnakeState } from '../core/types';
import { GAME_CONFIG } from '../config/GameConfig';
import { SpriteCache } from '../asset/SpriteCache';

export class FieldRenderer {
  private spriteCache: SpriteCache;

  constructor(spriteCache: SpriteCache) {
    this.spriteCache = spriteCache;
  }

  /** 渲染场地边框 */
  renderBorder(ctx: CanvasRenderingContext2D): void {
    const x = 0;
    const y = GAME_CONFIG.GAME_AREA_TOP;
    const w = GAME_CONFIG.GAME_AREA_WIDTH;
    const h = GAME_CONFIG.GAME_AREA_HEIGHT;

    // 外框
    ctx.fillStyle = GAME_CONFIG.COLOR_BORDER;
    ctx.fillRect(x, y, w, 1);
    ctx.fillRect(x, y + h - 1, w, 1);
    ctx.fillRect(x, y, 1, h);
    ctx.fillRect(x + w - 1, y, 1, h);

    // 内框高亮
    ctx.fillStyle = '#3a3a5a';
    ctx.fillRect(x + 1, y + 1, w - 2, 1);
    ctx.fillRect(x + 1, y + h - 2, w - 2, 1);
    ctx.fillRect(x + 1, y + 1, 1, h - 2);
    ctx.fillRect(x + w - 2, y + 1, 1, h - 2);
  }

  /** 渲染可选网格线（极淡像素点） */
  renderGrid(ctx: CanvasRenderingContext2D, show: boolean = false): void {
    if (!show) return;
    const gs = GAME_CONFIG.GRID_SIZE;
    const top = GAME_CONFIG.GAME_AREA_TOP;
    ctx.fillStyle = GAME_CONFIG.COLOR_GRID;
    for (let row = 0; row < GAME_CONFIG.GRID_ROWS; row++) {
      for (let col = 0; col < GAME_CONFIG.GRID_COLS; col++) {
        const px = col * gs;
        const py = top + row * gs;
        ctx.fillRect(px, py, 1, 1);
      }
    }
  }

  /** 渲染障碍物 */
  renderObstacles(ctx: CanvasRenderingContext2D, obstacles: TileType[][]): void {
    const gs = GAME_CONFIG.GRID_SIZE;
    const top = GAME_CONFIG.GAME_AREA_TOP;
    for (let row = 0; row < obstacles.length; row++) {
      for (let col = 0; col < obstacles[row].length; col++) {
        const tile = obstacles[row][col];
        if (tile === TileType.EMPTY || tile === TileType.WALL) continue;
        const sprite = this.spriteCache.getObstacle(tile);
        if (sprite) {
          ctx.drawImage(sprite, col * gs, top + row * gs);
        }
      }
    }
  }

  /** 渲染蛇（尾→身→头） */
  renderSnake(ctx: CanvasRenderingContext2D, state: SnakeState): void {
    const gs = GAME_CONFIG.GRID_SIZE;
    const top = GAME_CONFIG.GAME_AREA_TOP;
    const body = state.body;
    if (body.length === 0) return;

    // 护盾光晕
    if (state.shieldTimer > 0) {
      ctx.save();
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = '#70a1ff';
      for (const seg of body) {
        ctx.fillRect(seg.x * gs - 2, top + seg.y * gs - 2, gs + 4, gs + 4);
      }
      ctx.restore();
    }

    // 加速拖尾
    if (state.speedBoostTimer > 0 && body.length > 1) {
      ctx.save();
      ctx.globalAlpha = 0.15;
      const tail = body[body.length - 1];
      ctx.fillStyle = '#2ed573';
      ctx.fillRect(tail.x * gs, top + tail.y * gs, gs, gs);
      if (body.length > 2) {
        const tail2 = body[body.length - 2];
        ctx.globalAlpha = 0.08;
        ctx.fillRect(tail2.x * gs, top + tail2.y * gs, gs, gs);
      }
      ctx.restore();
    }

    // 渲染尾部
    if (body.length > 1) {
      const tailDir = this.getSegmentDirection(body, body.length - 1);
      const tailSprite = this.spriteCache.getTail(tailDir);
      if (tailSprite) {
        ctx.drawImage(tailSprite, body[body.length - 1].x * gs, top + body[body.length - 1].y * gs);
      }
    }

    // 渲染身体（从后往前）
    for (let i = body.length - 2; i >= 1; i--) {
      const prevDir = this.getSegmentDirection(body, i - 1);
      const nextDir = this.getSegmentDirection(body, i + 1);
      // 判断是否需要转角精灵
      const isStraight = this.isStraightSegment(body, i);
      let sprite: HTMLCanvasElement | undefined;
      if (isStraight) {
        const dir = this.getSegmentDirection(body, i);
        sprite = this.spriteCache.getBodyStraight(dir);
      } else {
        sprite = this.spriteCache.getBodyTurn(prevDir, nextDir);
      }
      if (sprite) {
        ctx.drawImage(sprite, body[i].x * gs, top + body[i].y * gs);
      }
    }

    // 渲染头部
    const headSprite = this.spriteCache.getHead(state.direction);
    if (headSprite) {
      ctx.drawImage(headSprite, body[0].x * gs, top + body[0].y * gs);
    }
  }

  /** 判断身体某节是否为直段 */
  private isStraightSegment(body: GridPos[], index: number): boolean {
    const prev = body[index - 1];
    const curr = body[index];
    const next = body[index + 1];
    const sameRow = prev.y === curr.y && curr.y === next.y;
    const sameCol = prev.x === curr.x && curr.x === next.x;
    return sameRow || sameCol;
  }

  /** 获取某节相对于下一节的方向 */
  private getSegmentDirection(body: GridPos[], index: number): Direction {
    if (index <= 0) return Direction.RIGHT;
    const curr = body[index];
    const prev = body[index - 1];
    const dx = prev.x - curr.x;
    const dy = prev.y - curr.y;
    if (dx === 1) return Direction.RIGHT;
    if (dx === -1) return Direction.LEFT;
    if (dy === 1) return Direction.DOWN;
    if (dy === -1) return Direction.UP;
    return Direction.RIGHT;
  }
}
