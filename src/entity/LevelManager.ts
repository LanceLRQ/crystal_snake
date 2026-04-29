import { TileType } from '../core/types';
import type { GridPos, LevelData } from '../core/types';
import { GAME_CONFIG } from '../config/GameConfig';
import { LEVELS, DYNAMIC_LEVEL_PARAMS } from '../config/LevelConfig';

export class LevelManager {
  private currentLevel = 1;
  private levelFoodEaten = 0;
  private obstacles: TileType[][] = [];
  private levelData: LevelData | null = null;

  getLevel(): number {
    return this.currentLevel;
  }

  getLevelFoodEaten(): number {
    return this.levelFoodEaten;
  }

  getTargetFood(): number {
    return this.levelData?.targetFood ?? 10;
  }

  getObstacles(): TileType[][] {
    return this.obstacles;
  }

  getInitialSpeed(): number {
    return this.levelData?.initialSpeed ?? GAME_CONFIG.SNAKE_BASE_SPEED;
  }

  /** 加载关卡 */
  loadLevel(level: number): void {
    this.currentLevel = level;
    this.levelFoodEaten = 0;

    if (level <= LEVELS.length) {
      this.levelData = LEVELS[level - 1];
    } else {
      this.levelData = this.generateDynamicLevel(level);
    }

    this.buildObstacleGrid();
  }

  /** 吃食物计数 +1，返回是否过关 */
  onFoodEaten(): boolean {
    this.levelFoodEaten++;
    return this.levelFoodEaten >= (this.levelData?.targetFood ?? 999);
  }

  /** 炸弹炸开 3×3 范围障碍物 */
  bombExplode(center: GridPos): GridPos[] {
    const cleared: GridPos[] = [];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const x = center.x + dx;
        const y = center.y + dy;
        if (y >= 0 && y < GAME_CONFIG.GRID_ROWS && x >= 0 && x < GAME_CONFIG.GRID_COLS) {
          if (this.obstacles[y][x] === TileType.STONE || this.obstacles[y][x] === TileType.THORN) {
            this.obstacles[y][x] = TileType.EMPTY;
            cleared.push({ x, y });
          }
        }
      }
    }
    return cleared;
  }

  /** BFS 验证从出生点到所有格子连通 */
  validateConnectivity(): boolean {
    const spawn = GAME_CONFIG.SNAKE_SPAWN;
    const visited: boolean[][] = Array.from(
      { length: GAME_CONFIG.GRID_ROWS },
      () => Array(GAME_CONFIG.GRID_COLS).fill(false),
    );

    const queue: GridPos[] = [{ x: spawn.x, y: spawn.y }];
    visited[spawn.y][spawn.x] = true;
    let count = 1;

    while (queue.length > 0) {
      const curr = queue.shift()!;
      const neighbors: GridPos[] = [
        { x: curr.x - 1, y: curr.y },
        { x: curr.x + 1, y: curr.y },
        { x: curr.x, y: curr.y - 1 },
        { x: curr.x, y: curr.y + 1 },
      ];
      for (const n of neighbors) {
        if (n.x < 0 || n.x >= GAME_CONFIG.GRID_COLS ||
            n.y < 0 || n.y >= GAME_CONFIG.GRID_ROWS) continue;
        if (visited[n.y][n.x]) continue;
        if (this.obstacles[n.y][n.x] !== TileType.EMPTY) continue;
        visited[n.y][n.x] = true;
        count++;
        queue.push(n);
      }
    }

    // 计算总空格数
    let totalEmpty = 0;
    for (let y = 0; y < GAME_CONFIG.GRID_ROWS; y++) {
      for (let x = 0; x < GAME_CONFIG.GRID_COLS; x++) {
        if (this.obstacles[y][x] === TileType.EMPTY) totalEmpty++;
      }
    }

    return count >= totalEmpty * 0.9;
  }

  private buildObstacleGrid(): void {
    const cols = GAME_CONFIG.GRID_COLS;
    const rows = GAME_CONFIG.GRID_ROWS;

    this.obstacles = Array.from(
      { length: rows },
      () => Array(cols).fill(TileType.EMPTY),
    );

    if (!this.levelData) return;

    for (const s of this.levelData.stones) {
      if (s.y >= 0 && s.y < rows && s.x >= 0 && s.x < cols) {
        this.obstacles[s.y][s.x] = TileType.STONE;
      }
    }
    for (const t of this.levelData.thorns) {
      if (t.y >= 0 && t.y < rows && t.x >= 0 && t.x < cols) {
        this.obstacles[t.y][t.x] = TileType.THORN;
      }
    }
  }

  private generateDynamicLevel(level: number): LevelData {
    const p = DYNAMIC_LEVEL_PARAMS;
    const extra = level - 5;
    const stoneCount = p.baseStoneCount + extra * p.stonePerLevel;
    const thornCount = p.baseThornCount + extra * p.thornPerLevel;
    const targetFood = p.baseTargetFood + extra * p.targetFoodPerLevel;
    const speed = Math.max(p.minSpeed, p.baseSpeed - extra * p.speedDecrement);

    let stones: GridPos[] = [];
    let thorns: GridPos[] = [];
    let attempts = 0;
    const maxAttempts = 50;

    // 反复生成直到通过连通性验证
    do {
      stones = this.randomPositions(stoneCount, []);
      thorns = this.randomPositions(thornCount, stones);
      attempts++;

      // 临时设置障碍物用于验证
      const cols = GAME_CONFIG.GRID_COLS;
      const rows = GAME_CONFIG.GRID_ROWS;
      const testGrid: TileType[][] = Array.from(
        { length: rows },
        () => Array(cols).fill(TileType.EMPTY),
      );
      for (const s of stones) testGrid[s.y][s.x] = TileType.STONE;
      for (const t of thorns) testGrid[t.y][t.x] = TileType.THORN;
      this.obstacles = testGrid;

      if (this.validateConnectivity()) break;
    } while (attempts < maxAttempts);

    return {
      name: `Level ${level}`,
      targetFood,
      stones,
      thorns,
      initialSpeed: speed,
    };
  }

  private randomPositions(count: number, exclude: GridPos[]): GridPos[] {
    const cols = GAME_CONFIG.GRID_COLS;
    const rows = GAME_CONFIG.GRID_ROWS;
    const occupied = new Set<string>();

    occupied.add(`${GAME_CONFIG.SNAKE_SPAWN.x},${GAME_CONFIG.SNAKE_SPAWN.y}`);
    // 出生点附近 3×3 也排除
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        occupied.add(`${GAME_CONFIG.SNAKE_SPAWN.x + dx},${GAME_CONFIG.SNAKE_SPAWN.y + dy}`);
      }
    }
    for (const e of exclude) {
      occupied.add(`${e.x},${e.y}`);
    }

    const positions: GridPos[] = [];
    let attempts = 0;
    while (positions.length < count && attempts < count * 10) {
      const x = Math.floor(Math.random() * cols);
      const y = Math.floor(Math.random() * rows);
      const key = `${x},${y}`;
      if (!occupied.has(key)) {
        occupied.add(key);
        positions.push({ x, y });
      }
      attempts++;
    }
    return positions;
  }
}
