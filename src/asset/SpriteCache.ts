import { Renderer, type PixelMap } from '../core/Renderer';
import { GAME_CONFIG } from '../config/GameConfig';
import { SNAKE_SPRITES } from './pixel/snake';
import { FOOD_SPRITES } from './pixel/food';
import { OBSTACLE_SPRITES } from './pixel/obstacle';
import { Direction, FoodType, TileType } from '../core/types';

type SpriteKey = string;
type SpriteMap = Map<SpriteKey, HTMLCanvasElement>;

export class SpriteCache {
  private cache: SpriteMap = new Map();
  private gridSize: number;

  constructor(gridSize: number = GAME_CONFIG.GRID_SIZE) {
    this.gridSize = gridSize;
  }

  /** 初始化所有默认精灵 */
  init(): void {
    this.cacheSnakeSprites();
    this.cacheFoodSprites();
    this.cacheObstacleSprites();
  }

  get(key: string): HTMLCanvasElement | undefined {
    return this.cache.get(key);
  }

  /** 注册自定义精灵（覆盖默认） */
  set(key: string, map: PixelMap): void {
    this.cache.set(key, Renderer.pixelMapToCanvas(map, this.gridSize));
  }

  /** 获取蛇头精灵 */
  getHead(dir: Direction): HTMLCanvasElement | undefined {
    const key = `head_${dir.toLowerCase()}`;
    return this.cache.get(key);
  }

  /** 获取蛇身直段精灵 */
  getBodyStraight(dir: Direction): HTMLCanvasElement | undefined {
    const horizontal = dir === Direction.LEFT || dir === Direction.RIGHT;
    return this.cache.get(horizontal ? 'body_h' : 'body_v');
  }

  /** 获取蛇身转角精灵 */
  getBodyTurn(prevDir: Direction, currDir: Direction): HTMLCanvasElement | undefined {
    const key = `turn_${this.getTurnType(prevDir, currDir)}`;
    return this.cache.get(key);
  }

  /** 获取蛇尾精灵 */
  getTail(dir: Direction): HTMLCanvasElement | undefined {
    return this.cache.get(`tail_${dir.toLowerCase()}`);
  }

  /** 获取食物精灵 */
  getFood(type: FoodType): HTMLCanvasElement | undefined {
    return this.cache.get(`food_${type.toLowerCase()}`);
  }

  /** 获取障碍物精灵 */
  getObstacle(type: TileType): HTMLCanvasElement | undefined {
    if (type === TileType.STONE) return this.cache.get('obstacle_stone');
    if (type === TileType.THORN) return this.cache.get('obstacle_thorn');
    return undefined;
  }

  private getTurnType(from: Direction, to: Direction): string {
    if ((from === Direction.LEFT && to === Direction.DOWN) ||
        (from === Direction.UP && to === Direction.RIGHT)) return 'rd';
    if ((from === Direction.RIGHT && to === Direction.DOWN) ||
        (from === Direction.UP && to === Direction.LEFT)) return 'ld';
    if ((from === Direction.LEFT && to === Direction.UP) ||
        (from === Direction.DOWN && to === Direction.RIGHT)) return 'ru';
    return 'lu';
  }

  private cacheSnakeSprites(): void {
    const gs = this.gridSize;
    const s = SNAKE_SPRITES;
    const cache = (key: string, map: PixelMap) => {
      this.cache.set(key, Renderer.pixelMapToCanvas(map, gs));
    };

    cache('head_up', s.HEAD_UP);
    cache('head_down', s.HEAD_DOWN);
    cache('Head_left', s.HEAD_LEFT);
    cache('head_right', s.HEAD_RIGHT);

    cache('body_h', s.BODY_H);
    cache('body_v', s.BODY_V);

    cache('turn_rd', s.TURN_RD);
    cache('turn_ld', s.TURN_LD);
    cache('turn_ru', s.TURN_RU);
    cache('turn_lu', s.TURN_LU);

    cache('Tail_up', s.TAIL_UP);
    cache('Tail_down', s.TAIL_DOWN);
    cache('Tail_left', s.TAIL_LEFT);
    cache('Tail_right', s.TAIL_RIGHT);
  }

  private cacheFoodSprites(): void {
    const gs = this.gridSize;
    const f = FOOD_SPRITES;
    this.cache.set('food_apple', Renderer.pixelMapToCanvas(f.APPLE, gs));
    this.cache.set('food_coin', Renderer.pixelMapToCanvas(f.COIN, gs));
    this.cache.set('food_diamond', Renderer.pixelMapToCanvas(f.DIAMOND, gs));
    this.cache.set('food_crab', Renderer.pixelMapToCanvas(f.CRAB, gs));
    this.cache.set('food_bomb', Renderer.pixelMapToCanvas(f.BOMB, gs));
    this.cache.set('food_speed_boost', Renderer.pixelMapToCanvas(f.SPEED_BOOST, gs));
    this.cache.set('food_shield', Renderer.pixelMapToCanvas(f.SHIELD, gs));
  }

  private cacheObstacleSprites(): void {
    const gs = this.gridSize;
    const o = OBSTACLE_SPRITES;
    this.cache.set('obstacle_stone', Renderer.pixelMapToCanvas(o.STONE, gs));
    this.cache.set('obstacle_thorn', Renderer.pixelMapToCanvas(o.THORN, gs));
  }
}
