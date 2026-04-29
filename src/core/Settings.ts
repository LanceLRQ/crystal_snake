import { StorageManager } from './Storage';

export interface GameSettings {
  volume: number;
  muted: boolean;
  controlMode: 'dpad' | 'swipe' | 'auto';
  showGrid: boolean;
}

const DEFAULT_SETTINGS: GameSettings = {
  volume: 0.5,
  muted: false,
  controlMode: 'auto',
  showGrid: false,
};

export class SettingsManager {
  private storage: StorageManager;
  private settings: GameSettings;

  constructor(storage: StorageManager) {
    this.storage = storage;
    this.settings = { ...DEFAULT_SETTINGS, ...this.storage.getSettings<GameSettings>() };
  }

  get(): GameSettings {
    return { ...this.settings };
  }

  getVolume(): number {
    return this.settings.volume;
  }

  isMuted(): boolean {
    return this.settings.muted;
  }

  getControlMode(): string {
    return this.settings.controlMode;
  }

  isShowGrid(): boolean {
    return this.settings.showGrid;
  }

  set<K extends keyof GameSettings>(key: K, value: GameSettings[K]): void {
    this.settings[key] = value;
    this.save();
  }

  setAll(settings: Partial<GameSettings>): void {
    Object.assign(this.settings, settings);
    this.save();
  }

  reset(): void {
    this.settings = { ...DEFAULT_SETTINGS };
    this.save();
  }

  private save(): void {
    this.storage.setSettings(this.settings);
  }
}
