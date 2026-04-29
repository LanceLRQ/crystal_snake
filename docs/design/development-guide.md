# 《吃蟹的说说》Crystal Snake - 开发文档

## 文档说明

本文档基于需求分析报告 (v2.0)、需求复核补充 (v2.0)、界面设计文档 (v2.0) 编写，聚焦于具体实现细节、关键算法、数据结构和注意事项。

---

## 一、项目初始化

### 1.1 环境搭建

```bash
cd /Users/lancelrq/github/games/snake_crystal
npm init -y
npm install -D typescript vite @types/node
npx tsc --init
```

### 1.2 tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "outDir": "./dist",
    "rootDir": "./src",
    "sourceMap": true
  },
  "include": ["src"]
}
```

### 1.3 vite.config.ts

```ts
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        manualChunks: undefined,
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
  },
});
```

### 1.4 index.html

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport"
    content="width=device-width,initial-scale=1.0,
             maximum-scale=1.0,user-scalable=no,
             viewport-fit=cover" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <title>吃蟹的说说 - Crystal Snake</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body {
      width: 100%; height: 100%;
      overflow: hidden;
      background: #0a0a1a;
      touch-action: none;
      -webkit-touch-callout: none;
      -webkit-user-select: none;
      user-select: none;
    }
    #game-canvas {
      display: block;
      position: absolute;
      top: 50%; left: 50%;
      transform: translate(-50%, -50%);
      image-rendering: pixelated;
      image-rendering: crisp-edges;
    }
    #landscape-hint {
      display: none;
      position: fixed; inset: 0;
      background: rgba(10, 10, 26, 0.95);
      z-index: 9999;
      justify-content: center;
      align-items: center;
      flex-direction: column;
      color: #e0e0e0;
      font-family: 'Courier New', monospace;
    }
    @media (orientation: landscape) {
      #landscape-hint { display: flex; }
    }
  </style>
</head>
<body>
  <canvas id="game-canvas"></canvas>
  <div id="landscape-hint">
    <p>请使用竖屏模式</p>
    <p style="font-size:12px;color:#888">请旋转手机</p>
  </div>
  <script type="module" src="/src/main.ts"></script>
</body>
</html>
```

---

## 二、全局类型定义

```ts
// src/core/types.ts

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
  CLASSIC,      // 经典无尽
  ADVENTURE,    // 闯关模式
  BLITZ,        // 限时挑战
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
  STONE = 2,       // 石墙障碍（闯关模式）
  THORN = 3,       // 荆棘（闯关模式）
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

/** 道具类型（加速鞋/护盾，可同时持有一种） */
export enum PowerUpType {
  SPEED_BOOST = 'SPEED_BOOST',
  SHIELD = 'SHIELD',
}
```

### 核心数据结构

```ts
// src/core/types.ts (续)

/** 网格坐标 */
export interface GridPos {
  x: number;  // 列
  y: number;  // 行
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
  timer: number;       // 剩余存在时间(ms)，-1 = 永久(苹果)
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
  level?: number;          // 闯关模式到达关卡
  maxCombo?: number;       // 限时模式最高 Combo
}

/** 游戏会话数据 */
export interface GameSession {
  mode: GameMode;
  score: number;
  lives: number;
  level: number;            // 闯关模式当前关卡
  snake: SnakeState;
  foods: FoodItem[];
  obstacles: TileType[][];  // 障碍物网格（闯关模式）
  dotsEaten: number;        // 总吃食物数
  specialEaten: number;     // 特殊食物连吃数（Combo）
  comboMultiplier: number;  // 当前 Combo 倍率
  comboTimer: number;       // Combo 超时计时
  survivalTime: number;     // 限时模式剩余时间(ms)
  speedLevel: number;       // 速度阶梯
  nextSpecialTimer: number; // 下一次特殊食物生成倒计时
  freezeTimer: number;      // 限时模式冻结计时
  levelFoodEaten: number;   // 闯关模式本关已吃数
}

/** 场景生命周期接口 */
export interface SceneLifecycle {
  enter(prevState: GameState, data?: unknown): void;
  exit(): void;
  update(dt: number): void;
  render(ctx: CanvasRenderingContext2D): void;
  handleInput(type: string, data: InputEventData): void;
}

export interface InputEventData {
  type: 'touchstart' | 'touchmove' | 'touchend' | 'swipe';
  x: number;
  y: number;
  direction?: Direction;
}
```

