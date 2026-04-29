import { GameState } from '../core/types';
import type { InputEventData } from '../core/types';
import { SceneBase } from './SceneBase';
import { Game } from '../core/Game';
import { PixelText } from '../ui/PixelText';
import { Button } from '../ui/Button';
import { GAME_CONFIG } from '../config/GameConfig';

export class SettingsScene extends SceneBase {
  private buttons: Button[] = [];
  private settings: { volume: number; muted: boolean; controlMode: string; showGrid: boolean } = {
    volume: 0.5, muted: false, controlMode: 'auto', showGrid: false,
  };

  enter(_prevState: GameState): void {
    const s = Game.getInstance().getSettings().get();
    this.settings = { ...s };

    const w = GAME_CONFIG.LOGICAL_WIDTH;
    this.buttons = [
      new Button({ text: 'SOUND: ON',   x: w / 2 - 80, y: 190, width: 160, height: 34 }),
      new Button({ text: 'VOL: 50%',    x: w / 2 - 80, y: 240, width: 160, height: 34 }),
      new Button({ text: 'CTRL: AUTO',  x: w / 2 - 80, y: 290, width: 160, height: 34 }),
      new Button({ text: 'GRID: OFF',   x: w / 2 - 80, y: 340, width: 160, height: 34 }),
      new Button({ text: 'BACK',        x: w / 2 - 80, y: 420, width: 160, height: 34 }),
    ];
    this.updateLabels();
  }

  update(_dt: number): void {}

  render(ctx: CanvasRenderingContext2D): void {
    const w = GAME_CONFIG.LOGICAL_WIDTH;
    PixelText.drawCentered(ctx, 'SETTINGS', w / 2, 120, '#e0e0e0', 3);

    for (const btn of this.buttons) {
      btn.render(ctx);
    }
  }

  handleInput(type: string, data: InputEventData): void {
    if (type !== 'touchstart') return;

    for (let i = 0; i < this.buttons.length; i++) {
      if (this.buttons[i].hitTest(data.x, data.y)) {
        if (i === 4) {
          Game.getInstance().transitionTo(GameState.MENU);
          return;
        }
        this.toggleSetting(i);
        return;
      }
    }
  }

  private toggleSetting(index: number): void {
    switch (index) {
      case 0:
        this.settings.muted = !this.settings.muted;
        break;
      case 1:
        this.settings.volume = this.settings.volume >= 1.0 ? 0.1 : Math.round((this.settings.volume + 0.1) * 10) / 10;
        break;
      case 2:
        const modes = ['auto', 'dpad', 'swipe'];
        const cur = modes.indexOf(this.settings.controlMode);
        this.settings.controlMode = modes[(cur + 1) % modes.length];
        break;
      case 3:
        this.settings.showGrid = !this.settings.showGrid;
        break;
    }

    const settings = Game.getInstance().getSettings();
    settings.setAll({
      volume: this.settings.volume,
      muted: this.settings.muted,
      controlMode: this.settings.controlMode as 'auto' | 'dpad' | 'swipe',
      showGrid: this.settings.showGrid,
    });
    const audio = Game.getInstance().getAudio();
    audio.setVolume(this.settings.volume);
    audio.setMuted(this.settings.muted);

    this.updateLabels();
  }

  private updateLabels(): void {
    this.buttons[0].config.text = `SOUND: ${this.settings.muted ? 'OFF' : 'ON'}`;
    this.buttons[1].config.text = `VOL: ${Math.round(this.settings.volume * 100)}%`;
    this.buttons[2].config.text = `CTRL: ${this.settings.controlMode.toUpperCase()}`;
    this.buttons[3].config.text = `GRID: ${this.settings.showGrid ? 'ON' : 'OFF'}`;
  }
}
