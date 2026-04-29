import { FoodType, TileType } from '../core/types';
import type { GridPos, FoodItem } from '../core/types';
import { GAME_CONFIG } from '../config/GameConfig';

export class FoodManager {
  private foods: FoodItem[] = [];
  private nextSpecialTimer: number;
  private obstacles: TileType[][] = [];
  private isBlitzMode = false;

  constructor() {
    this.nextSpecialTimer = this.randomSpecialInterval();
  }

  getFoods(): FoodItem[] {
    return this.foods;
  }

  setObstacles(obstacles: TileType[][]): void {
    this.obstacles = obstacles;
  }

  setBlitzMode(blitz: boolean): void {
    this.isBlitzMode = blitz;
  }

  /** 初始化：生成苹果 */
  init(snakeBody: GridPos[], spawnPos?: GridPos): void {
    this.foods = [];
    const applePos = this.findEmptyCell(snakeBody, spawnPos);
    if (applePos) {
      this.foods.push({
        type: FoodType.APPLE,
        pos: applePos,
        timer: -1,
        isActive: true,
      });
    }
    if (this.isBlitzMode) {
      for (let i = 1; i < GAME_CONFIG.FOOD_BLITZ_COUNT; i++) {
        this.spawnSpecial(snakeBody);
      }
    }
  }

  /** 每帧更新 */
  update(dt: number, snakeBody: GridPos[]): void {
    // 更新食物计时器
    for (const food of this.foods) {
      if (food.timer > 0) {
        food.timer -= dt;
        if (food.timer <= 0) {
          food.isActive = false;
        }
      }
    }

    // 清理不活跃的食物
    this.foods = this.foods.filter(f => f.isActive);

    // 确保场上始终有苹果
    if (!this.hasFoodType(FoodType.APPLE)) {
      const pos = this.findEmptyCell(snakeBody);
      if (pos) {
        this.foods.push({
          type: FoodType.APPLE,
          pos,
          timer: -1,
          isActive: true,
        });
      }
    }

    // 特殊食物生成
    this.nextSpecialTimer -= dt;
    if (this.nextSpecialTimer <= 0 && this.countSpecialFoods() < GAME_CONFIG.FOOD_MAX_SPECIAL_ON_SCREEN) {
      this.spawnSpecial(snakeBody);
      this.nextSpecialTimer = this.randomSpecialInterval();
    }

    // 限时模式维持食物数量
    if (this.isBlitzMode) {
      while (this.foods.length < GAME_CONFIG.FOOD_BLITZ_COUNT) {
        this.spawnSpecial(snakeBody);
      }
    }
  }

  /** 检查蛇头是否吃到食物 */
  checkEat(headPos: GridPos): FoodItem | null {
    for (const food of this.foods) {
      if (food.isActive && food.pos.x === headPos.x && food.pos.y === headPos.y) {
        food.isActive = false;
        this.foods = this.foods.filter(f => f !== food);
        return food;
      }
    }
    return null;
  }

  /** 获取食物位置集合（用于排除） */
  getOccupiedPositions(): Set<string> {
    const set = new Set<string>();
    for (const f of this.foods) {
      if (f.isActive) {
        set.add(`${f.pos.x},${f.pos.y}`);
      }
    }
    return set;
  }

  private hasFoodType(type: FoodType): boolean {
    return this.foods.some(f => f.type === type && f.isActive);
  }

  private countSpecialFoods(): number {
    return this.foods.filter(f => f.type !== FoodType.APPLE && f.isActive).length;
  }

  private spawnSpecial(snakeBody: GridPos[]): void {
    const pos = this.findEmptyCell(snakeBody);
    if (!pos) return;

    const type = this.randomSpecialType();
    this.foods.push({
      type,
      pos,
      timer: GAME_CONFIG.FOOD_LIFETIME,
      isActive: true,
    });
  }

  /** 按概率随机选择特殊食物类型 */
  private randomSpecialType(): FoodType {
    const types: FoodType[] = [FoodType.COIN, FoodType.DIAMOND, FoodType.CRAB, FoodType.BOMB, FoodType.SPEED_BOOST, FoodType.SHIELD];
    const props = GAME_CONFIG.FOOD_PROPS;
    const totalWeight = types.reduce((sum, t) => sum + props[t].probability, 0);
    let roll = Math.random() * totalWeight;

    for (const type of types) {
      roll -= props[type].probability;
      if (roll <= 0) return type;
    }
    return FoodType.COIN;
  }

  /** 找到一个空格子（排除蛇身/障碍物/已有食物） */
  private findEmptyCell(snakeBody: GridPos[], preferFarFrom?: GridPos): GridPos | null {
    const cols = GAME_CONFIG.GRID_COLS;
    const rows = GAME_CONFIG.GRID_ROWS;
    const occupied = new Set<string>();

    // 蛇身
    for (const seg of snakeBody) {
      occupied.add(`${seg.x},${seg.y}`);
    }
    // 障碍物
    for (let y = 0; y < this.obstacles.length; y++) {
      for (let x = 0; x < this.obstacles[y].length; x++) {
        if (this.obstacles[y][x] !== TileType.EMPTY) {
          occupied.add(`${x},${y}`);
        }
      }
    }
    // 已有食物
    for (const key of this.getOccupiedPositions()) {
      occupied.add(key);
    }

    // 收集所有空位
    const emptyCells: GridPos[] = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (!occupied.has(`${x},${y}`)) {
          emptyCells.push({ x, y });
        }
      }
    }

    if (emptyCells.length === 0) return null;

    // 如果有偏好位置，选择距离较远的
    if (preferFarFrom) {
      const farCells = emptyCells.filter(c => {
        const dist = Math.abs(c.x - preferFarFrom.x) + Math.abs(c.y - preferFarFrom.y);
        return dist > 5;
      });
      if (farCells.length > 0) {
        return farCells[Math.floor(Math.random() * farCells.length)];
      }
    }

    return emptyCells[Math.floor(Math.random() * emptyCells.length)];
  }

  private randomSpecialInterval(): number {
    const min = GAME_CONFIG.FOOD_SPECIAL_MIN_INTERVAL;
    const max = GAME_CONFIG.FOOD_SPECIAL_MAX_INTERVAL;
    return min + Math.random() * (max - min);
  }
}