---

## 三、游戏配置常量

```ts
// src/config/GameConfig.ts

export const GAME_CONFIG = {
  // --- 逻辑分辨率 ---
  LOGICAL_WIDTH: 390,
  LOGICAL_HEIGHT: 520,
  GRID_SIZE: 15,
  GRID_COLS: 26,           // 390/15
  GRID_ROWS: 27,           // 游戏区行数

  // --- 联机模式格子（远期） ---
  MULTIPLAYER_GRID_SIZE: 10,
  MULTIPLAYER_COLS: 39,
  MULTIPLAYER_ROWS: 42,

  // --- 布局 ---
  HUD_HEIGHT: 24,
  GAME_AREA_TOP: 24,
  GAME_AREA_WIDTH: 390,    // 26 * 15
  GAME_AREA_HEIGHT: 405,   // 27 * 15
  CONTROL_TOP: 429,        // 24 + 405
  CONTROL_HEIGHT: 91,      // 520 - 429

  // --- 蛇 ---
  SNAKE_INITIAL_LENGTH: 3,
  SNAKE_MAX_LENGTH: 100,
  SNAKE_BASE_SPEED: 160,
  SNAKE_TURN_TOLERANCE: 3,
  SNAKE_SPAWN: { x: 13, y: 13 },

  // --- 速度阶梯 ---
  SPEED_STEPS: [
    { threshold: 0, speed: 160 },
    { threshold: 5, speed: 140 },
    { threshold: 10, speed: 120 },
    { threshold: 20, speed: 100 },
    { threshold: 30, speed: 85 },
  ],

  // --- 食物 ---
  FOOD_LIFETIME: 15000,     // 特殊食物存在时间(ms)
  FOOD_SPECIAL_MIN_INTERVAL: 5000,
  FOOD_SPECIAL_MAX_INTERVAL: 10000,
  FOOD_MAX_SPECIAL_ON_SCREEN: 1,
  FOOD_BLITZ_COUNT: 3,      // 限时模式同时食物数

  // --- 食物属性表 ---
  FOOD_PROPS: {
    APPLE:       { score: 10,  growth: 1,  probability: 0.50, color: '#ff4757' },
    COIN:        { score: 30,  growth: 1,  probability: 0.25, color: '#ffe66d' },
    DIAMOND:     { score: 50,  growth: 0,  probability: 0.10, color: '#4ecdc4' },
    CRAB:        { score: 100, growth: -3, probability: 0.05, color: '#ff9f43' },
    BOMB:        { score: 20,  growth: 0,  probability: 0,    color: '#ff6b6b' },
    SPEED_BOOST: { score: 10,  growth: 0,  probability: 0.05, color: '#2ed573' },
    SHIELD:      { score: 10,  growth: 0,  probability: 0.05, color: '#70a1ff' },
  } as const,

  // --- 生命 ---
  INITIAL_LIVES: 3,
  MAX_LIVES: 5,
  EXTRA_LIFE_SCORE: 5000,

  // --- 道具持续时间 ---
  SHIELD_DURATION: 5000,
  SPEED_BOOST_DURATION: 5000,

  // --- Combo ---
  COMBO_THRESHOLDS: [
    { count: 2, multiplier: 1.5 },
    { count: 3, multiplier: 2.0 },
    { count: 4, multiplier: 3.0 },
    { count: 5, multiplier: 5.0 },
  ],
  COMBO_TIMEOUT: 3000,

  // --- 限时模式 ---
  BLITZ_DURATION: 60000,
  BLITZ_FREEZE_TIME: 1000,

  // --- 粒子 ---
  PARTICLE_POOL_SIZE: 200,

  // --- 死亡动画 ---
  DEATH_FREEZE_TIME: 300,
  DEATH_FLASH_COUNT: 3,
  DEATH_FLASH_INTERVAL: 167,
  DEATH_DISSOLVE_TIME: 300,

} as const;
```

---

## 四、核心引擎

### 4.1 游戏主循环 (main.ts)

