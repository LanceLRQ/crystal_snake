import { GameState, GameMode, Direction, FoodType, TileType } from '../core/types';
import type { InputEventData } from '../core/types';
import { SceneBase } from './SceneBase';
import { Game } from '../core/Game';
import { GAME_CONFIG } from '../config/GameConfig';
import { Snake, SnakeResult } from '../entity/Snake';
import { FoodManager } from '../entity/FoodManager';
import { FieldRenderer } from '../entity/FieldRenderer';
import { LevelManager } from '../entity/LevelManager';
import { ParticleSystem } from '../entity/Particle';
import { ComboTracker } from '../entity/ComboTracker';
import { HUD } from '../ui/HUD';
import { VirtualJoystick } from '../ui/VirtualJoystick';
import { SpriteCache } from '../asset/SpriteCache';
import { PixelText } from '../ui/PixelText';
import { VisibilityHandler } from '../core/Visibility';

enum DeathPhase {
  NONE,
  FREEZE,
  FLASH,
  DISSOLVE,
  DONE,
}

export class GameScene extends SceneBase {
  private snake!: Snake;
  private foodManager!: FoodManager;
  private levelManager!: LevelManager;
  private particles!: ParticleSystem;
  private combo!: ComboTracker;
  private hud!: HUD;
  private joystick!: VirtualJoystick;
  private fieldRenderer!: FieldRenderer;
  private spriteCache!: SpriteCache;

  private mode: GameMode = GameMode.CLASSIC;
  private score = 0;
  private lives = 0;
  private level = 1;
  private dotsEaten = 0;
  private extraLifeThreshold = 0;

  // 死亡动画
  private deathPhase: DeathPhase = DeathPhase.NONE;
  private deathTimer = 0;
  private deathFlashCount = 0;

  // 无敌
  private invincibleTimer = 0;

  // 限时模式
  private blitzTimer = 0;

  // 暂停倒计时
  private resumeCountdown = 0;

  // 当前活跃方向（摇杆显示用）
  private activeDir: Direction = Direction.NONE;

  private get audio() {
    return Game.getInstance().getAudio();
  }

  enter(_prevState: GameState, data?: unknown): void {
    this.spriteCache = new SpriteCache();
    this.spriteCache.init();

    this.fieldRenderer = new FieldRenderer(this.spriteCache);
    this.snake = new Snake();
    this.foodManager = new FoodManager();
    this.levelManager = new LevelManager();
    this.particles = new ParticleSystem();
    this.combo = new ComboTracker();
    this.hud = new HUD();
    this.joystick = new VirtualJoystick();

    this.deathPhase = DeathPhase.NONE;
    this.deathTimer = 0;
    this.deathFlashCount = 0;
    this.invincibleTimer = 0;
    this.activeDir = Direction.NONE;
    this.resumeCountdown = 0;

    // 根据模式初始化
    const modeStr = data as string;
    if (modeStr === 'adventure') {
      this.mode = GameMode.ADVENTURE;
      this.level = 1;
      this.levelManager.loadLevel(1);
      this.foodManager.setObstacles(this.levelManager.getObstacles());
      this.snake.reset();
      this.snake.getState().speed = this.levelManager.getInitialSpeed();
    } else if (modeStr === 'blitz') {
      this.mode = GameMode.BLITZ;
      this.blitzTimer = GAME_CONFIG.BLITZ_DURATION;
      this.foodManager.setBlitzMode(true);
      this.snake.reset();
    } else {
      this.mode = GameMode.CLASSIC;
      this.snake.reset();
    }

    this.score = 0;
    this.lives = GAME_CONFIG.INITIAL_LIVES;
    this.dotsEaten = 0;
    this.extraLifeThreshold = GAME_CONFIG.EXTRA_LIFE_SCORE;

    const obstacles = this.mode === GameMode.ADVENTURE
      ? this.levelManager.getObstacles()
      : this.createEmptyGrid();

    this.foodManager.init(this.snake.getState().body);
    this.foodManager.setObstacles(obstacles);
    this.updateHUD();

    // 后台切换自动暂停
    VisibilityHandler.register(() => {
      if (Game.getInstance().getState() === GameState.PLAYING) {
        Game.getInstance().transitionTo(GameState.PAUSE);
      }
    });
  }

  exit(): void {
    VisibilityHandler.unregister();
  }

  update(dt: number): void {
    // 暂停恢复倒计时
    if (this.resumeCountdown > 0) {
      this.resumeCountdown -= dt;
      return;
    }

    // 死亡动画
    if (this.deathPhase !== DeathPhase.NONE) {
      this.updateDeathAnimation(dt);
      return;
    }

    // 限时模式倒计时
    if (this.mode === GameMode.BLITZ) {
      this.blitzTimer -= dt;
      if (this.blitzTimer <= 0) {
        this.blitzTimer = 0;
        Game.getInstance().transitionTo(GameState.BLITZ_RESULT, {
          score: this.score,
          maxCombo: this.combo.getCount(),
        });
        return;
      }
    }

    // Combo 更新
    this.combo.update(dt);

    // 无敌倒计时
    if (this.invincibleTimer > 0) {
      this.invincibleTimer -= dt;
    }

    // 蛇更新
    const obstacles = this.mode === GameMode.ADVENTURE
      ? this.levelManager.getObstacles()
      : this.createEmptyGrid();

    const result = this.snake.update(dt, obstacles);
    this.handleSnakeResult(result);

    // 食物管理器更新
    this.foodManager.update(dt, this.snake.getState().body);

    // 粒子更新
    this.particles.update(dt);

    this.updateHUD();
  }

