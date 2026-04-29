import { Direction, TileType } from '../core/types';
import type { GridPos, SnakeState } from '../core/types';
import { GAME_CONFIG } from '../config/GameConfig';

export enum SnakeResult {
  NONE,
  MOVED,
  ATE_FOOD,
  COLLISION,
  SHIELD_HIT,
}

export class Snake {
  private state: SnakeState;
  private dotsEaten = 0;

  constructor() {
    this.state = this.createInitialState();
  }

  getState(): SnakeState {
    return this.state;
  }

  getDotsEaten(): number {
    return this.dotsEaten;
  }

  reset(spawnPos?: GridPos): void {
    const spawn = spawnPos ?? { ...GAME_CONFIG.SNAKE_SPAWN };
    this.state = this.createInitialState(spawn);
    this.dotsEaten = 0;
  }

  /** 设置下一帧方向（反向禁止） */
  setNextDirection(dir: Direction): void {
    if (dir === Direction.NONE) return;
    const current = this.state.direction;
    // 反向禁止
    if (
      (current === Direction.UP && dir === Direction.DOWN) ||
      (current === Direction.DOWN && dir === Direction.UP) ||
      (current === Direction.LEFT && dir === Direction.RIGHT) ||
      (current === Direction.RIGHT && dir === Direction.LEFT)
    ) {
      return;
    }
    this.state.nextDirection = dir;
  }

  /** 每帧更新，返回移动结果 */
  update(dt: number, obstacles: TileType[][]): SnakeResult {
    if (!this.state.isAlive) return SnakeResult.NONE;

    // 更新道具计时器
    if (this.state.shieldTimer > 0) {
      this.state.shieldTimer -= dt;
      if (this.state.shieldTimer < 0) this.state.shieldTimer = 0;
    }
    if (this.state.speedBoostTimer > 0) {
      this.state.speedBoostTimer -= dt;
      if (this.state.speedBoostTimer < 0) this.state.speedBoostTimer = 0;
    }

    const speed = this.getCurrentSpeed();
    this.state.moveTimer += dt;
    if (this.state.moveTimer < speed) return SnakeResult.NONE;

    // 应用方向
    this.state.direction = this.state.nextDirection;
    this.state.moveTimer -= speed;

    // 计算新头位置
    const head = this.state.body[0];
    const newHead = this.moveHead(head, this.state.direction);

    // 碰撞检测
    const collision = this.checkCollision(newHead, obstacles);
    if (collision) {
      if (this.state.shieldTimer > 0) {
        // 护盾抵消碰撞，弹回
        this.state.shieldTimer = 0;
        return SnakeResult.SHIELD_HIT;
      }
      this.state.isAlive = false;
      return SnakeResult.COLLISION;
    }

    // 移动：插入新头
    this.state.body.unshift(newHead);

    // 增长或移除尾巴
    if (this.state.growPending > 0) {
      this.state.growPending--;
    } else {
      this.state.body.pop();
    }

    return SnakeResult.MOVED;
  }

  /** 吃食物后增长 */
  grow(amount: number): void {
    const maxLen = GAME_CONFIG.SNAKE_MAX_LENGTH;
    const currentLen = this.state.body.length;
    const canGrow = maxLen - currentLen;
    this.state.growPending += Math.min(amount, canGrow);
  }

  /** 蛇缩短（吃螃蟹） */
  shrink(amount: number): void {
    const minLen = GAME_CONFIG.SNAKE_INITIAL_LENGTH;
    const currentLen = this.state.body.length;
    const removeCount = Math.min(amount, currentLen - minLen);
    for (let i = 0; i < removeCount; i++) {
      this.state.body.pop();
    }
  }

  /** 增加已吃食物计数 */
  addEaten(): void {
    this.dotsEaten++;
  }

  /** 激活护盾 */
  activateShield(duration: number = GAME_CONFIG.SHIELD_DURATION): void {
    this.state.shieldTimer = duration;
  }

  /** 激活加速 */
  activateSpeedBoost(duration: number = GAME_CONFIG.SPEED_BOOST_DURATION): void {
    this.state.speedBoostTimer = duration;
  }

  /** 是否处于加速状态 */
  isSpeedBoosted(): boolean {
    return this.state.speedBoostTimer > 0;
  }

  /** 是否有护盾 */
  hasShield(): boolean {
    return this.state.shieldTimer > 0;
  }

  /** 获取当前速度（考虑速度阶梯和加速鞋） */
  getCurrentSpeed(): number {
    const baseSpeed = this.getSpeedStep();
    if (this.state.speedBoostTimer > 0) {
      return Math.max(40, Math.floor(baseSpeed / 2));
    }
    return baseSpeed;
  }

  /** 根据已吃食物数查速度阶梯 */
  private getSpeedStep(): number {
    const steps = GAME_CONFIG.SPEED_STEPS;
    let speed: number = steps[0].speed;
    for (let i = steps.length - 1; i >= 0; i--) {
      if (this.dotsEaten >= steps[i].threshold) {
        speed = steps[i].speed;
        break;
      }
    }
    return speed;
  }

  private moveHead(head: GridPos, dir: Direction): GridPos {
    const pos = { x: head.x, y: head.y };
    switch (dir) {
      case Direction.UP:    pos.y--; break;
      case Direction.DOWN:  pos.y++; break;
      case Direction.LEFT:  pos.x--; break;
      case Direction.RIGHT: pos.x++; break;
    }
    return pos;
  }

  private checkCollision(pos: GridPos, obstacles: TileType[][]): boolean {
    const cols = GAME_CONFIG.GRID_COLS;
    const rows = GAME_CONFIG.GRID_ROWS;

    // 边界碰撞
    if (pos.x < 0 || pos.x >= cols || pos.y < 0 || pos.y >= rows) {
      return true;
    }

    // 障碍物碰撞
    if (obstacles[pos.y]?.[pos.x] === TileType.STONE ||
        obstacles[pos.y]?.[pos.x] === TileType.THORN) {
      return true;
    }

    // 自身碰撞（跳过尾巴，因为尾巴会移走）
    for (let i = 0; i < this.state.body.length - 1; i++) {
      if (this.state.body[i].x === pos.x && this.state.body[i].y === pos.y) {
        return true;
      }
    }

    return false;
  }

  private createInitialState(spawn?: GridPos): SnakeState {
    const pos = spawn ?? { ...GAME_CONFIG.SNAKE_SPAWN };
    const body: GridPos[] = [];
    for (let i = 0; i < GAME_CONFIG.SNAKE_INITIAL_LENGTH; i++) {
      body.push({ x: pos.x - i, y: pos.y });
    }
    return {
      body,
      direction: Direction.RIGHT,
      nextDirection: Direction.RIGHT,
      speed: GAME_CONFIG.SNAKE_BASE_SPEED,
      moveTimer: 0,
      shieldTimer: 0,
      speedBoostTimer: 0,
      isAlive: true,
      growPending: 0,
    };
  }
}