```ts
import { Game } from './core/Game';
import { GAME_CONFIG } from './config/GameConfig';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

canvas.width = GAME_CONFIG.LOGICAL_WIDTH;
canvas.height = GAME_CONFIG.LOGICAL_HEIGHT;
ctx.imageSmoothingEnabled = false;

function resizeCanvas(): void {
  const scale = Math.max(1, Math.floor(Math.min(
    window.innerWidth / GAME_CONFIG.LOGICAL_WIDTH,
    window.innerHeight / GAME_CONFIG.LOGICAL_HEIGHT
  )));
  canvas.style.width = GAME_CONFIG.LOGICAL_WIDTH * scale + 'px';
  canvas.style.height = GAME_CONFIG.LOGICAL_HEIGHT * scale + 'px';
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const FIXED_DT = 1000 / 60;
let lastTime = 0;
let accumulator = 0;

function gameLoop(timestamp: number): void {
  const dt = Math.min(timestamp - lastTime, 200);
  lastTime = timestamp;
  accumulator += dt;

  while (accumulator >= FIXED_DT) {
    Game.getInstance().update(FIXED_DT);
    accumulator -= FIXED_DT;
  }

  Game.getInstance().render(ctx);
  requestAnimationFrame(gameLoop);
}

Game.getInstance().init();
requestAnimationFrame(gameLoop);
```

### 4.2 Game 状态机 (core/Game.ts)

```ts
/** 单例，管理场景切换。场景切换时 prevScene.exit() → newScene.enter()。 */
export class Game {
  private static instance: Game;
  private currentState: GameState = GameState.BOOT;
  private scenes: Map<GameState, SceneLifecycle> = new Map();
  private renderer: Renderer;
  private audio: AudioManager;
  private storage: StorageManager;
  private input: InputManager;
  public isTransitioning = false;

  static getInstance(): Game {
    if (!Game.instance) Game.instance = new Game();
    return Game.instance;
  }

  init(): void {
    this.storage = new StorageManager();
    this.audio = new AudioManager();
    this.input = new InputManager();
    this.renderer = new Renderer();
    // 注册场景...
    this.transitionTo(GameState.BOOT);
  }

  transitionTo(newState: GameState, data?: unknown): void {
    const prevState = this.currentState;
    this.scenes.get(prevState)?.exit();
    this.currentState = newState;
    this.scenes.get(newState)?.enter(prevState, data);
  }

  update(dt: number): void {
    if (this.isTransitioning) return;
    this.renderer.update(dt);
    this.scenes.get(this.currentState)?.update(dt);
  }

  render(ctx: CanvasRenderingContext2D): void {
    this.renderer.clear(ctx);
    this.scenes.get(this.currentState)?.render(ctx);
  }
}
```

### 4.3 Renderer (core/Renderer.ts)

清屏 + 屏震 + drawPixelRect + drawSprite。与旧版基本相同。

### 4.4 Input (core/Input.ts)

触摸输入，支持十字键 / 滑动手势两种模式。坐标物理→逻辑转换。visibilitychange 自动暂停。与旧版基本相同。

### 4.5 Audio (core/Audio.ts)

Web Audio API，方波合成。unlock/playTone/playNoise/setVolume。与旧版基本相同。

### 4.6 Storage (core/Storage.ts)

localStorage 前缀 `cs_`。getHighScore/setHighScore/getLeaderboard/addLeaderboardEntry/getSettings/setSettings/isFirstLaunch。与旧版基本相同。

---

## 五、蛇系统

### 5.1 蛇移动逻辑

```ts
// src/entity/Snake.ts

/**
 * 核心流程（每帧 update）：
 * 1. moveTimer += dt
 * 2. 当 moveTimer >= speed 时：
 *    a. 应用 nextDirection（若合法）
 *    b. 计算新头位置
 *    c. 碰撞检测（墙壁/障碍物/自身）
 *    d. 食物检测
 *    e. 新头插入 body[0]
 *    f. growPending > 0 保留尾，否则移除尾
 *    g. moveTimer -= speed
 */
```

**关键实现要点：**

- 方向缓冲 + 反向禁止
- 护盾碰撞：消耗护盾，蛇弹回上一格，不死亡
- 速度阶梯：根据 `dotsEaten` 查 `SPEED_STEPS` 表
- 加速鞋：`speed = currentStepSpeed / 2`

### 5.2 蛇渲染

- 渲染顺序：尾→身→头
- 根据前后节位置判定直段/转角
- 护盾状态：蓝色半透明光晕
- 加速鞋状态：绿色拖尾残影（3 帧）
- 无敌状态：半透明闪烁

---

## 六、食物系统

### 6.1 FoodManager

```ts
// src/entity/FoodManager.ts

/**
 * 职责：
 * - 管理场上所有食物实例
 * - 定时生成特殊食物（按概率和冷却时间）
 * - 食物超时消失处理
 * - 限时模式同时维持多个食物
 */
```

