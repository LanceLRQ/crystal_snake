/** 游戏全局状态 */
export enum GameState {
  BOOT,
  MENU,
  TUTORIAL,
  SETTINGS,
  CUSTOMIZE,
  MODE_SELECT,
  LEVEL_INTRO,
  PLAYING,
  PAUSE,
  DEAD,
  LEVEL_COMPLETE,
  GAME_OVER,
  BLITZ_RESULT,
}

/** 游戏模式 */
export enum GameMode {
  CLASSIC,
  ADVENTURE,
  BLITZ,
}

/** 方向 */
export enum Direction {
  UP = 'UP',
  DOWN = 'DOWN',
  LEFT = 'LEFT',
  RIGHT = 'RIGHT',
  NONE = 'NONE',
}

/** 格子类型 */
export enum TileType {
  EMPTY = 0,
  WALL = 1,
  STONE = 2,
  THORN = 3,
}

/** 食物类型 */
export enum FoodType {
  APPLE = 'APPLE',
  COIN = 'COIN',
  DIAMOND = 'DIAMOND',
  CRAB = 'CRAB',
  BOMB = 'BOMB',
  SPEED_BOOST = 'SPEED_BOOST',
  SHIELD = 'SHIELD',
}

/** 道具类型 */
export enum PowerUpType {
  SPEED_BOOST = 'SPEED_BOOST',
  SHIELD = 'SHIELD',
}

/** 网格坐标 */
export interface GridPos {
  x: number;
  y: number;
}

/** 蛇状态 */
export interface SnakeState {
  body: GridPos[];
  direction: Direction;
  nextDirection: Direction;
  speed: number;
  moveTimer: number;
  shieldTimer: number;
  speedBoostTimer: number;
  isAlive: boolean;
  growPending: number;
}

/** 食物实例 */
export interface FoodItem {
  type: FoodType;
  pos: GridPos;
  timer: number;
  isActive: boolean;
}

/** 关卡障碍物数据 */
export interface LevelData {
  name: string;
  targetFood: number;
  stones: GridPos[];
  thorns: GridPos[];
  initialSpeed: number;
}

/** 排行榜条目 */
export interface LeaderboardEntry {
  score: number;
  date: string;
  mode: GameMode;
  snakeLength: number;
  level?: number;
  maxCombo?: number;
}

/** 游戏会话数据 */
export interface GameSession {
  mode: GameMode;
  score: number;
  lives: number;
  level: number;
  snake: SnakeState;
  foods: FoodItem[];
  obstacles: TileType[][];
  dotsEaten: number;
  specialEaten: number;
  comboMultiplier: number;
  comboTimer: number;
  survivalTime: number;
  speedLevel: number;
  nextSpecialTimer: number;
  freezeTimer: number;
  levelFoodEaten: number;
}

/** 输入事件数据 */
export interface InputEventData {
  type: 'touchstart' | 'touchmove' | 'touchend' | 'swipe';
  x: number;
  y: number;
  direction?: Direction;
}

/** 场景生命周期接口 */
export interface SceneLifecycle {
  enter(prevState: GameState, data?: unknown): void;
  exit(): void;
  update(dt: number): void;
  render(ctx: CanvasRenderingContext2D): void;
  handleInput(type: string, data: InputEventData): void;
}
