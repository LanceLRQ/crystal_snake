import { GAME_CONFIG } from '../config/GameConfig';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  active: boolean;
}

export class ParticleSystem {
  private pool: Particle[];
  private poolIndex = 0;

  constructor() {
    const size = GAME_CONFIG.PARTICLE_POOL_SIZE;
    this.pool = [];
    for (let i = 0; i < size; i++) {
      this.pool.push({
        x: 0, y: 0, vx: 0, vy: 0,
        life: 0, maxLife: 0, size: 0,
        color: '#ffffff', active: false,
      });
    }
  }

  /** 发射粒子 */
  emit(x: number, y: number, count: number, color: string, sizeMin: number, sizeMax: number): void {
    for (let i = 0; i < count; i++) {
      const p = this.getNextInactive();
      if (!p) return;

      const angle = Math.random() * Math.PI * 2;
      const speed = 30 + Math.random() * 60;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.life = 300 + Math.random() * 400;
      p.maxLife = p.life;
      p.size = sizeMin + Math.random() * (sizeMax - sizeMin);
      p.color = color;
      p.active = true;
    }
  }

  /** 便捷方法：吃苹果粒子 */
  emitEatApple(x: number, y: number): void {
    this.emit(x, y, 4, '#ff4757', 2, 3);
  }

  /** 便捷方法：吃特殊食物粒子 */
  emitEatSpecial(x: number, y: number, color: string): void {
    this.emit(x, y, 8, color, 2, 4);
  }

  /** 便捷方法：蛇死亡粒子 */
  emitDeath(segments: { x: number; y: number }[]): void {
    const top = GAME_CONFIG.GAME_AREA_TOP;
    const gs = GAME_CONFIG.GRID_SIZE;
    for (const seg of segments) {
      this.emit(seg.x * gs + gs / 2, top + seg.y * gs + gs / 2, 2, '#4ecdc4', 2, 3);
    }
  }

  /** 便捷方法：炸弹爆炸粒子 */
  emitBomb(x: number, y: number): void {
    this.emit(x, y, 12, '#ff6b6b', 3, 5);
  }

  /** 便捷方法：Combo 触发粒子 */
  emitCombo(x: number, y: number): void {
    this.emit(x, y, 6, '#ffe66d', 2, 4);
  }

  /** 便捷方法：蛇缩短粒子 */
  emitShrink(x: number, y: number): void {
    this.emit(x, y, 6, '#ff9f43', 2, 3);
  }

  update(dt: number): void {
    const dtSec = dt / 1000;
    for (const p of this.pool) {
      if (!p.active) continue;
      p.x += p.vx * dtSec;
      p.y += p.vy * dtSec;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    for (const p of this.pool) {
      if (!p.active) continue;
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), Math.ceil(p.size), Math.ceil(p.size));
      ctx.restore();
    }
  }

  private getNextInactive(): Particle | null {
    // 从当前索引开始循环查找
    const len = this.pool.length;
    for (let i = 0; i < len; i++) {
      const idx = (this.poolIndex + i) % len;
      if (!this.pool[idx].active) {
        this.poolIndex = (idx + 1) % len;
        return this.pool[idx];
      }
    }
    return null;
  }
}
