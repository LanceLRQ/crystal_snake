import type { LeaderboardEntry, GameMode } from './types';

const STORAGE_PREFIX = 'cs_';

export class StorageManager {
  private prefix(key: string): string {
    return STORAGE_PREFIX + key;
  }

  get<T>(key: string, defaultValue: T): T {
    try {
      const raw = localStorage.getItem(this.prefix(key));
      if (raw === null) return defaultValue;
      return JSON.parse(raw) as T;
    } catch {
      return defaultValue;
    }
  }

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(this.prefix(key), JSON.stringify(value));
    } catch {
      // 存储满或不可用时静默失败
    }
  }

  remove(key: string): void {
    localStorage.removeItem(this.prefix(key));
  }

  getHighScore(mode: GameMode): number {
    return this.get(`highscore_${mode}`, 0);
  }

  setHighScore(mode: GameMode, score: number): void {
    this.set(`highscore_${mode}`, score);
  }

  getLeaderboard(mode: GameMode): LeaderboardEntry[] {
    return this.get(`leaderboard_${mode}`, []);
  }

  addLeaderboardEntry(entry: LeaderboardEntry): void {
    const list = this.getLeaderboard(entry.mode);
    list.push(entry);
    list.sort((a, b) => b.score - a.score);
    const trimmed = list.slice(0, 10);
    this.set(`leaderboard_${entry.mode}`, trimmed);
  }

  getSettings<T = Record<string, unknown>>(): T {
    return this.get('settings', {} as T);
  }

  setSettings<T>(settings: T): void {
    this.set('settings', settings);
  }

  isFirstLaunch(): boolean {
    const flag = this.get('launched', false);
    if (!flag) {
      this.set('launched', true);
      return true;
    }
    return false;
  }
}
