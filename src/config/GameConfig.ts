export const GAME_CONFIG = {
  // 逻辑分辨率
  LOGICAL_WIDTH: 390,
  LOGICAL_HEIGHT: 520,
  GRID_SIZE: 15,
  GRID_COLS: 26,
  GRID_ROWS: 27,

  // 联机模式格子（远期）
  MULTIPLAYER_GRID_SIZE: 10,
  MULTIPLAYER_COLS: 39,
  MULTIPLAYER_ROWS: 42,

  // 布局
  HUD_HEIGHT: 24,
  GAME_AREA_TOP: 24,
  GAME_AREA_WIDTH: 390,
  GAME_AREA_HEIGHT: 405,
  CONTROL_TOP: 429,
  CONTROL_HEIGHT: 91,

  // 蛇
  SNAKE_INITIAL_LENGTH: 3,
  SNAKE_MAX_LENGTH: 100,
  SNAKE_BASE_SPEED: 160,
  SNAKE_TURN_TOLERANCE: 3,
  SNAKE_SPAWN: { x: 13, y: 13 } as const,

  // 速度阶梯
  SPEED_STEPS: [
    { threshold: 0, speed: 160 },
    { threshold: 5, speed: 140 },
    { threshold: 10, speed: 120 },
    { threshold: 20, speed: 100 },
    { threshold: 30, speed: 85 },
  ] as const,

  // 食物
  FOOD_LIFETIME: 15000,
  FOOD_SPECIAL_MIN_INTERVAL: 5000,
  FOOD_SPECIAL_MAX_INTERVAL: 10000,
  FOOD_MAX_SPECIAL_ON_SCREEN: 1,
  FOOD_BLITZ_COUNT: 3,

  // 食物属性表
  FOOD_PROPS: {
    APPLE:       { score: 10,  growth: 1,  probability: 0.50, color: '#ff4757' },
    COIN:        { score: 30,  growth: 1,  probability: 0.25, color: '#ffe66d' },
    DIAMOND:     { score: 50,  growth: 0,  probability: 0.10, color: '#4ecdc4' },
    CRAB:        { score: 100, growth: -3, probability: 0.05, color: '#ff9f43' },
    BOMB:        { score: 20,  growth: 0,  probability: 0,    color: '#ff6b6b' },
    SPEED_BOOST: { score: 10,  growth: 0,  probability: 0.05, color: '#2ed573' },
    SHIELD:      { score: 10,  growth: 0,  probability: 0.05, color: '#70a1ff' },
  } as const,

  // 生命
  INITIAL_LIVES: 3,
  MAX_LIVES: 5,
  EXTRA_LIFE_SCORE: 5000,

  // 道具持续时间
  SHIELD_DURATION: 5000,
  SPEED_BOOST_DURATION: 5000,

  // Combo
  COMBO_THRESHOLDS: [
    { count: 2, multiplier: 1.5 },
    { count: 3, multiplier: 2.0 },
    { count: 4, multiplier: 3.0 },
    { count: 5, multiplier: 5.0 },
  ] as const,
  COMBO_TIMEOUT: 3000,

  // 限时模式
  BLITZ_DURATION: 60000,
  BLITZ_FREEZE_TIME: 1000,

  // 粒子
  PARTICLE_POOL_SIZE: 200,

  // 死亡动画
  DEATH_FREEZE_TIME: 300,
  DEATH_FLASH_COUNT: 3,
  DEATH_FLASH_INTERVAL: 167,
  DEATH_DISSOLVE_TIME: 300,

  // 颜色
  COLOR_BG: '#0a0a1a',
  COLOR_GRID: '#1a1a2e',
  COLOR_HUD_BG: '#0f0f1f',
  COLOR_BORDER: '#2a2a4a',
  COLOR_TEXT: '#e0e0e0',
} as const;
