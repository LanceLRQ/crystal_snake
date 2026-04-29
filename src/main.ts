import { GameState } from './core/types';
import { Game } from './core/Game';
import { GAME_CONFIG } from './config/GameConfig';
import { BootScene } from './scene/BootScene';
import { MenuScene } from './scene/MenuScene';
import { GameScene } from './scene/GameScene';
import { PauseScene } from './scene/PauseScene';
import { LevelCompleteScene } from './scene/LevelCompleteScene';
import { GameOverScene } from './scene/GameOverScene';
import { BlitzResultScene } from './scene/BlitzResultScene';
import { LevelIntroScene } from './scene/LevelIntroScene';
import { SettingsScene } from './scene/SettingsScene';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

canvas.width = GAME_CONFIG.LOGICAL_WIDTH;
canvas.height = GAME_CONFIG.LOGICAL_HEIGHT;
ctx.imageSmoothingEnabled = false;

function resizeCanvas(): void {
  const scale = Math.max(1, Math.floor(Math.min(
    window.innerWidth / GAME_CONFIG.LOGICAL_WIDTH,
    window.innerHeight / GAME_CONFIG.LOGICAL_HEIGHT,
  )));
  canvas.style.width = GAME_CONFIG.LOGICAL_WIDTH * scale + 'px';
  canvas.style.height = GAME_CONFIG.LOGICAL_HEIGHT * scale + 'px';
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const game = Game.getInstance();

// 注册场景
game.registerScene(GameState.BOOT, new BootScene());
game.registerScene(GameState.MENU, new MenuScene());
game.registerScene(GameState.PLAYING, new GameScene());
game.registerScene(GameState.PAUSE, new PauseScene());
game.registerScene(GameState.LEVEL_COMPLETE, new LevelCompleteScene());
game.registerScene(GameState.GAME_OVER, new GameOverScene());
game.registerScene(GameState.BLITZ_RESULT, new BlitzResultScene());
game.registerScene(GameState.LEVEL_INTRO, new LevelIntroScene());
game.registerScene(GameState.SETTINGS, new SettingsScene());

game.init(canvas);

const FIXED_DT = 1000 / 60;
let lastTime = 0;
let accumulator = 0;

function gameLoop(timestamp: number): void {
  if (lastTime === 0) lastTime = timestamp;
  const dt = Math.min(timestamp - lastTime, 200);
  lastTime = timestamp;
  accumulator += dt;

  while (accumulator >= FIXED_DT) {
    game.update(FIXED_DT);
    accumulator -= FIXED_DT;
  }

  game.render(ctx);
  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