**食物生成逻辑：**

1. 初始化时在蛇出生点远处生成一个苹果
2. 苹果被吃后立即在随机空地刷新新苹果
3. 特殊食物冷却：被吃掉/消失后 5-10 秒随机生成下一个
4. 生成时排除蛇身/障碍物/已有食物位置
5. 限时模式：维持 3 个食物（1 苹果 + 2 随机）

### 6.2 食物效果处理

| 食物 | 处理逻辑 |
|------|---------|
| APPLE | score += 10, growPending += 1 |
| COIN | score += 30, growPending += 1 |
| DIAMOND | score += 50, 不增长 |
| CRAB | score += 100, 蛇缩短 3 节（最少 3 节） |
| BOMB | 炸开蛇头周围 3×3 范围内的石墙和荆棘 |
| SPEED_BOOST | speedBoostTimer = 5000ms |
| SHIELD | shieldTimer = 5000ms |

### 6.3 Combo 系统（限时模式）

```
特殊食物连续吃到：
  连续 2 个 → ×1.5
  连续 3 个 → ×2.0
  连续 4 个 → ×3.0
  连续 5+ 个 → ×5.0

吃苹果 → Combo 重置
3 秒未吃特殊食物 → Combo 重置
```

---

## 七、障碍物系统（闯关模式）

### 7.1 关卡数据

```ts
// src/config/LevelConfig.ts

export const LEVELS: LevelData[] = [
  {
    name: 'Level 1',
    targetFood: 10,
    stones: [
      { x: 6, y: 6 }, { x: 19, y: 6 },
      { x: 6, y: 20 }, { x: 19, y: 20 },
    ],
    thorns: [],
    initialSpeed: 160,
  },
  {
    name: 'Level 2',
    targetFood: 15,
    stones: [
      // 8 个石墙，对称分布...
    ],
    thorns: [],
    initialSpeed: 150,
  },
  // ... Level 3-5
];
```

### 7.2 动态关卡生成（Level 6+）

Level 6 之后自动生成：
- 石墙数量：20 + (level - 5) × 4
- 荆棘数量：6 + (level - 5) × 2
- 目标食物：20 + (level - 5) × 5
- 初始速度：120 - (level - 5) × 10（下限 85ms）
- 障碍物随机放置但保证通路（BFS 验证连通性）

### 7.3 炸弹效果

吃到炸弹后，以蛇头为中心 3×3 范围内所有 STONE 和 THORN 格子变为 EMPTY。

---

## 八、粒子特效

与旧版相同：对象池模式，200 粒子预分配。

| 事件 | 粒子数 | 颜色 | 大小 |
|------|--------|------|------|
| 吃苹果 | 4 | #ff4757 | 2-3px |
| 吃特殊食物 | 8 | 食物色 | 2-4px |
| 蛇死亡 | 全身 | #4ecdc4 | 2-3px |
| 炸弹爆炸 | 12 | #ff6b6b | 3-5px |
| Combo 触发 | 6 | #ffe66d | 2-4px |
| 蛇缩短 | 6 | #ff9f43 | 2-3px |

---

## 九、GameScene 主循环

```ts
// src/scene/GameScene.ts

update(dt: number): void {
  if (!snake.isAlive) { updateDeathAnimation(dt); return; }

  // 1. 更新定时器（护盾/加速鞋/Combo/冻结/限时倒计时）
  updateTimers(dt);

  // 2. 检查速度阶梯
  checkSpeedLevel();

  // 3. 蛇移动
  const result = snake.update(dt, field);
  handleSnakeResult(result);

  // 4. 食物管理器更新（超时消失/特殊食物生成）
  foodManager.update(dt);

  // 5. 粒子更新
  particles.update(dt);

  // 6. 过关检查（闯关模式）
  if (mode === ADVENTURE && levelFoodEaten >= targetFood) {
    levelComplete();
  }
}

handleSnakeResult(result):
  eat_food  → 加分 + 增长 + 粒子 + 音效 + 生成新食物
  eat_power → 激活护盾/加速鞋/炸弹效果
  death     → 触发死亡动画序列
```

---

## 十、音效定义