  render(ctx: CanvasRenderingContext2D): void {
    // 场地边框
    this.fieldRenderer.renderBorder(ctx);

    // 障碍物
    const obstacles = this.mode === GameMode.ADVENTURE
      ? this.levelManager.getObstacles()
      : this.createEmptyGrid();
    this.fieldRenderer.renderObstacles(ctx, obstacles);

    // 食物
    this.renderFoods(ctx);

    // 蛇（无敌闪烁时跳帧）
    const state = this.snake.getState();
    if (this.invincibleTimer <= 0 || Math.floor(this.invincibleTimer / 80) % 2 === 0) {
      this.fieldRenderer.renderSnake(ctx, state);
    }

    // 粒子
    this.particles.render(ctx);

    // HUD
    this.hud.render(ctx);

    // 摇杆
    this.joystick.render(ctx, this.activeDir);

    // 暂停恢复倒计时
    if (this.resumeCountdown > 0) {
      const sec = Math.ceil(this.resumeCountdown / 1000);
      PixelText.drawCentered(ctx, String(sec), GAME_CONFIG.LOGICAL_WIDTH / 2, 250, '#e0e0e0', 4);
    }
  }

  handleInput(type: string, data: InputEventData): void {
    if (this.resumeCountdown > 0) return;

    // 暂停
    if (type === 'touchstart' && data.y < GAME_CONFIG.GAME_AREA_TOP) {
      Game.getInstance().transitionTo(GameState.PAUSE);
      return;
    }

    if (type === 'swipe' && data.direction && data.direction !== Direction.NONE) {
      this.snake.setNextDirection(data.direction);
      this.activeDir = data.direction;
    }

    if (type === 'touchstart' && data.direction && data.direction !== Direction.NONE) {
      this.snake.setNextDirection(data.direction);
      this.activeDir = data.direction;
    }
  }

  getScore(): number {
    return this.score;
  }

  getMode(): GameMode {
    return this.mode;
  }

  getLevel(): number {
    return this.level;
  }

  getMaxCombo(): number {
    return this.combo.getCount();
  }

  resumeFromPause(): void {
    this.resumeCountdown = 3000;
  }

  private handleSnakeResult(result: SnakeResult): void {
    const state = this.snake.getState();

    if (result === SnakeResult.COLLISION) {
      this.startDeathAnimation();
      return;
    }

    if (result === SnakeResult.SHIELD_HIT) {
      this.particles.emitEatApple(state.body[0].x * GAME_CONFIG.GRID_SIZE, GAME_CONFIG.GAME_AREA_TOP + state.body[0].y * GAME_CONFIG.GRID_SIZE);
      this.audio.playTone('SHIELD_BREAK');
      return;
    }

    if (result === SnakeResult.MOVED) {
      const head = state.body[0];
      const food = this.foodManager.checkEat(head);
      if (food) {
        this.onEatFood(food);
      } else if (this.snake.getDotsEaten() > 0) {
        // 移动 tick 音（不吃食物时轻响）
      }
    }
  }

  private onEatFood(food: { type: FoodType; pos: { x: number; y: number } }): void {
    const props = GAME_CONFIG.FOOD_PROPS[food.type];
    const gs = GAME_CONFIG.GRID_SIZE;
    const top = GAME_CONFIG.GAME_AREA_TOP;
    const px = food.pos.x * gs + gs / 2;
    const py = top + food.pos.y * gs + gs / 2;

    this.snake.addEaten();
    this.dotsEaten++;

    // Combo 处理
    let multiplier = 1.0;
    if (food.type === FoodType.APPLE) {
      this.combo.onApple();
    } else {
      this.combo.onSpecialFood();
      multiplier = this.combo.getMultiplier();
    }

    // 加分
    const baseScore = props.score;
    const finalScore = Math.floor(baseScore * multiplier);
    this.score += finalScore;

    // 额外生命检查
    if (this.score >= this.extraLifeThreshold && this.lives < GAME_CONFIG.MAX_LIVES) {
      this.lives++;
      this.extraLifeThreshold += GAME_CONFIG.EXTRA_LIFE_SCORE;
      this.audio.playTone('EXTRA_LIFE');
    }

    // 食物效果 + 音效
    switch (food.type) {
      case FoodType.APPLE:
        this.snake.grow(props.growth);
        this.particles.emitEatApple(px, py);
        this.audio.playTone('EAT_APPLE');
        break;
      case FoodType.COIN:
      case FoodType.DIAMOND:
        this.snake.grow(Math.max(0, props.growth));
        this.particles.emitEatSpecial(px, py, props.color);
        this.audio.playTone('EAT_SPECIAL');
        break;
      case FoodType.CRAB:
        this.snake.shrink(Math.abs(props.growth));
        this.particles.emitShrink(px, py);
        this.audio.playTone('EAT_SPECIAL');
        break;
      case FoodType.BOMB: {
        this.particles.emitBomb(px, py);
        this.audio.playTone('BOMB_EXPLODE');
        if (this.mode === GameMode.ADVENTURE) {
          this.levelManager.bombExplode(food.pos);
          this.foodManager.setObstacles(this.levelManager.getObstacles());
        }
        break;
      }
      case FoodType.SPEED_BOOST:
        this.snake.activateSpeedBoost();
        this.particles.emitEatSpecial(px, py, props.color);
        this.audio.playTone('EAT_POWERUP');
        break;
      case FoodType.SHIELD:
        this.snake.activateShield();
        this.particles.emitEatSpecial(px, py, props.color);
        this.audio.playTone('EAT_POWERUP');
        break;
    }

    // Combo 粒子 + 音效
    if (this.combo.getCount() >= 2) {
      this.particles.emitCombo(px, py - 10);
      this.audio.playTone('COMBO_TRIGGER');
    }

    // 闯关模式过关检查
    if (this.mode === GameMode.ADVENTURE) {
      if (this.levelManager.onFoodEaten()) {
        this.audio.playTone('LEVEL_WIN');
        Game.getInstance().transitionTo(GameState.LEVEL_COMPLETE, {
          level: this.level,
          score: this.score,
        });
      }
    }
  }

  private startDeathAnimation(): void {
    this.deathPhase = DeathPhase.FREEZE;
    this.deathTimer = 0;
    this.deathFlashCount = 0;
    this.particles.emitDeath(this.snake.getState().body);
    this.audio.playTone('SNAKE_DEATH');
  }

  private updateDeathAnimation(dt: number): void {
    this.deathTimer += dt;

    switch (this.deathPhase) {
      case DeathPhase.FREEZE:
        if (this.deathTimer >= GAME_CONFIG.DEATH_FREEZE_TIME) {
          this.deathPhase = DeathPhase.FLASH;
          this.deathTimer = 0;
        }
        break;

      case DeathPhase.FLASH:
        if (this.deathTimer >= GAME_CONFIG.DEATH_FLASH_INTERVAL) {
          this.deathTimer = 0;
          this.deathFlashCount++;
          if (this.deathFlashCount >= GAME_CONFIG.DEATH_FLASH_COUNT) {
            this.deathPhase = DeathPhase.DISSOLVE;
            this.deathTimer = 0;
          }
        }
        break;

      case DeathPhase.DISSOLVE:
        if (this.deathTimer >= GAME_CONFIG.DEATH_DISSOLVE_TIME) {
          this.deathPhase = DeathPhase.DONE;
          this.onDeathDone();
        }
        break;
    }
  }

  private onDeathDone(): void {
    this.lives--;
    this.deathPhase = DeathPhase.NONE;

    if (this.lives > 0) {
      // 重生
      this.snake.reset();
      this.foodManager.init(this.snake.getState().body);
      this.invincibleTimer = 3000;
    } else {
      // 游戏结束
      Game.getInstance().transitionTo(GameState.GAME_OVER, {
        score: this.score,
        mode: this.mode,
        level: this.level,
        snakeLength: this.snake.getState().body.length,
      });
    }
  }

  private renderFoods(ctx: CanvasRenderingContext2D): void {
    const gs = GAME_CONFIG.GRID_SIZE;
    const top = GAME_CONFIG.GAME_AREA_TOP;
    for (const food of this.foodManager.getFoods()) {
      if (!food.isActive) continue;
      const sprite = this.spriteCache.getFood(food.type);
      if (sprite) {
        ctx.drawImage(sprite, food.pos.x * gs, top + food.pos.y * gs);
      }
    }
  }

  private updateHUD(): void {
    this.hud.setScore(this.score);
    this.hud.setLives(this.lives);
    this.hud.setLevel(this.level);
    this.hud.setSpeedLevel(this.snake.getDotsEaten());
    this.hud.setCombo(this.combo.getCount(), this.combo.getMultiplier());
    this.hud.setShieldTimer(this.snake.getState().shieldTimer);

    if (this.mode === GameMode.BLITZ) {
      this.hud.setBlitzTime(this.blitzTimer);
    }
    if (this.mode === GameMode.ADVENTURE) {
      this.hud.setTargetProgress(
        this.levelManager.getLevelFoodEaten(),
        this.levelManager.getTargetFood(),
      );
    }
  }

  private createEmptyGrid(): TileType[][] {
    return Array.from(
      { length: GAME_CONFIG.GRID_ROWS },
      () => Array(GAME_CONFIG.GRID_COLS).fill(TileType.EMPTY),
    );
  }
}