```ts
// src/config/SoundConfig.ts

export const SOUNDS = {
  MOVE_TICK:      { frequency: 600,  duration: 0.05, type: 'tone' },
  EAT_APPLE:      { frequency: 880,  duration: 0.08, type: 'tone', ramp: 'up' },
  EAT_SPECIAL:    { frequency: 1200, duration: 0.12, type: 'tone', ramp: 'up' },
  EAT_POWERUP:    { frequency: 660,  duration: 0.15, type: 'tone', ramp: 'up' },
  BOMB_EXPLODE:   { duration: 0.4, type: 'noise' },
  SNAKE_DEATH:    { frequency: 150,  duration: 0.5, type: 'tone', ramp: 'down' },
  LEVEL_WIN:      { frequency: 523,  duration: 0.6, type: 'tone', ramp: 'up' },
  EXTRA_LIFE:     { frequency: 1000, duration: 0.2, type: 'tone', ramp: 'up' },
  COMBO_TRIGGER:  { frequency: 1100, duration: 0.1, type: 'tone', ramp: 'up' },
  SPEED_UP:       { frequency: 600,  duration: 0.15, type: 'tone', ramp: 'up' },
  UI_CLICK:       { frequency: 800,  duration: 0.03, type: 'tone' },
  BLITZ_TICK:     { frequency: 400,  duration: 0.05, type: 'tone' },
  SHIELD_BREAK:   { duration: 0.3, type: 'noise' },
} as const;
```

---

## 十一、SpriteCache 精灵缓存

与旧版相同。PixelMap → 离屏 Canvas 预渲染，支持自定义素材覆盖。

精灵清单：
- 蛇头 ×4 方向 / 蛇身直段 ×4 / 蛇身转角 / 蛇尾 ×4
- 食物 ×7 种
- 石墙 / 荆棘
- UI 元素（心形/按钮/图标）

---

## 十二、已知陷阱与注意事项

### 移动端

| 陷阱 | 解决方案 |
|------|---------|
| iOS 橡皮筋效果 | `touch-action: none` + preventDefault |
| 微信音频限制 | AudioContext unlock + WeixinJSBridge |
| 双击缩放 | `<meta user-scalable=no>` |

### 游戏逻辑

| 陷阱 | 解决方案 |
|------|---------|
| 方向反向撞死 | 方向缓冲 + 反向禁止 |
| 护盾期间碰撞 | 消耗护盾，蛇弹回上一格 |
| 蛇满 100 节后吃食物 | 不增长但照常得分 |
| 吃螃蟹后 <3 节 | 保留 3 节最小值 |
| 食物生成在蛇身上 | 生成时排除蛇身格子 |
| 关卡障碍物堵死 | BFS 验证蛇出生点到所有食物可达 |
| 限时模式冻结 + 倒计时同时 | 冻结期间倒计时继续 |

---

## 十三、测试策略

### 单元测试

```
- Snake: 移动/反向禁止/吃食物增长/碰撞/缩短
- FoodManager: 生成/超时/概率/排除蛇身
- 碰撞检测: 墙壁/障碍物/自身
- Combo: 连击计算/超时重置
- 速度阶梯: 查表/加速鞋叠加
- 排行榜: 排序/上限10
```

### 集成测试

```
- 经典模式完整流程：开始→吃食物→死亡→重生→结束
- 闯关模式完整流程：开始→吃够食物→过关→下一关
- 限时模式完整流程：开始→60s→冻结惩罚→结果
- 道具效果：护盾抵消碰撞/加速鞋得分翻倍
- 炸弹效果：炸开障碍物
```

### 手动测试

```
□ iOS/Android/微信 触摸操作
□ 横竖屏切换
□ 后台切换恢复
□ 低端机帧率 ≥45fps
□ 蛇身 100 节性能
□ 连续 10 关无内存泄漏
```

---

## 十四、编码规范

| 规范 | 规则 |
|------|------|
| 缩进 | 2 空格 |
| 命名 | PascalCase 类/接口, camelCase 函数/变量, UPPER_SNAKE 常量 |
| 类型 | strict，禁止 any |
| 注释 | 中文，仅复杂逻辑 |
| 魔法数字 | 全部写入 GameConfig |
| 导入 | named export/import |
| 禁止 | AI 标识 / 版本注释 / optimize/fix 命名 |

---

## 十五、构建部署

```bash
npm run dev        # http://localhost:3000
npm run build      # → dist/
npm run preview    # 本地预览
```

部署到任意静态服务器即可。

---

_文档版本：v2.0 | 编写日期：2026-04-29_
